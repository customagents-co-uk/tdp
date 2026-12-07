import { NextRequest, NextResponse } from 'next/server';
import {
  calculateEscrowBreakdown,
  EngagementType,
  FeeSplit,
  validateMandateInput,
  validateOfferInput,
} from '@/lib/domain-catalog';
import { forwardToHostingerWebhook } from '@/lib/hostinger-headless';
import { syncReceiptToGoogleSheet } from '@/lib/google-sheets-sync';
import { getRecentInquiries, recordInquiry } from '@/lib/inquiry-store';
import { sendInquiryEmails } from '@/lib/resend-email';
import {
  checkRateLimit,
  clampCleanText,
  extractClientIp,
  recordSecurityEvent,
} from '@/lib/security';
import { isAuthorizedAdminBearer } from '@/lib/server-security';

const MAX_INQUIRY_BODY_BYTES = 16 * 1024;
const INQUIRY_RATE_LIMIT_MAX = 10;
const INQUIRY_RATE_LIMIT_WINDOW_MS = 60_000;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, max-age=0',
};

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return '***';
  const visible = local.slice(0, 1);
  return `${visible}***@${domain}`;
}

export async function GET(request: NextRequest) {
  if (!isAuthorizedAdminBearer(request.headers.get('authorization'))) {
    recordSecurityEvent(
      'unauthorized_access',
      '/api/inquiries',
      'Denied unauthenticated GET request'
    );
    return NextResponse.json(
      { error: 'Authentication required to inspect confidential inquiry records.' },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const recent = getRecentInquiries().map((item) => ({
    referenceId: item.referenceId,
    type: item.type,
    domainName: item.domainName,
    contactEmailMasked: maskEmail(item.contactEmail),
    status: item.status,
    createdAt: item.createdAt,
  }));

  return NextResponse.json(
    {
      count: recent.length,
      inquiries: recent,
    },
    { headers: NO_STORE_HEADERS }
  );
}

export async function POST(request: NextRequest) {
  const clientIp = extractClientIp(request.headers);
  const rateCheck = checkRateLimit(
    `post:inquiries:${clientIp}`,
    INQUIRY_RATE_LIMIT_MAX,
    INQUIRY_RATE_LIMIT_WINDOW_MS
  );

  if (!rateCheck.allowed) {
    recordSecurityEvent(
      'rate_limit_hit',
      '/api/inquiries',
      'POST inquiry rate limit exceeded'
    );
    return NextResponse.json(
      {
        error:
          'Too many submissions in a short period. Please wait a minute before trying again.',
      },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          'Retry-After': String(rateCheck.retryAfterSeconds),
          'X-RateLimit-Limit': String(rateCheck.limit),
          'X-RateLimit-Remaining': '0',
        },
      }
    );
  }

  const contentType = (request.headers.get('content-type') || '').toLowerCase();
  if (!contentType.includes('application/json')) {
    return NextResponse.json(
      { error: 'Content-Type must be application/json.' },
      { status: 415, headers: NO_STORE_HEADERS }
    );
  }

  const declaredLength = Number(request.headers.get('content-length') || '0');
  if (Number.isFinite(declaredLength) && declaredLength > MAX_INQUIRY_BODY_BYTES) {
    recordSecurityEvent(
      'payload_rejected',
      '/api/inquiries',
      'Content-Length exceeded 16 KB limit'
    );
    return NextResponse.json(
      { error: 'Submission payload exceeds maximum allowed size.' },
      { status: 413, headers: NO_STORE_HEADERS }
    );
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return NextResponse.json(
      { error: 'Unable to read request body.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (Buffer.byteLength(rawText, 'utf8') > MAX_INQUIRY_BODY_BYTES) {
    recordSecurityEvent(
      'payload_rejected',
      '/api/inquiries',
      'Decoded body exceeded 16 KB limit'
    );
    return NextResponse.json(
      { error: 'Submission payload exceeds maximum allowed size.' },
      { status: 413, headers: NO_STORE_HEADERS }
    );
  }

  let body: Record<string, unknown>;
  try {
    const parsed = JSON.parse(rawText) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return NextResponse.json(
        { error: 'JSON body must be an object.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  // Honeypot anti-automation check: human visitors never populate hidden website field.
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    recordSecurityEvent(
      'honeypot_triggered',
      '/api/inquiries',
      'Automated submission caught by honeypot field'
    );
    return NextResponse.json(
      { error: 'Submission rejected by automated screening.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const inquiryType = body.type === 'mandate' ? 'mandate' : 'offer';
  const rateHeaders = {
    ...NO_STORE_HEADERS,
    'X-RateLimit-Limit': String(rateCheck.limit),
    'X-RateLimit-Remaining': String(rateCheck.remaining),
  };

  if (inquiryType === 'offer') {
    const offerAmountUsd = Number(body.offerAmountUsd);
    const feeSplitRaw = body.feeSplit;
    const feeSplit: FeeSplit =
      feeSplitRaw === 'buyer' || feeSplitRaw === 'seller' || feeSplitRaw === 'split'
        ? feeSplitRaw
        : 'split';

    const input = {
      domainId: clampCleanText(body.domainId, 80),
      domainName: clampCleanText(body.domainName, 253),
      offerAmountUsd,
      feeSplit,
      buyerName: clampCleanText(body.buyerName, 120),
      buyerEmail: clampCleanText(body.buyerEmail, 254),
      company: clampCleanText(body.company, 160) || undefined,
      notes: clampCleanText(body.notes, 1000) || undefined,
    };

    const validation = validateOfferInput(input);
    if (!validation.valid) {
      return NextResponse.json(
        { error: 'Please review the highlighted offer fields.', fieldErrors: validation.errors },
        { status: 400, headers: rateHeaders }
      );
    }

    const escrowBreakdown = calculateEscrowBreakdown(input.offerAmountUsd, feeSplit);
    const receipt = recordInquiry(
      {
        type: 'offer',
        domainName: input.domainName,
        contactName: input.buyerName,
        contactEmail: input.buyerEmail,
        organization: input.company,
        offerAmountUsd: escrowBreakdown.offerAmountUsd,
        escrowBreakdown,
        notes: input.notes,
        forwardedToWebhook: false,
      },
      input.domainId || undefined
    );

    const [forwarded, sheetSync, emailOutcome] = await Promise.all([
      forwardToHostingerWebhook(receipt),
      syncReceiptToGoogleSheet(receipt),
      sendInquiryEmails(receipt),
    ]);
    receipt.forwardedToWebhook = forwarded;
    receipt.syncedToSheet = sheetSync.synced;
    receipt.emailReceiptSent = emailOutcome.receiptSent;
    receipt.deskAlertSent = emailOutcome.alertSent;

    return NextResponse.json({ receipt }, { status: 201, headers: rateHeaders });
  }

  const validMandateTypes: EngagementType[] = [
    'direct',
    'procurement',
    'strategy',
    'advisory',
    'acquire',
    'represent',
    'valuation',
  ];
  const mandateType: EngagementType =
    typeof body.mandateType === 'string' &&
    validMandateTypes.includes(body.mandateType as EngagementType)
      ? (body.mandateType as EngagementType)
      : 'procurement';

  const mandateInput = {
    mandateType,
    targetDomain: clampCleanText(body.targetDomain, 253),
    budgetRange: clampCleanText(body.budgetRange, 80),
    contactName: clampCleanText(body.contactName, 120),
    contactEmail: clampCleanText(body.contactEmail, 254),
    organization: clampCleanText(body.organization, 160) || undefined,
    confidentialNotes: clampCleanText(body.confidentialNotes, 1000) || undefined,
  };

  const validation = validateMandateInput(mandateInput);
  if (!validation.valid) {
    return NextResponse.json(
      { error: 'Please review the highlighted mandate fields.', fieldErrors: validation.errors },
      { status: 400, headers: rateHeaders }
    );
  }

  const receipt = recordInquiry({
    type: 'mandate',
    domainName: mandateInput.targetDomain,
    contactName: mandateInput.contactName,
    contactEmail: mandateInput.contactEmail,
    organization: mandateInput.organization,
    mandateType: mandateInput.mandateType,
    budgetRange: mandateInput.budgetRange,
    notes: mandateInput.confidentialNotes,
    forwardedToWebhook: false,
  });

  const [forwarded, sheetSync, emailOutcome] = await Promise.all([
    forwardToHostingerWebhook(receipt),
    syncReceiptToGoogleSheet(receipt),
    sendInquiryEmails(receipt),
  ]);
  receipt.forwardedToWebhook = forwarded;
  receipt.syncedToSheet = sheetSync.synced;
  receipt.emailReceiptSent = emailOutcome.receiptSent;
  receipt.deskAlertSent = emailOutcome.alertSent;

  return NextResponse.json({ receipt }, { status: 201, headers: rateHeaders });
}
