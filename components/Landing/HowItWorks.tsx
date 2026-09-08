"use client";

import { FiKey, FiUserCheck, FiZap, FiArrowRight, FiCheckCircle } from "react-icons/fi";
import Link from "next/link";

const STEPS = [
  {
    step: "01",
    title: "Generate Your API Key",
    tag: "Instant Free Setup",
    desc: "Create your free BlueBuff account and copy your production API key directly from the developer dashboard.",
    code: "X-API-KEY: bb_live_8f92a17b0...",
    icon: FiKey,
    color: "#a855f7",
  },
  {
    step: "02",
    title: "Verify Player ID",
    tag: "Eliminate Wrong Orders",
    desc: "Validate the player's in-game nickname and server region in real-time before initiating top-up delivery.",
    code: "POST /api/service/validate",
    icon: FiUserCheck,
    color: "#3b82f6",
  },
  {
    step: "03",
    title: "Instant Auto Delivery",
    tag: "Sub-1.2s Dispatch",
    desc: "Submit the payload and game credits/diamonds are dispatched automatically to the player's account within seconds.",
    code: "POST /api/service/order",
    icon: FiZap,
    color: "#10b981",
  },
];

export default function HowItWorks() {
  return (
    <section className="py-16 sm:py-24 border-b border-[var(--border)] relative overflow-hidden bg-[var(--background)]">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[var(--accent)]/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-14">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent)]/10 border border-[var(--accent)]/20 text-[var(--accent)] text-xs font-semibold uppercase tracking-wider mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
              Developer Workflow
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[var(--foreground)] leading-tight">
              Integrate in 3 Simple Steps
            </h2>
          </div>
          <p className="text-sm text-[var(--muted)] max-w-sm leading-relaxed">
            Connect your custom website, Discord bot, WhatsApp bot, or mobile app in under 10 minutes.
          </p>
        </div>

        {/* 3 Step Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          {STEPS.map((s) => (
            <div
              key={s.step}
              className="relative p-7 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--accent)]/40 transition-all flex flex-col justify-between gap-6 group hover:shadow-xl hover:shadow-purple-500/5"
            >
              {/* Step indicator top row */}
              <div className="flex items-center justify-between">
                <span className="text-3xl font-extrabold font-mono text-[var(--muted)]/40 group-hover:text-[var(--accent)] transition-colors">
                  {s.step}
                </span>
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center border shadow-sm transition-transform duration-300 group-hover:scale-105"
                  style={{
                    backgroundColor: `${s.color}15`,
                    borderColor: `${s.color}30`,
                    color: s.color,
                  }}
                >
                  <s.icon size={20} />
                </div>
              </div>

              {/* Title & Description */}
              <div className="space-y-2">
                <div className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-[var(--foreground)]/5 border border-[var(--border)] text-[var(--foreground)]">
                  {s.tag}
                </div>
                <h3 className="text-lg font-bold text-[var(--foreground)]">
                  {s.title}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                  {s.desc}
                </p>
              </div>

              {/* Mini Code pill */}
              <div className="p-3 rounded-xl bg-black/80 dark:bg-black/60 border border-white/10 font-mono text-xs text-neutral-200 flex items-center justify-between">
                <span className="truncate">{s.code}</span>
                <FiCheckCircle size={14} className="text-emerald-400 flex-shrink-0 ml-2" />
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Services Sub-strip */}
        <div className="mt-12 p-6 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse flex-shrink-0" />
            <p className="text-xs sm:text-sm font-medium text-[var(--foreground)]">
              Need a custom white-label top-up store or automated bot built for you? We can deploy it in 24 hours.
            </p>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--accent)] hover:underline whitespace-nowrap"
          >
            Explore Turnkey Services <FiArrowRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}
