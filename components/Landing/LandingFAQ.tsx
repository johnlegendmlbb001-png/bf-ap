"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiChevronDown, FiHelpCircle, FiArrowRight } from "react-icons/fi";
import Link from "next/link";

interface FAQItem {
  q: string;
  a: string;
  category: "API & Dev" | "Billing & Wallet" | "Orders & Delivery";
}

const FAQS: FAQItem[] = [
  {
    category: "API & Dev",
    q: "How do I get my API key and get started?",
    a: "Create a free BlueBuff account, open your dashboard, and click 'API Keys' to get your production key. You can start testing or selling immediately with no setup fees or monthly charges.",
  },
  {
    category: "Orders & Delivery",
    q: "How fast are game top-ups delivered?",
    a: "Orders are delivered automatically in about 1 to 2 seconds. As soon as you place an order, the diamonds, UC, or game items are sent straight to the player's game account.",
  },
  {
    category: "Orders & Delivery",
    q: "What games are supported?",
    a: "We support over 50+ popular games including Mobile Legends (all servers), Free Fire, PUBG Mobile, Honor of Kings, Genshin Impact, and many more.",
  },
  {
    category: "API & Dev",
    q: "How does the Player ID Check work?",
    a: "Before placing an order, you can check the player's User ID and Zone ID. Our system checks the game server and returns the player's in-game nickname so you never top up the wrong account.",
  },
  {
    category: "Billing & Wallet",
    q: "How do I add money to my wallet?",
    a: "You can add money instantly using UPI (QR code or bank transfer) and USDT (crypto). Your balance updates automatically in seconds, and bigger recharges get extra discounts up to 5%.",
  },
  {
    category: "API & Dev",
    q: "Can I use this API with any website, app, or bot?",
    a: "Yes! Our API works with any programming language (Node.js, Python, PHP, Java, Go, etc.), custom website, Discord bot, or WhatsApp bot. It takes just a few lines of code to connect.",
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
        className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
          isOpen
            ? "border-[var(--accent)]/40 bg-[var(--card)] shadow-lg shadow-purple-500/5"
            : "border-[var(--border)] bg-[var(--card)]/50 hover:border-[var(--border)] hover:bg-[var(--card)]"
        }`}
      >
        <button
          onClick={() => toggle(originalIdx)}
          className="w-full px-5 py-4 sm:py-5 flex items-center justify-between text-left gap-4 transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20 shrink-0 hidden sm:inline-block">
              {faq.category}
            </span>
            <span className="text-sm sm:text-base font-semibold text-[var(--foreground)] tracking-tight">
              {faq.q}
            </span>
          </div>
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
              isOpen
                ? "bg-[var(--accent)]/20 text-[var(--accent)]"
                : "bg-[var(--foreground)]/5 text-[var(--muted)]"
            }`}
          >
            <FiChevronDown size={15} />
          </motion.div>
        </button>

        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
            >
              <div className="px-5 pb-5 text-sm text-[var(--muted)] leading-relaxed border-t border-[var(--border)] pt-3.5">
                {faq.a}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <section className="py-16 sm:py-24 border-b border-[var(--border)] relative overflow-hidden bg-[var(--background)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 relative z-10">
        {/* Header */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--accent)]/20 bg-[var(--accent)]/10 text-xs font-semibold uppercase tracking-wider text-[var(--accent)] mb-3">
            <FiHelpCircle size={13} />
            <span>Developer FAQ</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[var(--foreground)] leading-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-[var(--muted)] max-w-md mx-auto mt-3 leading-relaxed">
            Everything you need to know about our game top-up API, player ID checks, automated wallet, and instant delivery.
          </p>
        </div>

        {/* 2-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <div className="flex flex-col gap-4">
            {leftCol.map((faq, i) => renderCard(faq, i * 2))}
          </div>
          <div className="flex flex-col gap-4">
            {rightCol.map((faq, i) => renderCard(faq, i * 2 + 1))}
          </div>
        </div>

        {/* Still have questions */}
        <div className="mt-12 text-center">
          <p className="text-xs sm:text-sm text-[var(--muted)]">
            Have custom requirements or need help getting started?{" "}
            <Link
              href="/contact"
              className="text-[var(--accent)] font-semibold hover:underline inline-flex items-center gap-1 transition-colors"
            >
              Contact our engineering team <FiArrowRight size={13} />
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
