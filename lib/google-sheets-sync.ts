import crypto from 'node:crypto';
import {
  extractSpreadsheetId,
  INTAKE_SHEET_HEADERS,
  inquiryReceiptToSheetRow,
  isHeaderRowEmpty,
  LINKED_INTAKE_SPREADSHEET_ID,
  quoteSheetTabName,
} from './google-sheets-intake';
import type { InquiryReceipt } from './inquiry-store';
import {
  isAllowedGoogleTokenUri,
  isSafeExternalHttpsUrl,
  recordSecurityEvent,
} from './security';

export interface ServiceAccountCredentials {
  clientEmail: string;
  privateKey: string;
  tokenUri: string;
}

export interface SheetSyncOutcome {
  synced: boolean;
  channel: 'service-account' | 'apps-script-webhook' | 'none';
  spreadsheetId: string;
  tabName?: string;
  updatedRange?: string;
}

interface CachedToken {
  accessToken: string;
  expiresAtMs: number;
  clientEmail: string;
}

let cachedServiceToken: CachedToken | null = null;

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

export function resolveLinkedSpreadsheetId(): string {
  const raw = (process.env.GOOGLE_SHEETS_SPREADSHEET_ID || '').trim();
  if (!raw) return LINKED_INTAKE_SPREADSHEET_ID;
  return extractSpreadsheetId(raw) ?? LINKED_INTAKE_SPREADSHEET_ID;
}

export function parseServiceAccountCredentials(): ServiceAccountCredentials | null {
  const jsonRaw = (process.env.GOOGLE_SERVICE_ACCOUNT_JSON || '').trim();
  if (jsonRaw) {
    try {
      const parsed = JSON.parse(jsonRaw) as {
        client_email?: string;
        private_key?: string;
        token_uri?: string;
      };
      if (parsed.client_email && parsed.private_key) {
        const candidateUri =
          parsed.token_uri?.trim() || 'https://oauth2.googleapis.com/token';
        if (!isAllowedGoogleTokenUri(candidateUri)) {
          recordSecurityEvent(
            'ssrf_blocked',
            'lib/google-sheets-sync',
            'Blocked untrusted token_uri host'
          );
          return null;
        }
        return {
          clientEmail: parsed.client_email.trim(),
          privateKey: parsed.private_key.replace(/\\n/g, '\n'),
          tokenUri: candidateUri,
        };
      }
    } catch {
      return null;
    }
  }

  const clientEmail = (process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || '').trim();
  const privateKeyRaw = (
    process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY || ''
  ).trim();
  if (clientEmail && privateKeyRaw) {
    return {
      clientEmail,
      privateKey: privateKeyRaw.replace(/\\n/g, '\n'),
      tokenUri: 'https://oauth2.googleapis.com/token',
    };
  }

  return null;
}

export function getGoogleSheetsSyncConfigStatus(): {
  configured: boolean;
  mode: 'service-account' | 'apps-script-webhook' | 'unconfigured';
  spreadsheetId: string;
} {
  const spreadsheetId = resolveLinkedSpreadsheetId();
  if (parseServiceAccountCredentials()) {
    return { configured: true, mode: 'service-account', spreadsheetId };
  }
  const rawWebhook = (process.env.GOOGLE_SHEETS_WEBHOOK_URL || '').trim();
  if (rawWebhook.length > 0 && isSafeExternalHttpsUrl(rawWebhook)) {
    return { configured: true, mode: 'apps-script-webhook', spreadsheetId };
  }
  return { configured: false, mode: 'unconfigured', spreadsheetId };
}

export function createServiceAccountJwt(
  creds: ServiceAccountCredentials,
  nowSeconds = Math.floor(Date.now() / 1000)
): string {
  const header = { alg: 'RS256', typ: 'JWT' };
  const payload = {
    iss: creds.clientEmail,
    scope: 'https://www.googleapis.com/auth/spreadsheets',
    aud: creds.tokenUri,
    iat: nowSeconds,
    exp: nowSeconds + 3600,
  };

  const signingInput = `${base64UrlEncode(JSON.stringify(header))}.${base64UrlEncode(
    JSON.stringify(payload)
  )}`;

  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signingInput);
  signer.end();
  const signature = signer.sign(creds.privateKey);

  return `${signingInput}.${base64UrlEncode(signature)}`;
}

async function getServiceAccountAccessToken(
  creds: ServiceAccountCredentials,
  signal: AbortSignal
): Promise<string | null> {
  if (
    cachedServiceToken &&
    cachedServiceToken.clientEmail === creds.clientEmail &&
    Date.now() < cachedServiceToken.expiresAtMs - 60_000
  ) {
    return cachedServiceToken.accessToken;
  }

  const assertion = createServiceAccountJwt(creds);
  const body = new URLSearchParams({
    grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
    assertion,
  });

  const tokenRes = await fetch(creds.tokenUri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
    signal,
    cache: 'no-store',
    redirect: 'error',
  });

  if (!tokenRes.ok) {
    return null;
  }

  const tokenJson = (await tokenRes.json()) as {
    access_token?: string;
    expires_in?: number;
  };
  if (!tokenJson.access_token) {
    return null;
  }

  const ttlMs = (tokenJson.expires_in ?? 3600) * 1000;
  cachedServiceToken = {
    accessToken: tokenJson.access_token,
    expiresAtMs: Date.now() + ttlMs,
    clientEmail: creds.clientEmail,
  };
  return tokenJson.access_token;
}

async function resolveTargetTabName(
  spreadsheetId: string,
  accessToken: string,
  signal: AbortSignal
): Promise<string | null> {
  const configuredTab = (process.env.GOOGLE_SHEETS_TAB_NAME || '').trim();
  const metaRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}?fields=sheets(properties(title,index))`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal,
      cache: 'no-store',
    }
  );
  if (!metaRes.ok) {
    return configuredTab || null;
  }

  const metaJson = (await metaRes.json()) as {
    sheets?: Array<{ properties?: { title?: string; index?: number } }>;
  };
  const tabs = (metaJson.sheets ?? [])
    .map((s) => ({
      title: s.properties?.title ?? '',
      index: s.properties?.index ?? 0,
    }))
    .filter((t) => t.title.length > 0)
    .sort((a, b) => a.index - b.index);

  if (tabs.length === 0) return configuredTab || null;
  if (configuredTab && tabs.some((t) => t.title === configuredTab)) {
    return configuredTab;
  }
  return tabs[0].title;
}

async function appendViaServiceAccount(
  receipt: Omit<InquiryReceipt, 'forwardedToWebhook' | 'syncedToSheet'>,
  spreadsheetId: string,
  creds: ServiceAccountCredentials
): Promise<SheetSyncOutcome> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);

  try {
    const accessToken = await getServiceAccountAccessToken(
      creds,
      controller.signal
    );
    if (!accessToken) {
      return { synced: false, channel: 'service-account', spreadsheetId };
    }

    const tabName = await resolveTargetTabName(
      spreadsheetId,
      accessToken,
      controller.signal
    );
    if (!tabName) {
      return { synced: false, channel: 'service-account', spreadsheetId };
    }

    const headerRange = `${quoteSheetTabName(tabName)}!A1:K1`;
    const headerRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        spreadsheetId
      )}/values/${encodeURIComponent(headerRange)}`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: controller.signal,
        cache: 'no-store',
      }
    );

    let blankHeader = false;
    if (headerRes.ok) {
      const headerJson = (await headerRes.json()) as { values?: unknown[][] };
      blankHeader = isHeaderRowEmpty(headerJson.values?.[0]);
    }

    const fullReceipt: InquiryReceipt = {
      ...receipt,
      forwardedToWebhook: false,
      syncedToSheet: true,
    };

    const rowsToAppend: string[][] = [];
    if (blankHeader) {
      rowsToAppend.push([...INTAKE_SHEET_HEADERS]);
    }
    rowsToAppend.push(inquiryReceiptToSheetRow(fullReceipt));

    const appendRange = `${quoteSheetTabName(tabName)}!A1`;
    const appendRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        spreadsheetId
      )}/values/${encodeURIComponent(
        appendRange
      )}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          majorDimension: 'ROWS',
          values: rowsToAppend,
        }),
        signal: controller.signal,
        redirect: 'error',
      }
    );

    if (!appendRes.ok) {
      return {
        synced: false,
        channel: 'service-account',
        spreadsheetId,
        tabName,
      };
    }

    const appendJson = (await appendRes.json()) as {
      updates?: { updatedRange?: string };
    };

    return {
      synced: true,
      channel: 'service-account',
      spreadsheetId,
      tabName,
      updatedRange: appendJson.updates?.updatedRange,
    };
  } catch {
    return { synced: false, channel: 'service-account', spreadsheetId };
  } finally {
    clearTimeout(timeout);
  }
}

async function appendViaAppsScriptWebhook(
  receipt: Omit<InquiryReceipt, 'forwardedToWebhook' | 'syncedToSheet'>,
  spreadsheetId: string,
  webhookUrl: string
): Promise<SheetSyncOutcome> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);

  try {
    const fullReceipt: InquiryReceipt = {
      ...receipt,
      forwardedToWebhook: false,
      syncedToSheet: true,
    };
    const configuredTab = (process.env.GOOGLE_SHEETS_TAB_NAME || '').trim();

    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        spreadsheetId,
        tabName: configuredTab || undefined,
        headers: [...INTAKE_SHEET_HEADERS],
        row: inquiryReceiptToSheetRow(fullReceipt),
        receipt: fullReceipt,
      }),
      signal: controller.signal,
      redirect: 'error',
    });

    return {
      synced: res.ok,
      channel: 'apps-script-webhook',
      spreadsheetId,
      tabName: configuredTab || undefined,
    };
  } catch {
    return { synced: false, channel: 'apps-script-webhook', spreadsheetId };
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Automatically forwards verified form intake submissions (mandates and offers)
 * to the linked Google Sheet server-side with zero visitor authentication or dialogs.
 */
export async function syncReceiptToGoogleSheet(
  receipt: Omit<InquiryReceipt, 'forwardedToWebhook' | 'syncedToSheet'>
): Promise<SheetSyncOutcome> {
  const spreadsheetId = resolveLinkedSpreadsheetId();

  const creds = parseServiceAccountCredentials();
  if (creds) {
    return appendViaServiceAccount(receipt, spreadsheetId, creds);
  }

  const webhookUrl = (process.env.GOOGLE_SHEETS_WEBHOOK_URL || '').trim();
  if (webhookUrl) {
    if (!isSafeExternalHttpsUrl(webhookUrl)) {
      recordSecurityEvent(
        'ssrf_blocked',
        'lib/google-sheets-sync',
        'Blocked unsafe GOOGLE_SHEETS_WEBHOOK_URL target'
      );
      return { synced: false, channel: 'none', spreadsheetId };
    }
    return appendViaAppsScriptWebhook(receipt, spreadsheetId, webhookUrl);
  }

  return { synced: false, channel: 'none', spreadsheetId };
}
