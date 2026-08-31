"use client";

import { motion } from "framer-motion";
import { FiKey, FiUserCheck, FiZap, FiArrowRight, FiCheckCircle } from "react-icons/fi";
import Link from "next/link";

const STEPS = [
  {
    step: "01",
    title: "Generate API Key",
    tag: "Instant Sandbox & Live",
    desc: "Sign up in 30 seconds, access your developer dashboard, and copy your live and test credentials with one click.",
    code: `X-API-KEY: bb_live_8f92a17b0...`,
    icon: FiKey,
    color: "#a855f7", // purple
  },
  {
    step: "02",
    title: "Verify Player ID",
    tag: "Live Nickname Check",
    desc: "Query our live validation endpoint before placing an order to verify player username and region — eliminating wrongful top-up chargebacks.",
    code: `POST /api/service/validate`,
    icon: FiUserCheck,
    color: "#3b82f6", // blue
  },
  {
    step: "03",
    title: "Automate Top-Up Delivery",
    tag: "<1.2s Average Latency",
    desc: "Submit top-up orders with your custom order ID. Items are delivered instantly directly to the player's account with real-time webhook callback.",
    code: `POST /api/service/order`,
    icon: FiZap,
    color: "#22c55e", // emerald
  },
];

export default function HowItWorks() {
  return (
    <section className="py-16 sm:py-24 border-b border-[var(--border)] relative overflow-hidden bg-[var(--background)]">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-[var(--accent)]/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12 sm:mb-16">
          <div>
            <div className="flex items-center gap-2.5 mb-2.5">
              <div className="w-5 h-0.5 bg-[var(--accent)] rounded-full" />
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[var(--accent)]">
                Simple Integration
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-[900] tracking-tight uppercase leading-none">
              Start Delivering In <span className="text-[var(--accent)]">3 Quick Steps</span>
            </h2>
          </div>
          <p className="text-xs text-[var(--muted)] max-w-sm leading-relaxed">
            Zero complicated setup. Connect your website, Discord bot, WhatsApp bot, or app in under 10 minutes.
          </p>
        </div>

        {/* 3 Step Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 relative">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12 }}
              className="relative p-6 sm:p-7 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--accent)]/40 transition-all group flex flex-col justify-between gap-6"
            >
              {/* Step indicator top row */}
              <div className="flex items-center justify-between">
                <span
                  className="text-2xl font-[900] font-mono tabular-nums opacity-40 group-hover:opacity-100 transition-opacity"
                  style={{ color: s.color }}
                >
                  {s.step}
                </span>
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center border shadow-sm transition-transform duration-300 group-hover:scale-110"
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
              <div className="space-y-2">
                <div className="inline-block px-2.5 py-0.5 rounded-full text-[8.5px] font-black uppercase tracking-wider bg-white/5 border border-white/10 text-[var(--muted)]">
                  {s.tag}
                </div>
                <h3 className="text-lg font-[900] uppercase tracking-tight text-[var(--foreground)]">
                  {s.title}
                </h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed">
                  {s.desc}
                </p>
              </div>

              {/* Mini Code pill */}
              <div className="p-2.5 rounded-xl bg-black/60 border border-white/10 font-mono text-[9px] text-gray-300 flex items-center justify-between">
                <span className="truncate">{s.code}</span>
                <FiCheckCircle size={12} className="text-emerald-400 flex-shrink-0 ml-1.5" />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Bottom CTA sub-strip */}
        <div className="mt-10 p-5 rounded-2xl bg-gradient-to-r from-purple-500/10 via-[var(--card)] to-pink-500/10 border border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
            <p className="text-xs font-bold text-[var(--foreground)]">
              Need a full white-label website or bot built for you? We deploy in 24 hours.
            </p>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-[var(--accent)] hover:underline whitespace-nowrap"
          >
            Explore Custom Services <FiArrowRight size={13} />
          </Link>
        </div>

      </div>
    </section>
  );
}
