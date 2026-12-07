import { NextRequest, NextResponse } from 'next/server';
import {
  DomainFilterParams,
  filterAndSortDomains,
  SortOption,
  TldOption,
} from '@/lib/domain-catalog';
import { getDomainsCatalog } from '@/lib/hostinger-headless';
import {
  checkRateLimit,
  clampCleanText,
  extractClientIp,
  recordSecurityEvent,
} from '@/lib/security';

const ALLOWED_TLDS = new Set<TldOption>([
  'all',
  '.com',
  '.ai',
  '.io',
  '.pro',
  '.co',
  '.net',
  '.org',
  '.app',
]);

const ALLOWED_STATUSES = new Set<NonNullable<DomainFilterParams['status']>>([
  'all',
  'Available',
  'Closed',
]);

const ALLOWED_SORTS = new Set<SortOption>([
  'featured',
  'price-asc',
  'price-desc',
  'age-desc',
  'length-asc',
]);

export async function GET(request: NextRequest) {
  const clientIp = extractClientIp(request.headers);
  const rateCheck = checkRateLimit(`get:domains:${clientIp}`, 60, 60_000);
  if (!rateCheck.allowed) {
    recordSecurityEvent(
      'rate_limit_hit',
      '/api/domains',
      'GET domains catalog rate limit exceeded'
    );
    return NextResponse.json(
      { error: 'Too many catalog requests. Please retry shortly.' },
      {
        status: 429,
        headers: {
          'Retry-After': String(rateCheck.retryAfterSeconds),
          'Cache-Control': 'no-store',
        },
      }
    );
  }

  const { searchParams } = new URL(request.url);

  const search = clampCleanText(searchParams.get('search') ?? '', 120);
  const rawTld = (searchParams.get('tld') ?? 'all').trim();
  const rawStatus = (searchParams.get('status') ?? 'all').trim();
  const rawSort = (searchParams.get('sort') ?? 'featured').trim();

  if (
    !ALLOWED_TLDS.has(rawTld as TldOption) ||
    !ALLOWED_STATUSES.has(rawStatus as NonNullable<DomainFilterParams['status']>) ||
    !ALLOWED_SORTS.has(rawSort as SortOption)
  ) {
    return NextResponse.json(
      { error: 'Invalid catalog filter or sort parameter.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const { domains } = await getDomainsCatalog();
  const filtered = filterAndSortDomains(domains, {
    search,
    tld: rawTld as TldOption,
    status: rawStatus as DomainFilterParams['status'],
    sort: rawSort as SortOption,
  });

  return NextResponse.json(
    {
      domains: filtered,
      totalCount: domains.length,
      filteredCount: filtered.length,
    },
    {
      headers: {
        'Cache-Control': 'public, max-age=30, stale-while-revalidate=60',
      },
    }
  );
}
