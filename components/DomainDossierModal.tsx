'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import { CheckCircle2, ShieldCheck, X } from 'lucide-react';
import {
  calculateEscrowBreakdown,
  DomainAsset,
  FeeSplit,
  formatUsd,
  validateOfferInput,
} from '@/lib/domain-catalog';
import { InquiryReceipt } from '@/lib/inquiry-store';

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
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<InquiryReceipt | null>(null);

  useEffect(() => {
    closeBtnRef.current?.focus();
  }, []);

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
    } catch {
      setSubmitError('Network interruption while contacting the acquisition desk.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#051411]/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="dossier-domain-title"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-sm border border-[#D8D1C4] bg-[#FAF9F5] text-[#081E1A] shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E2DDD2] bg-[#081E1A] px-6 py-5 text-[#FAF9F5]">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#B9D0CA]">
              {isClosed
                ? `Closed Precedent · ${domain.category}`
                : `Principal Inventory · 0% Buyer Fee`}
            </p>
            <h2
              id="dossier-domain-title"
              className="mt-1 font-mono text-2xl font-semibold text-[#FAF9F5]"
            >
              {domain.name}
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close asset dossier"
            className="rounded-sm border border-[#27534B] p-2 text-[#B9D0CA] transition-colors hover:border-[#F2B8AB] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 p-6">
          <div className="grid grid-cols-2 gap-4 border-b border-[#E2DDD2] pb-5 sm:grid-cols-4">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#52605C]">
                {isClosed ? 'Settlement Value' : 'Direct Buy-Now'}
              </div>
              <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#081E1A]">
                {formatUsd(domain.askingPriceUsd)}
              </div>
            </div>
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#52605C]">
                WHOIS Age
              </div>
              <div className="mt-1 font-mono text-sm font-medium text-[#081E1A]">
                Est. {domain.registeredYear} ({2026 - domain.registeredYear} yrs)
              </div>
            </div>
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#52605C]">
                Target Stage
              </div>
              <div className="mt-1 font-mono text-sm font-medium text-[#081E1A]">
                {domain.buyerStageFit ?? 'Growth / Rebrand'}
              </div>
            </div>
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#52605C]">
                Transfer SLA
              </div>
              <div className="mt-1 font-mono text-sm font-medium text-[#17784F]">
                {domain.transferReady ? '24–48h EPP Push' : `Closed ${domain.closedDate ?? ''}`}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
            <div className="space-y-4 md:col-span-7">
              <p className="text-sm leading-relaxed text-[#2A3A36]">{domain.summary}</p>
              <div>
                <h3 className="font-mono text-xs uppercase tracking-wider text-[#52605C]">
                  Strategic Positioning &amp; Fit
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm text-[#2A3A36]">
                  {domain.useCases.map((useCase) => (
                    <li key={useCase} className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-[#17784F]" />
                      <span>{useCase}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-sm border border-[#E2DDD2] bg-[#F3EFE6] p-5 font-mono text-xs md:col-span-5">
              <div className="text-[11px] uppercase tracking-wider text-[#52605C]">
                Custody &amp; Title Summary
              </div>
              <dl className="mt-3 space-y-2.5">
                <div className="flex justify-between gap-2">
                  <dt className="text-[#52605C]">Registrar</dt>
                  <dd className="font-medium text-[#081E1A]">{domain.registrar}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#52605C]">Escrow Agent</dt>
                  <dd className="font-medium text-[#081E1A]">Escrow.com</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#52605C]">Buyer Markup</dt>
                  <dd className="font-medium text-[#17784F]">0% Direct</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#52605C]">Transfer Mode</dt>
                  <dd className="font-medium text-[#081E1A]">
                    {isClosed ? 'Completed' : 'EPP / Account Push'}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {isClosed ? (
            <div className="rounded-sm border border-[#D8D1C4] bg-white p-5">
              <p className="font-display text-xl text-[#081E1A]">
                Completed Acquisition Precedent
              </p>
              <p className="mt-1.5 text-sm text-[#43524E]">
                This asset has transferred via dual-control escrow. Our Strategy &amp; Procurement desk can trace and negotiate an equivalent name for your category.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onAcquireSimilar(domain.name)}
                  className="rounded-sm bg-[#CC3B23] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#A32D18]"
                >
                  Commission Stealth Procurement
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-sm border border-[#D8D1C4] px-5 py-2.5 text-sm font-medium text-[#081E1A] hover:bg-[#F3EFE6]"
                >
                  Return to Portfolio
                </button>
              </div>
            </div>
          ) : receipt ? (
            <div
              data-testid="offer-confirmation"
              className="rounded-sm border border-[#17784F] bg-white p-6"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#17784F]" />
                <div className="flex-1">
                  <p className="font-mono text-xs uppercase tracking-wider text-[#17784F]">
                    Direct Offer Logged · 0% Buyer Markup
                  </p>
                  <h3 className="mt-1 font-display text-2xl text-[#081E1A]">
                    Reference {receipt.referenceId}
                  </h3>
                  <p className="mt-2 text-sm text-[#43524E]">
                    Your offer of{' '}
                    <span className="font-mono font-semibold text-[#081E1A]">
                      {formatUsd(receipt.offerAmountUsd ?? parsedAmount)}
                    </span>{' '}
                    for <span className="font-mono font-semibold">{receipt.domainName}</span> is
                    logged for immediate owner review and escrow setup. Status updated to{' '}
                    <span className="font-mono font-medium text-[#8F6210]">Offer Pending</span>.
                  </p>

                  {receipt.escrowBreakdown && (
                    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#E2DDD2] pt-3 font-mono text-xs tabular-nums text-[#2A3A36]">
                      <div>Escrow Fee: {formatUsd(receipt.escrowBreakdown.escrowFeeUsd)}</div>
                      <div>Buyer Wire Total: {formatUsd(receipt.escrowBreakdown.buyerTotalUsd)}</div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-5 rounded-sm bg-[#081E1A] px-5 py-2.5 text-sm font-medium text-[#FAF9F5] hover:bg-[#183C36]"
                  >
                    Return to Portfolio
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="space-y-5 rounded-sm border border-[#D8D1C4] bg-white p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2DDD2] pb-3">
                <h3 className="font-display text-xl text-[#081E1A]">
                  Acquire Direct or Submit Escrow Offer
                </h3>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-[#52605C]">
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
                  className="rounded-sm border border-[#B42318] bg-[#F9E1DB] px-4 py-2.5 text-sm text-[#B42318]"
                >
                  {submitError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="offer-amount"
                    className="block font-mono text-xs uppercase tracking-wider text-[#43524E]"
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
                    className="mt-1.5 h-11 w-full rounded-sm border border-[#D8D1C4] bg-[#FAF9F5] px-3 font-mono text-sm tabular-nums text-[#081E1A] focus:border-[#081E1A] focus:outline-none"
                  />
                  {fieldErrors.offerAmountUsd && (
                    <p className="mt-1 text-xs text-[#B42318]">{fieldErrors.offerAmountUsd}</p>
                  )}
                </div>

                <div>
                  <span className="block font-mono text-xs uppercase tracking-wider text-[#43524E]">
                    Escrow Fee Allocation
                  </span>
                  <div className="mt-1.5 grid h-11 grid-cols-3 gap-1 rounded-sm border border-[#D8D1C4] bg-[#FAF9F5] p-1">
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
                        className={`rounded-sm text-xs font-medium transition-colors ${
                          feeSplit === opt.value
                            ? 'bg-[#081E1A] text-white'
                            : 'text-[#43524E] hover:bg-[#E2DDD2]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-sm border border-[#E2DDD2] bg-[#F3EFE6] p-4 sm:grid-cols-4">
                <div>
                  <div className="font-mono text-[11px] text-[#52605C]">Escrow Fee</div>
                  <div className="mt-0.5 font-mono text-sm font-medium tabular-nums text-[#081E1A]">
                    {formatUsd(escrow.escrowFeeUsd)}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[11px] text-[#52605C]">Buyer Escrow Share</div>
                  <div className="mt-0.5 font-mono text-sm font-medium tabular-nums text-[#081E1A]">
                    {formatUsd(escrow.buyerFeeUsd)}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[11px] text-[#52605C]">Buyer Commission</div>
                  <div className="mt-0.5 font-mono text-sm font-medium tabular-nums text-[#17784F]">
                    $0 (0%)
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[11px] text-[#52605C]">Buyer Wire Total</div>
                  <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#081E1A]">
                    {formatUsd(escrow.buyerTotalUsd)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="offer-buyer-name"
                    className="block font-mono text-xs uppercase tracking-wider text-[#43524E]"
                  >
                    Principal or Counsel Name
                  </label>
                  <input
                    ref={buyerNameRef}
                    id="offer-buyer-name"
                    type="text"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="Jordan Mercer"
                    className="mt-1.5 h-11 w-full rounded-sm border border-[#D8D1C4] bg-[#FAF9F5] px-3 text-sm text-[#081E1A] focus:border-[#081E1A] focus:outline-none"
                  />
                  {fieldErrors.buyerName && (
                    <p className="mt-1 text-xs text-[#B42318]">{fieldErrors.buyerName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="offer-buyer-email"
                    className="block font-mono text-xs uppercase tracking-wider text-[#43524E]"
                  >
                    Corporate Email
                  </label>
                  <input
                    id="offer-buyer-email"
                    type="email"
                    value={buyerEmail}
                    onChange={(e) => setBuyerEmail(e.target.value)}
                    placeholder="jordan@company.com"
                    className="mt-1.5 h-11 w-full rounded-sm border border-[#D8D1C4] bg-[#FAF9F5] px-3 text-sm text-[#081E1A] focus:border-[#081E1A] focus:outline-none"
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
                    className="block font-mono text-xs uppercase tracking-wider text-[#43524E]"
                  >
                    Organization (Optional / Confidential)
                  </label>
                  <input
                    id="offer-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Confidential Holding Co."
                    className="mt-1.5 h-11 w-full rounded-sm border border-[#D8D1C4] bg-[#FAF9F5] px-3 text-sm text-[#081E1A] focus:border-[#081E1A] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="offer-notes"
                    className="block font-mono text-xs uppercase tracking-wider text-[#43524E]"
                  >
                    Preferred Registrar / Terms (Optional)
                  </label>
                  <input
                    id="offer-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Cloudflare push or Escrow.com wire"
                    className="mt-1.5 h-11 w-full rounded-sm border border-[#D8D1C4] bg-[#FAF9F5] px-3 text-sm text-[#081E1A] focus:border-[#081E1A] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <p className="text-xs text-[#52605C]">
                  {escrow.feeRateLabel} · Escrow funds only after transfer confirmation.
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center rounded-sm bg-[#CC3B23] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#A32D18] disabled:opacity-60"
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
