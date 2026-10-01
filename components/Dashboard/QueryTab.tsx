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
  Clock,
  CheckCircle2,
  AlertCircle,
  RotateCw
} from "lucide-react";
import apiClient from "@/utils/apiClient";
import { useAuthStore } from "@/store/useAuthStore";

const CONTACT_CHANNELS = [
  {
    id: "phone",
    title: "Phone Support",
    value: "+91 9178521537",
    href: "tel:+919178521537",
    icon: Phone,
  },
  {
    id: "whatsapp",
    title: "WhatsApp Chat",
    value: "Chat on WhatsApp",
    href: "https://whatsapp.com/channel/0029Vb87jgR17En1n5PKy129",
    icon: MessageCircle,
  },
  {
    id: "instagram",
    title: "Instagram",
    value: "@bluebuff.in",
    href: "https://www.instagram.com/bluebuff.in",
    icon: Instagram,
  },
  {
    id: "linkedin",
    title: "LinkedIn",
    value: "BlueBuff eSports",
    href: "https://www.linkedin.com/company/bluebuffesports",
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
    <div className="w-full max-w-2xl mx-auto space-y-4">
      {/* UNIFIED SUPPORT & TICKET CARD */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-6 space-y-5 shadow-xs"
      >
        {/* HEADER STRIP */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
          <div>
            <h1 className="text-sm sm:text-base font-semibold text-foreground">
              Support
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              How can we help you today?
            </p>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-emerald-500 font-medium shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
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
              className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-medium flex items-center gap-2"
            >
              <CheckCircle2 size={15} className="shrink-0" />
              <span>{querySuccess}</span>
            </motion.div>
          )}
          {queryError && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-medium flex items-center gap-2"
            >
              <AlertCircle size={15} className="shrink-0" />
              <span>{queryError}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* SEND MESSAGE FORM (FRONT & CENTER AT TOP) */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider block">
                Phone Number *
              </label>
              <input
                type="tel"
                className="w-full px-3 py-2 rounded-xl bg-foreground/5 border border-foreground/10 text-xs font-mono font-medium text-foreground outline-none focus:border-accent placeholder:text-muted-foreground/40 transition-all"
                placeholder="+91 9876543210"
                value={queryPhone}
                onChange={(e) => setQueryPhone(e.target.value)}
                disabled={isSubmitting}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider block">
                Order ID (Optional)
              </label>
              <input
                type="text"
                className="w-full px-3 py-2 rounded-xl bg-foreground/5 border border-foreground/10 text-xs font-mono font-medium text-foreground outline-none focus:border-accent placeholder:text-muted-foreground/40 transition-all"
                placeholder="e.g. ORD-12345"
                value={queryOrderId}
                onChange={(e) => setQueryOrderId(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider block">
              Issue Category *
            </label>
            <div className="relative">
              <select
                value={queryType}
                onChange={(e) => setQueryType(e.target.value)}
                className="w-full px-3 py-2 pr-8 rounded-xl bg-foreground/5 border border-foreground/10 text-xs font-medium text-foreground outline-none focus:border-accent appearance-none cursor-pointer transition-all"
                disabled={isSubmitting}
                required
              >
                <option value="" className="bg-[var(--card)] text-muted-foreground">Select a category...</option>
                {QUERY_TYPES.map((type) => (
                  <option key={type} value={type} className="bg-[var(--card)] text-foreground">
                    {type}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground" size={14} />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider block">
              Message *
            </label>
            <textarea
              className="w-full p-3 rounded-xl h-24 bg-foreground/5 border border-foreground/10 text-xs font-medium text-foreground outline-none focus:border-accent resize-none transition-all placeholder:text-muted-foreground/40 leading-relaxed"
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
            className="w-full py-2.5 rounded-xl bg-accent text-accent-foreground text-xs font-semibold hover:opacity-95 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-xs cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <RotateCw className="animate-spin" size={13} />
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

        {/* DIRECT CONTACT CHANNELS (Clean integrated strip at bottom) */}
        <div className="pt-4 border-t border-[var(--border)] space-y-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/80">
            Or Contact Us Directly
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {CONTACT_CHANNELS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 p-2 rounded-xl bg-foreground/5 hover:bg-foreground/10 border border-foreground/10 hover:border-accent/40 text-foreground transition-all group"
              >
                <div className="w-6 h-6 rounded-lg bg-accent/10 text-accent flex items-center justify-center shrink-0 group-hover:bg-accent group-hover:text-accent-foreground transition-colors">
                  <item.icon size={12} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium truncate">{item.title}</p>
                  <p className="text-[10px] text-muted-foreground truncate group-hover:text-accent font-mono transition-colors">
                    {item.value}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

