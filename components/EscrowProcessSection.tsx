'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

const STEPS = [
  {
    number: '01',
    title: 'Clearance & Trademark Screen',
    sla: 'Day 1 – 2',
    summary:
      'Every candidate is screened for USPTO, EUIPO, and UKIPO conflicts, UDRP filings, and registrar transfer locks prior to outreach or escrow setup.',
    deliverable: 'Written clearance memo + lock status check',
    safeguard: 'Prevents acquiring encumbered or infringing marks',
  },
  {
    number: '02',
    title: 'Direct Push or Blind Outreach',
    sla: 'Day 2 – 5',
    summary:
      'Owned inventory proceeds directly to escrow. For off-market targets, we trace the current holder and negotiate under NDA without revealing your identity.',
    deliverable: 'Verified holder contact + anchored offer terms',
    safeguard: 'Eliminates corporate or venture-round pricing spikes',
  },
  {
    number: '03',
    title: 'Dual-Control Escrow Funding',
    sla: 'Day 5 – 8',
    summary:
      'Buyer funds wire into segregated Escrow.com custody alongside a countersigned Domain Purchase & Assignment Agreement before any credentials move.',
    deliverable: 'Funded escrow ledger + executed bill of sale',
    safeguard: 'Zero counterparty risk for either buyer or seller',
  },
  {
    number: '04',
    title: 'EPP Transfer & Deed Release',
    sla: 'Day 8 – 12',
    summary:
      'We verify EPP auth release, registrar-to-registrar push, and live DNS nameserver control in your corporate registrar account prior to payout.',
    deliverable: 'Confirmed registrar custody + final tax invoice',
    safeguard: 'Cash releases only after you hold live DNS control',
  },
];

export default function EscrowProcessSection() {
  const [activeStep, setActiveStep] = useState(0);
  const current = STEPS[activeStep];

  return (
    <section
      id="process"
      className="border-b border-[#D4D4CD] bg-[#F5F5F2] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-[#081E1A] pb-6">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#CC3B23]">
            03 · Settlement Protocol
          </p>
          <div className="mt-2 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <h2 className="font-display text-3xl font-normal tracking-[-0.02em] text-[#081E1A] sm:text-4xl">
              From clearance to verified DNS custody.
            </h2>
            <p className="max-w-md text-sm text-[#55635F]">
              Cash and registrar title settle in lockstep through Escrow.com—never via informal wire or unverified push.
            </p>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          <div className="divide-y divide-[#D4D4CD] border-y border-[#D4D4CD] lg:col-span-5">
            {STEPS.map((step, idx) => {
              const selected = activeStep === idx;
              return (
                <button
                  key={step.number}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  aria-pressed={selected}
                  className={`flex w-full items-center justify-between gap-4 px-4 py-5 text-left transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#CC3B23] ${
                    selected
                      ? 'bg-white'
                      : 'bg-transparent hover:bg-white/60'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <span
                      className={`mt-0.5 font-mono text-sm font-medium tabular-nums ${
                        selected ? 'text-[#CC3B23]' : 'text-[#55635F]'
                      }`}
                    >
                      {step.number}.
                    </span>
                    <div>
                      <h3 className="font-display text-xl text-[#081E1A]">
                        {step.title}
                      </h3>
                      <p className="mt-1 font-mono text-xs text-[#55635F]">
                        {step.sla}
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    aria-hidden="true"
                    className={`h-4 w-4 shrink-0 transition-opacity duration-150 ${
                      selected ? 'text-[#CC3B23] opacity-100' : 'text-[#93A09C] opacity-40'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex lg:col-span-7">
            <motion.div
              key={current.number}
              initial={{ opacity: 0.65, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
              className="flex w-full flex-col justify-between border border-[#D4D4CD] bg-white p-7 sm:p-10"
            >
              <div>
                <div className="flex items-baseline justify-between gap-4 border-b border-[#E4E4DE] pb-5">
                  <div>
                    <span className="font-mono text-xs font-medium uppercase tracking-wider text-[#CC3B23]">
                      Stage {current.number} of 04 · {current.sla}
                    </span>
                    <h3 className="mt-2 font-display text-2xl text-[#081E1A] sm:text-3xl">
                      {current.title}
                    </h3>
                  </div>
                  <span className="hidden font-mono text-xs tabular-nums text-[#55635F] sm:inline">
                    Escrow.com Standard
                  </span>
                </div>

                <p className="mt-6 max-w-2xl text-base leading-[1.7] text-[#22302C]">
                  {current.summary}
                </p>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-6 border-t border-[#E4E4DE] pt-6 sm:grid-cols-2">
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[#55635F]">
                    Stage Deliverable
                  </div>
                  <div className="mt-1.5 text-sm font-medium text-[#081E1A]">
                    {current.deliverable}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[#55635F]">
                    Custody Safeguard
                  </div>
                  <div className="mt-1.5 text-sm font-medium text-[#146C46]">
                    {current.safeguard}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
