export type TldOption =
  | 'all'
  | '.com'
  | '.ai'
  | '.io'
  | '.pro'
  | '.co'
  | '.net'
  | '.org'
  | '.app';

export type DomainStatus = 'Available' | 'Offer Pending' | 'Closed';

export type DomainCategory =
  | 'Finance & Escrow'
  | 'AI & Compute'
  | 'Infrastructure'
  | 'Enterprise SaaS'
  | 'Brandable';

export type BuyerStageFit =
  | 'Seed – Series B'
  | 'Growth / Rebrand'
  | 'Enterprise';

export type SortOption =
  | 'featured'
  | 'price-asc'
  | 'price-desc'
  | 'age-desc'
  | 'length-asc';

export type FeeSplit = 'buyer' | 'split' | 'seller';

export type EngagementType =
  | 'direct'
  | 'procurement'
  | 'strategy'
  | 'advisory'
  | 'acquire'
  | 'represent'
  | 'valuation';

export interface DomainAsset {
  id: string;
  name: string;
  sld: string;
  tld: Exclude<TldOption, 'all'>;
  askingPriceUsd: number;
  floorOfferUsd: number;
  status: DomainStatus;
  category: DomainCategory;
  buyerStageFit?: BuyerStageFit;
  registeredYear: number;
  registrar: string;
  transferReady: boolean;
  summary: string;
  useCases: string[];
  featuredRank: number;
  closedDate?: string;
}

export interface DomainFilterParams {
  search?: string;
  tld?: TldOption;
  status?: 'all' | 'Available' | 'Closed';
  sort?: SortOption;
}

export interface PortfolioMetrics {
  availableCount: number;
  closedCount: number;
  minAskingUsd: number;
  maxAskingUsd: number;
  medianAskingUsd: number;
  totalPortfolioValueUsd: number;
  buyerCommissionPct: number;
}

export interface EscrowBreakdown {
  offerAmountUsd: number;
  escrowFeeUsd: number;
  buyerFeeUsd: number;
  sellerFeeUsd: number;
  buyerTotalUsd: number;
  sellerNetUsd: number;
  feeRateLabel: string;
}

export interface ProcurementEconomics {
  targetAssetUsd: number;
  coldOutreachEstimatedUsd: number;
  estimatedNegotiatedUsd: number;
  estimatedGrossSavingsUsd: number;
  retainerFeeUsd: number;
  successFeeUsd: number;
  strategyCreditAppliedUsd: number;
  totalProcurementFeeUsd: number;
  netAllInCostUsd: number;
  netAdvantageVsColdUsd: number;
  directOwnedTotalUsd: number;
}

export interface ServiceTierMetric {
  id: 'direct' | 'strategy' | 'procurement';
  code: string;
  title: string;
  feeHeadline: string;
  feeSubline: string;
  turnaroundSla: string;
  idealFor: string;
  deliverables: string[];
  ctaLabel: string;
}

export interface PracticeBenchmark {
  label: string;
  value: string;
  detail: string;
}

export interface ValuationEstimate {
  normalizedDomain: string;
  sld: string;
  tld: string;
  sldLength: number;
  tierLabel: string;
  lowEstimateUsd: number;
  midEstimateUsd: number;
  highEstimateUsd: number;
  rationalePoints: string[];
}

export interface OfferInput {
  domainId: string;
  domainName: string;
  offerAmountUsd: number;
  feeSplit: FeeSplit;
  buyerName: string;
  buyerEmail: string;
  company?: string;
  notes?: string;
}

export interface MandateInput {
  mandateType: EngagementType;
  targetDomain: string;
  budgetRange: string;
  contactName: string;
  contactEmail: string;
  organization?: string;
  confidentialNotes?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export const SERVICE_TIERS: ServiceTierMetric[] = [
  {
    id: 'direct',
    code: 'PILLAR 01 · OWNED INVENTORY',
    title: 'Direct Portfolio Acquisition',
    feeHeadline: '0% Buyer Commission',
    feeSubline: 'Acquire directly from owner · Escrow 50/50 or buyer-paid',
    turnaroundSla: '24–48 hr transfer initiation',
    idealFor: 'Founders & brands ready to deploy a clean, pre-vetted name immediately.',
    deliverables: [
      'Direct owner chain of title — zero broker markup',
      'Instant Buy-Now or floor-guided Make Offer',
      'EPP auth release & registrar push within 48h of cleared funds',
    ],
    ctaLabel: 'Browse Owned Inventory',
  },
  {
    id: 'strategy',
    code: 'PILLAR 02 · ADVISORY',
    title: 'Brand & Domain Strategy Sprint',
    feeHeadline: '$3,500 Fixed Fee',
    feeSubline: '100% credited if you acquire an owned or procured name within 90 days',
    turnaroundSla: '5 business days delivery',
    idealFor: 'Seed–Series B teams deciding between exact-match .com, .ai, or .pro architecture.',
    deliverables: [
      '12–15 vetted available or realistically acquirable name candidates',
      'USPTO, EUIPO & UKIPO trademark class conflict pre-screening',
      'TLD defense roadmap, phonetic recall & type-in friction audit',
    ],
    ctaLabel: 'Book Strategy Sprint',
  },
  {
    id: 'procurement',
    code: 'PILLAR 03 · OFF-MARKET',
    title: 'Stealth Acquisition Procurement',
    feeHeadline: '$1,500 + 10% Success',
    feeSubline: '$2,500 minimum success fee · Typical target deal $10k–$180k',
    turnaroundSla: '72h owner trace · 7–14 day avg close',
    idealFor: 'Companies targeting an already-registered domain without triggering venture pricing.',
    deliverables: [
      'Deep registrant tracing & multi-channel blind outreach under NDA',
      'Comparable precedent anchoring to prevent cold-inbound price inflation',
      'End-to-end negotiation, bill of sale & dual-control escrow closing',
    ],
    ctaLabel: 'Initiate Stealth Mandate',
  },
];

export const PRACTICE_BENCHMARKS: PracticeBenchmark[] = [
  {
    label: 'Target Asset Tier',
    value: '$10k – $180k',
    detail: 'Mid-to-high range sweet spot for Seed–Series C & rebrands',
  },
  {
    label: 'Owned Portfolio Fee',
    value: '0% Markup',
    detail: 'Zero buyer commission when acquiring directly from our portfolio',
  },
  {
    label: 'Quote Compression',
    value: '18% – 32%',
    detail: 'Typical savings vs unrepresented cold corporate inquiries',
  },
  {
    label: 'Owner Trace SLA',
    value: '72 Hours',
    detail: 'Verified registrant identification & initial outreach dispatch',
  },
];

export const TLD_BADGE_MAP: Record<Exclude<TldOption, 'all'>, string> = {
  '.com': '/assets/aistudio/tld-com_4e6f890c.svg',
  '.ai': '/assets/aistudio/tld-ai_0a95f19b.svg',
  '.io': '/assets/aistudio/tld-io_6e3b286b.svg',
  '.pro': '/assets/aistudio/tld-pro_93711649.svg',
  '.co': '/assets/aistudio/tld-co_14b5f53d.svg',
  '.net': '/assets/aistudio/tld-net_ac97dd87.svg',
  '.org': '/assets/aistudio/tld-org_1595dac4.svg',
  '.app': '/assets/aistudio/tld-app_dd6f6f8f.svg',
};

export const TLD_FILTERS: { value: TldOption; label: string }[] = [
  { value: 'all', label: 'All TLDs' },
  { value: '.com', label: '.com' },
  { value: '.ai', label: '.ai' },
  { value: '.io', label: '.io' },
  { value: '.pro', label: '.pro' },
  { value: '.co', label: '.co' },
  { value: '.net', label: '.net' },
  { value: '.org', label: '.org' },
  { value: '.app', label: '.app' },
];

export const CURATED_DOMAINS: DomainAsset[] = [
  {
    id: 'clearing-com',
    name: 'clearing.com',
    sld: 'clearing',
    tld: '.com',
    askingPriceUsd: 340000,
    floorOfferUsd: 265000,
    status: 'Available',
    category: 'Finance & Escrow',
    buyerStageFit: 'Enterprise',
    registeredYear: 1996,
    registrar: 'MarkMonitor',
    transferReady: true,
    summary:
      'Single-word financial settlement noun with 29 years of continuous registration history and clean institutional provenance.',
    useCases: ['Cross-border settlement rail', 'B2B treasury clearinghouse', 'Digital custody platform'],
    featuredRank: 1,
  },
  {
    id: 'inference-ai',
    name: 'inference.ai',
    sld: 'inference',
    tld: '.ai',
    askingPriceUsd: 185000,
    floorOfferUsd: 140000,
    status: 'Available',
    category: 'AI & Compute',
    buyerStageFit: 'Growth / Rebrand',
    registeredYear: 2018,
    registrar: 'Namecheap Institutional',
    transferReady: true,
    summary:
      'Category-defining AI compute term suited for GPU cloud providers, model serving runtimes, or enterprise inference APIs.',
    useCases: ['Distributed GPU serving cloud', 'Low-latency AI gateway', 'Enterprise LLM router'],
    featuredRank: 2,
  },
  {
    id: 'ledgerflow-com',
    name: 'ledgerflow.com',
    sld: 'ledgerflow',
    tld: '.com',
    askingPriceUsd: 125000,
    floorOfferUsd: 95000,
    status: 'Available',
    category: 'Finance & Escrow',
    buyerStageFit: 'Growth / Rebrand',
    registeredYear: 2011,
    registrar: 'SafeNames',
    transferReady: true,
    summary:
      'High-clarity fintech compound combining audit authority with real-time reconciliation workflows.',
    useCases: ['Automated ERP & close software', 'Multi-entity treasury platform', 'Embedded accounting API'],
    featuredRank: 3,
  },
  {
    id: 'vaults-pro',
    name: 'vaults.pro',
    sld: 'vaults',
    tld: '.pro',
    askingPriceUsd: 48000,
    floorOfferUsd: 36000,
    status: 'Available',
    category: 'Finance & Escrow',
    buyerStageFit: 'Seed – Series B',
    registeredYear: 2016,
    registrar: 'Cloudflare Registrar',
    transferReady: true,
    summary:
      'Crisp six-letter security and custody identity built for institutional asset storage, key management, or digital escrow.',
    useCases: ['Multi-sig custody infrastructure', 'Enterprise secrets manager', 'Escrow & wealth vault'],
    featuredRank: 4,
  },
  {
    id: 'monolith-io',
    name: 'monolith.io',
    sld: 'monolith',
    tld: '.io',
    askingPriceUsd: 62000,
    floorOfferUsd: 48000,
    status: 'Available',
    category: 'Infrastructure',
    buyerStageFit: 'Seed – Series B',
    registeredYear: 2014,
    registrar: 'Gandi Corporate',
    transferReady: true,
    summary:
      'Iconic developer infrastructure name with unmistakable authority across cloud tooling, databases, and systems engineering.',
    useCases: ['Developer platform & CLI', 'Storage engine', 'Infrastructure-as-code suite'],
    featuredRank: 5,
  },
  {
    id: 'sentinel-net',
    name: 'sentinel.net',
    sld: 'sentinel',
    tld: '.net',
    askingPriceUsd: 74000,
    floorOfferUsd: 55000,
    status: 'Available',
    category: 'Infrastructure',
    buyerStageFit: 'Growth / Rebrand',
    registeredYear: 2002,
    registrar: 'CSC Digital Brand',
    transferReady: true,
    summary:
      'Legacy 2002 security and network monitoring domain carrying deep authority for zero-trust and perimeter defense teams.',
    useCases: ['Zero-trust network security', 'Threat telemetry mesh', 'DNS & edge protection'],
    featuredRank: 6,
  },
  {
    id: 'tensor-ai',
    name: 'tensor.ai',
    sld: 'tensor',
    tld: '.ai',
    askingPriceUsd: 210000,
    floorOfferUsd: 210000,
    status: 'Closed',
    category: 'AI & Compute',
    buyerStageFit: 'Enterprise',
    registeredYear: 2017,
    registrar: 'Escrow Verified',
    transferReady: false,
    summary:
      'Discreet acquisition completed in 6 business days under dual-party NDA for a Series B foundation-model team.',
    useCases: ['Foundation model infrastructure'],
    featuredRank: 7,
    closedDate: '2025-11',
  },
  {
    id: 'meridian-pro',
    name: 'meridian.pro',
    sld: 'meridian',
    tld: '.pro',
    askingPriceUsd: 29500,
    floorOfferUsd: 22000,
    status: 'Available',
    category: 'Enterprise SaaS',
    buyerStageFit: 'Seed – Series B',
    registeredYear: 2017,
    registrar: 'Cloudflare Registrar',
    transferReady: true,
    summary:
      'Classic navigational and advisory noun ideal for legal-tech, financial planning, or precision enterprise analytics.',
    useCases: ['Executive intelligence suite', 'Cross-border advisory firm', 'Supply-chain telemetry'],
    featuredRank: 8,
  },
  {
    id: 'dispatch-app',
    name: 'dispatch.app',
    sld: 'dispatch',
    tld: '.app',
    askingPriceUsd: 42000,
    floorOfferUsd: 32000,
    status: 'Available',
    category: 'Enterprise SaaS',
    buyerStageFit: 'Seed – Series B',
    registeredYear: 2018,
    registrar: 'Squarespace Domains',
    transferReady: true,
    summary:
      'Action-oriented operational verb paired with the HTTPS-enforced .app namespace for logistics, field ops, or incident routing.',
    useCases: ['Fleet & field dispatch SaaS', 'On-call incident orchestration', 'Same-day fulfillment API'],
    featuredRank: 9,
  },
  {
    id: 'kestrel-co',
    name: 'kestrel.co',
    sld: 'kestrel',
    tld: '.co',
    askingPriceUsd: 34000,
    floorOfferUsd: 25000,
    status: 'Available',
    category: 'Brandable',
    buyerStageFit: 'Seed – Series B',
    registeredYear: 2015,
    registrar: 'Porkbun',
    transferReady: true,
    summary:
      'Sharp, phonetic seven-letter brand name combining precision flight imagery with crisp startup-ready memorability.',
    useCases: ['Aerospace & defense software', 'High-frequency trading desk', 'Venture studio'],
    featuredRank: 10,
  },
  {
    id: 'commons-org',
    name: 'commons.org',
    sld: 'commons',
    tld: '.org',
    askingPriceUsd: 88000,
    floorOfferUsd: 88000,
    status: 'Closed',
    category: 'Infrastructure',
    buyerStageFit: 'Enterprise',
    registeredYear: 1998,
    registrar: 'Escrow Verified',
    transferReady: false,
    summary:
      'Procured via institutional escrow from original 1998 registrant to an open-source research foundation.',
    useCases: ['Open-source governance foundation'],
    featuredRank: 11,
    closedDate: '2026-01',
  },
  {
    id: 'arbiter-pro',
    name: 'arbiter.pro',
    sld: 'arbiter',
    tld: '.pro',
    askingPriceUsd: 36000,
    floorOfferUsd: 28000,
    status: 'Available',
    category: 'Finance & Escrow',
    buyerStageFit: 'Seed – Series B',
    registeredYear: 2019,
    registrar: 'Cloudflare Registrar',
    transferReady: true,
    summary:
      'Authoritative trust, compliance, and dispute-resolution domain engineered for legal AI or automated underwriting.',
    useCases: ['Automated contract arbitration', 'Compliance verification engine', 'Escrow settlement portal'],
    featuredRank: 12,
  },
];

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function computePortfolioMetrics(domains: DomainAsset[]): PortfolioMetrics {
  const available = domains.filter((d) => d.status !== 'Closed');
  const closed = domains.filter((d) => d.status === 'Closed');
  const prices = available.map((d) => d.askingPriceUsd).sort((a, b) => a - b);

  if (prices.length === 0) {
    return {
      availableCount: 0,
      closedCount: closed.length,
      minAskingUsd: 0,
      maxAskingUsd: 0,
      medianAskingUsd: 0,
      totalPortfolioValueUsd: 0,
      buyerCommissionPct: 0,
    };
  }

  const mid = Math.floor(prices.length / 2);
  const medianAskingUsd =
    prices.length % 2 === 0
      ? Math.round((prices[mid - 1] + prices[mid]) / 2)
      : prices[mid];

  return {
    availableCount: available.length,
    closedCount: closed.length,
    minAskingUsd: prices[0],
    maxAskingUsd: prices[prices.length - 1],
    medianAskingUsd,
    totalPortfolioValueUsd: prices.reduce((acc, p) => acc + p, 0),
    buyerCommissionPct: 0,
  };
}

export function calculateProcurementEconomics(
  targetAssetUsd: number,
  applyStrategyCredit = false
): ProcurementEconomics {
  const safeTarget =
    Number.isFinite(targetAssetUsd) && targetAssetUsd > 0
      ? Math.round(targetAssetUsd)
      : 0;

  if (safeTarget === 0) {
    return {
      targetAssetUsd: 0,
      coldOutreachEstimatedUsd: 0,
      estimatedNegotiatedUsd: 0,
      estimatedGrossSavingsUsd: 0,
      retainerFeeUsd: 1500,
      successFeeUsd: 2500,
      strategyCreditAppliedUsd: 0,
      totalProcurementFeeUsd: 4000,
      netAllInCostUsd: 4000,
      netAdvantageVsColdUsd: 0,
      directOwnedTotalUsd: 0,
    };
  }

  // Unrepresented corporate cold inquiries typically face a 28% anchor premium above blind-negotiated clearing price.
  const coldOutreachEstimatedUsd = Math.round((safeTarget * 1.28) / 500) * 500;
  const estimatedNegotiatedUsd = safeTarget;
  const estimatedGrossSavingsUsd = Math.max(0, coldOutreachEstimatedUsd - estimatedNegotiatedUsd);

  const retainerFeeUsd = 1500;
  const rawSuccessFee = Math.max(2500, Math.round(estimatedNegotiatedUsd * 0.1));
  const strategyCreditAppliedUsd = applyStrategyCredit ? 3500 : 0;
  const grossAdvisoryFee = retainerFeeUsd + rawSuccessFee;
  const totalProcurementFeeUsd = Math.max(0, grossAdvisoryFee - strategyCreditAppliedUsd);

  const escrowDirect = calculateEscrowBreakdown(safeTarget, 'split');
  const escrowProcured = calculateEscrowBreakdown(estimatedNegotiatedUsd, 'split');

  const netAllInCostUsd =
    estimatedNegotiatedUsd + totalProcurementFeeUsd + escrowProcured.buyerFeeUsd;
  const netAdvantageVsColdUsd = coldOutreachEstimatedUsd - netAllInCostUsd;

  return {
    targetAssetUsd: safeTarget,
    coldOutreachEstimatedUsd,
    estimatedNegotiatedUsd,
    estimatedGrossSavingsUsd,
    retainerFeeUsd,
    successFeeUsd: rawSuccessFee,
    strategyCreditAppliedUsd,
    totalProcurementFeeUsd,
    netAllInCostUsd,
    netAdvantageVsColdUsd,
    directOwnedTotalUsd: safeTarget + escrowDirect.buyerFeeUsd,
  };
}

export function filterAndSortDomains(
  domains: DomainAsset[],
  params: DomainFilterParams = {}
): DomainAsset[] {
  const search = (params.search ?? '').trim().toLowerCase();
  const tld = params.tld ?? 'all';
  const status = params.status ?? 'all';
  const sort = params.sort ?? 'featured';

  const filtered = domains.filter((domain) => {
    if (tld !== 'all' && domain.tld !== tld) {
      return false;
    }

    if (status === 'Available') {
      if (domain.status !== 'Available' && domain.status !== 'Offer Pending') {
        return false;
      }
    } else if (status === 'Closed') {
      if (domain.status !== 'Closed') {
        return false;
      }
    }

    if (search.length > 0) {
      const haystack = [
        domain.name,
        domain.sld,
        domain.tld,
        domain.category,
        domain.buyerStageFit ?? '',
        domain.summary,
        ...domain.useCases,
      ]
        .join(' ')
        .toLowerCase();

      if (!haystack.includes(search)) {
        return false;
      }
    }

    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    switch (sort) {
      case 'price-asc':
        return a.askingPriceUsd - b.askingPriceUsd;
      case 'price-desc':
        return b.askingPriceUsd - a.askingPriceUsd;
      case 'age-desc':
        return a.registeredYear - b.registeredYear;
      case 'length-asc':
        return a.sld.length - b.sld.length || a.askingPriceUsd - b.askingPriceUsd;
      case 'featured':
      default:
        return a.featuredRank - b.featuredRank;
    }
  });

  return sorted;
}

export function calculateEscrowBreakdown(
  offerAmountUsd: number,
  feeSplit: FeeSplit = 'split'
): EscrowBreakdown {
  const safeAmount =
    Number.isFinite(offerAmountUsd) && offerAmountUsd > 0 ? Math.round(offerAmountUsd) : 0;
  if (safeAmount === 0) {
    return {
      offerAmountUsd: 0,
      escrowFeeUsd: 0,
      buyerFeeUsd: 0,
      sellerFeeUsd: 0,
      buyerTotalUsd: 0,
      sellerNetUsd: 0,
      feeRateLabel: '1.5% up to $50k · 1.0% above $50k ($750 min)',
    };
  }

  const firstTier = Math.min(safeAmount, 50000) * 0.015;
  const secondTier = Math.max(0, safeAmount - 50000) * 0.01;
  const escrowFeeUsd = Math.max(750, Math.round(firstTier + secondTier));

  let buyerFeeUsd = 0;
  let sellerFeeUsd = 0;

  if (feeSplit === 'buyer') {
    buyerFeeUsd = escrowFeeUsd;
  } else if (feeSplit === 'seller') {
    sellerFeeUsd = escrowFeeUsd;
  } else {
    buyerFeeUsd = Math.ceil(escrowFeeUsd / 2);
    sellerFeeUsd = escrowFeeUsd - buyerFeeUsd;
  }

  return {
    offerAmountUsd: safeAmount,
    escrowFeeUsd,
    buyerFeeUsd,
    sellerFeeUsd,
    buyerTotalUsd: safeAmount + buyerFeeUsd,
    sellerNetUsd: Math.max(0, safeAmount - sellerFeeUsd),
    feeRateLabel: '1.5% up to $50k · 1.0% above $50k ($750 min)',
  };
}

const TLD_MULTIPLIERS: Record<string, { factor: number; label: string }> = {
  '.com': { factor: 4.4, label: 'Global Flagship (.com)' },
  '.ai': { factor: 3.1, label: 'AI Category Premium (.ai)' },
  '.io': { factor: 1.9, label: 'Developer Standard (.io)' },
  '.pro': { factor: 1.5, label: 'Professional Registry (.pro)' },
  '.org': { factor: 1.75, label: 'Institutional Trust (.org)' },
  '.net': { factor: 1.45, label: 'Network Legacy (.net)' },
  '.co': { factor: 1.35, label: 'Venture Compact (.co)' },
  '.app': { factor: 1.4, label: 'Application Namespace (.app)' },
};

export function estimateDomainValuation(
  rawDomain: string,
  annualSearchOrTrafficHint = 0
): ValuationEstimate | null {
  const cleaned = rawDomain
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .split('/')[0];

  const dotIdx = cleaned.indexOf('.');
  if (dotIdx <= 0 || dotIdx === cleaned.length - 1) {
    return null;
  }

  const sld = cleaned.slice(0, dotIdx);
  const tld = cleaned.slice(dotIdx);

  if (!/^[a-z0-9-]+$/.test(sld) || !/^\.[a-z0-9.]+$/.test(tld)) {
    return null;
  }

  const sldLength = sld.length;
  let baseScore = 4500;

  if (sldLength <= 3) baseScore = 62000;
  else if (sldLength === 4) baseScore = 36000;
  else if (sldLength === 5) baseScore = 22000;
  else if (sldLength <= 7) baseScore = 14500;
  else if (sldLength <= 10) baseScore = 8800;
  else if (sldLength <= 14) baseScore = 4400;
  else baseScore = 1800;

  const hasHyphen = sld.includes('-');
  const hasDigit = /\d/.test(sld);
  const vowelCount = (sld.match(/[aeiouy]/g) ?? []).length;
  const pronounceable = vowelCount >= 1 && !hasHyphen && !hasDigit;

  const rationalePoints: string[] = [];

  if (sldLength <= 6) {
    rationalePoints.push(`Compact ${sldLength}-character string preserves recall and type-in velocity.`);
  } else {
    rationalePoints.push(`${sldLength}-character string places higher emphasis on exact semantic clarity.`);
  }

  if (hasHyphen) {
    baseScore *= 0.32;
    rationalePoints.push('Hyphenation reduces institutional buyer liquidity by ~65%.');
  }
  if (hasDigit) {
    baseScore *= 0.58;
    rationalePoints.push('Numeric characters narrow brand positioning unless part of an established code.');
  }
  if (pronounceable) {
    baseScore *= 1.18;
    rationalePoints.push('Clean phonetic structure supports verbal recall and radio/word-of-mouth transfer.');
  }

  const tldMeta = TLD_MULTIPLIERS[tld] ?? { factor: 0.75, label: `Niche Extension (${tld})` };
  rationalePoints.push(`Extension tier classified as ${tldMeta.label}.`);

  const trafficBonus =
    Number.isFinite(annualSearchOrTrafficHint) && annualSearchOrTrafficHint > 0
      ? Math.min(75000, Math.round(annualSearchOrTrafficHint * 0.45))
      : 0;

  if (trafficBonus > 0) {
    rationalePoints.push('Direct type-in / commercial demand signal factored into upper-range multiple.');
  }

  const rawMid = Math.round((baseScore * tldMeta.factor + trafficBonus) / 500) * 500;
  const midEstimateUsd = Math.max(1500, rawMid);
  const lowEstimateUsd = Math.max(1000, Math.round((midEstimateUsd * 0.72) / 500) * 500);
  const highEstimateUsd = Math.round((midEstimateUsd * 1.38) / 500) * 500;

  return {
    normalizedDomain: `${sld}${tld}`,
    sld,
    tld,
    sldLength,
    tierLabel: tldMeta.label,
    lowEstimateUsd,
    midEstimateUsd,
    highEstimateUsd,
    rationalePoints,
  };
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_OFFER_USD = 50_000_000;

export function validateOfferInput(input: Partial<OfferInput>): ValidationResult {
  const errors: Record<string, string> = {};

  const domainName = typeof input.domainName === 'string' ? input.domainName.trim() : '';
  if (domainName.length < 3 || domainName.length > 253 || /[\x00-\x1F\x7F]/.test(domainName)) {
    errors.domainName = 'A valid domain name (3–253 characters) is required.';
  }

  if (
    typeof input.offerAmountUsd !== 'number' ||
    !Number.isFinite(input.offerAmountUsd) ||
    input.offerAmountUsd < 1000 ||
    input.offerAmountUsd > MAX_OFFER_USD
  ) {
    errors.offerAmountUsd = 'Enter a serious offer between $1,000 and $50,000,000 USD.';
  }

  const buyerName = typeof input.buyerName === 'string' ? input.buyerName.trim() : '';
  if (buyerName.length < 2 || buyerName.length > 120 || /[\x00-\x1F\x7F]/.test(buyerName)) {
    errors.buyerName = 'Enter a valid representative name (2–120 characters).';
  }

  const buyerEmail = typeof input.buyerEmail === 'string' ? input.buyerEmail.trim() : '';
  if (
    buyerEmail.length < 5 ||
    buyerEmail.length > 254 ||
    /[\x00-\x1F\x7F]/.test(buyerEmail) ||
    !EMAIL_PATTERN.test(buyerEmail)
  ) {
    errors.buyerEmail = 'Enter a valid corporate or personal email address.';
  }

  if (typeof input.company === 'string' && input.company.trim().length > 160) {
    errors.company = 'Organization name must be 160 characters or fewer.';
  }

  if (typeof input.notes === 'string' && input.notes.trim().length > 1000) {
    errors.notes = 'Preferred registrar and terms notes must be 1,000 characters or fewer.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateMandateInput(input: Partial<MandateInput>): ValidationResult {
  const errors: Record<string, string> = {};

  const targetDomain = typeof input.targetDomain === 'string' ? input.targetDomain.trim() : '';
  if (targetDomain.length < 3 || targetDomain.length > 253 || /[\x00-\x1F\x7F]/.test(targetDomain)) {
    errors.targetDomain = 'Specify the domain, project name, or keyword profile (3–253 characters).';
  }

  const budgetRange = typeof input.budgetRange === 'string' ? input.budgetRange.trim() : '';
  if (budgetRange.length < 2 || budgetRange.length > 80 || /[\x00-\x1F\x7F]/.test(budgetRange)) {
    errors.budgetRange = 'Select a target acquisition or advisory budget range.';
  }

  const contactName = typeof input.contactName === 'string' ? input.contactName.trim() : '';
  if (contactName.length < 2 || contactName.length > 120 || /[\x00-\x1F\x7F]/.test(contactName)) {
    errors.contactName = 'Enter your full name (2–120 characters).';
  }

  const contactEmail = typeof input.contactEmail === 'string' ? input.contactEmail.trim() : '';
  if (
    contactEmail.length < 5 ||
    contactEmail.length > 254 ||
    /[\x00-\x1F\x7F]/.test(contactEmail) ||
    !EMAIL_PATTERN.test(contactEmail)
  ) {
    errors.contactEmail = 'Enter a valid email address for NDA correspondence.';
  }

  if (typeof input.organization === 'string' && input.organization.trim().length > 160) {
    errors.organization = 'Organization name must be 160 characters or fewer.';
  }

  if (typeof input.confidentialNotes === 'string' && input.confidentialNotes.trim().length > 1000) {
    errors.confidentialNotes = 'Notes must be 1,000 characters or fewer.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
