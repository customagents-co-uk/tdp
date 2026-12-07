'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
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
  const [viewMode, setViewMode] = useState<'grid' | 'ledger'>('grid');

  const hasActiveFilters =
    search.trim().length > 0 || tld !== 'all' || status !== 'Available' || sort !== 'featured';

  const totalCount = allDomains.length;
  const openCount = allDomains.filter((d) => d.status !== 'Closed').length;
  const closedCount = allDomains.filter((d) => d.status === 'Closed').length;

  const visibleDomains =
    showAll ||
    viewMode === 'ledger' ||
    search.trim().length > 0 ||
    tld !== 'all' ||
    status !== 'Available' ||
    sort !== 'featured'
      ? domains
      : domains.slice(0, INITIAL_VISIBLE_LIMIT);
  const canToggleExpand =
    viewMode === 'grid' &&
    search.trim().length === 0 &&
    tld === 'all' &&
    status === 'Available' &&
    sort === 'featured' &&
    domains.length > INITIAL_VISIBLE_LIMIT;

  return (
    <section id="portfolio" className="bg-[#F5F5F2] pt-12 pb-16 sm:pt-16 sm:pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#081E1A] pb-5 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#CC3B23]">
              01 · Principal Inventory
            </p>
            <h2 className="mt-2 font-display text-3xl font-normal tracking-[-0.02em] text-[#081E1A] sm:text-4xl">
              Owned Domain Portfolio
            </h2>
            <p className="mt-2 text-sm text-[#55635F] tabular-nums">
              {metrics.availableCount} available for immediate transfer · {formatUsd(metrics.minAskingUsd)}–{formatUsd(metrics.maxAskingUsd)} · 0% buyer fee
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <span className="font-mono text-xs tabular-nums text-[#55635F]">
              Showing {visibleDomains.length} of {domains.length}
            </span>
            <div
              role="group"
              aria-label="Portfolio view layout"
              className="inline-flex border border-[#C6C6BE] bg-white p-0.5"
            >
              <button
                type="button"
                aria-pressed={viewMode === 'grid'}
                onClick={() => setViewMode('grid')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-xs transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-[#081E1A] text-white'
                    : 'text-[#3F4E4A] hover:text-[#081E1A]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Cards</span>
              </button>
              <button
                type="button"
                aria-pressed={viewMode === 'ledger'}
                onClick={() => setViewMode('ledger')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-xs transition-colors ${
                  viewMode === 'ledger'
                    ? 'bg-[#081E1A] text-white'
                    : 'text-[#3F4E4A] hover:text-[#081E1A]'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                <span>Ledger</span>
              </button>
            </div>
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
        <div className="mt-6 space-y-3">
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12 md:gap-3">
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#55635F]" />
              <input
                type="text"
                aria-label="Filter domains by keyword or category"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Filter by name, sector, or use case..."
                className="h-10 w-full border border-[#C6C6BE] bg-white pl-10 pr-9 text-sm text-[#081E1A] placeholder-[#55635F]/75 focus:border-[#081E1A] focus:outline-none"
              />
              {search.length > 0 && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#55635F] hover:text-[#081E1A]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex h-10 items-center gap-1 border border-[#C6C6BE] bg-white p-1 md:col-span-4">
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
                    className={`flex-1 whitespace-nowrap px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[#081E1A] text-white'
                        : 'text-[#3F4E4A] hover:bg-[#EBEBE6]'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            <div className="relative md:col-span-3">
              <label htmlFor="portfolio-sort" className="sr-only">
                Sort domains
              </label>
              <select
                id="portfolio-sort"
                value={sort}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                className="h-10 w-full cursor-pointer appearance-none border border-[#C6C6BE] bg-white pl-3.5 pr-9 text-sm text-[#081E1A] transition-colors focus:border-[#081E1A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#081E1A]/15"
              >
                <option value="featured">Sort: Featured Assets</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="age-desc">Oldest Registration</option>
                <option value="length-asc">Shortest Name</option>
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#55635F]"
              />
            </div>
          </div>

          <div
            role="group"
            aria-label="Filter by top-level domain"
            className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:gap-2 sm:overflow-visible sm:pb-0"
          >
            {TLD_FILTERS.map((item) => {
              const active = tld === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onTldChange(item.value)}
                  className={`min-h-[32px] shrink-0 border px-3 py-1 font-mono text-xs transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#081E1A] ${
                    active
                      ? 'border-[#081E1A] bg-[#081E1A] text-white'
                      : 'border-[#C6C6BE] bg-white text-[#3F4E4A] hover:border-[#081E1A] hover:text-[#081E1A]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Empty State */}
        {domains.length === 0 ? (
          <div className="mt-10 border border-[#D4D4CD] bg-white px-6 py-12 text-center">
            <p className="font-display text-2xl text-[#081E1A]">
              {search.trim()
                ? `"${search.trim()}" is not in owned inventory`
                : 'No matching names in owned inventory'}
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#55635F]">
              Hand this target to our Stealth Procurement desk to trace the current holder and negotiate under NDA.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex min-h-[42px] items-center gap-2 border border-[#081E1A] bg-white px-5 py-2.5 text-sm font-medium text-[#081E1A] transition-colors hover:bg-[#EBEBE6]"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Filters
              </button>
              <button
                type="button"
                onClick={() => onRequestProcurement(search.trim())}
                className="inline-flex min-h-[42px] items-center gap-2 bg-[#CC3B23] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#A32D18]"
              >
                {search.trim()
                  ? `Procure "${search.trim()}" Off-Market`
                  : 'Request Stealth Procurement'}
              </button>
            </div>
          </div>
        ) : viewMode === 'ledger' ? (
          /* Institutional Ledger Sheet View */
          <div className="mt-10 overflow-x-auto border border-[#D4D4CD] bg-white">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#D4D4CD] bg-[#EBEBE6] font-mono text-[11px] uppercase tracking-wider text-[#55635F]">
                  <th className="px-5 py-3.5 font-medium">Domain</th>
                  <th className="px-4 py-3.5 font-medium">Status</th>
                  <th className="px-4 py-3.5 font-medium">Category</th>
                  <th className="px-4 py-3.5 font-medium">Est.</th>
                  <th className="px-4 py-3.5 font-medium">Registrar</th>
                  <th className="px-4 py-3.5 text-right font-medium">Floor</th>
                  <th className="px-4 py-3.5 text-right font-medium">Buy-Now</th>
                  <th className="px-5 py-3.5 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4DE]">
                {visibleDomains.map((domain) => {
                  const isClosed = domain.status === 'Closed';
                  const isPending = domain.status === 'Offer Pending';
                  return (
                    <tr
                      key={domain.id}
                      className="transition-colors duration-150 hover:bg-[#F5F5F2]"
                    >
                      <td className="px-5 py-4 font-mono font-semibold text-[#081E1A]">
                        <Link
                          href={`/domains/${domain.id}`}
                          className="hover:text-[#CC3B23] hover:underline hover:underline-offset-4"
                        >
                          {domain.name}
                        </Link>
                      </td>
                      <td className="px-4 py-4 font-mono text-xs">
                        <span
                          className={
                            isClosed
                              ? 'text-[#55635F]'
                              : isPending
                                ? 'text-[#8F6210]'
                                : 'text-[#146C46]'
                          }
                        >
                          {domain.status}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-xs text-[#3F4E4A]">
                        {domain.category}
                      </td>
                      <td className="px-4 py-4 font-mono text-xs tabular-nums text-[#55635F]">
                        {domain.registeredYear}
                      </td>
                      <td className="px-4 py-4 font-mono text-xs text-[#3F4E4A]">
                        {domain.registrar}
                      </td>
                      <td className="px-4 py-4 text-right font-mono text-xs tabular-nums text-[#55635F]">
                        {isClosed ? '—' : formatUsd(domain.floorOfferUsd)}
                      </td>
                      <td className="px-4 py-4 text-right font-mono font-medium tabular-nums text-[#081E1A]">
                        {formatUsd(domain.askingPriceUsd)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => onInspectDomain(domain)}
                          className="inline-flex items-center gap-1 whitespace-nowrap font-mono text-xs font-medium text-[#081E1A] underline decoration-[#D4D4CD] underline-offset-4 transition-colors hover:text-[#CC3B23] hover:decoration-[#CC3B23]"
                        >
                          <span>{isClosed ? 'View Case Study' : 'Inspect & Make Offer'}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          /* Swiss Hairline Architectural Matrix Grid */
          <div className="mt-8 grid grid-cols-1 gap-px border border-[#D4D4CD] bg-[#D4D4CD] md:grid-cols-2 lg:grid-cols-3">
            {visibleDomains.map((domain) => {
              const isClosed = domain.status === 'Closed';
              const isPending = domain.status === 'Offer Pending';

              return (
                <motion.article
                  key={domain.id}
                  layout
                  data-domain-card={domain.name}
                  className="group flex flex-col justify-between bg-white transition-colors duration-150 hover:bg-[#FAFBF9]"
                >
                  <div className="p-6 pb-5 sm:p-7 sm:pb-6">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-mono text-xl font-semibold tracking-tight text-[#081E1A]">
                        <Link
                          href={`/domains/${domain.id}`}
                          className="transition-colors hover:text-[#CC3B23] hover:underline hover:underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#CC3B23]"
                        >
                          {domain.name}
                        </Link>
                      </h3>
                      <span
                        className={`shrink-0 font-mono text-xs font-medium ${
                          isClosed
                            ? 'text-[#55635F]'
                            : isPending
                              ? 'text-[#8F6210]'
                              : 'text-[#146C46]'
                        }`}
                      >
                        {domain.status}
                      </span>
                    </div>

                    <div className="mt-3.5 border-b border-[#E4E4DE] pb-4">
                      <div className="font-mono text-[26px] font-medium leading-none tabular-nums text-[#081E1A]">
                        {formatUsd(domain.askingPriceUsd)}
                      </div>
                      <div className="mt-2 font-mono text-xs tabular-nums text-[#55635F]">
                        {isClosed
                          ? `Settled ${domain.closedDate ?? 'via Escrow'}`
                          : `Floor ${formatUsd(domain.floorOfferUsd)} · 0% buyer fee`}
                      </div>
                    </div>

                    <p className="mt-4 text-sm leading-[1.6] text-[#3F4E4A]">
                      {domain.summary}
                    </p>
                  </div>

                  <div className="mt-auto">
                    <div className="border-t border-[#E4E4DE] px-6 py-3 sm:px-7">
                      <div className="flex items-center gap-1.5 truncate font-mono text-[10.5px] tracking-[-0.015em] text-[#55635F]">
                        <span className="truncate">{domain.category}</span>
                        <span aria-hidden="true" className="shrink-0">
                          ·
                        </span>
                        <span className="shrink-0 tabular-nums">
                          Est. {domain.registeredYear}
                        </span>
                        <span aria-hidden="true" className="shrink-0">
                          ·
                        </span>
                        <span className="truncate text-[#22302C]">
                          {domain.registrar}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onInspectDomain(domain)}
                      className={`flex min-h-[44px] w-full items-center justify-between border-t px-6 py-3 text-sm font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#CC3B23] sm:px-7 ${
                        isClosed
                          ? 'border-[#E4E4DE] bg-[#F5F5F2] text-[#3F4E4A] hover:bg-[#EBEBE6] hover:text-[#081E1A]'
                          : 'border-[#E4E4DE] bg-[#FAF9F6] text-[#081E1A] group-hover:border-[#081E1A] group-hover:bg-[#081E1A] group-hover:text-white hover:border-[#081E1A] hover:bg-[#081E1A] hover:text-white'
                      }`}
                    >
                      <span>{isClosed ? 'View Case Study' : 'Inspect & Make Offer'}</span>
                      <ArrowUpRight className="h-4 w-4 shrink-0" />
                    </button>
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
              className="inline-flex min-h-[42px] items-center gap-2 border border-[#081E1A] bg-white px-6 py-2.5 text-xs font-medium uppercase tracking-wider text-[#081E1A] transition-colors duration-150 hover:bg-[#081E1A] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#CC3B23]"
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

        <div className="mt-10 border-t border-[#D4D4CD] pt-6">
          <div className="mb-3 font-mono text-[11px] uppercase tracking-[0.12em] text-[#55635F]">
            Direct Asset Dossiers
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 font-mono text-xs sm:grid-cols-4 lg:grid-cols-6">
            {allDomains.map((asset) => (
              <Link
                key={asset.id}
                href={`/domains/${asset.id}`}
                className="truncate text-[#22302C] underline decoration-[#D4D4CD] underline-offset-4 transition-colors hover:text-[#CC3B23] hover:decoration-[#CC3B23]"
              >
                {asset.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
