"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiChevronDown, FiHelpCircle, FiArrowRight } from "react-icons/fi";
import Link from "next/link";

interface FAQItem {
  q: string;
  a: string;
  category: "Getting Started" | "Wallet & Payments" | "Orders & Speed";
}

const FAQS: FAQItem[] = [
  {
    category: "Getting Started",
    q: "How do I get an API key?",
    a: "Sign up free, open your dashboard, and generate an API key in 10 seconds. No KYC approval wait, ₹0 setup fees, and zero recurring charges.",
  },
  {
    category: "Orders & Speed",
    q: "What is the average delivery speed?",
    a: "Under 1.2 seconds. Orders dispatch automatically through direct game server gateways the instant payment clears.",
  },
  {
    category: "Orders & Speed",
    q: "Which games and regions are supported?",
    a: "50+ titles across all server regions: Mobile Legends (Global/Indo/All Regions), Free Fire, PUBG Mobile, Genshin Impact, Honor of Kings, and more.",
  },
  {
    category: "Getting Started",
    q: "How does Player ID verification work?",
    a: "Call /api/service/validate with the User ID and Zone ID. The API returns the in-game nickname and region in 320ms before charging your wallet.",
  },
  {
    category: "Wallet & Payments",
    q: "How do automated wallet deposits work?",
    a: "Fund instantly via UPI Dynamic QR or USDT (TRC-20). Deposits auto-credit in under 10 seconds. Higher volumes unlock up to 5% extra margin discounts.",
  },
  {
    category: "Getting Started",
    q: "Can I use this for Discord or WhatsApp bots?",
    a: "Yes. Our standard JSON REST API integrates into Discord.js, Python, Baileys, Shopify, WooCommerce, or any custom backend in under 10 lines of code.",
  },
];

export default function LandingFAQ() {
  const [openIndices, setOpenIndices] = useState<number[]>([0]);

  const toggle = (idx: number) => {
    setOpenIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const leftCol = FAQS.filter((_, i) => i % 2 === 0);
  const rightCol = FAQS.filter((_, i) => i % 2 !== 0);

  const renderCard = (faq: FAQItem, originalIdx: number) => {
    const isOpen = openIndices.includes(originalIdx);
    return (
      <div
        key={faq.q}
        className={`rounded-xl sm:rounded-2xl border transition-all duration-200 overflow-hidden ${
          isOpen
            ? "border-[var(--accent)]/40 bg-[var(--card)]"
            : "border-[var(--border)] bg-[var(--card)]/50 hover:border-[var(--border)] hover:bg-[var(--card)]"
        }`}
      >
        <button
          onClick={() => toggle(originalIdx)}
          className="w-full px-4 py-3.5 sm:px-5 sm:py-4 flex items-center justify-between text-left gap-3 transition-colors"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-[9.5px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20 shrink-0 hidden sm:inline-block">
              {faq.category}
            </span>
            <span className="text-xs sm:text-sm font-semibold text-[var(--foreground)] tracking-tight">
              {faq.q}
            </span>
          </div>
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
            className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
              isOpen
                ? "bg-[var(--accent)]/20 text-[var(--accent)]"
                : "bg-[var(--foreground)]/5 text-[var(--muted)]"
            }`}
          >
            <FiChevronDown size={14} />
          </motion.div>
        </button>

        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
            >
              <div className="px-4 pb-4 sm:px-5 sm:pb-4 text-xs text-[var(--muted)] leading-relaxed border-t border-[var(--border)] pt-2.5">
                {faq.a}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <section className="py-14 sm:py-20 border-b border-[var(--border)] relative overflow-hidden bg-[var(--background)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 relative z-10">
        {/* Header */}
        <div className="text-center mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[var(--accent)]/20 bg-[var(--accent)]/10 text-xs font-semibold uppercase tracking-wider text-[var(--accent)] mb-2.5">
            <FiHelpCircle size={12} />
            <span>Questions &amp; Answers</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[var(--foreground)] leading-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-xs sm:text-sm text-[var(--muted)] max-w-md mx-auto mt-2 leading-relaxed">
            Quick answers about our top-up API, player ID check, wallet recharge, and delivery speed.
          </p>
        </div>

        {/* 2-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 items-start">
          <div className="flex flex-col gap-3.5">
            {leftCol.map((faq, i) => renderCard(faq, i * 2))}
          </div>
          <div className="flex flex-col gap-3.5">
            {rightCol.map((faq, i) => renderCard(faq, i * 2 + 1))}
          </div>
        </div>

        {/* Still have questions */}
        <div className="mt-10 text-center">
          <p className="text-xs text-[var(--muted)]">
            Have questions or need help setting up?{" "}
            <Link
              href="/contact"
              className="text-[var(--accent)] font-semibold hover:underline inline-flex items-center gap-1 transition-colors"
            >
              Contact our team <FiArrowRight size={12} />
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
