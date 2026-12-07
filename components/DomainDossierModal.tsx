'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, ShieldCheck, X } from 'lucide-react';
import {
  calculateEscrowBreakdown,
  DomainAsset,
  FeeSplit,
  formatUsd,
  validateOfferInput,
} from '@/lib/domain-catalog';
import { InquiryReceipt } from '@/lib/inquiry-store';
import { trackAnalyticsEvent } from '@/lib/analytics';

interface DomainDossierModalProps {
  domain: DomainAsset | null;
  onClose: () => void;
  onOfferSubmitted: (domainId: string, receipt: InquiryReceipt) => void;
  onAcquireSimilar: (domainName: string) => void;
}

export default function DomainDossierModal({
  domain,
  onClose,
  onOfferSubmitted,
  onAcquireSimilar,
}: DomainDossierModalProps) {
  useEffect(() => {
    if (!domain) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [domain, onClose]);

  if (!domain) return null;

  return (
    <DomainDossierModalContent
      key={domain.id}
      domain={domain}
      onClose={onClose}
      onOfferSubmitted={onOfferSubmitted}
      onAcquireSimilar={onAcquireSimilar}
    />
  );
}

function DomainDossierModalContent({
  domain,
  onClose,
  onOfferSubmitted,
  onAcquireSimilar,
}: {
  domain: DomainAsset;
  onClose: () => void;
  onOfferSubmitted: (domainId: string, receipt: InquiryReceipt) => void;
  onAcquireSimilar: (domainName: string) => void;
}) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const buyerNameRef = useRef<HTMLInputElement | null>(null);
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

  useEffect(() => {
    closeBtnRef.current?.focus();
  }, []);

  const markFormStarted = () => {
    if (!formStarted) {
      setFormStarted(true);
      trackAnalyticsEvent('form_start', {
        form_id: 'modal_domain_offer',
        asset_slug: domain.id,
        domain_tld: domain.tld,
      });
    }
  };

  const isClosed = domain.status === 'Closed';
  const parsedAmount = Number(offerAmountText.replace(/[^0-9.]/g, '')) || 0;
  const escrow = calculateEscrowBreakdown(parsedAmount, feeSplit);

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
        setSubmitError(data.error || 'Unable to register offer. Please verify fields.');
        setSubmitting(false);
        return;
      }

      setReceipt(data.receipt);
      onOfferSubmitted(domain.id, data.receipt);
      trackAnalyticsEvent('form_submit', {
        form_id: 'modal_domain_offer',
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
      setSubmitError('Network interruption while contacting the acquisition desk.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#051210]/80 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="dossier-domain-title"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-[#C6C6BE] bg-[#F5F5F2] text-[#081E1A] shadow-xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#D4D4CD] bg-[#081E1A] px-6 py-5 text-[#F5F5F2]">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C2D4CF]">
              {isClosed
                ? `Closed Precedent · ${domain.category}`
                : `Principal Inventory · 0% Buyer Fee`}
            </p>
            <h2
              id="dossier-domain-title"
              className="mt-1 font-mono text-2xl font-semibold text-white"
            >
              {domain.name}
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close asset dossier"
            className="inline-flex h-11 w-11 items-center justify-center border border-[#27534B] text-[#C2D4CF] transition-colors hover:border-[#F2B8AB] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 p-6">
          <div className="grid grid-cols-2 gap-4 border-b border-[#D4D4CD] pb-5 sm:grid-cols-4">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#55635F]">
                {isClosed ? 'Settlement Value' : 'Direct Buy-Now'}
              </div>
              <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#081E1A]">
                {formatUsd(domain.askingPriceUsd)}
              </div>
            </div>
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#55635F]">
                WHOIS Age
              </div>
              <div className="mt-1 font-mono text-sm font-medium text-[#081E1A]">
                Est. {domain.registeredYear} ({2026 - domain.registeredYear} yrs)
              </div>
            </div>
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#55635F]">
                Target Stage
              </div>
              <div className="mt-1 font-mono text-sm font-medium text-[#081E1A]">
                {domain.buyerStageFit ?? 'Growth / Rebrand'}
              </div>
            </div>
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#55635F]">
                Transfer SLA
              </div>
              <div className="mt-1 font-mono text-sm font-medium text-[#146C46]">
                {domain.transferReady ? '24–48h EPP Push' : `Closed ${domain.closedDate ?? ''}`}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
            <div className="space-y-4 md:col-span-7">
              <p className="text-sm leading-relaxed text-[#22302C]">{domain.summary}</p>
              <div>
                <h3 className="font-mono text-xs uppercase tracking-wider text-[#55635F]">
                  Strategic Positioning &amp; Fit
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm text-[#22302C]">
                  {domain.useCases.map((useCase) => (
                    <li key={useCase} className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-[#146C46]" />
                      <span>{useCase}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-col justify-between border border-[#D4D4CD] bg-[#EBEBE6] p-5 font-mono text-xs md:col-span-5">
              <div className="text-[11px] uppercase tracking-wider text-[#55635F]">
                Custody &amp; Title Summary
              </div>
              <dl className="mt-3 space-y-2.5">
                <div className="flex justify-between gap-2">
                  <dt className="text-[#55635F]">Registrar</dt>
                  <dd className="font-medium text-[#081E1A]">{domain.registrar}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#55635F]">Escrow Agent</dt>
                  <dd className="font-medium text-[#081E1A]">Escrow.com</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#55635F]">Buyer Markup</dt>
                  <dd className="font-medium text-[#146C46]">0% Direct</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#55635F]">Transfer Mode</dt>
                  <dd className="font-medium text-[#081E1A]">
                    {isClosed ? 'Completed' : 'EPP / Account Push'}
                  </dd>
                </div>
              </dl>
              <div className="mt-4 border-t border-[#D4D4CD] pt-3">
                <Link
                  href={`/domains/${domain.id}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-1 whitespace-nowrap font-mono text-[11px] font-medium text-[#081E1A] underline decoration-[#C6C6BE] underline-offset-4 transition-colors hover:text-[#CC3B23] hover:decoration-[#CC3B23] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#081E1A]/30"
                >
                  <span>View full asset dossier</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>

          {isClosed ? (
            <div className="border border-[#C6C6BE] bg-white p-5">
              <p className="font-display text-xl text-[#081E1A]">
                Completed Acquisition Precedent
              </p>
              <p className="mt-1.5 text-sm text-[#3F4E4A]">
                This asset has transferred via dual-control escrow. Our Strategy &amp; Procurement desk can trace and negotiate an equivalent name for your category.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onAcquireSimilar(domain.name)}
                  className="bg-[#CC3B23] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#A32D18]"
                >
                  Commission Stealth Procurement
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="border border-[#C6C6BE] px-5 py-2.5 text-sm font-medium text-[#081E1A] hover:bg-[#EBEBE6]"
                >
                  Return to Portfolio
                </button>
              </div>
            </div>
          ) : receipt ? (
            <div
              data-testid="offer-confirmation"
              className="border border-[#146C46] bg-white p-6"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#146C46]" />
                <div className="flex-1">
                  <p className="font-mono text-xs uppercase tracking-wider text-[#146C46]">
                    Direct Offer Logged · 0% Buyer Markup
                  </p>
                  <h3 className="mt-1 font-display text-2xl text-[#081E1A]">
                    Reference {receipt.referenceId}
                  </h3>
                  <p className="mt-2 text-sm text-[#3F4E4A]">
                    Your offer of{' '}
                    <span className="font-mono font-semibold text-[#081E1A]">
                      {formatUsd(receipt.offerAmountUsd ?? parsedAmount)}
                    </span>{' '}
                    for <span className="font-mono font-semibold">{receipt.domainName}</span> is
                    logged for immediate owner review and escrow setup. Status updated to{' '}
                    <span className="font-mono font-medium text-[#8F6210]">Offer Pending</span>.
                  </p>

                  {receipt.escrowBreakdown && (
                    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#D4D4CD] pt-3 font-mono text-xs tabular-nums text-[#22302C]">
                      <div>Escrow Fee: {formatUsd(receipt.escrowBreakdown.escrowFeeUsd)}</div>
                      <div>Buyer Wire Total: {formatUsd(receipt.escrowBreakdown.buyerTotalUsd)}</div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-5 bg-[#081E1A] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1A3F38]"
                  >
                    Return to Portfolio
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="space-y-5 border border-[#C6C6BE] bg-white p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D4D4CD] pb-3">
                <h3 className="font-display text-xl text-[#081E1A]">
                  Acquire Direct or Submit Escrow Offer
                </h3>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-[#55635F]">
                    Floor: {formatUsd(domain.floorOfferUsd)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setOfferAmountText(String(domain.askingPriceUsd));
                      buyerNameRef.current?.focus();
                    }}
                    className="font-mono text-xs font-medium text-[#CC3B23] underline-offset-2 hover:underline"
                  >
                    Match Buy-Now ({formatUsd(domain.askingPriceUsd)})
                  </button>
                </div>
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
                    htmlFor="offer-amount"
                    className="block text-[13px] font-medium text-[#22302C]"
                  >
                    Offer Amount (USD · 0% Buyer Fee)
                  </label>
                  <input
                    id="offer-amount"
                    type="number"
                    min={1000}
                    step={500}
                    value={offerAmountText}
                    onChange={(e) => setOfferAmountText(e.target.value)}
                    className="mt-1.5 h-11 w-full border border-[#C6C6BE] bg-[#F5F5F2] px-3 font-mono text-sm tabular-nums text-[#081E1A] transition-colors focus:border-[#081E1A] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#081E1A]/15"
                  />
                  {fieldErrors.offerAmountUsd && (
                    <p className="mt-1 text-xs text-[#B42318]">{fieldErrors.offerAmountUsd}</p>
                  )}
                </div>

                <div>
                  <span className="block text-[13px] font-medium text-[#22302C]">
                    Escrow Fee Allocation
                  </span>
                  <div className="mt-1.5 grid h-11 grid-cols-3 gap-1 border border-[#C6C6BE] bg-[#F5F5F2] p-1">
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
                        className={`text-xs font-medium transition-colors ${
                          feeSplit === opt.value
                            ? 'bg-[#081E1A] text-white'
                            : 'text-[#3F4E4A] hover:bg-[#D4D4CD]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 border border-[#D4D4CD] bg-[#EBEBE6] p-4 sm:grid-cols-4">
                <div>
                  <div className="font-mono text-[11px] text-[#55635F]">Escrow Fee</div>
                  <div className="mt-0.5 font-mono text-sm font-medium tabular-nums text-[#081E1A]">
                    {formatUsd(escrow.escrowFeeUsd)}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[11px] text-[#55635F]">Buyer Escrow Share</div>
                  <div className="mt-0.5 font-mono text-sm font-medium tabular-nums text-[#081E1A]">
                    {formatUsd(escrow.buyerFeeUsd)}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[11px] text-[#55635F]">Buyer Commission</div>
                  <div className="mt-0.5 font-mono text-sm font-medium tabular-nums text-[#146C46]">
                    $0 (0%)
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[11px] text-[#55635F]">Buyer Wire Total</div>
                  <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#081E1A]">
                    {formatUsd(escrow.buyerTotalUsd)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="offer-buyer-name"
                    className="block text-[13px] font-medium text-[#22302C]"
                  >
                    Principal or Counsel Name
                  </label>
                  <input
                    ref={buyerNameRef}
                    id="offer-buyer-name"
                    type="text"
                    maxLength={120}
                    value={buyerName}
                    onFocus={markFormStarted}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="Jordan Mercer"
                    className="mt-1.5 h-11 w-full border border-[#C6C6BE] bg-[#F5F5F2] px-3 text-sm text-[#081E1A] transition-colors focus:border-[#081E1A] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#081E1A]/15"
                  />
                  {fieldErrors.buyerName && (
                    <p className="mt-1 text-xs text-[#B42318]">{fieldErrors.buyerName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="offer-buyer-email"
                    className="block text-[13px] font-medium text-[#22302C]"
                  >
                    Corporate Email
                  </label>
                  <input
                    id="offer-buyer-email"
                    type="email"
                    maxLength={254}
                    value={buyerEmail}
                    onChange={(e) => setBuyerEmail(e.target.value)}
                    placeholder="jordan@company.com"
                    className="mt-1.5 h-11 w-full border border-[#C6C6BE] bg-[#F5F5F2] px-3 text-sm text-[#081E1A] transition-colors focus:border-[#081E1A] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#081E1A]/15"
                  />
                  {fieldErrors.buyerEmail && (
                    <p className="mt-1 text-xs text-[#B42318]">{fieldErrors.buyerEmail}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="offer-company"
                    className="block text-[13px] font-medium text-[#22302C]"
                  >
                    Organization (Optional / Confidential)
                  </label>
                  <input
                    id="offer-company"
                    type="text"
                    maxLength={160}
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Confidential Holding Co."
                    className="mt-1.5 h-11 w-full border border-[#C6C6BE] bg-[#F5F5F2] px-3 text-sm text-[#081E1A] transition-colors focus:border-[#081E1A] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#081E1A]/15"
                  />
                </div>
                <div>
                  <label
                    htmlFor="offer-notes"
                    className="block text-[13px] font-medium text-[#22302C]"
                  >
                    Preferred Registrar / Terms (Optional)
                  </label>
                  <input
                    id="offer-notes"
                    type="text"
                    maxLength={1000}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Cloudflare push or Escrow.com wire"
                    className="mt-1.5 h-11 w-full border border-[#C6C6BE] bg-[#F5F5F2] px-3 text-sm text-[#081E1A] transition-colors focus:border-[#081E1A] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#081E1A]/15"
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

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <p className="text-xs text-[#55635F]">
                  {escrow.feeRateLabel} · Escrow funds only after transfer confirmation.
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center bg-[#CC3B23] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#A32D18] disabled:opacity-60"
                >
                  {submitting ? 'Logging Offer...' : 'Lock Direct Offer in Escrow'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
