'use client';

import { FormEvent, useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronDown, Lock } from 'lucide-react';
import {
  DomainAsset,
  EngagementType,
  estimateDomainValuation,
  formatUsd,
  validateMandateInput,
} from '@/lib/domain-catalog';
import { InquiryReceipt } from '@/lib/inquiry-store';
import { trackAnalyticsEvent } from '@/lib/analytics';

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
    <section className="bg-[#EBEBE6] py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Pre-Acquisition Benchmark */}
          <div
            id="valuation"
            className="flex flex-col justify-between border border-[#D4D4CD] bg-white p-6 sm:p-7 lg:col-span-5"
          >
            <div>
              <div className="border-b border-[#E4E4DE] pb-4">
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#CC3B23]">
                  04 · Pre-Outreach Appraisal
                </p>
                <h2 className="mt-2 font-display text-3xl font-normal text-[#081E1A]">
                  Acquisition Benchmark
                </h2>
                <p className="mt-1.5 text-sm text-[#55635F]">
                  Sanity-check asking prices or set an NDA opening anchor before approaching a seller.
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-xs text-[#55635F]">Presets:</span>
                {APPRAISAL_PRESETS.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => {
                      setEvalInput(sample);
                      trackAnalyticsEvent('valuation_check', {
                        preset_used: sample,
                      });
                    }}
                    className={`border px-2.5 py-1 font-mono text-xs transition-colors ${
                      evalInput.trim().toLowerCase() === sample
                        ? 'border-[#081E1A] bg-[#081E1A] text-white'
                        : 'border-[#C6C6BE] bg-[#F5F5F2] text-[#3F4E4A] hover:border-[#081E1A]'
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
                    className="block text-[13px] font-medium text-[#22302C]"
                  >
                    Domain Name
                  </label>
                  <input
                    id="valuation-domain-input"
                    type="text"
                    value={evalInput}
                    onChange={(e) => setEvalInput(e.target.value)}
                    placeholder="meridian.com"
                    className="mt-1.5 h-11 w-full border border-[#C6C6BE] bg-[#F5F5F2] px-3 font-mono text-sm text-[#081E1A] transition-colors focus:border-[#081E1A] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#081E1A]/15"
                  />
                </div>
                <div>
                  <label
                    htmlFor="valuation-demand-input"
                    className="block text-[13px] font-medium text-[#22302C]"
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
                    className="mt-1.5 h-11 w-full border border-[#C6C6BE] bg-[#F5F5F2] px-3 font-mono text-sm tabular-nums text-[#081E1A] transition-colors focus:border-[#081E1A] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#081E1A]/15"
                  />
                </div>
              </div>

              {estimate ? (
                <div
                  data-testid="valuation-result"
                  className="mt-4 border border-[#D4D4CD] bg-[#F5F5F2] p-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D4D4CD] pb-3">
                    <span className="font-mono text-base font-semibold text-[#081E1A]">
                      {estimate.normalizedDomain}
                    </span>
                    <span className="font-mono text-xs text-[#55635F]">
                      {estimate.tierLabel}
                    </span>
                  </div>

                  {ownedMatch ? (
                    <div className="mt-4 space-y-3">
                      <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#146C46]">
                        Available Direct in Owned Portfolio · 0% Buyer Fee
                      </p>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="font-mono text-[11px] uppercase text-[#55635F]">
                            Direct Buy-Now
                          </div>
                          <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#081E1A]">
                            {formatUsd(ownedMatch.askingPriceUsd)}
                          </div>
                        </div>
                        <div>
                          <div className="font-mono text-[11px] uppercase text-[#55635F]">
                            Floor Guidance
                          </div>
                          <div className="mt-1 font-mono text-xl font-medium tabular-nums text-[#22302C]">
                            {formatUsd(ownedMatch.floorOfferUsd)}
                          </div>
                        </div>
                      </div>
                      <p className="text-xs leading-relaxed text-[#3F4E4A]">
                        {ownedMatch.summary}
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="mt-4 grid grid-cols-3 gap-3">
                        <div>
                          <div className="font-mono text-[11px] uppercase text-[#55635F]">
                            Opening Anchor
                          </div>
                          <div className="mt-1 font-mono text-base font-medium tabular-nums text-[#22302C]">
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
                          <div className="font-mono text-[11px] uppercase text-[#55635F]">
                            Strategic Cap
                          </div>
                          <div className="mt-1 font-mono text-base font-medium tabular-nums text-[#22302C]">
                            {formatUsd(estimate.highEstimateUsd)}
                          </div>
                        </div>
                      </div>

                      <ul className="mt-4 space-y-1.5 border-t border-[#D4D4CD] pt-3.5 text-xs leading-relaxed text-[#3F4E4A]">
                        {estimate.rationalePoints.slice(0, 3).map((point) => (
                          <li key={point}>· {point}</li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              ) : (
                <div className="mt-6 border border-[#D4D4CD] bg-[#F5F5F2] p-5 text-sm text-[#3F4E4A]">
                  Enter a complete domain with extension (for example,{' '}
                  <span className="font-mono">foundry.ai</span> or{' '}
                  <span className="font-mono">clearing.com</span>) to review acquisition range and availability.
                </div>
              )}
            </div>

            <div className="mt-5 border-t border-[#E4E4DE] pt-4">
              {ownedMatch ? (
                <button
                  type="button"
                  onClick={() => onInspectDomain(ownedMatch)}
                  className="inline-flex w-full items-center justify-center gap-2 bg-[#081E1A] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#11302B]"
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
                  className="inline-flex w-full items-center justify-center gap-2 border border-[#081E1A] bg-white px-4 py-2.5 text-sm font-medium text-[#081E1A] transition-colors hover:bg-[#081E1A] hover:text-white disabled:opacity-50"
                >
                  <span>Engage Procurement for This Name</span>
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
  const [honeypot, setHoneypot] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formStarted, setFormStarted] = useState(false);
  const [receipt, setReceipt] = useState<InquiryReceipt | null>(null);

  const markFormStarted = () => {
    if (!formStarted) {
      setFormStarted(true);
      trackAnalyticsEvent('form_start', {
        form_id: 'home_mandate_desk',
        mandate_type: mandateType,
      });
    }
  };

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
          website: honeypot,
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
      trackAnalyticsEvent('form_submit', {
        form_id: 'home_mandate_desk',
        mandate_type: mandateType,
        value_tier: budgetRange,
      });
      trackAnalyticsEvent('acquisition_enquiry', {
        mandate_type: mandateType,
        value_tier: budgetRange,
      });
      trackAnalyticsEvent('generate_lead', {
        lead_type: 'mandate_brief',
        mandate_type: mandateType,
      });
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
      className="flex flex-col border border-[#1A3F38] bg-[#081E1A] p-6 text-[#F5F5F2] sm:p-7 lg:col-span-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1A3F38] pb-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#F2B8AB]">
            Confidential Mandate Desk
          </p>
          <h2 className="mt-2 font-display text-3xl font-normal text-white">
            Brief the Acquisition Desk
          </h2>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#C2D4CF]">
          <Lock className="h-4 w-4 text-[#F2B8AB]" />
          <span>Protected by mutual NDA</span>
        </div>
      </div>

      {receipt ? (
        <div
          data-testid="mandate-confirmation"
          className="mt-6 flex-1 border border-[#27534B] bg-[#051210] p-6"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#C2D4CF]" />
            <div className="flex-1">
              <p className="font-mono text-xs uppercase tracking-wider text-[#F2B8AB]">
                Engagement Logged · {receipt.status}
              </p>
              <h3 className="mt-1 font-display text-2xl text-white">
                Reference {receipt.referenceId}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#DCE8E4]">
                Thank you, {receipt.contactName}. Your{' '}
                <span className="mx-0.5 font-mono text-white">{receipt.mandateType}</span>{' '}
                engagement for{' '}
                <span className="mx-0.5 font-mono text-white">{receipt.domainName}</span>{' '}
                is queued for direct review. Expect initial strategy or availability feedback within
                one business day.
              </p>

              <button
                type="button"
                onClick={() => {
                  setReceipt(null);
                  setTargetDomain('');
                  setConfidentialNotes('');
                }}
                className="mt-5 border border-[#27534B] px-4 py-2 text-xs font-medium text-white hover:border-[#F2B8AB]"
              >
                Submit Another Request
              </button>
            </div>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleMandateSubmit}
          className="mt-5 flex flex-1 flex-col justify-between gap-5"
          noValidate
        >
          <div className="space-y-4">
            {submitError && (
              <div
                role="alert"
                className="border border-[#F2B8AB] bg-[#051210] px-4 py-2.5 text-sm text-[#F2B8AB]"
              >
                {submitError}
              </div>
            )}

            <div>
              <span className="block text-[13px] font-medium text-[#DCE8E4]">
                Engagement Pillar
              </span>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {engagementOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={mandateType === opt.id}
                    onClick={() => setMandateType(opt.id)}
                    className={`min-h-[42px] border px-3.5 py-2.5 text-left text-xs font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB] ${
                      mandateType === opt.id
                        ? 'border-[#CC3B23] bg-[#CC3B23] text-white'
                        : 'border-[#27534B] bg-[#051210] text-[#DCE8E4] hover:border-[#C2D4CF]'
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
                  className="block text-[13px] font-medium text-[#DCE8E4]"
                >
                  Target Domain, Brief, or Keyword
                </label>
                <input
                  id="mandate-target-domain"
                  type="text"
                  maxLength={253}
                  value={targetDomain}
                  onFocus={markFormStarted}
                  onChange={(e) => setTargetDomain(e.target.value)}
                  placeholder="e.g. meridian.com or Series A brief"
                  className="mt-1.5 h-11 w-full border border-[#27534B] bg-[#051210] px-3 font-mono text-sm text-white placeholder-[#93A09C] transition-colors focus:border-[#F2B8AB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]/30"
                />
                {fieldErrors.targetDomain && (
                  <p className="mt-1 text-xs text-[#F2B8AB]">{fieldErrors.targetDomain}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="mandate-budget"
                  className="block text-[13px] font-medium text-[#DCE8E4]"
                >
                  Acquisition or Advisory Budget
                </label>
                <div className="relative mt-1.5">
                  <select
                    id="mandate-budget"
                    value={budgetRange}
                    onChange={(e) => setBudgetRange(e.target.value)}
                    className="h-11 w-full cursor-pointer appearance-none border border-[#27534B] bg-[#051210] pl-3 pr-9 text-sm text-white transition-colors focus:border-[#F2B8AB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]/30"
                  >
                    {BUDGET_RANGES.map((range) => (
                      <option key={range} value={range}>
                        {range}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#93A09C]"
                  />
                </div>
                {fieldErrors.budgetRange && (
                  <p className="mt-1 text-xs text-[#F2B8AB]">{fieldErrors.budgetRange}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="mandate-contact-name"
                  className="block text-[13px] font-medium text-[#DCE8E4]"
                >
                  Your Name
                </label>
                <input
                  id="mandate-contact-name"
                  type="text"
                  maxLength={120}
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Elena Vance"
                  className="mt-1.5 h-11 w-full border border-[#27534B] bg-[#051210] px-3 text-sm text-white placeholder-[#93A09C] transition-colors focus:border-[#F2B8AB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]/30"
                />
                {fieldErrors.contactName && (
                  <p className="mt-1 text-xs text-[#F2B8AB]">{fieldErrors.contactName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="mandate-contact-email"
                  className="block text-[13px] font-medium text-[#DCE8E4]"
                >
                  Corporate Email
                </label>
                <input
                  id="mandate-contact-email"
                  type="email"
                  maxLength={254}
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="elena@company.com"
                  className="mt-1.5 h-11 w-full border border-[#27534B] bg-[#051210] px-3 text-sm text-white placeholder-[#93A09C] transition-colors focus:border-[#F2B8AB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]/30"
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
                  className="block text-[13px] font-medium text-[#DCE8E4]"
                >
                  Organization (Optional)
                </label>
                <input
                  id="mandate-org"
                  type="text"
                  maxLength={160}
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="Stealth / Series A team"
                  className="mt-1.5 h-11 w-full border border-[#27534B] bg-[#051210] px-3 text-sm text-white placeholder-[#93A09C] transition-colors focus:border-[#F2B8AB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]/30"
                />
              </div>

              <div>
                <label
                  htmlFor="mandate-notes"
                  className="block text-[13px] font-medium text-[#DCE8E4]"
                >
                  Launch Window or Constraints (Optional)
                </label>
                <input
                  id="mandate-notes"
                  type="text"
                  maxLength={1000}
                  value={confidentialNotes}
                  onChange={(e) => setConfidentialNotes(e.target.value)}
                  placeholder="Q1 launch, USPTO Class 9/42"
                  className="mt-1.5 h-11 w-full border border-[#27534B] bg-[#051210] px-3 text-sm text-white placeholder-[#93A09C] transition-colors focus:border-[#F2B8AB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]/30"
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
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#1A3F38] pt-4">
            <p className="text-xs text-[#C2D4CF]">
              1-business-day response · Zero obligation · Mutual NDA on request
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 bg-[#CC3B23] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#A32D18] disabled:opacity-60"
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
