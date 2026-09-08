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
    q: "How do I get my free API key?",
    a: "Sign up for a free BlueBuff account, open your dashboard, and click 'API Keys'. You can copy your key immediately with zero setup fees or monthly charges.",
  },
  {
    category: "Orders & Speed",
    q: "How fast are game top-ups sent?",
    a: "Orders are delivered automatically in about 1.2 seconds. As soon as you place an order, diamonds or game items go straight to the player's game account.",
  },
  {
    category: "Orders & Speed",
    q: "Which games can I top up?",
    a: "We support over 50+ popular games including Mobile Legends (all servers), Free Fire, PUBG Mobile, Honor of Kings, Genshin Impact, and many more.",
  },
  {
    category: "Getting Started",
    q: "How does the Player ID Check work?",
    a: "Before placing an order, our system checks the player's User ID and Zone ID and returns their real in-game nickname so you never top up the wrong account.",
  },
  {
    category: "Wallet & Payments",
    q: "How do I add money to my wallet?",
    a: "You can add money instantly using UPI (QR code scan or bank transfer) and USDT (crypto). Your wallet balance updates automatically in seconds, and bigger deposits get extra discounts up to 5%.",
  },
  {
    category: "Getting Started",
    q: "Can I connect this to my website, Discord bot, or WhatsApp bot?",
    a: "Yes! Our API works with any website, app, Discord bot, or WhatsApp bot in any coding language (Node.js, Python, PHP, etc.). It only takes a few lines of code.",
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
        className={`rounded-xl sm:rounded-2xl border transition-all duration-200 overflow-hidden shadow-2xs ${
          isOpen
            ? "border-[var(--accent)]/40 bg-[var(--card)] shadow-xs"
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
