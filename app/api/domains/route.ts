import { NextRequest, NextResponse } from 'next/server';
import {
  DomainFilterParams,
  filterAndSortDomains,
  SortOption,
  TldOption,
} from '@/lib/domain-catalog';
import { getDomainsCatalog } from '@/lib/hostinger-headless';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const search = searchParams.get('search') ?? '';
  const tldParam = (searchParams.get('tld') ?? 'all') as TldOption;
  const statusParam = (searchParams.get('status') ?? 'all') as DomainFilterParams['status'];
  const sortParam = (searchParams.get('sort') ?? 'featured') as SortOption;

  const { domains, source } = await getDomainsCatalog();
  const filtered = filterAndSortDomains(domains, {
    search,
    tld: tldParam,
    status: statusParam,
    sort: sortParam,
  });

  return NextResponse.json({
    domains: filtered,
    totalCount: domains.length,
    filteredCount: filtered.length,
    source,
  });
}
