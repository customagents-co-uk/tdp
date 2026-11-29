'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import {
  calculateEscrowBreakdown,
  calculateProcurementEconomics,
  DomainAsset,
  EngagementType,
  formatUsd,
  SERVICE_TIERS,
} from '@/lib/domain-catalog';

interface ServicesAndMetricsSectionProps {
  closedDomains: DomainAsset[];
  onInspectDomain: (domain: DomainAsset) => void;
  onSelectService: (
    engagementType: EngagementType,
    targetNote?: string,
    budgetRange?: string
  ) => void;
}

const PRESET_PRICES = [25000, 50000, 100000, 150000];

const CASE_DETAILS: Record<
  string,
  {
    duration: string;
    challenge: string;
    outcome: string;
  }
> = {
  'tensor-ai': {
    duration: '6 business days',
    challenge:
      'Privacy-shielded .ai domain held by an early research lab prior to a Series B announcement.',
    outcome:
      'Secured direct founder outreach under mutual NDA, preventing venture-round price inflation.',
  },
  'commons-org': {
    duration: '11 business days',
    challenge:
      'Dormant 1998 registration with outdated administrative contacts and legacy registrar locks.',
    outcome:
      'Traced original signatory through corporate filings and closed via dual-control escrow.',
  },
};

function mapTargetValueToBudgetRange(amountUsd: number): string {
  if (amountUsd <= 15000) return '$5,000 – $15,000';
  if (amountUsd <= 50000) return '$15,000 – $50,000';
  if (amountUsd <= 125000) return '$50,000 – $125,000';
  return '$125,000+';
}

export default function ServicesAndMetricsSection({
  closedDomains,
  onInspectDomain,
  onSelectService,
}: ServicesAndMetricsSectionProps) {
  const [targetAssetText, setTargetAssetText] = useState('50000');
  const [applyStrategyCredit, setApplyStrategyCredit] = useState(false);

  const parsedTarget = Number(targetAssetText.replace(/[^0-9]/g, '')) || 0;
  const economics = calculateProcurementEconomics(parsedTarget, applyStrategyCredit);
  const escrow = calculateEscrowBreakdown(parsedTarget, 'split');

  const handleTierAction = (tierId: 'direct' | 'strategy' | 'procurement') => {
    if (tierId === 'direct') {
      const el = document.getElementById('portfolio');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    onSelectService(
      tierId,
      tierId === 'strategy' ? '5-Day Brand & Domain Strategy Sprint' : ''
    );
    const el = document.getElementById('mandate');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleModelerEngage = () => {
    const budget = mapTargetValueToBudgetRange(parsedTarget);
    const note = applyStrategyCredit
      ? `Stealth procurement (~${formatUsd(parsedTarget)} target) with $3,500 Strategy Sprint credit`
      : `Stealth procurement (~${formatUsd(parsedTarget)} target)`;
    onSelectService('procurement', note, budget);
    const el = document.getElementById('mandate');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="services"
      className="border-y border-[#E2DDD2] bg-[#F3EFE6] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-[#D8D1C4] pb-6">
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#CC3B23]">
            02 · Advisory &amp; Procurement
          </p>
          <div className="mt-2 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <h2 className="font-display text-3xl font-normal tracking-[-0.015em] text-[#081E1A] sm:text-4xl">
              Three ways to secure the right domain.
            </h2>
            <p className="max-w-md text-sm text-[#52605C]">
              Whether buying directly from our inventory, naming a new product, or acquiring a taken domain confidentially.
            </p>
          </div>
        </div>

        {/* 3 Engagement Pillars */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {SERVICE_TIERS.map((tier, index) => {
            const isFlagship = tier.id === 'procurement';

            return (
              <div
                key={tier.id}
                className={`flex flex-col justify-between rounded-sm border bg-white p-7 ${
                  isFlagship
                    ? 'border-[#081E1A] border-t-2 border-t-[#CC3B23]'
                    : 'border-[#E2DDD2]'
                }`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <span
                      className={`whitespace-nowrap font-mono text-xs font-medium ${
                        isFlagship ? 'text-[#CC3B23]' : 'text-[#52605C]'
                      }`}
                    >
                      0{index + 1}.{' '}
                      {tier.id === 'procurement'
                        ? 'Core Practice'
                        : tier.id === 'strategy'
                        ? 'Advisory'
                        : 'Owned Assets'}
                    </span>
                    <span className="whitespace-nowrap font-mono text-xs text-[#52605C]">
                      {tier.id === 'direct'
                        ? '24–48h transfer'
                        : tier.id === 'strategy'
                        ? '5 business days'
                        : '7–14d avg close'}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-2xl text-[#081E1A]">
                    {tier.title}
                  </h3>

                  <div className="mt-4 border-y border-[#EFEAE0] py-4">
                    <div className="font-mono text-2xl font-medium tabular-nums text-[#081E1A]">
                      {tier.feeHeadline}
                    </div>
                    <p className="mt-1 text-xs text-[#52605C]">{tier.feeSubline}</p>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#43524E]">
                    {tier.idealFor}
                  </p>

                  <ul className="mt-5 space-y-2.5 text-sm text-[#2A3A36]">
                    {tier.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#CC3B23]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handleTierAction(tier.id)}
                  className={`mt-7 inline-flex w-full items-center justify-center gap-2 rounded-sm px-4 py-2.5 text-sm font-medium transition-colors ${
                    isFlagship
                      ? 'bg-[#CC3B23] text-white hover:bg-[#A32D18]'
                      : 'border border-[#081E1A] bg-white text-[#081E1A] hover:bg-[#081E1A] hover:text-[#FAF9F5]'
                  }`}
                >
                  <span>{tier.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Closed Precedent Case Briefs (Proof Adjacent to Service Claims) */}
        {closedDomains.length > 0 && (
          <div id="precedents" className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {closedDomains.map((precedent) => {
              const caseMeta = CASE_DETAILS[precedent.id];
              return (
                <div
                  key={precedent.id}
                  className="flex flex-col justify-between rounded-sm border border-[#E2DDD2] bg-[#FAF9F5] p-6 sm:p-7"
                >
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2DDD2] pb-3.5">
                      <div>
                        <span className="font-mono text-xs uppercase tracking-wider text-[#52605C]">
                          Closed Mandate Precedent
                        </span>
                        <h3 className="mt-1 font-mono text-xl font-semibold text-[#081E1A]">
                          {precedent.name}
                        </h3>
                      </div>
                      <div className="text-right font-mono">
                        <div className="text-lg font-medium tabular-nums text-[#081E1A]">
                          {formatUsd(precedent.askingPriceUsd)}
                        </div>
                        <div className="text-xs text-[#17784F]">
                          {caseMeta?.duration ?? precedent.closedDate}
                        </div>
                      </div>
                    </div>

                    <dl className="mt-4 space-y-2.5 text-sm">
                      <div>
                        <dt className="font-mono text-[11px] uppercase tracking-wider text-[#52605C]">
                          Context
                        </dt>
                        <dd className="mt-0.5 text-[#2A3A36]">
                          {caseMeta?.challenge ?? precedent.summary}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[11px] uppercase tracking-wider text-[#52605C]">
                          Execution
                        </dt>
                        <dd className="mt-0.5 text-[#2A3A36]">
                          {caseMeta?.outcome ?? 'Completed via dual-control escrow.'}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-5 border-t border-[#E2DDD2] pt-3.5">
                    <button
                      type="button"
                      onClick={() => onInspectDomain(precedent)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#081E1A] hover:text-[#CC3B23]"
                    >
                      <span>Inspect transfer dossier</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Transparent Fee & Escrow Estimator */}
        <div className="mt-10 grid grid-cols-1 gap-8 rounded-sm border border-[#E2DDD2] bg-white p-6 sm:p-9 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#CC3B23]">
              Fee &amp; Escrow Transparency
            </p>
            <h3 className="mt-2 font-display text-2xl text-[#081E1A]">
              Estimate total acquisition outlay
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#52605C]">
              Model exact desk fees and tiered Escrow.com charges before committing capital. Direct-owned domains carry zero buyer brokerage fees.
            </p>

            <div className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="economics-target-input"
                  className="block font-mono text-xs uppercase tracking-wider text-[#43524E]"
                >
                  Target Domain Price (USD)
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  <input
                    id="economics-target-input"
                    type="number"
                    min={5000}
                    step={2500}
                    value={targetAssetText}
                    onChange={(e) => setTargetAssetText(e.target.value)}
                    className="h-11 w-40 rounded-sm border border-[#D8D1C4] bg-[#FAF9F5] px-3 font-mono text-sm tabular-nums text-[#081E1A] focus:border-[#081E1A] focus:outline-none"
                  />
                  {PRESET_PRICES.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setTargetAssetText(String(preset))}
                      className={`h-11 rounded-sm border px-3 font-mono text-xs tabular-nums transition-colors ${
                        parsedTarget === preset
                          ? 'border-[#081E1A] bg-[#081E1A] text-white'
                          : 'border-[#D8D1C4] bg-[#FAF9F5] text-[#43524E] hover:border-[#081E1A]'
                      }`}
                    >
                      {formatUsd(preset)}
                    </button>
                  ))}
                </div>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-[#2A3A36]">
                <input
                  type="checkbox"
                  checked={applyStrategyCredit}
                  onChange={(e) => setApplyStrategyCredit(e.target.checked)}
                  className="h-4 w-4 accent-[#CC3B23]"
                />
                <span>Credit $3,500 Strategy Sprint fee toward this procurement</span>
              </label>
            </div>
          </div>

          <div
            data-testid="procurement-economics-output"
            className="flex flex-col justify-between border-t border-[#E2DDD2] pt-6 lg:col-span-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0"
          >
            <div className="divide-y divide-[#EFEAE0] font-mono text-xs">
              <div className="grid grid-cols-3 pb-3 text-[11px] uppercase tracking-wider text-[#52605C]">
                <span>Line Item</span>
                <span className="text-right">Owned Inventory</span>
                <span className="text-right">Stealth Mandate</span>
              </div>

              <div className="grid grid-cols-3 py-3 text-[#081E1A]">
                <span className="font-sans text-sm text-[#43524E]">Asset Price</span>
                <span className="text-right tabular-nums">
                  {formatUsd(economics.targetAssetUsd)}
                </span>
                <span className="text-right tabular-nums">
                  {formatUsd(economics.estimatedNegotiatedUsd)}
                </span>
              </div>

              <div className="grid grid-cols-3 py-3">
                <span className="font-sans text-sm text-[#43524E]">Buyer Brokerage Fee</span>
                <span className="text-right font-semibold text-[#17784F]">$0 (0%)</span>
                <span className="text-right tabular-nums text-[#081E1A]">
                  {formatUsd(economics.totalProcurementFeeUsd)}
                </span>
              </div>

              <div className="grid grid-cols-3 py-3">
                <span className="font-sans text-sm text-[#43524E]">Escrow (50/50 Split)</span>
                <span className="text-right tabular-nums text-[#52605C]">
                  {formatUsd(escrow.buyerFeeUsd)}
                </span>
                <span className="text-right tabular-nums text-[#52605C]">
                  {formatUsd(escrow.buyerFeeUsd)}
                </span>
              </div>

              <div className="grid grid-cols-3 py-3.5 text-sm font-semibold text-[#081E1A]">
                <span className="font-sans">Total Buyer Wire</span>
                <span className="text-right tabular-nums text-[#17784F]">
                  {formatUsd(economics.directOwnedTotalUsd)}
                </span>
                <motion.span
                  key={economics.netAllInCostUsd}
                  initial={{ opacity: 0.5 }}
                  animate={{ opacity: 1 }}
                  className="text-right tabular-nums"
                >
                  {formatUsd(economics.netAllInCostUsd)}
                </motion.span>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-3 border-t border-[#E2DDD2] pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-xs text-xs leading-relaxed text-[#52605C]">
                Blind outreach prevents cold-inquiry price spikes (~{formatUsd(economics.netAdvantageVsColdUsd)} est. saved).
              </p>
              <button
                type="button"
                onClick={handleModelerEngage}
                className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-sm border border-[#081E1A] bg-white px-4 py-2.5 text-xs font-medium text-[#081E1A] transition-colors hover:bg-[#081E1A] hover:text-[#FAF9F5]"
              >
                <span>Start Brief at This Budget</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
