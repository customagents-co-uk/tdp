import { NextRequest, NextResponse } from 'next/server';
import {
  calculateEscrowBreakdown,
  EngagementType,
  FeeSplit,
  validateMandateInput,
  validateOfferInput,
} from '@/lib/domain-catalog';
import { forwardToHostingerWebhook } from '@/lib/hostinger-headless';
import { getRecentInquiries, recordInquiry } from '@/lib/inquiry-store';

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return '***';
  const visible = local.slice(0, 1);
  return `${visible}***@${domain}`;
}

export async function GET() {
  const recent = getRecentInquiries().map((item) => ({
    referenceId: item.referenceId,
    type: item.type,
    domainName: item.domainName,
    contactEmailMasked: maskEmail(item.contactEmail),
    status: item.status,
    createdAt: item.createdAt,
  }));

  return NextResponse.json({
    count: recent.length,
    inquiries: recent,
  });
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  const inquiryType = body.type === 'mandate' ? 'mandate' : 'offer';

  if (inquiryType === 'offer') {
    const offerAmountUsd = Number(body.offerAmountUsd);
    const feeSplitRaw = body.feeSplit;
    const feeSplit: FeeSplit =
      feeSplitRaw === 'buyer' || feeSplitRaw === 'seller' || feeSplitRaw === 'split'
        ? feeSplitRaw
        : 'split';

    const input = {
      domainId: typeof body.domainId === 'string' ? body.domainId.trim() : '',
      domainName: typeof body.domainName === 'string' ? body.domainName.trim() : '',
      offerAmountUsd,
      feeSplit,
      buyerName: typeof body.buyerName === 'string' ? body.buyerName.trim() : '',
      buyerEmail: typeof body.buyerEmail === 'string' ? body.buyerEmail.trim() : '',
      company: typeof body.company === 'string' ? body.company.trim() : undefined,
      notes: typeof body.notes === 'string' ? body.notes.trim() : undefined,
    };

    const validation = validateOfferInput(input);
    if (!validation.valid) {
      return NextResponse.json(
        { error: 'Please review the highlighted offer fields.', fieldErrors: validation.errors },
        { status: 400 }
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

    receipt.forwardedToWebhook = await forwardToHostingerWebhook(receipt);

    return NextResponse.json({ receipt }, { status: 201 });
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
    targetDomain: typeof body.targetDomain === 'string' ? body.targetDomain.trim() : '',
    budgetRange: typeof body.budgetRange === 'string' ? body.budgetRange.trim() : '',
    contactName: typeof body.contactName === 'string' ? body.contactName.trim() : '',
    contactEmail: typeof body.contactEmail === 'string' ? body.contactEmail.trim() : '',
    organization: typeof body.organization === 'string' ? body.organization.trim() : undefined,
    confidentialNotes:
      typeof body.confidentialNotes === 'string' ? body.confidentialNotes.trim() : undefined,
  };

  const validation = validateMandateInput(mandateInput);
  if (!validation.valid) {
    return NextResponse.json(
      { error: 'Please review the highlighted mandate fields.', fieldErrors: validation.errors },
      { status: 400 }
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

  receipt.forwardedToWebhook = await forwardToHostingerWebhook(receipt);

  return NextResponse.json({ receipt }, { status: 201 });
}
