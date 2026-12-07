'use client';

import { useState } from 'react';
import Link from 'next/link';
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

  const directTier = SERVICE_TIERS.find((t) => t.id === 'direct')!;
  const strategyTier = SERVICE_TIERS.find((t) => t.id === 'strategy')!;
  const procurementTier = SERVICE_TIERS.find((t) => t.id === 'procurement')!;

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
      className="border-y border-[#D4D4CD] bg-[#EBEBE6] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-[#081E1A] pb-6">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#CC3B23]">
            02 · Advisory &amp; Procurement
          </p>
          <div className="mt-2 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <h2 className="font-display text-3xl font-normal tracking-[-0.02em] text-[#081E1A] sm:text-4xl">
              Three ways to secure the right domain.
            </h2>
            <p className="max-w-md text-sm text-[#55635F]">
              Whether buying directly from our inventory, naming a new product, or acquiring a taken domain confidentially.
            </p>
          </div>
        </div>

        {/* Asymmetric Editorial Bento: Flagship Stealth Practice (Left 7 cols) + Direct & Advisory Stack (Right 5 cols) */}
        <div className="mt-8 grid grid-cols-1 gap-px border border-[#D4D4CD] bg-[#D4D4CD] lg:grid-cols-12">
          {/* Flagship Practice: Stealth Acquisition Procurement */}
          <div className="flex flex-col justify-between bg-[#081E1A] p-7 text-[#F5F5F2] antialiased sm:p-9 lg:col-span-7">

            <div>
              <div className="flex items-baseline justify-between gap-3">
                <span className="whitespace-nowrap font-mono text-xs font-medium text-[#F2B8AB]">
                  03. Core Practice
                </span>
                <span className="whitespace-nowrap font-mono text-xs text-[#C2D4CF]">
                  72h trace · 7–14d avg close
                </span>
              </div>

              <h3 className="mt-4 font-display text-2xl font-normal leading-[1.15] text-white sm:text-[1.9rem]">
                {procurementTier.title}
              </h3>

              <div className="mt-6 border-y border-[#1A3F38] py-5">
                <div className="font-mono text-3xl font-medium tabular-nums text-white">
                  {procurementTier.feeHeadline}
                </div>
                <p className="mt-1.5 text-xs text-[#C2D4CF]">
                  {procurementTier.feeSubline}
                </p>
              </div>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#DCE8E4]">
                {procurementTier.idealFor}
              </p>

              <ul className="mt-6 space-y-3 text-sm text-[#DCE8E4]">
                {procurementTier.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F2B8AB]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 border-t border-[#1A3F38] pt-6">
              <button
                type="button"
                onClick={() => handleTierAction('procurement')}
                className="inline-flex w-full items-center justify-center gap-2 bg-[#CC3B23] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#A32D18] sm:w-auto"
              >
                <span>{procurementTier.ctaLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Secondary Stack: 01 Direct + 02 Strategy Sprint */}
          <div className="grid grid-rows-2 gap-px bg-[#D4D4CD] lg:col-span-5">
            {[
              { tier: directTier, idxLabel: '01. Owned Assets', sla: '24–48h transfer' },
              { tier: strategyTier, idxLabel: '02. Advisory', sla: '5 business days' },
            ].map(({ tier, idxLabel, sla }) => (
              <div
                key={tier.id}
                className="flex flex-col justify-between bg-white p-7"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="whitespace-nowrap font-mono text-xs font-medium text-[#55635F]">
                      {idxLabel}
                    </span>
                    <span className="whitespace-nowrap font-mono text-xs text-[#55635F]">
                      {sla}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E4E4DE] pb-3.5">
                    <h3 className="font-display text-2xl text-[#081E1A]">
                      {tier.title}
                    </h3>
                    <span className="font-mono text-lg font-medium tabular-nums text-[#CC3B23]">
                      {tier.feeHeadline}
                    </span>
                  </div>

                  <p className="mt-3 text-xs text-[#55635F]">{tier.feeSubline}</p>

                  <ul className="mt-4 space-y-2 text-sm text-[#22302C]">
                    {tier.deliverables.slice(0, 2).map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#CC3B23]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => handleTierAction(tier.id)}
                    className="inline-flex w-full items-center justify-center gap-2 border border-[#081E1A] bg-white px-4 py-2.5 text-sm font-medium text-[#081E1A] transition-colors hover:bg-[#081E1A] hover:text-white"
                  >
                    <span>{tier.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Closed Precedent Case Briefs */}
        {closedDomains.length > 0 && (
          <div id="precedents" className="mt-10">
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#55635F]">
                Selected Closed Mandates
              </p>
              <Link
                href="/services"
                className="font-mono text-xs text-[#081E1A] underline decoration-[#C6C6BE] underline-offset-4 transition-colors hover:text-[#CC3B23] hover:decoration-[#CC3B23]"
              >
                Full Brokerage Schedule →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-px border border-[#D4D4CD] bg-[#D4D4CD] md:grid-cols-2">
            {closedDomains.map((precedent) => {
              const caseMeta = CASE_DETAILS[precedent.id];
              return (
                <div
                  key={precedent.id}
                  className="flex flex-col justify-between bg-[#F5F5F2] p-6 sm:p-8"
                >
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D4D4CD] pb-3.5">
                      <div>
                        <span className="font-mono text-[11px] uppercase tracking-wider text-[#55635F]">
                          Closed Mandate Precedent
                        </span>
                        <h3 className="mt-1 font-mono text-xl font-semibold text-[#081E1A]">
                          <Link
                            href={`/domains/${precedent.id}`}
                            className="hover:text-[#CC3B23] hover:underline hover:underline-offset-4"
                          >
                            {precedent.name}
                          </Link>
                        </h3>
                      </div>
                      <div className="text-right font-mono">
                        <div className="text-lg font-medium tabular-nums text-[#081E1A]">
                          {formatUsd(precedent.askingPriceUsd)}
                        </div>
                        <div className="text-xs text-[#146C46]">
                          {caseMeta?.duration ?? precedent.closedDate}
                        </div>
                      </div>
                    </div>

                    <dl className="mt-4 space-y-3 text-sm">
                      <div>
                        <dt className="font-mono text-[11px] uppercase tracking-wider text-[#55635F]">
                          Context
                        </dt>
                        <dd className="mt-0.5 text-[#22302C]">
                          {caseMeta?.challenge ?? precedent.summary}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[11px] uppercase tracking-wider text-[#55635F]">
                          Execution
                        </dt>
                        <dd className="mt-0.5 text-[#22302C]">
                          {caseMeta?.outcome ?? 'Completed via dual-control escrow.'}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-5 border-t border-[#D4D4CD] pt-3.5">
                    <button
                      type="button"
                      onClick={() => onInspectDomain(precedent)}
                      className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#081E1A] hover:text-[#CC3B23]"
                    >
                      <span>Inspect transfer dossier</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
            </div>
          </div>
        )}

        {/* Fee & Escrow Transparency Schedule */}
        <div className="mt-10 grid grid-cols-1 gap-8 border border-[#D4D4CD] bg-white p-6 sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#CC3B23]">
              Fee &amp; Escrow Transparency
            </p>
            <h3 className="mt-2 font-display text-2xl text-[#081E1A]">
              Estimate total acquisition outlay
            </h3>
            <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-[#55635F]">
              Model exact desk fees and tiered Escrow.com charges before committing capital. Direct-owned domains carry zero buyer brokerage fees.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="economics-target-input"
                  className="block text-[13px] font-medium text-[#22302C]"
                >
                  Target Domain Price (USD)
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  <div className="relative">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-[#55635F]"
                    >
                      $
                    </span>
                    <input
                      id="economics-target-input"
                      type="number"
                      min={5000}
                      step={2500}
                      value={targetAssetText}
                      onChange={(e) => setTargetAssetText(e.target.value)}
                      className="h-11 w-40 border border-[#C6C6BE] bg-[#F5F5F2] pl-7 pr-3 font-mono text-sm tabular-nums text-[#081E1A] transition-colors focus:border-[#081E1A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#081E1A]/15"
                    />
                  </div>
                  {PRESET_PRICES.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setTargetAssetText(String(preset))}
                      className={`h-11 border px-3 font-mono text-xs tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#081E1A]/30 ${
                        parsedTarget === preset
                          ? 'border-[#081E1A] bg-[#081E1A] text-white'
                          : 'border-[#C6C6BE] bg-[#F5F5F2] text-[#3F4E4A] hover:border-[#081E1A]'
                      }`}
                    >
                      {formatUsd(preset)}
                    </button>
                  ))}
                </div>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-[#22302C]">
                <input
                  type="checkbox"
                  checked={applyStrategyCredit}
                  onChange={(e) => setApplyStrategyCredit(e.target.checked)}
                  className="h-4 w-4 accent-[#CC3B23] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CC3B23]/40"
                />
                <span>Credit $3,500 Strategy Sprint fee toward this procurement</span>
              </label>
            </div>
          </div>

          <div
            data-testid="procurement-economics-output"
            className="flex flex-col justify-between border-t border-[#D4D4CD] pt-6 lg:col-span-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0"
          >
            <div className="divide-y divide-[#E4E4DE] font-mono text-xs">
              <div className="grid grid-cols-3 pb-3 text-[11px] uppercase tracking-wider text-[#55635F]">
                <span>Line Item</span>
                <span className="text-right">Owned Inventory</span>
                <span className="text-right">Stealth Mandate</span>
              </div>

              <div className="grid grid-cols-3 py-3 text-[#081E1A]">
                <span className="font-sans text-sm text-[#3F4E4A]">Asset Price</span>
                <span className="text-right tabular-nums">
                  {formatUsd(economics.targetAssetUsd)}
                </span>
                <span className="text-right tabular-nums">
                  {formatUsd(economics.estimatedNegotiatedUsd)}
                </span>
              </div>

              <div className="grid grid-cols-3 py-3">
                <span className="font-sans text-sm text-[#3F4E4A]">Buyer Brokerage Fee</span>
                <span className="text-right font-semibold text-[#146C46]">$0 (0%)</span>
                <span className="text-right tabular-nums text-[#081E1A]">
                  {formatUsd(economics.totalProcurementFeeUsd)}
                </span>
              </div>

              <div className="grid grid-cols-3 py-3">
                <span className="font-sans text-sm text-[#3F4E4A]">Escrow (50/50 Split)</span>
                <span className="text-right tabular-nums text-[#55635F]">
                  {formatUsd(escrow.buyerFeeUsd)}
                </span>
                <span className="text-right tabular-nums text-[#55635F]">
                  {formatUsd(escrow.buyerFeeUsd)}
                </span>
              </div>

              <div className="grid grid-cols-3 py-3.5 text-sm font-semibold text-[#081E1A]">
                <span className="font-sans">Total Buyer Wire</span>
                <span className="text-right tabular-nums text-[#146C46]">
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

            <div className="mt-5 flex flex-col gap-3 border-t border-[#D4D4CD] pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-xs text-xs leading-relaxed text-[#55635F]">
                Blind outreach prevents cold-inquiry price spikes (~{formatUsd(economics.netAdvantageVsColdUsd)} est. saved).
              </p>
              <button
                type="button"
                onClick={handleModelerEngage}
                className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap border border-[#081E1A] bg-white px-4 py-2.5 text-xs font-medium text-[#081E1A] transition-colors hover:bg-[#081E1A] hover:text-white"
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
