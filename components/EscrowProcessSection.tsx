'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { Lock, Search, ShieldCheck, ArrowRightLeft } from 'lucide-react';

const STEPS = [
  {
    number: '01',
    title: 'Clearance & Trademark Screen',
    sla: 'Day 1 – 2',
    icon: Search,
    summary:
      'Every candidate is screened for USPTO, EUIPO, and UKIPO conflicts, UDRP filings, and registrar transfer locks prior to outreach or escrow setup.',
    deliverable: 'Written clearance memo + lock status check',
    safeguard: 'Prevents acquiring encumbered or infringing marks',
  },
  {
    number: '02',
    title: 'Direct Push or Blind Outreach',
    sla: 'Day 2 – 5',
    icon: Lock,
    summary:
      'Owned inventory proceeds directly to escrow. For off-market targets, we trace the current holder and negotiate under NDA without revealing your identity.',
    deliverable: 'Verified holder contact + anchored offer terms',
    safeguard: 'Eliminates corporate or venture-round pricing spikes',
  },
  {
    number: '03',
    title: 'Dual-Control Escrow Funding',
    sla: 'Day 5 – 8',
    icon: ShieldCheck,
    summary:
      'Buyer funds wire into segregated Escrow.com custody alongside a countersigned Domain Purchase & Assignment Agreement before any credentials move.',
    deliverable: 'Funded escrow ledger + executed bill of sale',
    safeguard: 'Zero counterparty risk for either buyer or seller',
  },
  {
    number: '04',
    title: 'EPP Transfer & Deed Release',
    sla: 'Day 8 – 12',
    icon: ArrowRightLeft,
    summary:
      'We verify EPP auth release, registrar-to-registrar push, and live DNS nameserver control in your corporate registrar account prior to payout.',
    deliverable: 'Confirmed registrar custody + final tax invoice',
    safeguard: 'Cash releases only after you hold live DNS control',
  },
];

export default function EscrowProcessSection() {
  const [activeStep, setActiveStep] = useState(0);
  const current = STEPS[activeStep];
  const ActiveIcon = current.icon;

  return (
    <section
      id="process"
      className="border-b border-[#E2DDD2] bg-[#FAF9F5] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-[#E2DDD2] pb-6">
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#CC3B23]">
            03 · Settlement Protocol
          </p>
          <div className="mt-2 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <h2 className="font-display text-3xl font-normal tracking-[-0.015em] text-[#081E1A] sm:text-4xl">
              From clearance to verified DNS custody.
            </h2>
            <p className="max-w-md text-sm text-[#52605C]">
              Cash and registrar title settle in lockstep through Escrow.com—never via informal wire or unverified push.
            </p>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          <div className="divide-y divide-[#E2DDD2] border-y border-[#E2DDD2] lg:col-span-5">
            {STEPS.map((step, idx) => {
              const selected = activeStep === idx;
              return (
                <button
                  key={step.number}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  aria-pressed={selected}
                  className={`flex w-full items-start justify-between gap-4 px-4 py-5 text-left transition-colors ${
                    selected
                      ? 'bg-white'
                      : 'bg-transparent hover:bg-white/60'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <span
                      className={`font-mono text-sm font-semibold tabular-nums ${
                        selected ? 'text-[#CC3B23]' : 'text-[#52605C]'
                      }`}
                    >
                      {step.number}
                    </span>
                    <div>
                      <h3 className="font-display text-xl text-[#081E1A]">
                        {step.title}
                      </h3>
                      <p className="mt-1 font-mono text-xs text-[#52605C]">
                        {step.sla}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`mt-1 font-mono text-xs ${
                      selected ? 'text-[#CC3B23]' : 'text-[#98A39F]'
                    }`}
                  >
                    {selected ? 'Active' : 'Inspect'}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex lg:col-span-7">
            <motion.div
              key={current.number}
              initial={{ opacity: 0.6, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="flex w-full flex-col justify-between rounded-sm border border-[#E2DDD2] bg-white p-7 sm:p-9"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[#EFEAE0] pb-5">
                  <div>
                    <span className="font-mono text-xs font-medium uppercase tracking-wider text-[#CC3B23]">
                      Stage {current.number} · {current.sla}
                    </span>
                    <h3 className="mt-1.5 font-display text-2xl text-[#081E1A] sm:text-3xl">
                      {current.title}
                    </h3>
                  </div>
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-[#E2DDD2] bg-[#FAF9F5] text-[#081E1A]">
                    <ActiveIcon className="h-5 w-5" />
                  </div>
                </div>

                <p className="mt-6 text-base leading-relaxed text-[#2A3A36]">
                  {current.summary}
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-6 border-t border-[#EFEAE0] pt-6 sm:grid-cols-2">
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[#52605C]">
                    Stage Deliverable
                  </div>
                  <div className="mt-1.5 text-sm font-medium text-[#081E1A]">
                    {current.deliverable}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[#52605C]">
                    Custody Safeguard
                  </div>
                  <div className="mt-1.5 text-sm font-medium text-[#17784F]">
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
