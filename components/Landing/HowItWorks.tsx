"use client";

import { FiKey, FiUserCheck, FiZap, FiArrowRight, FiCheckCircle } from "react-icons/fi";
import Link from "next/link";

const STEPS = [
  {
    step: "01",
    title: "Get Your Free API Key",
    tag: "Free & Instant",
    desc: "Create your free account, open your dashboard, and copy your API key in seconds.",
    code: "X-API-KEY: bb_live_8f92a17b0...",
    icon: FiKey,
    color: "#a855f7",
  },
  {
    step: "02",
    title: "Check Player Game ID",
    tag: "Avoid Wrong Top-Ups",
    desc: "Check the player's in-game nickname and server first so you never recharge the wrong account.",
    code: "POST /api/service/validate",
    icon: FiUserCheck,
    color: "#3b82f6",
  },
  {
    step: "03",
    title: "Instant Top-Up Delivery",
    tag: "Under 1.2 Seconds",
    desc: "Submit your order and diamonds or game items are sent straight to the player's game instantly.",
    code: "POST /api/service/order",
    icon: FiZap,
    color: "#10b981",
  },
];

export default function HowItWorks() {
  return (
    <section className="py-14 sm:py-20 border-b border-[var(--border)] relative overflow-hidden bg-[var(--background)]">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[250px] bg-[var(--accent)]/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent)]/10 border border-[var(--accent)]/20 text-[var(--accent)] text-xs font-semibold uppercase tracking-wider mb-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
              Easy Setup
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[var(--foreground)] leading-tight">
              How It Works in 3 Simple Steps
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[var(--muted)] max-w-sm leading-relaxed">
            No complicated setup. Connect your website, Discord bot, WhatsApp bot, or app in just a few minutes.
          </p>
        </div>

        {/* 3 Step Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 relative">
          {STEPS.map((s) => (
            <div
              key={s.step}
              className="relative p-6 sm:p-7 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--accent)]/40 transition-all flex flex-col justify-between gap-5 group hover:shadow-lg shadow-2xs"
            >
              {/* Step indicator top row */}
              <div className="flex items-center justify-between">
                <span className="text-3xl font-extrabold font-mono text-[var(--muted)]/35 group-hover:text-[var(--accent)] transition-colors">
                  {s.step}
                </span>
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center border shadow-xs transition-transform duration-300 group-hover:scale-105"
                  style={{
                    backgroundColor: `${s.color}15`,
                    borderColor: `${s.color}30`,
                    color: s.color,
                  }}
                >
                  <s.icon size={18} />
                </div>
              </div>

              {/* Title & Description */}
              <div className="space-y-1.5">
                <div className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-[var(--foreground)]/5 border border-[var(--border)] text-[var(--foreground)]">
                  {s.tag}
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[var(--foreground)]">
                  {s.title}
                </h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed">
                  {s.desc}
                </p>
              </div>

              {/* Mini Code pill */}
              <div className="p-2.5 rounded-xl bg-black/80 dark:bg-black/60 border border-white/10 font-mono text-[11px] text-neutral-200 flex items-center justify-between">
                <span className="truncate">{s.code}</span>
                <FiCheckCircle size={13} className="text-emerald-400 shrink-0 ml-2" />
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Services Sub-strip */}
        <div className="mt-10 p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left shadow-2xs">
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <p className="text-xs sm:text-sm font-medium text-[var(--foreground)]">
              Want a ready-made top-up website or bot built for you? We can launch it for you in 24 hours.
            </p>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline whitespace-nowrap"
          >
            See Ready-Made Services <FiArrowRight size={13} />
          </Link>
        </div>
      </div>
    </section>
  );
}
