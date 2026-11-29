'use client';

import { FormEvent, useState } from 'react';
import { ArrowRight } from 'lucide-react';

interface HeroSectionProps {
  openCount: number;
  minAskingLabel: string;
  maxAskingLabel: string;
  onQuickSearch: (query: string) => void;
}

export default function HeroSection({
  openCount,
  minAskingLabel,
  maxAskingLabel,
  onQuickSearch,
}: HeroSectionProps) {
  const [heroQuery, setHeroQuery] = useState('');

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
      className="border-b border-[#183C36] bg-[#081E1A] text-[#FAF9F5]"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-8">
            <p className="text-xs font-medium tracking-[0.12em] uppercase text-[#A5C0B9]">
              Private Domain Brokerage · Stealth Procurement
            </p>

            <h1 className="mt-4 font-display text-4xl font-normal leading-[1.06] tracking-[-0.02em] text-[#FAF9F5] sm:text-5xl lg:text-[3.75rem]">
              Category-defining names<span className="text-[#CC3B23]">.</span>
              <span className="mt-1 block italic text-[#B9D0CA]">
                Direct or discreetly acquired.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#DCE8E4] sm:text-lg">
              Acquire owner-held domains at 0% buyer commission, or retain our desk to trace, value, and negotiate off-market names under mutual NDA.
            </p>

            <form
              onSubmit={handleSubmit}
              className="mt-8 flex max-w-xl flex-col gap-3 sm:flex-row"
            >
              <label htmlFor="hero-domain-search" className="sr-only">
                Search owned domain portfolio
              </label>
              <div className="flex-1">
                <input
                  id="hero-domain-search"
                  type="text"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder="Search by domain, sector, or .com / .ai..."
                  className="h-12 w-full rounded-sm border border-[#27534B] bg-[#051411] px-4 text-sm text-[#FAF9F5] placeholder-[#94B0A8] focus:border-[#F2B8AB] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-sm bg-[#CC3B23] px-6 text-sm font-medium text-white transition-colors hover:bg-[#A32D18]"
              >
                <span>Explore Open Inventory</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-4">
              <a
                href="#mandate"
                className="text-sm text-[#B9D0CA] transition-colors hover:text-white"
              >
                Targeting an already-registered domain?{' '}
                <span className="inline-flex items-center gap-1.5 text-[#FAF9F5] underline decoration-[#CC3B23] underline-offset-4">
                  <span>Commission a confidential mandate</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#CC3B23]" />
                </span>
              </a>
            </div>
          </div>

          <aside className="space-y-6 border-t border-[#183C36] pt-8 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-1">
            <div>
              <h2 className="font-mono text-xs font-medium uppercase tracking-[0.1em] text-[#F2B8AB]">
                0% Buyer Commission
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#B9D0CA]">
                Every owned portfolio domain transfers straight from principal custody with zero brokerage markup.
              </p>
            </div>
            <div className="border-t border-[#183C36] pt-5">
              <h2 className="font-mono text-xs font-medium uppercase tracking-[0.1em] text-[#F2B8AB]">
                72-Hour Blind Trace
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#B9D0CA]">
                We locate and approach private owners without disclosing your company, stage, or launch timeline.
              </p>
            </div>
            <div className="border-t border-[#183C36] pt-5">
              <h2 className="font-mono text-xs font-medium uppercase tracking-[0.1em] text-[#F2B8AB]">
                Dual-Control Settlement
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#B9D0CA]">
                Wire funds and registrar EPP codes are verified together in escrow before title or cash releases.
              </p>
            </div>
          </aside>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-6 border-t border-[#183C36] pt-7 sm:grid-cols-4">
          <div>
            <div className="font-mono text-2xl font-medium tabular-nums text-[#FAF9F5]">
              {openCount}
            </div>
            <div className="mt-1 text-xs text-[#A5C0B9]">
              Owner-held domains open
            </div>
          </div>
          <div>
            <div className="font-mono text-2xl font-medium tabular-nums text-[#FAF9F5]">
              {minAskingLabel} – {maxAskingLabel}
            </div>
            <div className="mt-1 text-xs text-[#A5C0B9]">
              Published asking range
            </div>
          </div>
          <div>
            <div className="font-mono text-2xl font-medium tabular-nums text-[#F2B8AB]">
              0%
            </div>
            <div className="mt-1 text-xs text-[#A5C0B9]">
              Buyer commission on owned names
            </div>
          </div>
          <div>
            <div className="font-mono text-2xl font-medium tabular-nums text-[#FAF9F5]">
              7 – 14 days
            </div>
            <div className="mt-1 text-xs text-[#A5C0B9]">
              Typical NDA close window
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
