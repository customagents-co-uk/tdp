export interface EditorialBullet {
  label: string;
  text: string;
}

export interface EditorialComparisonTable {
  headers: [string, string, string];
  rows: Array<[string, string, string]>;
}

export interface EditorialFaq {
  question: string;
  answer: string;
}

export interface EditorialSection {
  id?: string;
  heading: string;
  paragraphs: string[];
  checklist?: string[];
  bullets?: EditorialBullet[];
  orderedSteps?: EditorialBullet[];
  comparisonTable?: EditorialComparisonTable;
  closingParagraph?: string;
}

export interface EditorialGuide {
  slug: string;
  pillar: string;
  title: string;
  shortTitle: string;
  metaDescription: string;
  readingTime: string;
  publishedAt: string;
  updatedAt: string;
  summary: string;
  audience: string;
  sections: EditorialSection[];
  calloutHeading?: string;
  calloutBody?: string;
  faqs?: EditorialFaq[];
  relatedCta: {
    label: string;
    href: string;
  };
}

export const EDITORIAL_GUIDES: EditorialGuide[] = [
  {
    slug: 'stealth-domain-acquisition-without-revealing-buyer',
    pillar: 'Acquisition Playbook',
    title: 'Stealth Domain Acquisition Without Revealing Buyer: Avoiding the Brand Tax',
    shortTitle: 'Stealth Acquisition: Avoid Brand Tax',
    metaDescription:
      'Learn how stealth domain acquisition without revealing buyer identity prevents brand tax on unannounced launches and rebrands, compared with direct outreach.',
    readingTime: '6 min read',
    publishedAt: '2026-12-02',
    updatedAt: '2026-12-02',
    summary:
      'When a seller learns who wants a domain name, negotiations often shift from comparable sales to perceived budget and launch urgency. Stealth domain acquisition without revealing buyer identity keeps pricing anchored to asset value while protecting unannounced product roadmaps.',
    audience: 'Founders, corporate development teams, and rebranding leads protecting unannounced launches',
    sections: [
      {
        id: 'what-stealth-acquisition-is',
        heading: 'What Stealth Acquisition Means in Practice',
        paragraphs: [
          "A stealth acquisition is a structured domain purchase in which the operating company's identity, funding history, and product roadmap stay undisclosed during outreach, valuation framing, and initial transfer steps. Instead of emailing from a corporate address or inquiring through an internal brand team, a buyer operates through a neutral nominee or buyer-side broker who presents the inquiry as an independent acquisition offer.",
          'The goal is not deception for its own sake. It is price discipline and operational security: keeping the conversation focused on comparable domain sales, keyword or brand utility, and clear escrow terms rather than what the buyer could theoretically afford to pay.',
        ],
      },
      {
        id: 'why-direct-outreach-triggers-brand-tax',
        heading: 'Why Direct Outreach Triggers a Brand Tax',
        paragraphs: [
          "Direct outreach often exposes signals that a seller reads as leverage. Even a clean inquiry sent from a company domain, a corporate executive's LinkedIn profile, or a registered entity tied to a recent funding round tells a seller that the name may sit at the center of a strategic launch.",
        ],
        bullets: [
          {
            label: 'Perceived budget inflation',
            text: 'A seller who recognizes a venture-backed startup or established enterprise may anchor to an aspirational multiple rather than recent comparable sales.',
          },
          {
            label: 'Deadline pressure',
            text: 'If a seller suspects an imminent product launch, rebrand, or campaign freeze, waiting or holding out becomes more tempting.',
          },
          {
            label: 'Leakage risk',
            text: 'Unannounced names, code names, or category pivots can surface early if a casual inquiry tips off an owner or marketplace contact.',
          },
        ],
      },
      {
        id: 'stealth-vs-direct-outreach',
        heading: 'Stealth Acquisition vs. Direct Outreach',
        paragraphs: [
          'Choosing between stealth representation and direct outreach depends on how sensitive the name is to your roadmap and how transparent the market price already is.',
        ],
        comparisonTable: {
          headers: ['Dimension', 'Stealth Acquisition', 'Direct Outreach'],
          rows: [
            [
              'Buyer Identity',
              'Shielded behind broker or nominee',
              'Often visible via sender or lookup',
            ],
            [
              'Pricing Anchor',
              'Comparable sales and market demand',
              'Risk of perceived buyer budget',
            ],
            [
              'Roadmap Secrecy',
              'High during outreach and closing',
              'Lower if intent is inferred',
            ],
            [
              'Best Fit',
              'Unannounced launches and rebrands',
              'Listed prices or low-sensitivity names',
            ],
          ],
        },
        closingParagraph:
          'Direct outreach can still make sense when a domain has a clear asking price, a routine investor valuation, or no strategic tie to an unannounced initiative. Stealth acquisition becomes more valuable when the name signals a new category, a brand transition, or a high-stakes launch.',
      },
      {
        id: 'step-by-step-stealth-workflow',
        heading: 'How to Run a Stealth Domain Acquisition',
        paragraphs: [],
        orderedSteps: [
          {
            label: 'Establish comparable valuation first',
            text: 'Benchmark recent sales of similar length, extension, and commercial demand before setting an internal ceiling or opening offer.',
          },
          {
            label: 'Use a neutral buyer representative',
            text: 'Have a buyer-side broker or nominee initiate contact so initial exchanges stay objective and free of corporate signals.',
          },
          {
            label: 'Negotiate terms and tie-breakers early',
            text: 'Align on price, payment structure, transfer timeline, and confidentiality expectations before moving to formal contracts.',
          },
          {
            label: 'Close through licensed escrow',
            text: 'Use a recognized escrow service so funds are held securely and released only after domain control transfers cleanly.',
          },
          {
            label: 'Stage post-transfer DNS and WHOIS changes',
            text: 'Keep neutral nameservers and privacy protections in place until your launch or rebrand window arrives, as public DNS or ownership shifts can draw early attention.',
          },
        ],
      },
    ],
    calloutHeading: 'Request a Pre-Outreach Confidentiality Briefing',
    calloutBody:
      'Planning a product launch, rebrand, or defensive name purchase and want to avoid tipping off the owner? Schedule a pre-outreach confidentiality and proxy-outreach briefing to review comparable pricing, outreach risks, and escrow steps before a single message goes out.',
    faqs: [
      {
        question: 'What is the brand tax in a domain acquisition?',
        answer:
          'The brand tax is the price premium a seller adds after identifying a well-known company, funded startup, or strategic launch rather than pricing the domain strictly on comparable market transactions.',
      },
      {
        question: 'When does direct outreach make sense over stealth outreach?',
        answer:
          "Direct outreach works well when the owner already posts a firm price, when the name is a secondary or low-sensitivity asset, and when revealing your identity will not change the seller's valuation.",
      },
      {
        question: 'Why does post-closing setup matter in a stealth purchase?',
        answer:
          'Even after a clean transfer, immediately pointing nameservers to new product infrastructure or exposing registrant details can signal your plans early. Staging DNS and privacy settings protects the launch window.',
      },
    ],
    relatedCta: {
      label: 'Schedule Pre-Outreach Briefing',
      href: '/#mandate',
    },
  },
  {
    slug: 'confidential-off-market-domain-acquisition',
    pillar: 'Confidential Procurement',
    title: 'Confidential Off-Market Domain Acquisition: Registrant Tracing, Anchoring & Blind Negotiation',
    shortTitle: 'Off-Market Domain Acquisition Guide',
    metaDescription:
      'How founders and corporate buyers trace redacted domain holders, set valuation anchors, and negotiate blind under NDA without triggering markups.',
    readingTime: '7 min read',
    publishedAt: '2026-09-15',
    updatedAt: '2026-11-28',
    summary:
      'Unrepresented corporate outreach frequently inflates seller expectations before a serious negotiation even begins. A structured stealth mandate protects buyer identity, establishes realistic pricing anchors, and moves quickly to escrow.',
    audience: 'Founders, corporate development teams, and rebranding marketing leads',
    sections: [
      {
        heading: 'Why direct corporate enquiries distort domain pricing',
        paragraphs: [
          'When an acquisition enquiry arrives from a funded startup domain, an executive email address, or a known law firm, the current registrant immediately reprices the asset based on perceived buyer balance sheet rather than market comparables.',
          'Once an elevated ask is anchored in writing, pulling a negotiation back toward fair market clearing value becomes substantially harder. Retaining an independent brokerage desk keeps buyer identity confidential through initial discovery and price discovery.',
        ],
        checklist: [
          'Never initiate outreach from your corporate brand domain or LinkedIn executive profile.',
          'Audit historical WHOIS, DNS MX records, and archived snapshots before naming an opening budget.',
          'Verify whether the domain powers active email, SaaS subdomains, or defensive brand traffic before assuming passive ownership.',
        ],
      },
      {
        heading: 'Registrant tracing when RDAP and WHOIS are redacted',
        paragraphs: [
          'Since GDPR redaction replaced public WHOIS contact blocks with privacy proxies and registrar contact forms, blind email blasts rarely reach decision-makers. Effective tracing cross-references historical registration snapshots, SSL certificate SAN lists, corporate registry filings, and legacy nameserver footprints.',
          'Establishing whether a domain is held by a long-term portfolio investor, a retired founder, or an active operating company determines the negotiation strategy, outreach cadence, and realistic payment terms.',
        ],
      },
      {
        heading: 'Structuring opening anchors and Escrow.com lockstep',
        paragraphs: [
          'Credible opening offers cite factual comparable transactions rather than speculative traffic valuations, and confirm readiness to fund verified Escrow.com custody immediately upon agreement.',
          'On thedomain.pro stealth mandates, buyer identity stays protected behind mutual NDA until funds and transfer documentation enter dual-control escrow.',
        ],
      },
    ],
    relatedCta: {
      label: 'Explore Stealth Procurement Terms',
      href: '/services#stealth-procurement',
    },
  },
  {
    slug: 'domain-valuation-and-portfolio-disposal',
    pillar: 'Valuation & Seller Strategy',
    title: 'Domain Valuation & Portfolio Disposal: Liquidity Tiers, Pricing Strategy & Broker Representation',
    shortTitle: 'Domain Valuation & Disposal Guide',
    metaDescription:
      'Understand wholesale vs. end-user domain liquidity, TLD hierarchy, renewal carry cost, and when bespoke brokerage representation outperforms passive listings.',
    readingTime: '6 min read',
    publishedAt: '2026-09-22',
    updatedAt: '2026-11-28',
    summary:
      'Automated appraisals miss buyer-specific strategic fit and liquidity velocity. Disposing of a corporate domain or curated portfolio requires separating wholesale floor value from patient end-user clearing potential.',
    audience: 'Domain portfolio owners, investors, and companies disposing of legacy digital assets',
    sections: [
      {
        heading: 'Wholesale liquidation value vs. end-user replacement cost',
        paragraphs: [
          'Every strong commercial domain carries two distinct clearing bands: immediate investor-to-investor wholesale liquidity and end-user brand value where a well-capitalised buyer adopts the name as its primary identity.',
          'Accurate disposal strategy identifies which names deserve patient outbound and inbound positioning versus which secondary assets should be pruned to eliminate multi-year registrar carry.',
        ],
        checklist: [
          'Segment holdings by character count, extension liquidity (.com, .ai, .io, .pro), and active commercial category demand.',
          'Audit legacy trademark conflicts before publishing outbound asking guidance.',
          'Ensure clean landing-page routing and responsive brokerage intake so serious corporate buyers never hit dead parking pages.',
        ],
      },
      {
        heading: 'When bespoke seller representation adds measurable leverage',
        paragraphs: [
          'Passive marketplace listings wait for organic inbound queries and apply broad percentage markups without qualifying buyer intent. Bespoke brokerage representation evaluates inbound bidders, filters non-serious probes, identifies likely strategic acquirers, and manages direct negotiation.',
          'Clean presentation—paired with transparent transfer readiness and immediate Escrow.com onboarding—shortens closing cycles when qualified buyers emerge.',
        ],
      },
    ],
    relatedCta: {
      label: 'Request Seller Representation Review',
      href: '/sell-domains',
    },
  },
  {
    slug: 'dual-control-escrow-and-transfer-due-diligence',
    pillar: 'Escrow & Clearance',
    title: 'Dual-Control Escrow & EPP Transfer Due Diligence: Eliminating Counterparty & Title Risk',
    shortTitle: 'Domain Escrow & Transfer Checklist',
    metaDescription:
      'A practical due diligence checklist covering USPTO/EUIPO/UKIPO trademark pre-screening, registrar transfer locks, EPP auth codes, and Escrow.com closing steps.',
    readingTime: '5 min read',
    publishedAt: '2026-10-04',
    updatedAt: '2026-11-28',
    summary:
      'Six-figure domain transfers fail most often from preventable compliance oversights: unnoticed trademark conflicts, 60-day ICANN registrar transfer locks, or unverified informal payment arrangements.',
    audience: 'Founders, legal counsel, and technical leads closing a domain acquisition',
    sections: [
      {
        heading: 'Pre-commitment clearance checks before wiring capital',
        paragraphs: [
          'Before executing a purchase agreement or funding escrow, buyers should verify trademark clearance across relevant Nice classes in target operating jurisdictions—typically USPTO, EUIPO, and UKIPO—alongside historical UDRP filings and DNS blocklist history.',
          'Confirming registrar lock status early avoids unexpected 60-day ICANN transfer holds triggered by recent WHOIS registrant updates or recent domain moves.',
        ],
        checklist: [
          'Confirm clean RDAP status codes (`clientTransferProhibited` lifted only at release, zero `pendingDelete` or `redemptionPeriod`).',
          'Pre-screen identical and phonetically confusing trademarks in Classes 9, 35, 36, and 42 where software/finance overlap.',
          'Confirm whether an institutional registrar account push or cross-registrar EPP authorisation transfer is required.',
        ],
      },
      {
        heading: 'How dual-control Escrow.com custody settles cash and DNS together',
        paragraphs: [
          'Segregated escrow ensures seller credentials and EPP codes move only after cleared buyer funds sit in regulated holding, while funds disburse only once the buyer confirms full registrar custody and live nameserver authority.',
          'Every direct portfolio sale and procurement mandate on thedomain.pro follows a documented four-stage settlement protocol from clearance to DNS custody verification.',
        ],
      },
    ],
    relatedCta: {
      label: 'Review Our 4-Stage Settlement Protocol',
      href: '/#process',
    },
  },
];

export function getGuideBySlug(slug: string): EditorialGuide | undefined {
  return EDITORIAL_GUIDES.find((guide) => guide.slug === slug);
}
