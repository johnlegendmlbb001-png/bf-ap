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
    q: "How do I get my API key and start integration?",
    a: "Create an account on BlueBuff, go to your Developer Dashboard, and generate your API Key under the API Keys tab. You can test endpoints in Sandbox mode or live immediately without any upfront subscription fees."
  },
  {
    category: "Orders & Delivery",
    q: "How fast are game top-ups delivered?",
    a: "Orders are processed and fulfilled automatically within 1.0 to 1.5 seconds on average. Once an order request is accepted, diamonds, UC, or game credits are directly credited to the player's game account with instant webhook callback confirmations."
  },
  {
    category: "Orders & Delivery",
    q: "What games are supported?",
    a: "We support over 50+ major titles including Mobile Legends: Bang Bang (all regions + Indian double diamonds), Free Fire, PUBG Mobile, Honor of Kings, Genshin Impact, Wuthering Waves, and many more."
  },
  {
    category: "API & Dev",
    q: "How does the Player ID Validation feature work?",
    a: "Before initiating an order, send a request to `/api/service/validate` with the player's User ID and Zone ID. Our system queries the game servers in real time to return the player's in-game nickname, preventing failed orders or wrongful credits."
  },
  {
    category: "Billing & Wallet",
    q: "How do I recharge my reseller balance?",
    a: "You can recharge your developer wallet instantly via UPI (QR / Virtual account) and USDT (TRC20 & BEP20) with automated credit verification within seconds. Tiered bulk top-up discounts up to 5% are automatically applied."
  },
  {
    category: "API & Dev",
    q: "Can I integrate BlueBuff API into any backend or programming language?",
    a: "Yes! Our REST API uses standard HTTPS JSON requests with API Key authentication. It can be integrated into any backend stack (Node.js, Python, PHP, Go, C#, Java, etc.) or custom store system within minutes."
  }
];

export default function LandingFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section className="py-16 sm:py-24 border-b border-[var(--border)] relative overflow-hidden bg-[var(--background)]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-10 relative z-10">
        
        {/* Header */}
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 text-[9px] font-black uppercase tracking-[0.25em] text-[var(--accent)] mb-3">
            <FiHelpCircle size={12} /> Developer & Reseller FAQ
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-[900] tracking-tight uppercase leading-tight">
            Frequently Asked <span className="text-[var(--accent)]">Questions</span>
          </h2>
          <p className="text-xs sm:text-sm text-[var(--muted)] max-w-md mx-auto mt-2 leading-relaxed">
            Everything you need to know about our top-up API, validation, billing, and automated delivery.
          </p>
        </div>

        {/* Accordion list */}
        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={faq.q}
                className="rounded-2xl border border-[var(--border)] bg-[var(--card)]/50 backdrop-blur-sm overflow-hidden transition-all duration-200 hover:border-[var(--accent)]/30"
              >
                <button
                  onClick={() => toggle(idx)}
                  className="w-full px-5 py-4 sm:px-6 sm:py-5 flex items-center justify-between text-left gap-4 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-[8.5px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20 flex-shrink-0 hidden sm:inline-block">
                      {faq.category}
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-[var(--foreground)] tracking-tight">
                      {faq.q}
                    </span>
                  </div>
                  <motion.div
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-[var(--muted)] flex-shrink-0"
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
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                    >
                      <div className="px-5 pb-5 sm:px-6 sm:pb-6 text-xs text-[var(--muted)] leading-relaxed border-t border-[var(--border)]/50 pt-3">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Still have questions */}
        <div className="mt-10 text-center">
          <p className="text-xs text-[var(--muted)]">
            Have a custom requirement or large volume inquiry?{" "}
            <Link
              href="/contact"
              className="text-[var(--accent)] font-bold underline hover:brightness-125 inline-flex items-center gap-1"
            >
              Talk to our engineering team <FiArrowRight size={11} />
            </Link>
          </p>
        </div>

      </div>
    </section>
  );
}
