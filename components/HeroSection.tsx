'use client';

import { FormEvent, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { DomainAsset, formatUsd } from '@/lib/domain-catalog';

interface HeroSectionProps {
  openCount: number;
  minAskingLabel: string;
  maxAskingLabel: string;
  featuredDomains: DomainAsset[];
  onInspectDomain: (domain: DomainAsset) => void;
  onQuickSearch: (query: string) => void;
}

export default function HeroSection({
  openCount,
  minAskingLabel,
  maxAskingLabel,
  featuredDomains,
  onInspectDomain,
  onQuickSearch,
}: HeroSectionProps) {
  const [heroQuery, setHeroQuery] = useState('');
  const [activeLotIndex, setActiveLotIndex] = useState(0);

  const safeLotIndex =
    featuredDomains.length > 0 ? activeLotIndex % featuredDomains.length : 0;
  const activeLot = featuredDomains[safeLotIndex];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onQuickSearch(heroQuery);
    const el = document.getElementById('portfolio');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="top"
      className="border-b border-[#1A3F38] bg-[#081E1A] text-[#F5F5F2]"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 items-start gap-9 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Left: High-Contrast Editorial Proposition */}
          <div className="lg:col-span-7">
            <p className="font-mono text-xs tracking-[0.12em] text-[#C2D4CF] uppercase">
              Private Domain Exchange · Stealth Procurement
            </p>

            <h1 className="mt-4 font-display text-[clamp(2.35rem,3.6vw,3.5rem)] font-normal leading-[1.06] tracking-[-0.02em] text-white">
              Category-defining names<span className="text-[#CC3B23]">.</span>
              <span className="mt-1.5 block italic text-[#DCE8E4]">
                Direct or discreetly acquired.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-[1.65] tracking-[0.005em] text-[#DCE8E4] sm:text-[17px]">
              Acquire owner-held domains at 0% buyer commission, or retain our desk to trace, value, and negotiate off-market names under mutual NDA.
            </p>

            <form
              onSubmit={handleSubmit}
              className="mt-7 flex max-w-xl flex-col gap-0 border border-[#27534B] bg-[#051210] transition-colors focus-within:border-[#C2D4CF] sm:flex-row"
            >
              <label htmlFor="hero-domain-search" className="sr-only">
                Search owned domain portfolio
              </label>
              <input
                id="hero-domain-search"
                type="text"
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
                placeholder="Search by domain, sector, or .com / .ai..."
                className="h-12 w-full bg-transparent px-4 text-sm text-white placeholder-[#93A09C] focus:outline-none sm:flex-1"
              />
              <button
                type="submit"
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap bg-[#CC3B23] px-6 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#A32D18] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-inset"
              >
                <span>Explore Open Inventory</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-5">
              <a
                href="#mandate"
                className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-[#C2D4CF] transition-colors duration-150 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]"
              >
                <span>Targeting an already-registered domain?</span>
                <span className="inline-flex items-center gap-1.5 text-white underline decoration-[#CC3B23] underline-offset-4">
                  <span>Commission a confidential mandate</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#CC3B23]" />
                </span>
              </a>
            </div>
          </div>

          {/* Right: Interactive Principal Lot Plaque */}
          <div className="lg:col-span-5">
            {activeLot && (
              <div className="border border-[#27534B] bg-[#051210] p-6 sm:p-7">
                <div className="flex items-center justify-between gap-3 border-b border-[#1A3F38] pb-3.5">
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#F2B8AB]">
                    Principal Lot · 0% Fee
                  </span>
                  <div
                    role="group"
                    aria-label="Featured principal lots"
                    className="flex items-center gap-1"
                  >
                    {featuredDomains.map((lot, idx) => (
                      <button
                        key={lot.id}
                        type="button"
                        aria-pressed={safeLotIndex === idx}
                        onClick={() => setActiveLotIndex(idx)}
                        className={`min-h-[28px] px-2.5 py-0.5 font-mono text-[11px] tabular-nums transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB] ${
                          safeLotIndex === idx
                            ? 'bg-[#CC3B23] text-white'
                            : 'text-[#93A09C] hover:text-white'
                        }`}
                      >
                        0{idx + 1}
                      </button>
                    ))}
                  </div>
                </div>

                <motion.div
                  key={activeLot.id}
                  initial={{ opacity: 0.4, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className="pt-5"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="font-mono text-2xl font-semibold tracking-tight text-white">
                      {activeLot.name}
                    </div>
                    <div className="font-mono text-xl font-medium tabular-nums text-[#F2B8AB]">
                      {formatUsd(activeLot.askingPriceUsd)}
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed tracking-[0.005em] text-[#C2D4CF]">
                    {activeLot.summary}
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-4 border-y border-[#1A3F38] py-3.5 font-mono text-xs">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-[#93A09C]">
                        Vintage &amp; Sector
                      </div>
                      <div className="mt-1 text-[#DCE8E4]">
                        Est. {activeLot.registeredYear} · {activeLot.category}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-[#93A09C]">
                        Custody Registrar
                      </div>
                      <div className="mt-1 text-[#DCE8E4]">
                        {activeLot.registrar}
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3">
                    <span className="font-mono text-xs tabular-nums text-[#93A09C]">
                      Floor guidance {formatUsd(activeLot.floorOfferUsd)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onInspectDomain(activeLot)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap border border-[#27534B] bg-[#081E1A] px-4 py-2 font-mono text-xs font-medium text-white transition-colors duration-150 hover:border-[#CC3B23] hover:bg-[#CC3B23] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]"
                    >
                      <span>Inspect Lot</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </div>
        </div>

        {/* Full-Width Registry Benchmark Strip */}
        <div className="mt-10 grid grid-cols-2 border border-[#1A3F38] bg-[#051210]/50 sm:grid-cols-4 sm:divide-x sm:divide-[#1A3F38]">
          <div className="border-b border-r border-[#1A3F38] px-5 py-4 sm:border-b-0 sm:border-r-0">
            <div className="font-mono text-2xl font-medium tabular-nums text-white">
              {openCount}
            </div>
            <div className="mt-1 text-xs text-[#C2D4CF]">
              Owner-held domains open
            </div>
          </div>
          <div className="border-b border-[#1A3F38] px-5 py-4 sm:border-b-0">
            <div className="font-mono text-2xl font-medium tabular-nums text-white">
              {minAskingLabel} – {maxAskingLabel}
            </div>
            <div className="mt-1 text-xs text-[#C2D4CF]">
              Published asking range
            </div>
          </div>
          <div className="border-r border-[#1A3F38] px-5 py-4 sm:border-r-0">
            <div className="font-mono text-2xl font-medium tabular-nums text-[#F2B8AB]">
              0%
            </div>
            <div className="mt-1 text-xs text-[#C2D4CF]">
              Buyer commission on owned names
            </div>
          </div>
          <div className="px-5 py-4">
            <div className="font-mono text-2xl font-medium tabular-nums text-white">
              7 – 14 days
            </div>
            <div className="mt-1 text-xs text-[#C2D4CF]">
              Typical NDA close window
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
