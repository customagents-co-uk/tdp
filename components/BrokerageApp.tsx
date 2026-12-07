'use client';

import { useMemo, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import {
  computePortfolioMetrics,
  DomainAsset,
  DomainFilterParams,
  EngagementType,
  filterAndSortDomains,
  formatUsd,
  SortOption,
  TldOption,
} from '@/lib/domain-catalog';
import Header from './Header';
import HeroSection from './HeroSection';
import PortfolioLedger from './PortfolioLedger';
import ServicesAndMetricsSection from './ServicesAndMetricsSection';
import EscrowProcessSection from './EscrowProcessSection';
import ValuationAndMandateSection, { MandateSeed } from './ValuationAndMandateSection';
import DomainDossierModal from './DomainDossierModal';
import Footer from './Footer';

interface BrokerageAppProps {
  initialDomains: DomainAsset[];
  initialQuery?: string;
}

export default function BrokerageApp({
  initialDomains,
  initialQuery = '',
}: BrokerageAppProps) {
  const [domains, setDomains] = useState<DomainAsset[]>(initialDomains);
  const [search, setSearch] = useState(initialQuery);
  const [tld, setTld] = useState<TldOption>('all');
  const [status, setStatus] = useState<DomainFilterParams['status']>('Available');
  const [sort, setSort] = useState<SortOption>('featured');
  const [selectedDomain, setSelectedDomain] = useState<DomainAsset | null>(null);
  const [mandateSeed, setMandateSeed] = useState<MandateSeed>({
    version: 0,
    mandateType: 'procurement',
    targetDomain: '',
  });

  const portfolioMetrics = useMemo(
    () => computePortfolioMetrics(domains),
    [domains]
  );

  const filteredDomains = useMemo(
    () => filterAndSortDomains(domains, { search, tld, status, sort }),
    [domains, search, tld, status, sort]
  );

  const handleResetFilters = () => {
    setSearch('');
    setTld('all');
    setStatus('Available');
    setSort('featured');
  };

  const handleOfferSubmitted = (domainId: string) => {
    setDomains((prev) =>
      prev.map((item) =>
        item.id === domainId && item.status === 'Available'
          ? { ...item, status: 'Offer Pending' }
          : item
      )
    );
  };

  const handleAcquireSimilar = (domainName: string) => {
    setSelectedDomain(null);
    setMandateSeed((prev) => ({
      version: prev.version + 1,
      mandateType: 'procurement',
      targetDomain: `Equivalent to ${domainName}`,
    }));
    const el = document.getElementById('mandate');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectService = (
    engagementType: EngagementType,
    targetNote = '',
    budgetRange?: string
  ) => {
    setMandateSeed((prev) => ({
      version: prev.version + 1,
      mandateType: engagementType,
      targetDomain: targetNote,
      budgetRange,
    }));
  };

  const handleRequestProcurementFromSearch = (query: string) => {
    setMandateSeed((prev) => ({
      version: prev.version + 1,
      mandateType: 'procurement',
      targetDomain: query || '',
    }));
    const el = document.getElementById('mandate');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const featuredHeroDomains = useMemo(
    () =>
      domains
        .filter((d) => d.status === 'Available')
        .sort((a, b) => a.featuredRank - b.featuredRank)
        .slice(0, 3),
    [domains]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-[#F5F5F2] text-[#081E1A]">
        <Header
          onSelectEngagement={() =>
            setMandateSeed((prev) => ({
              version: prev.version + 1,
              mandateType: 'procurement',
              targetDomain: '',
            }))
          }
        />

        <main className="flex-1">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          >
            <HeroSection
              openCount={portfolioMetrics.availableCount}
              minAskingLabel={formatUsd(portfolioMetrics.minAskingUsd)}
              maxAskingLabel={formatUsd(portfolioMetrics.maxAskingUsd)}
              featuredDomains={featuredHeroDomains}
              onInspectDomain={(asset) => setSelectedDomain(asset)}
              onQuickSearch={(q) => setSearch(q)}
            />
          </motion.div>

          <PortfolioLedger
            domains={filteredDomains}
            allDomains={domains}
            metrics={portfolioMetrics}
            search={search}
            tld={tld}
            status={status}
            sort={sort}
            onSearchChange={setSearch}
            onTldChange={setTld}
            onStatusChange={setStatus}
            onSortChange={setSort}
            onResetFilters={handleResetFilters}
            onInspectDomain={(asset) => setSelectedDomain(asset)}
            onRequestProcurement={handleRequestProcurementFromSearch}
          />

          <ServicesAndMetricsSection
            closedDomains={domains.filter((d) => d.status === 'Closed')}
            onInspectDomain={(asset) => setSelectedDomain(asset)}
            onSelectService={handleSelectService}
          />

          <EscrowProcessSection />

          <ValuationAndMandateSection
            domains={domains}
            mandateSeed={mandateSeed}
            onInspectDomain={(asset) => setSelectedDomain(asset)}
            onProcureEvaluatedDomain={(domainName) =>
              setMandateSeed((prev) => ({
                version: prev.version + 1,
                mandateType: 'procurement',
                targetDomain: domainName,
              }))
            }
          />
        </main>

        <Footer />

        <DomainDossierModal
          domain={selectedDomain}
          onClose={() => setSelectedDomain(null)}
          onOfferSubmitted={handleOfferSubmitted}
          onAcquireSimilar={handleAcquireSimilar}
        />
      </div>
    </MotionConfig>
  );
}
