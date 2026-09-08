"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { FiCheck, FiZap, FiArrowUpRight, FiCpu } from "react-icons/fi";
import Link from "next/link";

const INTEGRATION_MODES = [
  {
    id: "order",
    title: "Send Top-Up Order",
    icon: FiZap,
    badge: "1.2s Delivery",
    desc: "Send the player ID, game name, and diamond pack to deliver orders in seconds.",
    code: `// POST https://api.bluebuff.in/api/service/order
const res = await fetch("https://api.bluebuff.in/api/service/order", {
  method: "POST",
  headers: {
    "x-api-key": process.env.BLUEBUFF_API_KEY,
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    game: "mobile-legends",
    itemId: "86-diamonds",
    userId: "12345678",
    zoneId: "1234"
  })
});

const data = await res.json();
console.log(data); 
// { success: true, orderId: "BB-ORD-984210", status: "COMPLETED", delivery: "INSTANT" }`,
  },
  {
    id: "validate",
    title: "Check Player Name",
    icon: FiCheck,
    badge: "Avoid Mistakes",
    desc: "Check the player's in-game nickname and server region before placing an order.",
    code: `// POST https://api.bluebuff.in/api/service/validate
const res = await fetch("https://api.bluebuff.in/api/service/validate", {
  method: "POST",
  headers: {
    "x-api-key": process.env.BLUEBUFF_API_KEY,
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    game: "mobile-legends",
    userId: "12345678",
    zoneId: "1234"
  })
});

const player = await res.json();
console.log(player.username); // "MythicGlory_99" (Region: Asia)`,
  },
  {
    id: "balance",
    title: "Check Balance & Rates",
    icon: FiCpu,
    badge: "Live Balance",
    desc: "Check your current wallet balance, special reseller discount rate, and item prices anytime.",
    code: `// GET https://api.bluebuff.in/api/service/balance
const res = await fetch("https://api.bluebuff.in/api/service/balance", {
  headers: { "x-api-key": process.env.BLUEBUFF_API_KEY }
});

const wallet = await res.json();
console.log(\`Available Balance: ₹\${wallet.balance} (\${wallet.tier})\`);`,
  },
];

export default function IntegrationShowcase() {
  const [activeTab, setActiveTab] = useState(INTEGRATION_MODES[0]);

  return (
    <section className="py-14 sm:py-20 border-b border-[var(--border)] relative overflow-hidden bg-[var(--background)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 sm:mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent)]/10 border border-[var(--accent)]/20 text-[var(--accent)] text-xs font-semibold uppercase tracking-wider mb-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
              Easy Integration
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[var(--foreground)] leading-tight">
              Simple Code for Any Language
            </h2>
          </div>
          <Link
            href="/api-docs.html"
            target="_blank"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline transition-colors whitespace-nowrap"
          >
            Read Full API Guide <FiArrowUpRight size={13} />
          </Link>
        </div>

        {/* Interactive Showcase Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* Left: Tab selection list */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            {INTEGRATION_MODES.map((mode) => {
              const isSelected = activeTab.id === mode.id;
              const Icon = mode.icon;
              return (
                <button
                  key={mode.id}
                  onClick={() => setActiveTab(mode)}
                  className={`text-left p-4 rounded-xl border transition-all flex items-start gap-3.5 ${
                    isSelected
                      ? "bg-[var(--card)] border-[var(--accent)] shadow-md shadow-purple-500/10"
                      : "bg-[var(--card)]/50 border-[var(--border)] hover:bg-[var(--card)] hover:border-[var(--border)]"
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? "bg-[var(--accent)] text-white shadow-xs"
                        : "bg-[var(--foreground)]/5 text-[var(--muted)]"
                    }`}
                  >
                    <Icon size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <span className="text-xs sm:text-sm font-semibold text-[var(--foreground)] truncate">
                        {mode.title}
                      </span>
                      <span
                        className={`text-[9.5px] font-semibold px-2 py-0.5 rounded-full border ${
                          isSelected
                            ? "bg-[var(--accent)]/10 text-[var(--accent)] border-[var(--accent)]/30"
                            : "bg-[var(--foreground)]/5 text-[var(--muted)] border-[var(--border)]"
                        }`}
                      >
                        {mode.badge}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--muted)] leading-relaxed">
                      {mode.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Code window */}
          <div className="lg:col-span-7 min-w-0">
            <motion.div
              key={activeTab.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="rounded-xl sm:rounded-2xl bg-[#090b10] border border-white/10 shadow-xl overflow-hidden font-mono"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-3.5 py-2.5 bg-white/[0.03] border-b border-white/[0.08]">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                  </div>
                  <span className="ml-1.5 text-xs font-sans font-medium text-neutral-300">
                    {activeTab.title}
                  </span>
                </div>
                <span className="text-[10px] font-sans font-semibold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20">
                  Ready to Copy
                </span>
              </div>

              {/* Code */}
              <div
                className="p-4 overflow-x-auto no-scrollbar"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              >
                <pre className="text-neutral-200 text-xs leading-relaxed">
                  <code>{activeTab.code}</code>
                </pre>
              </div>

              {/* Footer */}
              <div className="px-3.5 py-2.5 bg-black/60 border-t border-white/[0.08] flex items-center justify-between text-xs font-sans text-neutral-400">
                <span className="flex items-center gap-1 text-emerald-400 font-medium text-[11px]">
                  <FiCheck size={13} /> Tested &amp; Working
                </span>
                <Link
                  href="/dashboard/digital-gametopup/api-keys"
                  className="text-cyan-400 hover:text-cyan-300 font-semibold text-[11px]"
                >
                  Get Free API Key →
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
