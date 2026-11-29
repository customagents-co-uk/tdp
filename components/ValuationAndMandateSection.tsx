'use client';

import { FormEvent, useState } from 'react';
import { ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import {
  DomainAsset,
  EngagementType,
  estimateDomainValuation,
  formatUsd,
  validateMandateInput,
} from '@/lib/domain-catalog';
import { InquiryReceipt } from '@/lib/inquiry-store';

export interface MandateSeed {
  version: number;
  mandateType: EngagementType;
  targetDomain: string;
  budgetRange?: string;
}

interface ValuationAndMandateSectionProps {
  domains: DomainAsset[];
  mandateSeed: MandateSeed;
  onInspectDomain: (domain: DomainAsset) => void;
  onProcureEvaluatedDomain: (domainName: string) => void;
}

const BUDGET_RANGES = [
  '$5,000 – $15,000',
  '$15,000 – $50,000',
  '$50,000 – $125,000',
  '$125,000+',
];

const APPRAISAL_PRESETS = ['clearing.com', 'foundry.ai', 'vaults.pro'];

export default function ValuationAndMandateSection({
  domains,
  mandateSeed,
  onInspectDomain,
  onProcureEvaluatedDomain,
}: ValuationAndMandateSectionProps) {
  const [evalInput, setEvalInput] = useState('foundry.ai');
  const [monthlySearches, setMonthlySearches] = useState('12000');

  const parsedSearchVolume = Number(monthlySearches.replace(/[^0-9]/g, '')) || 0;
  const estimate = estimateDomainValuation(evalInput, parsedSearchVolume);
  const ownedMatch = estimate
    ? domains.find(
        (d) =>
          d.name.toLowerCase() === estimate.normalizedDomain.toLowerCase() &&
          d.status !== 'Closed'
      )
    : undefined;

  return (
    <section className="bg-[#F3EFE6] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Pre-Acquisition Benchmark */}
          <div
            id="valuation"
            className="flex flex-col justify-between rounded-sm border border-[#E2DDD2] bg-white p-6 sm:p-8 lg:col-span-5"
          >
            <div>
              <div className="border-b border-[#EFEAE0] pb-5">
                <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#CC3B23]">
                  04 · Pre-Outreach Appraisal
                </p>
                <h2 className="mt-2 font-display text-3xl font-normal text-[#081E1A]">
                  Acquisition Benchmark
                </h2>
                <p className="mt-1.5 text-sm text-[#52605C]">
                  Sanity-check asking prices or set an NDA opening anchor before approaching a seller.
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="text-xs text-[#52605C]">Presets:</span>
                {APPRAISAL_PRESETS.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setEvalInput(sample)}
                    className={`rounded-sm border px-2.5 py-1 font-mono text-xs transition-colors ${
                      evalInput.trim().toLowerCase() === sample
                        ? 'border-[#081E1A] bg-[#081E1A] text-white'
                        : 'border-[#D8D1C4] bg-[#FAF9F5] text-[#43524E] hover:border-[#081E1A]'
                    }`}
                  >
                    {sample}
                  </button>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="valuation-domain-input"
                    className="block font-mono text-xs uppercase tracking-wider text-[#43524E]"
                  >
                    Domain Name
                  </label>
                  <input
                    id="valuation-domain-input"
                    type="text"
                    value={evalInput}
                    onChange={(e) => setEvalInput(e.target.value)}
                    placeholder="example.com"
                    className="mt-1.5 h-11 w-full rounded-sm border border-[#D8D1C4] bg-[#FAF9F5] px-3 font-mono text-sm text-[#081E1A] focus:border-[#081E1A] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="valuation-demand-input"
                    className="block font-mono text-xs uppercase tracking-wider text-[#43524E]"
                  >
                    Monthly Demand
                  </label>
                  <input
                    id="valuation-demand-input"
                    type="number"
                    min={0}
                    step={500}
                    value={monthlySearches}
                    onChange={(e) => setMonthlySearches(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-sm border border-[#D8D1C4] bg-[#FAF9F5] px-3 font-mono text-sm tabular-nums text-[#081E1A] focus:border-[#081E1A] focus:outline-none"
                  />
                </div>
              </div>

              {estimate ? (
                <div
                  data-testid="valuation-result"
                  className="mt-6 rounded-sm border border-[#E2DDD2] bg-[#FAF9F5] p-5"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2DDD2] pb-3">
                    <span className="font-mono text-base font-semibold text-[#081E1A]">
                      {estimate.normalizedDomain}
                    </span>
                    <span className="font-mono text-xs text-[#52605C]">
                      {estimate.tierLabel}
                    </span>
                  </div>

                  {ownedMatch ? (
                    <div className="mt-4 space-y-3">
                      <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#17784F]">
                        Available Direct in Owned Portfolio · 0% Buyer Fee
                      </p>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="font-mono text-[11px] uppercase text-[#52605C]">
                            Direct Buy-Now
                          </div>
                          <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#081E1A]">
                            {formatUsd(ownedMatch.askingPriceUsd)}
                          </div>
                        </div>
                        <div>
                          <div className="font-mono text-[11px] uppercase text-[#52605C]">
                            Floor Guidance
                          </div>
                          <div className="mt-1 font-mono text-xl font-medium tabular-nums text-[#2A3A36]">
                            {formatUsd(ownedMatch.floorOfferUsd)}
                          </div>
                        </div>
                      </div>
                      <p className="text-xs leading-relaxed text-[#43524E]">
                        {ownedMatch.summary}
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="mt-4 grid grid-cols-3 gap-3">
                        <div>
                          <div className="font-mono text-[11px] uppercase text-[#52605C]">
                            Opening Anchor
                          </div>
                          <div className="mt-1 font-mono text-base font-medium tabular-nums text-[#2A3A36]">
                            {formatUsd(estimate.lowEstimateUsd)}
                          </div>
                        </div>
                        <div>
                          <div className="font-mono text-[11px] uppercase text-[#CC3B23]">
                            Fair Clearing
                          </div>
                          <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#081E1A]">
                            {formatUsd(estimate.midEstimateUsd)}
                          </div>
                        </div>
                        <div>
                          <div className="font-mono text-[11px] uppercase text-[#52605C]">
                            Strategic Cap
                          </div>
                          <div className="mt-1 font-mono text-base font-medium tabular-nums text-[#2A3A36]">
                            {formatUsd(estimate.highEstimateUsd)}
                          </div>
                        </div>
                      </div>

                      <ul className="mt-4 space-y-1.5 border-t border-[#E2DDD2] pt-3.5 text-xs leading-relaxed text-[#43524E]">
                        {estimate.rationalePoints.slice(0, 3).map((point) => (
                          <li key={point}>· {point}</li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              ) : (
                <div className="mt-6 rounded-sm border border-[#E2DDD2] bg-[#FAF9F5] p-5 text-sm text-[#43524E]">
                  Enter a complete domain with extension (for example,{' '}
                  <span className="font-mono">foundry.ai</span> or{' '}
                  <span className="font-mono">clearing.com</span>) to review acquisition range and availability.
                </div>
              )}
            </div>

            <div className="mt-6 border-t border-[#EFEAE0] pt-5">
              {ownedMatch ? (
                <button
                  type="button"
                  onClick={() => onInspectDomain(ownedMatch)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#081E1A] px-4 py-2.5 text-sm font-medium text-[#FAF9F5] transition-colors hover:bg-[#143932]"
                >
                  <span>Inspect &amp; Buy Direct ({formatUsd(ownedMatch.askingPriceUsd)})</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!estimate}
                  onClick={() => {
                    if (!estimate) return;
                    onProcureEvaluatedDomain(estimate.normalizedDomain);
                    const el = document.getElementById('mandate');
                    if (el) {
                      el.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-sm border border-[#081E1A] bg-white px-4 py-2.5 text-sm font-medium text-[#081E1A] transition-colors hover:bg-[#081E1A] hover:text-white disabled:opacity-50"
                >
                  <span>Engage Procurement For This Name</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Right: Engagement & Mandate Desk */}
          <MandateFormCard
            key={mandateSeed.version}
            initialMandateType={mandateSeed.mandateType}
            initialTargetDomain={mandateSeed.targetDomain}
            initialBudgetRange={mandateSeed.budgetRange ?? '$15,000 – $50,000'}
          />
        </div>
      </div>
    </section>
  );
}

function MandateFormCard({
  initialMandateType,
  initialTargetDomain,
  initialBudgetRange,
}: {
  initialMandateType: EngagementType;
  initialTargetDomain: string;
  initialBudgetRange: string;
}) {
  const [mandateType, setMandateType] = useState<EngagementType>(initialMandateType);
  const [targetDomain, setTargetDomain] = useState(initialTargetDomain);
  const [budgetRange, setBudgetRange] = useState(initialBudgetRange);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [confidentialNotes, setConfidentialNotes] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<InquiryReceipt | null>(null);

  const handleMandateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const validation = validateMandateInput({
      mandateType,
      targetDomain,
      budgetRange,
      contactName,
      contactEmail,
      organization,
      confidentialNotes,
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
          type: 'mandate',
          mandateType,
          targetDomain,
          budgetRange,
          contactName,
          contactEmail,
          organization,
          confidentialNotes,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setSubmitError(data.error || 'Unable to log engagement request.');
        setSubmitting(false);
        return;
      }

      setReceipt(data.receipt);
    } catch {
      setSubmitError('Network interruption while reaching the engagement desk.');
    } finally {
      setSubmitting(false);
    }
  };

  const engagementOptions: { id: EngagementType; label: string }[] = [
    { id: 'procurement', label: 'Stealth Procurement' },
    { id: 'strategy', label: 'Strategy Sprint ($3.5k)' },
    { id: 'direct', label: 'Owned Portfolio Buy' },
    { id: 'advisory', label: 'Portfolio Advisory' },
  ];

  return (
    <div
      id="mandate"
      className="flex flex-col rounded-sm border border-[#183C36] bg-[#081E1A] p-6 text-[#FAF9F5] sm:p-8 lg:col-span-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#183C36] pb-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#F2B8AB]">
            Confidential Mandate Desk
          </p>
          <h2 className="mt-2 font-display text-3xl font-normal text-[#FAF9F5]">
            Brief the Acquisition Desk
          </h2>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#B9D0CA]">
          <Lock className="h-4 w-4 text-[#F2B8AB]" />
          <span>Protected by mutual NDA</span>
        </div>
      </div>

      {receipt ? (
        <div
          data-testid="mandate-confirmation"
          className="mt-6 flex-1 rounded-sm border border-[#27534B] bg-[#051411] p-6"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#B9D0CA]" />
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-[#F2B8AB]">
                Engagement Logged · {receipt.status}
              </p>
              <h3 className="mt-1 font-display text-2xl text-[#FAF9F5]">
                Reference {receipt.referenceId}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#DCE8E4]">
                Thank you, {receipt.contactName}. Your{' '}
                <span className="font-mono text-[#FAF9F5]">{receipt.mandateType}</span>{' '}
                engagement for{' '}
                <span className="font-mono text-[#FAF9F5]">{receipt.domainName}</span> is queued
                for direct review. Expect initial strategy or availability feedback within one
                business day.
              </p>
              <button
                type="button"
                onClick={() => {
                  setReceipt(null);
                  setTargetDomain('');
                  setConfidentialNotes('');
                }}
                className="mt-5 rounded-sm border border-[#27534B] px-4 py-2 text-xs font-medium text-[#FAF9F5] hover:border-[#F2B8AB]"
              >
                Submit Another Request
              </button>
            </div>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleMandateSubmit}
          className="mt-6 flex flex-1 flex-col justify-between gap-6"
          noValidate
        >
          <div className="space-y-5">
            {submitError && (
              <div
                role="alert"
                className="rounded-sm border border-[#F2B8AB] bg-[#051411] px-4 py-2.5 text-sm text-[#F2B8AB]"
              >
                {submitError}
              </div>
            )}

            <div>
              <span className="block font-mono text-xs uppercase tracking-wider text-[#B9D0CA]">
                Engagement Pillar
              </span>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {engagementOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={mandateType === opt.id}
                    onClick={() => setMandateType(opt.id)}
                    className={`rounded-sm border px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                      mandateType === opt.id
                        ? 'border-[#CC3B23] bg-[#CC3B23] text-white'
                        : 'border-[#27534B] bg-[#051411] text-[#DCE8E4] hover:border-[#B9D0CA]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="mandate-target-domain"
                  className="block font-mono text-xs uppercase tracking-wider text-[#B9D0CA]"
                >
                  Target Domain, Brief, or Keyword
                </label>
                <input
                  id="mandate-target-domain"
                  type="text"
                  value={targetDomain}
                  onChange={(e) => setTargetDomain(e.target.value)}
                  placeholder="e.g. ledger.com or Fintech Series A naming"
                  className="mt-1.5 h-11 w-full rounded-sm border border-[#27534B] bg-[#051411] px-3 font-mono text-sm text-[#FAF9F5] placeholder-[#94B0A8] focus:border-[#F2B8AB] focus:outline-none"
                />
                {fieldErrors.targetDomain && (
                  <p className="mt-1 text-xs text-[#F2B8AB]">{fieldErrors.targetDomain}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="mandate-budget"
                  className="block font-mono text-xs uppercase tracking-wider text-[#B9D0CA]"
                >
                  Acquisition / Advisory Budget
                </label>
                <select
                  id="mandate-budget"
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-sm border border-[#27534B] bg-[#051411] px-3 text-sm text-[#FAF9F5] focus:border-[#F2B8AB] focus:outline-none"
                >
                  {BUDGET_RANGES.map((range) => (
                    <option key={range} value={range}>
                      {range}
                    </option>
                  ))}
                </select>
                {fieldErrors.budgetRange && (
                  <p className="mt-1 text-xs text-[#F2B8AB]">{fieldErrors.budgetRange}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="mandate-contact-name"
                  className="block font-mono text-xs uppercase tracking-wider text-[#B9D0CA]"
                >
                  Your Name
                </label>
                <input
                  id="mandate-contact-name"
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Elena Vance"
                  className="mt-1.5 h-11 w-full rounded-sm border border-[#27534B] bg-[#051411] px-3 text-sm text-[#FAF9F5] placeholder-[#94B0A8] focus:border-[#F2B8AB] focus:outline-none"
                />
                {fieldErrors.contactName && (
                  <p className="mt-1 text-xs text-[#F2B8AB]">{fieldErrors.contactName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="mandate-contact-email"
                  className="block font-mono text-xs uppercase tracking-wider text-[#B9D0CA]"
                >
                  Corporate Email
                </label>
                <input
                  id="mandate-contact-email"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="elena@company.com"
                  className="mt-1.5 h-11 w-full rounded-sm border border-[#27534B] bg-[#051411] px-3 text-sm text-[#FAF9F5] placeholder-[#94B0A8] focus:border-[#F2B8AB] focus:outline-none"
                />
                {fieldErrors.contactEmail && (
                  <p className="mt-1 text-xs text-[#F2B8AB]">{fieldErrors.contactEmail}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="mandate-org"
                  className="block font-mono text-xs uppercase tracking-wider text-[#B9D0CA]"
                >
                  Organization (Optional)
                </label>
                <input
                  id="mandate-org"
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="Stealth / Series A Product Team"
                  className="mt-1.5 h-11 w-full rounded-sm border border-[#27534B] bg-[#051411] px-3 text-sm text-[#FAF9F5] placeholder-[#94B0A8] focus:border-[#F2B8AB] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="mandate-notes"
                  className="block font-mono text-xs uppercase tracking-wider text-[#B9D0CA]"
                >
                  Launch Window or Constraints (Optional)
                </label>
                <input
                  id="mandate-notes"
                  type="text"
                  value={confidentialNotes}
                  onChange={(e) => setConfidentialNotes(e.target.value)}
                  placeholder="Q1 rebrand deadline, USPTO Class 9/42"
                  className="mt-1.5 h-11 w-full rounded-sm border border-[#27534B] bg-[#051411] px-3 text-sm text-[#FAF9F5] placeholder-[#94B0A8] focus:border-[#F2B8AB] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#183C36] pt-5">
            <p className="text-xs text-[#B9D0CA]">
              1-business-day response · Zero obligation · Mutual NDA on request
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#CC3B23] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#A32D18] disabled:opacity-60"
            >
              <span>{submitting ? 'Logging Brief...' : 'Request Confidential Desk Brief'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
