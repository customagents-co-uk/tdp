import { Resend, type CreateEmailOptions } from 'resend';
import { formatUsd } from './domain-catalog';
import type { InquiryReceipt } from './inquiry-store';

export interface ResendEmailConfig {
  apiKey: string;
  configured: boolean;
  fromEmail: string;
  replyToEmail: string;
  deskAlertEmail: string;
  receiptTemplateId: string;
  alertTemplateId: string;
}

export interface ResendSendOutcome {
  configured: boolean;
  receiptSent: boolean;
  alertSent: boolean;
  receiptEmailId?: string;
  alertEmailId?: string;
}

export interface ResendErrorLike {
  statusCode?: number | null;
  name?: string;
  message?: string;
}

export type ResendSendResult = {
  data: { id: string } | null;
  error: ResendErrorLike | null;
};

const DEFAULT_FROM_EMAIL = 'thedomain.pro Desk <desk@mail.thedomain.pro>';
const DEFAULT_REPLY_TO_EMAIL = 'desk@thedomain.pro';
const DEFAULT_DESK_ALERT_EMAIL = 'mail.liamclague@gmail.com';
const ASCII_TAG_PATTERN = /[^a-zA-Z0-9_-]/g;

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeTagValue(value: string): string {
  const cleaned = value.replace(ASCII_TAG_PATTERN, '_').slice(0, 120);
  return cleaned || 'unknown';
}

export function getResendConfig(
  env: NodeJS.ProcessEnv = process.env
): ResendEmailConfig {
  const apiKey = (env.RESEND_API_KEY || '').trim();
  const fromEmail =
    (env.RESEND_FROM_EMAIL || '').trim() || DEFAULT_FROM_EMAIL;
  const replyToEmail =
    (env.RESEND_REPLY_TO_EMAIL || '').trim() || DEFAULT_REPLY_TO_EMAIL;
  const deskAlertEmail =
    (env.RESEND_DESK_EMAIL || '').trim() || DEFAULT_DESK_ALERT_EMAIL;
  const receiptTemplateId = (env.RESEND_RECEIPT_TEMPLATE_ID || '').trim();
  const alertTemplateId = (env.RESEND_ALERT_TEMPLATE_ID || '').trim();

  return {
    apiKey,
    configured: apiKey.length > 0,
    fromEmail,
    replyToEmail,
    deskAlertEmail,
    receiptTemplateId,
    alertTemplateId,
  };
}

function formatInquiryHeadline(receipt: InquiryReceipt): {
  typeLabel: string;
  amountOrBudget: string;
} {
  if (receipt.type === 'offer') {
    return {
      typeLabel: 'Direct Domain Offer',
      amountOrBudget:
        receipt.offerAmountUsd != null ? formatUsd(receipt.offerAmountUsd) : 'N/A',
    };
  }
  return {
    typeLabel: `Mandate Brief (${receipt.mandateType ?? 'procurement'})`,
    amountOrBudget: receipt.budgetRange || 'Undisclosed',
  };
}

export function buildClientReceiptEmailPayload(
  receipt: InquiryReceipt,
  config: ResendEmailConfig
): CreateEmailOptions {
  const { typeLabel, amountOrBudget } = formatInquiryHeadline(receipt);
  const subject = `[${receipt.referenceId}] ${receipt.domainName} — ${typeLabel} Logged`;

  if (config.receiptTemplateId) {
    return {
      from: config.fromEmail,
      to: [receipt.contactEmail],
      replyTo: config.replyToEmail,
      subject,
      template: {
        id: config.receiptTemplateId,
        variables: {
          REFERENCE_ID: receipt.referenceId,
          DOMAIN_NAME: receipt.domainName,
          CONTACT_NAME: receipt.contactName,
          INQUIRY_TYPE: typeLabel,
          AMOUNT_OR_BUDGET: amountOrBudget,
          STATUS: receipt.status,
        },
      },
      tags: [
        { name: 'flow', value: 'inquiry_receipt' },
        { name: 'inquiry_type', value: sanitizeTagValue(receipt.type) },
      ],
    };
  }

  const safeRef = escapeHtml(receipt.referenceId);
  const safeName = escapeHtml(receipt.contactName);
  const safeDomain = escapeHtml(receipt.domainName);
  const safeType = escapeHtml(typeLabel);
  const safeAmount = escapeHtml(amountOrBudget);
  const safeStatus = escapeHtml(receipt.status);
  const safeNotes = receipt.notes ? escapeHtml(receipt.notes) : '';

  const html = `
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #081E1A; background: #F5F5F2; padding: 32px 16px;">
    <div style="max-width: 600px; margin: 0 auto; background: #FFFFFF; border: 1px solid #D4D4CD;">
      <div style="background: #081E1A; color: #F5F5F2; padding: 24px 28px; border-bottom: 3px solid #CC3B23;">
        <div style="font-family: monospace; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #F2B8AB;">
          thedomain.pro · Acquisition &amp; Advisory Desk
        </div>
        <h1 style="margin: 8px 0 0; font-size: 22px; font-weight: 600; color: #FFFFFF;">
          Reference ${safeRef} Logged
        </h1>
      </div>
      <div style="padding: 28px;">
        <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.6;">
          Hello ${safeName},
        </p>
        <p style="margin: 0 0 20px; font-size: 15px; line-height: 1.6; color: #22302C;">
          Your submission for <strong>${safeDomain}</strong> has been logged cleanly with our brokerage desk under status <strong>${safeStatus}</strong>. Expect a direct response within one business day.
        </p>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px; border: 1px solid #D4D4CD;">
          <tr>
            <td style="padding: 10px 12px; background: #F5F5F2; border-bottom: 1px solid #D4D4CD; color: #55635F;">Reference ID</td>
            <td style="padding: 10px 12px; border-bottom: 1px solid #D4D4CD; font-family: monospace; font-weight: 600;">${safeRef}</td>
          </tr>
          <tr>
            <td style="padding: 10px 12px; background: #F5F5F2; border-bottom: 1px solid #D4D4CD; color: #55635F;">Target Asset</td>
            <td style="padding: 10px 12px; border-bottom: 1px solid #D4D4CD; font-family: monospace; font-weight: 600;">${safeDomain}</td>
          </tr>
          <tr>
            <td style="padding: 10px 12px; background: #F5F5F2; border-bottom: 1px solid #D4D4CD; color: #55635F;">Engagement</td>
            <td style="padding: 10px 12px; border-bottom: 1px solid #D4D4CD;">${safeType}</td>
          </tr>
          <tr>
            <td style="padding: 10px 12px; background: #F5F5F2; color: #55635F;">Offer / Budget</td>
            <td style="padding: 10px 12px; font-family: monospace;">${safeAmount}</td>
          </tr>
        </table>
        ${
          safeNotes
            ? `<p style="margin: 0 0 18px; font-size: 13px; color: #3F4E4A;"><strong>Submitted Notes:</strong> ${safeNotes}</p>`
            : ''
        }
        <p style="margin: 0; font-size: 12px; color: #55635F; border-top: 1px solid #E4E4DE; padding-top: 16px;">
          All transfers settle exclusively through Escrow.com dual-control custody. Reply directly to this email if you need to append NDA terms or registrar details.
        </p>
      </div>
    </div>
  </div>`;

  const text = [
    `thedomain.pro — Reference ${receipt.referenceId}`,
    `Hello ${receipt.contactName},`,
    `Your ${typeLabel} for ${receipt.domainName} has been logged (${receipt.status}).`,
    `Offer / Budget: ${amountOrBudget}`,
    receipt.notes ? `Notes: ${receipt.notes}` : '',
    `Reply to ${config.replyToEmail} with any additional NDA or registrar details.`,
  ]
    .filter(Boolean)
    .join('\n\n');

  return {
    from: config.fromEmail,
    to: [receipt.contactEmail],
    replyTo: config.replyToEmail,
    subject,
    html,
    text,
    tags: [
      { name: 'flow', value: 'inquiry_receipt' },
      { name: 'inquiry_type', value: sanitizeTagValue(receipt.type) },
    ],
  };
}

export function buildDeskAlertEmailPayload(
  receipt: InquiryReceipt,
  config: ResendEmailConfig
): CreateEmailOptions {
  const { typeLabel, amountOrBudget } = formatInquiryHeadline(receipt);
  const subject = `[New ${receipt.type === 'offer' ? 'Offer' : 'Mandate'}] ${receipt.domainName} (${amountOrBudget}) — ${receipt.referenceId}`;

  if (config.alertTemplateId) {
    return {
      from: config.fromEmail,
      to: [config.deskAlertEmail],
      replyTo: receipt.contactEmail,
      subject,
      template: {
        id: config.alertTemplateId,
        variables: {
          REFERENCE_ID: receipt.referenceId,
          DOMAIN_NAME: receipt.domainName,
          CONTACT_NAME: receipt.contactName,
          CONTACT_EMAIL: receipt.contactEmail,
          INQUIRY_TYPE: typeLabel,
          AMOUNT_OR_BUDGET: amountOrBudget,
          ORGANIZATION: receipt.organization ?? '—',
          NOTES: receipt.notes ?? '—',
          STATUS: receipt.status,
        },
      },
      tags: [
        { name: 'flow', value: 'desk_alert' },
        { name: 'inquiry_type', value: sanitizeTagValue(receipt.type) },
      ],
    };
  }

  const safeRef = escapeHtml(receipt.referenceId);
  const safeDomain = escapeHtml(receipt.domainName);
  const safeType = escapeHtml(typeLabel);
  const safeAmount = escapeHtml(amountOrBudget);
  const safeName = escapeHtml(receipt.contactName);
  const safeEmail = escapeHtml(receipt.contactEmail);
  const safeOrg = escapeHtml(receipt.organization || 'Not provided');
  const safeNotes = escapeHtml(receipt.notes || 'None');

  const html = `
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #081E1A; padding: 20px;">
    <h2 style="margin: 0 0 12px; font-size: 18px;">New Brokerage Intake · ${safeRef}</h2>
    <table style="width: 100%; max-width: 600px; border-collapse: collapse; font-size: 13px; border: 1px solid #D4D4CD;">
      <tr><td style="padding: 8px 10px; background: #F5F5F2; border-bottom: 1px solid #D4D4CD;">Target Domain</td><td style="padding: 8px 10px; border-bottom: 1px solid #D4D4CD; font-family: monospace;"><strong>${safeDomain}</strong></td></tr>
      <tr><td style="padding: 8px 10px; background: #F5F5F2; border-bottom: 1px solid #D4D4CD;">Type</td><td style="padding: 8px 10px; border-bottom: 1px solid #D4D4CD;">${safeType}</td></tr>
      <tr><td style="padding: 8px 10px; background: #F5F5F2; border-bottom: 1px solid #D4D4CD;">Offer / Budget</td><td style="padding: 8px 10px; border-bottom: 1px solid #D4D4CD; font-family: monospace;">${safeAmount}</td></tr>
      <tr><td style="padding: 8px 10px; background: #F5F5F2; border-bottom: 1px solid #D4D4CD;">Contact</td><td style="padding: 8px 10px; border-bottom: 1px solid #D4D4CD;">${safeName} &lt;${safeEmail}&gt;</td></tr>
      <tr><td style="padding: 8px 10px; background: #F5F5F2; border-bottom: 1px solid #D4D4CD;">Organization</td><td style="padding: 8px 10px; border-bottom: 1px solid #D4D4CD;">${safeOrg}</td></tr>
      <tr><td style="padding: 8px 10px; background: #F5F5F2;">Notes</td><td style="padding: 8px 10px;">${safeNotes}</td></tr>
    </table>
  </div>`;

  const text = [
    `New Brokerage Intake: ${receipt.referenceId}`,
    `Target: ${receipt.domainName}`,
    `Type: ${typeLabel}`,
    `Offer / Budget: ${amountOrBudget}`,
    `Contact: ${receipt.contactName} <${receipt.contactEmail}>`,
    `Organization: ${receipt.organization || 'Not provided'}`,
    `Notes: ${receipt.notes || 'None'}`,
  ].join('\n');

  return {
    from: config.fromEmail,
    to: [config.deskAlertEmail],
    replyTo: receipt.contactEmail,
    subject,
    html,
    text,
    tags: [
      { name: 'flow', value: 'desk_alert' },
      { name: 'inquiry_type', value: sanitizeTagValue(receipt.type) },
    ],
  };
}

export function isRetryableResendStatus(statusCode?: number | null): boolean {
  if (statusCode == null) return true;
  if (statusCode === 429) return true;
  return statusCode >= 500 && statusCode < 600;
}

export async function sendWithRetry(
  sendFn: () => Promise<ResendSendResult>,
  maxAttempts = 3,
  waitFn: (ms: number) => Promise<void> = (ms) =>
    new Promise((resolve) => setTimeout(resolve, ms))
): Promise<ResendSendResult> {
  let lastError: ResendErrorLike | null = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const result = await sendFn();
      if (!result.error) {
        return result;
      }

      lastError = result.error;
      if (!isRetryableResendStatus(result.error.statusCode) || attempt === maxAttempts) {
        return result;
      }
    } catch (err) {
      lastError = {
        statusCode: null,
        name: 'network_error',
        message: err instanceof Error ? err.message : 'Network error',
      };
      if (attempt === maxAttempts) {
        return { data: null, error: lastError };
      }
    }

    await waitFn(250 * attempt);
  }

  return { data: null, error: lastError };
}

/**
 * Dispatches transactional client receipt and broker desk alert emails via Resend
 * using per-reference idempotency keys. Never throws or blocks inquiry logging.
 */
export async function sendInquiryEmails(
  receipt: InquiryReceipt
): Promise<ResendSendOutcome> {
  const config = getResendConfig();
  if (!config.configured) {
    return { configured: false, receiptSent: false, alertSent: false };
  }

  const resend = new Resend(config.apiKey);

  const receiptPayload = buildClientReceiptEmailPayload(receipt, config);
  const alertPayload = buildDeskAlertEmailPayload(receipt, config);

  const [receiptRes, alertRes] = await Promise.all([
    sendWithRetry(() =>
      resend.emails.send(receiptPayload, {
        idempotencyKey: `inquiry-receipt/${receipt.referenceId}`,
      })
    ),
    sendWithRetry(() =>
      resend.emails.send(alertPayload, {
        idempotencyKey: `inquiry-alert/${receipt.referenceId}`,
      })
    ),
  ]);

  if (receiptRes.error) {
    console.error(
      `[Resend] Receipt email failed (${receiptRes.error.name ?? 'error'}: ${receiptRes.error.statusCode ?? 'unknown'})`
    );
  } else if (receiptRes.data?.id) {
    console.info(`[Resend] Receipt email queued: ${receiptRes.data.id}`);
  }

  if (alertRes.error) {
    console.error(
      `[Resend] Desk alert email failed (${alertRes.error.name ?? 'error'}: ${alertRes.error.statusCode ?? 'unknown'})`
    );
  } else if (alertRes.data?.id) {
    console.info(`[Resend] Desk alert email queued: ${alertRes.data.id}`);
  }

  return {
    configured: true,
    receiptSent: Boolean(receiptRes.data?.id && !receiptRes.error),
    alertSent: Boolean(alertRes.data?.id && !alertRes.error),
    receiptEmailId: receiptRes.data?.id,
    alertEmailId: alertRes.data?.id,
  };
}
