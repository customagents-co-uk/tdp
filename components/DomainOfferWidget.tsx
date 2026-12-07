'use client';

import { FormEvent, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  calculateEscrowBreakdown,
  DomainAsset,
  FeeSplit,
  formatUsd,
  validateOfferInput,
} from '@/lib/domain-catalog';
import { InquiryReceipt } from '@/lib/inquiry-store';
import { trackAnalyticsEvent } from '@/lib/analytics';

interface DomainOfferWidgetProps {
  domain: DomainAsset;
}

export default function DomainOfferWidget({ domain }: DomainOfferWidgetProps) {
  const [statusOverride, setStatusOverride] = useState(domain.status);
  const [offerAmountText, setOfferAmountText] = useState(String(domain.askingPriceUsd));
  const [feeSplit, setFeeSplit] = useState<FeeSplit>('split');
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [company, setCompany] = useState('');
  const [notes, setNotes] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formStarted, setFormStarted] = useState(false);
  const [receipt, setReceipt] = useState<InquiryReceipt | null>(null);

  const isClosed = statusOverride === 'Closed';
  const parsedAmount = Number(offerAmountText.replace(/[^0-9.]/g, '')) || 0;
  const escrow = calculateEscrowBreakdown(parsedAmount, feeSplit);

  const markFormStarted = () => {
    if (!formStarted) {
      setFormStarted(true);
      trackAnalyticsEvent('form_start', {
        form_id: 'domain_dossier_offer',
        asset_slug: domain.id,
        domain_tld: domain.tld,
      });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const validation = validateOfferInput({
      domainId: domain.id,
      domainName: domain.name,
      offerAmountUsd: parsedAmount,
      feeSplit,
      buyerName,
      buyerEmail,
      company,
      notes,
    });

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'offer',
          domainId: domain.id,
          domainName: domain.name,
          offerAmountUsd: parsedAmount,
          feeSplit,
          buyerName,
          buyerEmail,
          company,
          notes,
          website: honeypot,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setSubmitError(data.error || 'Unable to log offer. Please check highlighted fields.');
        setSubmitting(false);
        return;
      }

      setReceipt(data.receipt);
      setStatusOverride('Offer Pending');
      trackAnalyticsEvent('form_submit', {
        form_id: 'domain_dossier_offer',
        asset_slug: domain.id,
        domain_tld: domain.tld,
        fee_split: feeSplit,
      });
      trackAnalyticsEvent('domain_enquiry', {
        asset_slug: domain.id,
        domain_tld: domain.tld,
        domain_category: domain.category,
        offer_tier: parsedAmount >= 100000 ? 'six_figure' : 'five_figure',
      });
      trackAnalyticsEvent('generate_lead', {
        lead_type: 'direct_offer',
        asset_slug: domain.id,
        domain_tld: domain.tld,
      });
    } catch {
      setSubmitError('Network interruption while reaching the acquisition desk.');
    } finally {
      setSubmitting(false);
    }
  };

  if (isClosed) {
    return (
      <div className="border border-[#C6C6BE] bg-white p-6">
        <p className="font-mono text-xs uppercase tracking-wider text-[#55635F]">
          Precedent Closed {domain.closedDate ?? ''}
        </p>
        <h2 className="mt-2 font-display text-2xl text-[#081E1A]">
          Acquire a comparable domain under NDA
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#3F4E4A]">
          This asset has settled and transferred via dual-control escrow. Our procurement desk can trace and negotiate an equivalent name for your category.
        </p>
        <a
          href={`/?q=${encodeURIComponent(domain.category)}#mandate`}
          className="mt-5 inline-flex bg-[#CC3B23] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#A32D18]"
        >
          Commission Stealth Procurement
        </a>
      </div>
    );
  }

  if (receipt) {
    return (
      <div
        data-testid="domain-page-offer-confirmation"
        className="border border-[#146C46] bg-white p-6"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#146C46]" />
          <div className="flex-1">
            <p className="font-mono text-xs uppercase tracking-wider text-[#146C46]">
              Direct Offer Logged · 0% Buyer Markup
            </p>
            <h2 className="mt-1 font-display text-2xl text-[#081E1A]">
              Reference {receipt.referenceId}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#3F4E4A]">
              Your offer of{' '}
              <span className="font-mono font-semibold text-[#081E1A]">
                {formatUsd(receipt.offerAmountUsd ?? parsedAmount)}
              </span>{' '}
              for <span className="font-mono font-semibold">{domain.name}</span> is registered for
              immediate review and Escrow.com onboarding.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 border border-[#C6C6BE] bg-white p-6"
      noValidate
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D4D4CD] pb-3.5">
        <h2 className="font-display text-2xl text-[#081E1A]">
          Acquire {domain.name} Direct
        </h2>
        <span className="font-mono text-xs text-[#146C46]">
          Floor {formatUsd(domain.floorOfferUsd)} · 0% Buyer Fee
        </span>
      </div>

      {submitError && (
        <div
          role="alert"
          className="border border-[#B42318] bg-[#F9E1DB] px-4 py-2.5 text-sm text-[#B42318]"
        >
          {submitError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="dossier-offer-amount"
            className="block text-[13px] font-medium text-[#22302C]"
          >
            Offer Amount (USD)
          </label>
          <input
            id="dossier-offer-amount"
            type="number"
            min={1000}
            step={500}
            value={offerAmountText}
            onFocus={markFormStarted}
            onChange={(e) => setOfferAmountText(e.target.value)}
            className="mt-1.5 h-11 w-full border border-[#C6C6BE] bg-[#F5F5F2] px-3 font-mono text-sm tabular-nums text-[#081E1A] transition-colors focus:border-[#081E1A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#081E1A]/15"
          />
          {fieldErrors.offerAmountUsd && (
            <p className="mt-1 text-xs text-[#B42318]">{fieldErrors.offerAmountUsd}</p>
          )}
        </div>

        <div>
          <span className="block text-[13px] font-medium text-[#22302C]">
            Escrow Fee Allocation
          </span>
          <div className="mt-1.5 grid h-11 grid-cols-[1.35fr_1fr_1fr] gap-1 border border-[#C6C6BE] bg-[#F5F5F2] p-1">
            {(
              [
                { value: 'split', label: '50/50 Split' },
                { value: 'buyer', label: 'Buyer' },
                { value: 'seller', label: 'Seller' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                aria-pressed={feeSplit === opt.value}
                onClick={() => setFeeSplit(opt.value)}
                className={`whitespace-nowrap px-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#081E1A]/30 ${
                  feeSplit === opt.value
                    ? 'bg-[#081E1A] text-white'
                    : 'text-[#3F4E4A] hover:bg-[#E4E4DE]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 border border-[#D4D4CD] bg-[#EBEBE6] p-4 sm:grid-cols-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-wider text-[#55635F]">Escrow Fee</div>
          <div className="mt-0.5 font-mono text-sm font-medium tabular-nums text-[#081E1A]">
            {formatUsd(escrow.escrowFeeUsd)}
          </div>
        </div>
        <div>
          <div className="font-mono text-[11px] uppercase tracking-wider text-[#55635F]">Buyer Share</div>
          <div className="mt-0.5 font-mono text-sm font-medium tabular-nums text-[#081E1A]">
            {formatUsd(escrow.buyerFeeUsd)}
          </div>
        </div>
        <div>
          <div className="font-mono text-[11px] uppercase tracking-wider text-[#55635F]">Buyer Fee</div>
          <div className="mt-0.5 font-mono text-sm font-medium text-[#146C46]">$0 (0%)</div>
        </div>
        <div>
          <div className="font-mono text-[11px] uppercase tracking-wider text-[#55635F]">Buyer Total</div>
          <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#081E1A]">
            {formatUsd(escrow.buyerTotalUsd)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="dossier-buyer-name"
            className="block text-[13px] font-medium text-[#22302C]"
          >
            Principal or Counsel Name
          </label>
          <input
            id="dossier-buyer-name"
            type="text"
            maxLength={120}
            value={buyerName}
            onFocus={markFormStarted}
            onChange={(e) => setBuyerName(e.target.value)}
            placeholder="Jordan Mercer"
            className="mt-1.5 h-11 w-full border border-[#C6C6BE] bg-[#F5F5F2] px-3 text-sm text-[#081E1A] transition-colors focus:border-[#081E1A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#081E1A]/15"
          />
          {fieldErrors.buyerName && (
            <p className="mt-1 text-xs text-[#B42318]">{fieldErrors.buyerName}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="dossier-buyer-email"
            className="block text-[13px] font-medium text-[#22302C]"
          >
            Corporate Email
          </label>
          <input
            id="dossier-buyer-email"
            type="email"
            maxLength={254}
            value={buyerEmail}
            onFocus={markFormStarted}
            onChange={(e) => setBuyerEmail(e.target.value)}
            placeholder="jordan@company.com"
            className="mt-1.5 h-11 w-full border border-[#C6C6BE] bg-[#F5F5F2] px-3 text-sm text-[#081E1A] transition-colors focus:border-[#081E1A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#081E1A]/15"
          />
          {fieldErrors.buyerEmail && (
            <p className="mt-1 text-xs text-[#B42318]">{fieldErrors.buyerEmail}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="dossier-company"
            className="block text-[13px] font-medium text-[#22302C]"
          >
            Organization <span className="text-[#55635F]">(optional)</span>
          </label>
          <input
            id="dossier-company"
            type="text"
            maxLength={160}
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Confidential Holding Co."
            className="mt-1.5 h-11 w-full border border-[#C6C6BE] bg-[#F5F5F2] px-3 text-sm text-[#081E1A] transition-colors focus:border-[#081E1A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#081E1A]/15"
          />
        </div>
        <div>
          <label
            htmlFor="dossier-notes"
            className="block text-[13px] font-medium text-[#22302C]"
          >
            Registrar / Notes <span className="text-[#55635F]">(optional)</span>
          </label>
          <input
            id="dossier-notes"
            type="text"
            maxLength={1000}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Cloudflare push"
            className="mt-1.5 h-11 w-full border border-[#C6C6BE] bg-[#F5F5F2] px-3 text-sm text-[#081E1A] transition-colors focus:border-[#081E1A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#081E1A]/15"
          />
        </div>
      </div>

      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="text-xs text-[#55635F]">
          Escrow.com dual-control transfer · Funds disburse after live DNS verification.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-11 items-center justify-center bg-[#CC3B23] px-6 text-sm font-medium text-white transition-colors hover:bg-[#A32D18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CC3B23]/40 disabled:opacity-60"
        >
          {submitting ? 'Logging Offer...' : 'Submit Direct Escrow Offer'}
        </button>
      </div>
    </form>
  );
}
