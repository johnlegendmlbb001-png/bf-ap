"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiChevronDown,
  FiCalendar,
  FiUser,
  FiGrid,
  FiCreditCard,
  FiHash,
  FiCheckCircle,
  FiAlertCircle,
  FiLoader,
} from "react-icons/fi";
import { formatPrice } from "@/utils/currency";
import apiClient from "@/utils/apiClient";
import CopyButton from "@/components/UI/CopyButton";

/* ================= TYPES ================= */

export type OrderType = {
  orderId: string;
  gameSlug: string;
  itemName: string;
  playerName?: string;
  playerId: string;
  zoneId: string;
  paymentMethod: string;
  price: number;
  status: string;
  topupStatus?: string;
  createdAt: string;
};

/* ================= HELPERS ================= */

const getGameName = (slug: string) => {
  const s = slug.toLowerCase();
  const mlbbSlugs = ["mobile-legends", "mlbb", "diamond"];
  if (mlbbSlugs.some((k) => s.includes(k))) return "Mobile Legends";
  if (s.includes("pubg") || s.includes("bgmi")) return "BGMI";
  return slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
};

/* ================= MAIN ITEM COMPONENT ================= */

export default function OrderItem({ order }: { order: OrderType }) {
  const [open, setOpen] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [localStatus, setLocalStatus] = useState(order.status);
  const [localTopupStatus, setLocalTopupStatus] = useState(order.topupStatus);

  const handleVerify = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (verifyLoading) return;

    setVerifyLoading(true);
    try {
      const res = await apiClient.post("/api/order/verify-topup-payment", {
        orderId: order.orderId,
      });

      const data = res.data;
      if (data.success || data.topupStatus === "success" || data.topupStatus === "SUCCESS") {
        setLocalStatus("success");
        setLocalTopupStatus("success");
      } else if (data.message === "Topup processing") {
        setLocalTopupStatus("processing");
      } else if (data.paymentStatus === "failed") {
        setLocalStatus("failed");
      }
    } catch (err) {
      console.error("Verification error:", err);
    } finally {
      setVerifyLoading(false);
    }
  };

  const rawStatus = (
    localStatus?.toLowerCase().includes("refund")
      ? "refund"
      : (localTopupStatus || localStatus || "")
  ).toLowerCase();

  const getStatusConfig = (s: string) => {
    if (s.includes("success") || s.includes("completed") || s.includes("deployed")) {
      return { 
        bg: "bg-emerald-500/10", 
        border: "border-emerald-500/20", 
        text: "text-emerald-500", 
        icon: FiCheckCircle, 
        label: "SUCCESS" 
      };
    }
    if (s.includes("failed") || s.includes("cancelled") || s.includes("error")) {
      return { 
        bg: "bg-rose-500/10", 
        border: "border-rose-500/20", 
        text: "text-rose-500", 
        icon: FiAlertCircle, 
        label: "FAILED" 
      };
    }
    if (s.includes("refund")) {
      return { 
        bg: "bg-blue-500/10", 
        border: "border-blue-500/20", 
        text: "text-blue-500", 
        icon: FiCheckCircle, 
        label: "REFUNDED" 
      };
    }
    if (s.includes("processing")) {
      return { 
        bg: "bg-blue-500/10", 
        border: "border-blue-500/20", 
        text: "text-blue-500", 
        icon: FiLoader, 
        label: "PROCESSING" 
      };
    }
    return { 
      bg: "bg-amber-500/10", 
      border: "border-amber-500/20", 
      text: "text-amber-500", 
      icon: FiLoader, 
      label: "PENDING" 
    };
  };

  const config = getStatusConfig(rawStatus);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] hover:border-[var(--accent)]/40 transition-all shadow-sm">

      {/* TOP STATUS BAR */}
      <div className="px-3.5 py-2 flex items-center justify-between border-b border-[var(--border)]/40 bg-[var(--foreground)]/[0.015]">
        <div className="flex items-center gap-2">
          <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[9px] font-black uppercase tracking-wider ${config.bg} ${config.border} ${config.text}`}>
            <config.icon size={11} className={config.label === 'PENDING' || config.label === 'PROCESSING' ? 'animate-spin' : ''} />
            <span>{config.label}</span>
          </div>

          {config.label === 'PENDING' && order.paymentMethod?.toLowerCase() === 'upi' && (
            <button
              onClick={handleVerify}
              disabled={verifyLoading}
              className="px-2 py-0.5 rounded-md bg-[var(--accent)]/10 border border-[var(--accent)]/20 text-[var(--accent)] text-[8px] font-black uppercase tracking-wider hover:bg-[var(--accent)] hover:text-white transition-all flex items-center gap-1"
            >
              {verifyLoading ? <FiLoader className="animate-spin" size={8} /> : "Check Now"}
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-[9px] font-mono text-[var(--muted)] truncate max-w-[140px] sm:max-w-[200px]" title={order.orderId}>
            {order.orderId}
          </span>
          <CopyButton 
            text={order.orderId} 
            variant="icon" 
            iconSize={11} 
            title="Copy Order ID"
          />
        </div>
      </div>

      {/* CONTENT AREA */}
      <div className="p-3.5 cursor-pointer select-none" onClick={() => setOpen(!open)}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1 min-w-0 space-y-1">
            <h3 className="text-xs sm:text-sm font-black text-[var(--foreground)] uppercase leading-none truncate">
              {getGameName(order.gameSlug)}
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-wide bg-[var(--background)] px-2 py-0.5 rounded-md border border-[var(--border)]">
                {order.itemName}
              </span>
              <div className="flex items-center gap-1 text-[9px] font-mono font-bold text-[var(--muted)]">
                <FiUser size={10} className="text-[var(--accent)]" />
                <span>{order.playerId}</span>
                {order.zoneId && <span className="opacity-60">({order.zoneId})</span>}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="text-right">
              <div className="text-sm sm:text-base font-black font-mono text-[var(--foreground)] leading-none">
                {formatPrice(order.price)}
              </div>
              <div className="text-[8px] font-mono font-bold text-[var(--muted)]/60 mt-1 whitespace-nowrap">
                {new Date(order.createdAt).toLocaleDateString()} {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
            <motion.div animate={{ rotate: open ? 180 : 0 }} className="text-[var(--muted)] w-6 h-6 rounded-lg bg-[var(--background)] border border-[var(--border)] flex items-center justify-center">
              <FiChevronDown size={14} />
            </motion.div>
          </div>
        </div>
      </div>

      {/* EXPANDED DATA */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="px-3.5 pb-3.5 overflow-hidden"
          >
            <div className="border-t border-[var(--border)]/40 pt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
              <InfoNode label="Player Name" value={order.playerName} icon={FiUser} mono />
              <InfoNode label="Player ID" value={order.playerId} icon={FiUser} mono />
              <InfoNode label="Zone ID" value={order.zoneId} icon={FiGrid} mono />
              <InfoNode label="Payment" value={order.paymentMethod?.toUpperCase()} icon={FiCreditCard} />
            </div>

            {/* Additional info for pending UPI status */}
            {config.label === 'PENDING' && order.paymentMethod?.toLowerCase() === 'upi' && (
              <div className="mt-2.5 p-2.5 rounded-xl bg-amber-500/5 border border-amber-500/15">
                <p className="text-[9px] font-medium text-amber-500/90 uppercase tracking-wider leading-relaxed">
                  Paid via UPI but still showing pending? Click the <strong>Check Now</strong> button above to verify immediately.
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function InfoNode({ label, value, icon: Icon, mono }: any) {
  return (
    <div className="flex items-center justify-between p-2 rounded-xl bg-[var(--background)] border border-[var(--border)]">
      <div className="flex items-center gap-1.5 text-[var(--muted)] font-bold uppercase text-[9px] tracking-wider">
        <Icon size={12} className="text-[var(--accent)]" />
        {label}
      </div>
      <div className={`text-[var(--foreground)] uppercase font-bold text-[10px] ${mono ? 'font-mono' : ''}`}>
        {value || 'N/A'}
      </div>
    </div>
  );
}