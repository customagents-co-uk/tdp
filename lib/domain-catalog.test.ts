import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CURATED_DOMAINS,
  calculateEscrowBreakdown,
  calculateProcurementEconomics,
  computePortfolioMetrics,
  estimateDomainValuation,
  filterAndSortDomains,
  validateMandateInput,
  validateOfferInput,
} from './domain-catalog.ts';

test('filterAndSortDomains filters by TLD and search query', () => {
  const aiResults = filterAndSortDomains(CURATED_DOMAINS, { tld: '.ai' });
  assert.ok(aiResults.length >= 2);
  assert.ok(aiResults.every((d) => d.tld === '.ai'));

  const vaultSearch = filterAndSortDomains(CURATED_DOMAINS, { search: 'vaults' });
  assert.equal(vaultSearch.length, 1);
  assert.equal(vaultSearch[0]?.name, 'vaults.pro');
});

test('filterAndSortDomains sorts by price ascending and descending', () => {
  const asc = filterAndSortDomains(CURATED_DOMAINS, { status: 'Available', sort: 'price-asc' });
  for (let i = 1; i < asc.length; i += 1) {
    assert.ok(asc[i].askingPriceUsd >= asc[i - 1].askingPriceUsd);
  }

  const desc = filterAndSortDomains(CURATED_DOMAINS, { status: 'Available', sort: 'price-desc' });
  for (let i = 1; i < desc.length; i += 1) {
    assert.ok(desc[i].askingPriceUsd <= desc[i - 1].askingPriceUsd);
  }
});

test('computePortfolioMetrics aggregates available counts, range, median, and zero buyer markup', () => {
  const metrics = computePortfolioMetrics(CURATED_DOMAINS);
  assert.equal(metrics.availableCount, 10);
  assert.equal(metrics.closedCount, 2);
  assert.equal(metrics.minAskingUsd, 29500);
  assert.equal(metrics.maxAskingUsd, 340000);
  assert.equal(metrics.buyerCommissionPct, 0);
  assert.ok(metrics.medianAskingUsd > metrics.minAskingUsd);
});

test('calculateProcurementEconomics computes retainer, 10% success fee, strategy credit, and direct owned cost', () => {
  const standard = calculateProcurementEconomics(50000, false);
  assert.equal(standard.retainerFeeUsd, 1500);
  assert.equal(standard.successFeeUsd, 5000);
  assert.equal(standard.totalProcurementFeeUsd, 6500);
  assert.equal(standard.strategyCreditAppliedUsd, 0);
  assert.ok(standard.directOwnedTotalUsd < standard.netAllInCostUsd);
  assert.ok(standard.netAdvantageVsColdUsd > 0);

  const withCredit = calculateProcurementEconomics(50000, true);
  assert.equal(withCredit.strategyCreditAppliedUsd, 3500);
  assert.equal(withCredit.totalProcurementFeeUsd, 3000);

  const minSuccessFloor = calculateProcurementEconomics(12000, false);
  assert.equal(minSuccessFloor.successFeeUsd, 2500);
});

test('calculateEscrowBreakdown enforces minimum fee, tiers, and split math', () => {
  const minFee = calculateEscrowBreakdown(20000, 'buyer');
  assert.equal(minFee.escrowFeeUsd, 750);
  assert.equal(minFee.buyerTotalUsd, 20750);
  assert.equal(minFee.sellerNetUsd, 20000);

  const tieredSplit = calculateEscrowBreakdown(120000, 'split');
  assert.equal(tieredSplit.escrowFeeUsd, 1450);
  assert.equal(tieredSplit.buyerFeeUsd + tieredSplit.sellerFeeUsd, 1450);
  assert.equal(tieredSplit.buyerTotalUsd, 120725);
  assert.equal(tieredSplit.sellerNetUsd, 119275);
});

test('estimateDomainValuation rejects malformed input and scores premium short .com higher than hyphenated niche', () => {
  assert.equal(estimateDomainValuation('invalid-domain-no-tld'), null);

  const shortCom = estimateDomainValuation('vault.com');
  const hyphenatedNiche = estimateDomainValuation('my-long-test-name.xyz');
  assert.ok(shortCom !== null);
  assert.ok(hyphenatedNiche !== null);
  assert.ok(shortCom.midEstimateUsd > hyphenatedNiche.midEstimateUsd * 5);
});

test('validateOfferInput and validateMandateInput validate email and minimum values', () => {
  const badOffer = validateOfferInput({
    domainName: 'vaults.pro',
    offerAmountUsd: 200,
    buyerName: 'A',
    buyerEmail: 'bad-email',
  });
  assert.equal(badOffer.valid, false);

  const goodMandate = validateMandateInput({
    mandateType: 'procurement',
    targetDomain: 'ledger.com',
    budgetRange: '$50,000 – $125,000',
    contactName: 'Elena Vance',
    contactEmail: 'elena@meridian.vc',
  });
  assert.equal(goodMandate.valid, true);
  assert.deepEqual(goodMandate.errors, {});
});
