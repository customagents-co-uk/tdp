'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, ChevronDown, ChevronUp, RotateCcw, Search, X } from 'lucide-react';
import {
  DomainAsset,
  DomainFilterParams,
  formatUsd,
  PortfolioMetrics,
  SortOption,
  TLD_FILTERS,
  TldOption,
} from '@/lib/domain-catalog';

interface PortfolioLedgerProps {
  domains: DomainAsset[];
  allDomains: DomainAsset[];
  metrics: PortfolioMetrics;
  search: string;
  tld: TldOption;
  status: DomainFilterParams['status'];
  sort: SortOption;
  onSearchChange: (value: string) => void;
  onTldChange: (value: TldOption) => void;
  onStatusChange: (value: DomainFilterParams['status']) => void;
  onSortChange: (value: SortOption) => void;
  onResetFilters: () => void;
  onInspectDomain: (domain: DomainAsset) => void;
  onRequestProcurement: (query: string) => void;
}

const INITIAL_VISIBLE_LIMIT = 6;

export default function PortfolioLedger({
  domains,
  allDomains,
  metrics,
  search,
  tld,
  status,
  sort,
  onSearchChange,
  onTldChange,
  onStatusChange,
  onSortChange,
  onResetFilters,
  onInspectDomain,
  onRequestProcurement,
}: PortfolioLedgerProps) {
  const [showAll, setShowAll] = useState(false);

  const hasActiveFilters =
    search.trim().length > 0 || tld !== 'all' || status !== 'Available' || sort !== 'featured';

  const totalCount = allDomains.length;
  const openCount = allDomains.filter((d) => d.status !== 'Closed').length;
  const closedCount = allDomains.filter((d) => d.status === 'Closed').length;

  const visibleDomains =
    showAll || search.trim().length > 0 || tld !== 'all' || status !== 'Available' || sort !== 'featured'
      ? domains
      : domains.slice(0, INITIAL_VISIBLE_LIMIT);
  const canToggleExpand =
    search.trim().length === 0 &&
    tld === 'all' &&
    status === 'Available' &&
    sort === 'featured' &&
    domains.length > INITIAL_VISIBLE_LIMIT;

  return (
    <section id="portfolio" className="bg-[#FAF9F5] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E2DDD2] pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#CC3B23]">
              01 · Principal Inventory
            </p>
            <h2 className="mt-2 font-display text-3xl font-normal tracking-[-0.015em] text-[#081E1A] sm:text-4xl">
              Owned Domain Portfolio
            </h2>
            <p className="mt-2 text-sm text-[#52605C] tabular-nums">
              {metrics.availableCount} available for immediate transfer · {formatUsd(metrics.minAskingUsd)}–{formatUsd(metrics.maxAskingUsd)} · 0% buyer fee
            </p>
          </div>

          <div className="flex items-center gap-4">
            <span className="font-mono text-xs tabular-nums text-[#52605C]">
              Showing {visibleDomains.length} of {domains.length}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#CC3B23] hover:text-[#A32D18]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Filter Controls */}
        <div className="mt-8 space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52605C]" />
              <input
                type="text"
                aria-label="Filter domains by keyword or category"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Filter by name, sector, or use case..."
                className="h-11 w-full rounded-sm border border-[#D8D1C4] bg-white pl-10 pr-9 text-sm text-[#081E1A] placeholder-[#52605C]/70 focus:border-[#081E1A] focus:outline-none"
              />
              {search.length > 0 && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#52605C] hover:text-[#081E1A]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1 rounded-sm border border-[#D8D1C4] bg-white p-1 md:col-span-4">
              {(
                [
                  { value: 'Available', label: `Open (${openCount})` },
                  { value: 'Closed', label: `Closed (${closedCount})` },
                  { value: 'all', label: `All (${totalCount})` },
                ] as const
              ).map((option) => {
                const active = status === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onStatusChange(option.value)}
                    className={`flex-1 whitespace-nowrap rounded-sm px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[#081E1A] text-[#FAF9F5]'
                        : 'text-[#43524E] hover:bg-[#F3EFE6]'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            <div className="md:col-span-3">
              <label htmlFor="portfolio-sort" className="sr-only">
                Sort domains
              </label>
              <select
                id="portfolio-sort"
                value={sort}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                className="h-11 w-full rounded-sm border border-[#D8D1C4] bg-white px-3 text-sm text-[#081E1A] focus:border-[#081E1A] focus:outline-none"
              >
                <option value="featured">Sort: Featured Assets</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="age-desc">Oldest Registration</option>
                <option value="length-asc">Shortest Name</option>
              </select>
            </div>
          </div>

          <div
            role="group"
            aria-label="Filter by top-level domain"
            className="flex flex-wrap items-center gap-2"
          >
            {TLD_FILTERS.map((item) => {
              const active = tld === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onTldChange(item.value)}
                  className={`rounded-sm border px-3 py-1.5 font-mono text-xs transition-colors ${
                    active
                      ? 'border-[#081E1A] bg-[#081E1A] text-[#FAF9F5]'
                      : 'border-[#D8D1C4] bg-white text-[#43524E] hover:border-[#081E1A] hover:text-[#081E1A]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asset Cards */}
        {domains.length === 0 ? (
          <div className="mt-10 rounded-sm border border-[#E2DDD2] bg-white px-6 py-12 text-center">
            <p className="font-display text-2xl text-[#081E1A]">
              {search.trim()
                ? `"${search.trim()}" is not in owned inventory`
                : 'No matching names in owned inventory'}
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#52605C]">
              Hand this target to our Stealth Procurement desk to trace the current holder and negotiate under NDA.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-2 rounded-sm border border-[#081E1A] bg-white px-5 py-2.5 text-sm font-medium text-[#081E1A] hover:bg-[#F3EFE6]"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Filters
              </button>
              <button
                type="button"
                onClick={() => onRequestProcurement(search.trim())}
                className="inline-flex items-center gap-2 rounded-sm bg-[#CC3B23] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#A32D18]"
              >
                {search.trim()
                  ? `Procure "${search.trim()}" Off-Market`
                  : 'Request Stealth Procurement'}
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleDomains.map((domain) => {
              const isClosed = domain.status === 'Closed';
              const isPending = domain.status === 'Offer Pending';

              return (
                <motion.article
                  key={domain.id}
                  layout
                  data-domain-card={domain.name}
                  className="group flex flex-col justify-between rounded-sm border border-[#E2DDD2] bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#081E1A] sm:p-7"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-mono text-xl font-semibold tracking-tight text-[#081E1A]">
                        {domain.name}
                      </h3>
                      <span
                        className={`shrink-0 font-mono text-xs font-medium ${
                          isClosed
                            ? 'text-[#52605C]'
                            : isPending
                              ? 'text-[#8F6210]'
                              : 'text-[#17784F]'
                        }`}
                      >
                        {domain.status}
                      </span>
                    </div>

                    <div className="mt-3 border-b border-[#EFEAE0] pb-4">
                      <div className="font-mono text-2xl font-medium tabular-nums text-[#081E1A]">
                        {formatUsd(domain.askingPriceUsd)}
                      </div>
                      <div className="mt-1 font-mono text-xs tabular-nums text-[#52605C]">
                        {isClosed
                          ? `Settled ${domain.closedDate ?? 'via Escrow'}`
                          : `Floor ${formatUsd(domain.floorOfferUsd)} · 0% buyer fee`}
                      </div>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-[#43524E]">
                      {domain.summary}
                    </p>
                  </div>

                  <div className="mt-5">
                    <div className="space-y-1.5 border-t border-[#EFEAE0] pt-3.5 font-mono text-[11px]">
                      <div className="flex items-center justify-between gap-2 text-[#52605C]">
                        <span>{domain.category}</span>
                        <span className="tabular-nums">Est. {domain.registeredYear}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#52605C]">Registrar</span>
                        <span className="text-[#43524E]">{domain.registrar}</span>
                      </div>
                    </div>

                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={() => onInspectDomain(domain)}
                        className={`inline-flex w-full items-center justify-center gap-2 rounded-sm px-4 py-2.5 text-sm font-medium transition-colors ${
                          isClosed
                            ? 'border border-[#D8D1C4] bg-[#FAF9F5] text-[#43524E] hover:border-[#081E1A] hover:text-[#081E1A]'
                            : 'border border-[#081E1A] bg-white text-[#081E1A] group-hover:bg-[#081E1A] group-hover:text-[#FAF9F5] hover:bg-[#081E1A] hover:text-[#FAF9F5]'
                        }`}
                      >
                        <span>{isClosed ? 'View Case Study' : 'Inspect & Make Offer'}</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {canToggleExpand && (
          <div className="mt-9 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-sm border border-[#081E1A] bg-white px-6 py-2.5 text-xs font-medium uppercase tracking-wider text-[#081E1A] transition-colors hover:bg-[#081E1A] hover:text-[#FAF9F5]"
            >
              {showAll ? (
                <>
                  <span>Show Top {INITIAL_VISIBLE_LIMIT} Featured</span>
                  <ChevronUp className="h-4 w-4" />
                </>
              ) : (
                <>
                  <span>View All {domains.length} Open Assets</span>
                  <ChevronDown className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
