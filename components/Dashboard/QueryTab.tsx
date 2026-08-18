"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaPhoneAlt,
  FaInstagram,
  FaLinkedin,
  FaWhatsapp,
} from "react-icons/fa";
import { FiChevronDown, FiZap, FiSend, FiMessageSquare, FiClock, FiCheckCircle } from "react-icons/fi";
import apiClient from "@/utils/apiClient";

const SUPPORT_CONFIG = {
  header: {
    title: "Support",
    highlight: "Help",
    subtitle: "How can we help you today?",
  },
  contacts: {
    title: "Quick Contact",
    items: [
      { id: "phone", title: "Phone", value: "+91 9178521537", href: "tel:+919178521537", icon: <FaPhoneAlt size={14} /> },
      { id: "instagram", title: "Instagram", value: "@bluebuff.in", href: "https://www.instagram.com/bluebuff.in", icon: <FaInstagram size={15} /> },
      { id: "linkedin", title: "LinkedIn", value: "Follow us", href: "https://www.linkedin.com/company/bluebuffesports", icon: <FaLinkedin size={15} /> },
      { id: "whatsapp", title: "WhatsApp", value: "Chat now", href: "https://whatsapp.com/channel/0029Vb87jgR17En1n5PKy129", icon: <FaWhatsapp size={15} /> },
    ],
  },
  queryTypes: ["Order Issue", "Payment Failure", "Wallet Issue", "API Integration", "General Inquiry"],
};

export default function QueryTab() {
  const [queryType, setQueryType] = useState("");
  const [queryMessage, setQueryMessage] = useState("");
  const [queryPhone, setQueryPhone] = useState("");
  const [queryOrderId, setQueryOrderId] = useState("");
  const [querySuccess, setQuerySuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canSubmit = !!queryType && !!queryMessage.trim() && !!queryPhone.trim();

  useEffect(() => {
    const storedPhone = localStorage.getItem("phone");
    if (storedPhone) setQueryPhone(storedPhone);
  }, []);

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setIsSubmitting(true);
    const storedEmail = localStorage.getItem("email");
    try {
      const res = await apiClient.post("/api/support/query", {
        email: storedEmail,
        phone: queryPhone.trim(),
        orderId: queryOrderId.trim() || null,
        type: queryType,
        message: queryMessage,
      });
      const data = res.data;
      if (data.success) setQuerySuccess("Message sent successfully! Our team will contact you shortly.");
      else setQuerySuccess(data.message || "Failed to send. Try again.");
      setQueryType("");
      setQueryMessage("");
      setQueryOrderId("");
    } catch {
      setQuerySuccess("Something went wrong. Try again.");
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setQuerySuccess(""), 5000);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        
        {/* LEFT COLUMN: CONTACT CHANNELS */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--muted)] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" /> {SUPPORT_CONFIG.contacts.title}
            </h3>
            <span className="text-[9px] font-bold text-[var(--muted)] opacity-60">24/7 Available</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {SUPPORT_CONFIG.contacts.items.map((item, idx) => (
              <motion.a
                key={item.id}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                className="group flex items-center gap-2.5 p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--accent)]/50 active:scale-[0.98] transition-all shadow-sm"
              >
                <div className="w-8 h-8 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center group-hover:bg-[var(--accent)] group-hover:text-white transition-all flex-shrink-0">
                  {item.icon}
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-black tracking-tight text-[var(--foreground)] truncate">{item.title}</p>
                  <p className="text-[9px] font-medium text-[var(--muted)] truncate group-hover:text-[var(--accent)] transition-colors">{item.value}</p>
                </div>
              </motion.a>
            ))}
          </div>

          {/* ONLINE STATUS BADGE */}
          <div className="p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[10px] font-black tracking-wider text-emerald-500 uppercase">Support Online</span>
            </div>
            <div className="flex items-center gap-1 text-[9px] font-bold text-[var(--muted)]">
              <FiClock size={11} className="text-[var(--muted)]" />
              <span>Avg Response: <strong className="text-[var(--foreground)] font-mono">~15m</strong></span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: TICKET FORM */}
        <div className="lg:col-span-7 rounded-2xl bg-[var(--card)] border border-[var(--border)] p-4 sm:p-5 space-y-3.5 shadow-sm">
          <div className="flex items-center justify-between pb-1 border-b border-[var(--border)]/50">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center">
                <FiMessageSquare size={14} />
              </div>
              <h3 className="text-sm font-black uppercase italic tracking-tight text-[var(--foreground)]">Send Message</h3>
            </div>
            <span className="text-[9px] font-bold uppercase tracking-wider text-[var(--muted)]">Direct Ticket</span>
          </div>

          <AnimatePresence mode="wait">
            {querySuccess && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }} 
                animate={{ height: "auto", opacity: 1 }} 
                exit={{ height: 0, opacity: 0 }} 
                className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold tracking-wide flex items-center gap-2"
              >
                <FiCheckCircle size={14} className="flex-shrink-0" /> {querySuccess}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="text-[9px] font-bold uppercase tracking-wider text-[var(--muted)] mb-1 block">Phone Number *</label>
                <input
                  type="tel"
                  className="w-full px-3 py-2 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs font-semibold outline-none focus:border-[var(--accent)] placeholder:text-[var(--muted)]/50 text-[var(--foreground)] transition-all"
                  placeholder="+91 9876543210"
                  value={queryPhone}
                  onChange={(e) => setQueryPhone(e.target.value)}
                />
              </div>

              <div>
                <label className="text-[9px] font-bold uppercase tracking-wider text-[var(--muted)] mb-1 block">Order ID (Optional)</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs font-semibold outline-none focus:border-[var(--accent)] placeholder:text-[var(--muted)]/50 text-[var(--foreground)] transition-all"
                  placeholder="e.g. ORD-12345"
                  value={queryOrderId}
                  onChange={(e) => setQueryOrderId(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="text-[9px] font-bold uppercase tracking-wider text-[var(--muted)] mb-1 block">Category *</label>
              <div className="relative">
                <select
                  value={queryType}
                  onChange={(e) => setQueryType(e.target.value)}
                  className="w-full px-3 py-2 pr-8 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs font-semibold outline-none focus:border-[var(--accent)] appearance-none cursor-pointer text-[var(--foreground)] transition-all"
                >
                  <option value="" className="bg-[var(--card)] text-[var(--muted)]">Select Category</option>
                  {SUPPORT_CONFIG.queryTypes.map((type) => (
                    <option key={type} value={type} className="bg-[var(--card)] text-[var(--foreground)]">{type}</option>
                  ))}
                </select>
                <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--muted)]" size={14} />
              </div>
            </div>

            <div>
              <label className="text-[9px] font-bold uppercase tracking-wider text-[var(--muted)] mb-1 block">Message *</label>
              <textarea
                className="w-full p-3 rounded-xl h-24 bg-[var(--background)] border border-[var(--border)] text-xs font-medium outline-none focus:border-[var(--accent)] resize-none transition-all placeholder:text-[var(--muted)]/50 text-[var(--foreground)] leading-relaxed"
                placeholder="Please describe your problem or question in detail..."
                value={queryMessage}
                onChange={(e) => setQueryMessage(e.target.value)}
              />
            </div>

            <button
              disabled={!canSubmit || isSubmitting}
              onClick={handleSubmit}
              className="w-full py-3 rounded-xl font-black uppercase tracking-widest text-xs text-white overflow-hidden transition-all active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md"
              style={{
                background: "linear-gradient(135deg, #c084fc 0%, #a855f7 50%, #7c3aed 100%)",
                boxShadow: canSubmit && !isSubmitting ? "0 4px 16px rgba(168,85,247,0.25)" : "none"
              }}
            >
              {isSubmitting ? (
                <>
                  <FiZap className="animate-spin" size={14} />
                  <span>Sending Ticket...</span>
                </>
              ) : (
                <>
                  <FiSend size={13} />
                  <span>Send Message</span>
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

