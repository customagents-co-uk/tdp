'use client';

import { FormEvent, useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronDown, Lock } from 'lucide-react';
import { EngagementType, validateMandateInput } from '@/lib/domain-catalog';
import { InquiryReceipt } from '@/lib/inquiry-store';
import { trackAnalyticsEvent } from '@/lib/analytics';

const SELLER_RANGES = [
  '$15,000 – $50,000',
  '$50,000 – $150,000',
  '$150,000 – $500,000',
  '$500,000+ Portfolio',
];

export default function SellerMandateForm() {
  const [mandateType, setMandateType] = useState<EngagementType>('represent');
  const [targetDomain, setTargetDomain] = useState('');
  const [budgetRange, setBudgetRange] = useState('$50,000 – $150,000');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [confidentialNotes, setConfidentialNotes] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formStarted, setFormStarted] = useState(false);
  const [receipt, setReceipt] = useState<InquiryReceipt | null>(null);

  const markFormStarted = () => {
    if (!formStarted) {
      setFormStarted(true);
      trackAnalyticsEvent('form_start', {
        form_id: 'seller_representation_mandate',
        mandate_type: mandateType,
      });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const validation = validateMandateInput({
      mandateType,
      targetDomain,
      budgetRange,
      contactName,
      contactEmail,
      organization,
      confidentialNotes,
    });

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'mandate',
          mandateType,
          targetDomain,
          budgetRange,
          contactName,
          contactEmail,
          organization,
          confidentialNotes,
          website: honeypot,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setSubmitError(data.error || 'Unable to log representation enquiry.');
        setSubmitting(false);
        return;
      }

      setReceipt(data.receipt);
      trackAnalyticsEvent('form_submit', {
        form_id: 'seller_representation_mandate',
        mandate_type: mandateType,
        value_tier: budgetRange,
      });
      trackAnalyticsEvent('seller_enquiry', {
        mandate_type: mandateType,
        value_tier: budgetRange,
      });
      trackAnalyticsEvent('generate_lead', {
        lead_type: 'seller_mandate',
        mandate_type: mandateType,
      });
    } catch {
      setSubmitError('Network interruption while contacting the disposal desk.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="border border-[#1A3F38] bg-[#081E1A] p-6 text-[#F5F5F2] sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1A3F38] pb-5">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#F2B8AB]">
            Seller Representation &amp; Disposal Desk
          </p>
          <h2 className="mt-2 font-display text-3xl font-normal text-white">
            Submit Asset or Portfolio for Review
          </h2>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#C2D4CF]">
          <Lock className="h-4 w-4 text-[#F2B8AB]" />
          <span>Confidential assessment</span>
        </div>
      </div>

      {receipt ? (
        <div
          data-testid="seller-mandate-confirmation"
          className="mt-6 border border-[#27534B] bg-[#051210] p-6"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#C2D4CF]" />
            <div className="flex-1">
              <p className="font-mono text-xs uppercase tracking-wider text-[#F2B8AB]">
                Seller Brief Logged · {receipt.status}
              </p>
              <h3 className="mt-1 font-display text-2xl text-white">
                Reference {receipt.referenceId}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#DCE8E4]">
                Thank you, {receipt.contactName}. Your{' '}
                <span className="mx-0.5 font-mono text-white">
                  {receipt.mandateType === 'valuation'
                    ? 'portfolio valuation'
                    : 'seller representation'}
                </span>{' '}
                submission for{' '}
                <span className="mx-0.5 font-mono text-white">{receipt.domainName}</span>{' '}
                is queued for brokerage review. Expect feedback within one business day.
              </p>
              <button
                type="button"
                onClick={() => {
                  setReceipt(null);
                  setTargetDomain('');
                  setConfidentialNotes('');
                }}
                className="mt-5 border border-[#27534B] px-4 py-2 text-xs font-medium text-white hover:border-[#F2B8AB]"
              >
                Submit Another Asset
              </button>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
          {submitError && (
            <div
              role="alert"
              className="border border-[#F2B8AB] bg-[#051210] px-4 py-2.5 text-sm text-[#F2B8AB]"
            >
              {submitError}
            </div>
          )}

          <div>
            <span className="block text-[13px] font-medium text-[#DCE8E4]">
              Disposal Engagement Mode
            </span>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {(
                [
                  { id: 'represent', label: 'Bespoke Seller Representation' },
                  { id: 'valuation', label: 'Portfolio Valuation & Exit Plan' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={mandateType === opt.id}
                  onClick={() => setMandateType(opt.id)}
                  className={`min-h-[42px] border px-3.5 py-2.5 text-left text-xs font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB] ${
                    mandateType === opt.id
                      ? 'border-[#CC3B23] bg-[#CC3B23] text-white'
                      : 'border-[#27534B] bg-[#051210] text-[#DCE8E4] hover:border-[#C2D4CF]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="seller-target-domain"
                className="block text-[13px] font-medium text-[#DCE8E4]"
              >
                Domain Name(s) or Portfolio Size
              </label>
              <input
                id="seller-target-domain"
                type="text"
                maxLength={253}
                value={targetDomain}
                onFocus={markFormStarted}
                onChange={(e) => setTargetDomain(e.target.value)}
                placeholder="e.g. apexcloud.com or 18 .com/.ai domains"
                className="mt-1.5 h-11 w-full border border-[#27534B] bg-[#051210] px-3 font-mono text-sm text-white placeholder-[#93A09C] transition-colors focus:border-[#F2B8AB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]/30"
              />
              {fieldErrors.targetDomain && (
                <p className="mt-1 text-xs text-[#F2B8AB]">{fieldErrors.targetDomain}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="seller-budget-range"
                className="block text-[13px] font-medium text-[#DCE8E4]"
              >
                Estimated Target Realisation
              </label>
              <div className="relative mt-1.5">
                <select
                  id="seller-budget-range"
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  className="h-11 w-full cursor-pointer appearance-none border border-[#27534B] bg-[#051210] pl-3 pr-9 text-sm text-white transition-colors focus:border-[#F2B8AB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]/30"
                >
                  {SELLER_RANGES.map((range) => (
                    <option key={range} value={range}>
                      {range}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#93A09C]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="seller-contact-name"
                className="block text-[13px] font-medium text-[#DCE8E4]"
              >
                Asset Owner or Representative
              </label>
              <input
                id="seller-contact-name"
                type="text"
                maxLength={120}
                value={contactName}
                onFocus={markFormStarted}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Marcus Hale"
                className="mt-1.5 h-11 w-full border border-[#27534B] bg-[#051210] px-3 text-sm text-white placeholder-[#93A09C] transition-colors focus:border-[#F2B8AB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]/30"
              />
              {fieldErrors.contactName && (
                <p className="mt-1 text-xs text-[#F2B8AB]">{fieldErrors.contactName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="seller-contact-email"
                className="block text-[13px] font-medium text-[#DCE8E4]"
              >
                Email Address
              </label>
              <input
                id="seller-contact-email"
                type="email"
                maxLength={254}
                value={contactEmail}
                onFocus={markFormStarted}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="marcus@domainholdings.co.uk"
                className="mt-1.5 h-11 w-full border border-[#27534B] bg-[#051210] px-3 text-sm text-white placeholder-[#93A09C] transition-colors focus:border-[#F2B8AB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]/30"
              />
              {fieldErrors.contactEmail && (
                <p className="mt-1 text-xs text-[#F2B8AB]">{fieldErrors.contactEmail}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="seller-organization"
                className="block text-[13px] font-medium text-[#DCE8E4]"
              >
                Holding Entity (Optional)
              </label>
              <input
                id="seller-organization"
                type="text"
                maxLength={160}
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="Private Investor / Operating Co."
                className="mt-1.5 h-11 w-full border border-[#27534B] bg-[#051210] px-3 text-sm text-white placeholder-[#93A09C] transition-colors focus:border-[#F2B8AB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]/30"
              />
            </div>

            <div>
              <label
                htmlFor="seller-notes"
                className="block text-[13px] font-medium text-[#DCE8E4]"
              >
                Registrar &amp; Prior Offers (Optional)
              </label>
              <input
                id="seller-notes"
                type="text"
                maxLength={1000}
                value={confidentialNotes}
                onChange={(e) => setConfidentialNotes(e.target.value)}
                placeholder="Registrar lock status, minimum reserve, inbound interest"
                className="mt-1.5 h-11 w-full border border-[#27534B] bg-[#051210] px-3 text-sm text-white placeholder-[#93A09C] transition-colors focus:border-[#F2B8AB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8AB]/30"
              />
            </div>
          </div>

          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            className="hidden"
          />

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#1A3F38] pt-5">
            <p className="text-xs text-[#C2D4CF]">
              No upfront listing charge · Reviewed within 1 business day
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 bg-[#CC3B23] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#A32D18] disabled:opacity-60"
            >
              <span>{submitting ? 'Submitting Review...' : 'Request Seller Representation'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
