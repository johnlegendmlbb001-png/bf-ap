"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Phone,
  Instagram,
  Linkedin,
  MessageCircle,
  ChevronDown,
  Send,
  CheckCircle2,
  AlertCircle,
  Headphones,
  LifeBuoy
} from "lucide-react";
import { FiLoader } from "react-icons/fi";
import apiClient from "@/utils/apiClient";
import { useAuthStore } from "@/store/useAuthStore";
import { SUPPORT_PHONE_FORMATTED, SUPPORT_TEL_LINK, WHATSAPP_CHANNEL_URL, SOCIAL_LINKS } from "@/config/site";

const CONTACT_CHANNELS = [
  {
    id: "phone",
    title: "Phone",
    value: SUPPORT_PHONE_FORMATTED,
    href: SUPPORT_TEL_LINK,
    icon: Phone,
  },
  {
    id: "whatsapp",
    title: "WhatsApp",
    value: "Chat on WhatsApp",
    href: WHATSAPP_CHANNEL_URL,
    icon: MessageCircle,
  },
  {
    id: "instagram",
    title: "Instagram",
    value: "@bluebuff.in",
    href: SOCIAL_LINKS.instagram,
    icon: Instagram,
  },
  {
    id: "linkedin",
    title: "LinkedIn",
    value: "BlueBuff eSports",
    href: SOCIAL_LINKS.linkedin,
    icon: Linkedin,
  },
];

const QUERY_TYPES = [
  "Order Issue",
  "Payment Failure",
  "Wallet Issue",
  "API Integration",
  "General Inquiry",
];

export default function QueryTab() {
  const { userDetails } = useAuthStore();
  const [queryType, setQueryType] = useState("");
  const [queryMessage, setQueryMessage] = useState("");
  const [queryPhone, setQueryPhone] = useState("");
  const [queryOrderId, setQueryOrderId] = useState("");
  const [querySuccess, setQuerySuccess] = useState("");
  const [queryError, setQueryError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (userDetails.phone) {
      setQueryPhone(userDetails.phone);
    } else {
      const storedPhone = typeof window !== "undefined" ? localStorage.getItem("phone") : null;
      if (storedPhone) setQueryPhone(storedPhone);
    }
  }, [userDetails.phone]);

  const canSubmit = !!queryType && !!queryMessage.trim() && !!queryPhone.trim();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || isSubmitting) return;

    setIsSubmitting(true);
    setQuerySuccess("");
    setQueryError("");

    const storedEmail = userDetails.email || (typeof window !== "undefined" ? localStorage.getItem("email") : null);

    try {
      const res = await apiClient.post("/api/support/query", {
        email: storedEmail,
        phone: queryPhone.trim(),
        orderId: queryOrderId.trim() || null,
        type: queryType,
        message: queryMessage.trim(),
      });
      const data = res.data;
      if (data.success) {
        setQuerySuccess("Ticket submitted successfully! Our team will respond shortly.");
        setQueryType("");
        setQueryMessage("");
        setQueryOrderId("");
        setTimeout(() => setQuerySuccess(""), 5000);
      } else {
        setQueryError(data.message || "Failed to submit ticket. Please try again.");
      }
    } catch (err: any) {
      setQueryError(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4 pb-14 md:pb-4">
      {/* SEAMLESS, CARDLESS SUPPORT VIEW */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative space-y-4"
      >
        {/* HEADER STRIP - FLAT, NO OUTER CARD */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--border)]/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center shrink-0">
              <Headphones size={16} />
            </div>
            <h1 className="text-base sm:text-lg font-bold text-[var(--foreground)] tracking-tight">
              Support
            </h1>
          </div>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[11px] font-bold shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Online</span>
          </div>
        </div>

        {/* FEEDBACK BANNERS */}
        <AnimatePresence mode="wait">
          {querySuccess && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-semibold flex items-center gap-2"
            >
              <CheckCircle2 size={16} className="shrink-0" />
              <span>{querySuccess}</span>
            </motion.div>
          )}
          {queryError && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-semibold flex items-center gap-2"
            >
              <AlertCircle size={16} className="shrink-0" />
              <span>{queryError}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* SEND MESSAGE FORM */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--muted)] block">
                Phone Number <span className="text-[var(--accent)]">*</span>
              </label>
              <input
                type="tel"
                className="w-full px-3 py-2.5 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs font-mono font-semibold text-[var(--foreground)] outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/20 placeholder:text-[var(--muted)]/40 transition-all"
                placeholder="+91 9876543210"
                value={queryPhone}
                onChange={(e) => setQueryPhone(e.target.value)}
                disabled={isSubmitting}
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--muted)] block">
                Order ID <span className="text-[10px] font-normal lowercase tracking-normal text-[var(--muted)]/60">(optional)</span>
              </label>
              <input
                type="text"
                className="w-full px-3 py-2.5 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs font-mono font-semibold text-[var(--foreground)] outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/20 placeholder:text-[var(--muted)]/40 transition-all uppercase"
                placeholder="e.g. ORD-12345"
                value={queryOrderId}
                onChange={(e) => setQueryOrderId(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--muted)] block">
              Issue Category <span className="text-[var(--accent)]">*</span>
            </label>
            <div className="relative">
              <select
                value={queryType}
                onChange={(e) => setQueryType(e.target.value)}
                className="w-full px-3 py-2.5 pr-8 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs font-semibold text-[var(--foreground)] outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/20 appearance-none cursor-pointer transition-all"
                disabled={isSubmitting}
                required
              >
                <option value="" className="bg-[var(--card)] text-[var(--muted)]">Select a category...</option>
                {QUERY_TYPES.map((type) => (
                  <option key={type} value={type} className="bg-[var(--card)] text-[var(--foreground)]">
                    {type}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--muted)]" size={14} />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--muted)] block">
              Message <span className="text-[var(--accent)]">*</span>
            </label>
            <textarea
              className="w-full p-3 rounded-xl h-24 bg-[var(--background)] border border-[var(--border)] text-xs font-medium text-[var(--foreground)] outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/20 resize-none transition-all placeholder:text-[var(--muted)]/40 leading-relaxed"
              placeholder="Describe your issue or question in detail..."
              value={queryMessage}
              onChange={(e) => setQueryMessage(e.target.value)}
              disabled={isSubmitting}
              required
            />
          </div>

          <button
            type="submit"
            disabled={!canSubmit || isSubmitting}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[var(--accent)] to-purple-600 hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:grayscale text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-md shadow-[var(--accent)]/20 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <FiLoader className="animate-spin" size={14} />
                <span>Sending Ticket...</span>
              </>
            ) : (
              <>
                <Send size={13} />
                <span>Send Message</span>
              </>
            )}
          </button>
        </form>

        {/* DIRECT CONTACT CHANNELS - STRICT SINGLE ROW */}
        <div className="pt-3 border-t border-[var(--border)]/60 flex items-center justify-between gap-2 overflow-x-auto scrollbar-none">
          <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--muted)] shrink-0">
            Direct:
          </span>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {CONTACT_CHANNELS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                title={`${item.title}: ${item.value}`}
                className="inline-flex items-center gap-1.5 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-lg text-xs font-semibold text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--accent)]/10 active:scale-95 transition-all group shrink-0 cursor-pointer whitespace-nowrap"
              >
                <item.icon size={13} className="text-[var(--accent)] group-hover:scale-110 transition-transform shrink-0" />
                <span className="text-xs">{item.title}</span>
              </a>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

