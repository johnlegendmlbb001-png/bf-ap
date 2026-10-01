"use client";

import { FiKey, FiUserCheck, FiZap, FiArrowRight, FiCheckCircle } from "react-icons/fi";
import Link from "next/link";

const STEPS = [
  {
    step: "01",
    title: "Get Your API Key",
    tag: "Instant Access",
    desc: "Instant account activation with ₹0 setup fees and zero KYC waiting time.",
    code: "x-api-key: bb_live_98a7f439c2e...",
    icon: FiKey,
    color: "#a855f7",
  },
  {
    step: "02",
    title: "Verify Player ID",
    tag: "320ms Pre-Check",
    desc: "Validates in-game nickname and region before charging to eliminate errors.",
    code: "POST /api/service/validate",
    icon: FiUserCheck,
    color: "#3b82f6",
  },
  {
    step: "03",
    title: "Instant Game Credit",
    tag: "<1.2s Delivery",
    desc: "Direct fulfillment to official game clusters with real-time webhook callback.",
    code: "POST /api/service/order",
    icon: FiZap,
    color: "#10b981",
  },
];

export default function HowItWorks() {
  return (
    <section className="py-10 sm:py-16 border-b border-[var(--border)] relative overflow-hidden bg-[var(--background)]">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[250px] bg-[var(--accent)]/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--accent)]/10 border border-[var(--accent)]/20 text-[var(--accent)] text-[11px] font-semibold uppercase tracking-wider mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
              Workflow
            </div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-[var(--foreground)] leading-snug">
              Go Live in 3 Simple Steps
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[var(--muted)] max-w-sm leading-relaxed">
            Zero setup friction. Connect your store, Discord bot, or WhatsApp shop in under 5 minutes.
          </p>
        </div>

        {/* 3 Step Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 relative">
          {STEPS.map((s) => (
            <div
              key={s.step}
              className="relative p-5 sm:p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--accent)]/40 transition-all flex flex-col justify-between gap-4 group"
            >
              {/* Step indicator top row */}
              <div className="flex items-center justify-between">
                <span className="text-2xl sm:text-3xl font-extrabold font-mono text-[var(--muted)]/30 group-hover:text-[var(--accent)] transition-colors">
                  {s.step}
                </span>
                <div
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center border transition-transform duration-300 group-hover:scale-105"
                  style={{
                    backgroundColor: `${s.color}15`,
                    borderColor: `${s.color}30`,
                    color: s.color,
                  }}
                >
                  <s.icon size={17} />
                </div>
              </div>

              {/* Title & Description */}
              <div className="space-y-1.5">
                <div className="inline-block px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-[var(--foreground)]/5 border border-[var(--border)] text-[var(--foreground)]">
                  {s.tag}
                </div>
                <h3 className="text-sm sm:text-base font-bold text-[var(--foreground)]">
                  {s.title}
                </h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed">
                  {s.desc}
                </p>
              </div>

              {/* Mini Code pill */}
              <div className="p-2 sm:p-2.5 rounded-xl bg-black/80 dark:bg-black/60 border border-white/10 font-mono text-[10.5px] text-neutral-200 flex items-center justify-between">
                <span className="truncate">{s.code}</span>
                <FiCheckCircle size={12} className="text-emerald-400 shrink-0 ml-2" />
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Services Sub-strip */}
        <div className="mt-7 sm:mt-8 p-4 rounded-xl bg-[var(--card)] border border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <p className="text-xs sm:text-sm font-medium text-[var(--foreground)]">
              Need a turnkey top-up website or bot? We launch ready-to-sell systems in 24 hours.
            </p>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline whitespace-nowrap"
          >
            <span>Ready-Made Solutions</span>
            <FiArrowRight size={13} />
          </Link>
        </div>
      </div>
    </section>
  );
}
