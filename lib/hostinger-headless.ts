import {
  CURATED_DOMAINS,
  DomainAsset,
  DomainCategory,
  DomainStatus,
  TldOption,
} from './domain-catalog';
import { getOfferPendingDomainIds, InquiryReceipt } from './inquiry-store';
import { getGoogleSheetsSyncConfigStatus } from './google-sheets-sync';
import {
  clampCleanText,
  getRecentSecurityEvents,
  isSafeExternalHttpsUrl,
  recordSecurityEvent,
} from './security';
import { getResendConfig } from './resend-email';

interface WordPressDomainPost {
  id: number;
  slug?: string;
  title?: { rendered?: string };
  excerpt?: { rendered?: string };
  acf?: {
    asking_price_usd?: number | string;
    floor_offer_usd?: number | string;
    status?: string;
    category?: string;
    registered_year?: number | string;
    registrar?: string;
    transfer_ready?: boolean;
    summary?: string;
    use_cases?: string[];
  };
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, '').trim();
}

function normalizeTld(domainName: string): Exclude<TldOption, 'all'> {
  const lower = domainName.toLowerCase();
  const allowed: Exclude<TldOption, 'all'>[] = [
    '.com',
    '.ai',
    '.io',
    '.pro',
    '.co',
    '.net',
    '.org',
    '.app',
  ];
  const matched = allowed.find((tld) => lower.endsWith(tld));
  return matched ?? '.pro';
}

function normalizeStatus(raw?: string): DomainStatus {
  if (raw === 'Closed') return 'Closed';
  if (raw === 'Offer Pending') return 'Offer Pending';
  return 'Available';
}

function normalizeCategory(raw?: string): DomainCategory {
  const valid: DomainCategory[] = [
    'Finance & Escrow',
    'AI & Compute',
    'Infrastructure',
    'Enterprise SaaS',
    'Brandable',
  ];
  return valid.find((c) => c === raw) ?? 'Brandable';
}

function getCmsBaseUrl(): string {
  const raw = (
    process.env.HOSTINGER_HEADLESS_API_URL ||
    process.env.WORDPRESS_API_URL ||
    ''
  )
    .trim()
    .replace(/\/+$/, '');
  if (!raw) return '';
  if (!isSafeExternalHttpsUrl(raw)) {
    recordSecurityEvent(
      'ssrf_blocked',
      'lib/hostinger-headless',
      'Blocked unsafe CMS base URL'
    );
    return '';
  }
  return raw;
}

function mapWordPressPostToDomain(
  post: WordPressDomainPost,
  index: number
): DomainAsset | null {
  const rawName = clampCleanText(stripHtml(post.title?.rendered ?? ''), 253).toLowerCase();
  if (!rawName || !rawName.includes('.') || !/^[a-z0-9.-]+$/.test(rawName)) {
    return null;
  }

  const tld = normalizeTld(rawName);
  const sld = rawName.slice(0, rawName.length - tld.length) || rawName;
  const asking = Number(post.acf?.asking_price_usd) || 35000;
  const floor = Number(post.acf?.floor_offer_usd) || Math.round(asking * 0.78);
  const rawSlug = clampCleanText(post.slug ?? '', 80).toLowerCase();
  const safeId = /^[a-z0-9-]+$/.test(rawSlug) ? rawSlug : `wp-${Number(post.id) || index + 1}`;

  return {
    id: safeId,
    name: rawName,
    sld,
    tld,
    askingPriceUsd: asking,
    floorOfferUsd: floor,
    status: normalizeStatus(post.acf?.status),
    category: normalizeCategory(post.acf?.category),
    registeredYear: Number(post.acf?.registered_year) || 2016,
    registrar: clampCleanText(post.acf?.registrar, 80) || 'Hostinger / Escrow Verified',
    transferReady: post.acf?.transfer_ready ?? true,
    summary:
      clampCleanText(post.acf?.summary, 600) ||
      clampCleanText(stripHtml(post.excerpt?.rendered ?? ''), 600) ||
      'Verified brokerage inventory asset cleared for institutional escrow.',
    useCases:
      Array.isArray(post.acf?.use_cases) && post.acf.use_cases.length > 0
        ? post.acf.use_cases
            .slice(0, 8)
            .map((item) => clampCleanText(item, 120))
            .filter(Boolean)
        : ['Enterprise brand flagship'],
    featuredRank: index + 1,
  };
}

export async function getDomainsCatalog(): Promise<{
  domains: DomainAsset[];
  source: 'hostinger-headless-cms' | 'curated-brokerage-ledger';
}> {
  const pendingIds = getOfferPendingDomainIds();
  const cmsBase = getCmsBaseUrl();

  if (cmsBase) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4000);
      const endpoint = cmsBase.endsWith('/wp/v2')
        ? `${cmsBase}/domains?per_page=50`
        : `${cmsBase}/wp-json/wp/v2/domains?per_page=50`;

      const res = await fetch(endpoint, {
        signal: controller.signal,
        next: { revalidate: 60 },
      });
      clearTimeout(timeout);

      if (res.ok) {
        const json = (await res.json()) as WordPressDomainPost[];
        if (Array.isArray(json)) {
          const mapped = json
            .map(mapWordPressPostToDomain)
            .filter((item): item is DomainAsset => item !== null);
          if (mapped.length > 0) {
            return {
              domains: mapped.map((d) =>
                d.status === 'Available' && pendingIds.has(d.id)
                  ? { ...d, status: 'Offer Pending' }
                  : d
              ),
              source: 'hostinger-headless-cms',
            };
          }
        }
      }
    } catch {
      // Fall back cleanly to deterministic brokerage catalog when external CMS is offline.
    }
  }

  return {
    domains: CURATED_DOMAINS.map((d) =>
      d.status === 'Available' && pendingIds.has(d.id)
        ? { ...d, status: 'Offer Pending' }
        : d
    ),
    source: 'curated-brokerage-ledger',
  };
}

export async function forwardToHostingerWebhook(
  receipt: Omit<InquiryReceipt, 'forwardedToWebhook'>
): Promise<boolean> {
  const webhookUrl = (process.env.HOSTINGER_WEBHOOK_URL || '').trim();
  if (!webhookUrl) {
    return false;
  }
  if (!isSafeExternalHttpsUrl(webhookUrl)) {
    recordSecurityEvent(
      'ssrf_blocked',
      'lib/hostinger-headless',
      'Blocked unsafe HOSTINGER_WEBHOOK_URL target'
    );
    return false;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(receipt),
      signal: controller.signal,
      redirect: 'error',
    });
    clearTimeout(timeout);
    return res.ok;
  } catch {
    return false;
  }
}

export async function getPublicHealthStatus() {
  const catalog = await getDomainsCatalog();
  return {
    status: 'ok',
    catalogCount: catalog.domains.length,
    checkedAt: new Date().toISOString(),
  };
}

export async function getHeadlessHealth() {
  const cmsBase = getCmsBaseUrl();
  const webhookUrl = (process.env.HOSTINGER_WEBHOOK_URL || '').trim();

  let cmsReachable = false;
  if (cmsBase) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3000);
      const healthTarget = cmsBase.endsWith('/wp/v2')
        ? `${cmsBase}/types`
        : `${cmsBase}/wp-json/wp/v2/types`;
      const res = await fetch(healthTarget, {
        signal: controller.signal,
        cache: 'no-store',
        redirect: 'error',
      });
      clearTimeout(timeout);
      cmsReachable = res.ok;
    } catch {
      cmsReachable = false;
    }
  }

  const catalog = await getDomainsCatalog();
  const sheetsStatus = getGoogleSheetsSyncConfigStatus();
  const resendConfig = getResendConfig();
  const securityEvents = getRecentSecurityEvents();

  return {
    status: 'ok',
    architecture: 'Hostinger Headless Next.js Standalone',
    cmsConfigured: cmsBase.length > 0,
    cmsReachable,
    webhookConfigured: webhookUrl.length > 0 && isSafeExternalHttpsUrl(webhookUrl),
    googleSheetsConfigured: sheetsStatus.configured,
    googleSheetsMode: sheetsStatus.mode,
    googleSheetsSpreadsheetId: sheetsStatus.spreadsheetId,
    resendConfigured: resendConfig.configured,
    resendFromEmail: resendConfig.fromEmail,
    inventorySource: catalog.source,
    catalogCount: catalog.domains.length,
    recentSecurityEventCount: securityEvents.length,
    recentSecurityEvents: securityEvents.slice(0, 15),
    checkedAt: new Date().toISOString(),
  };
}
