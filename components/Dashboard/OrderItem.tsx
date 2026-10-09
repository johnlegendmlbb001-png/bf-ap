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
    <div className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 hover:bg-[var(--card)] hover:border-[var(--accent)]/40 backdrop-blur-sm transition-all duration-300 shadow-xs group">
      {/* CARD MAIN BODY */}
      <div className="p-3.5 cursor-pointer select-none" onClick={() => setOpen(!open)}>
        <div className="flex items-start justify-between gap-3">
          {/* LEFT: Game title, product tag & Player ID */}
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xs sm:text-sm font-extrabold text-[var(--foreground)] tracking-tight truncate">
                {getGameName(order.gameSlug)}
              </h3>
              <span className="text-[10px] font-bold text-[var(--accent)] bg-[var(--accent)]/10 px-2 py-0.5 rounded-md border border-[var(--accent)]/20 truncate">
                {order.itemName}
              </span>
            </div>

            <div className="flex items-center gap-2 text-[10.5px] font-mono text-[var(--muted)] flex-wrap sm:flex-nowrap">
              <div className="flex items-center gap-1.5 shrink-0 bg-[var(--background)] px-2 py-0.5 rounded-md border border-[var(--border)]/60">
                <FiUser size={11} className="text-[var(--accent)]" />
                <span className="font-semibold text-[var(--foreground)]">{order.playerId}</span>
                {order.zoneId && <span className="opacity-60 font-normal">({order.zoneId})</span>}
              </div>
              <span className="text-[var(--border)] hidden sm:inline">•</span>
              <span className="text-[10px] opacity-75 whitespace-nowrap shrink-0">
                {new Date(order.createdAt).toLocaleDateString("en-GB", { day: '2-digit', month: 'short' })}, {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
              </span>
            </div>
          </div>

          {/* RIGHT: Status Badge & Price */}
          <div className="flex flex-col items-end shrink-0 space-y-1.5">
            <div className="flex items-center gap-1.5">
              <div className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[9px] font-bold uppercase tracking-wider shadow-xs ${config.bg} ${config.border} ${config.text}`}>
                <config.icon size={10} className={config.label === 'PENDING' || config.label === 'PROCESSING' ? 'animate-spin' : ''} />
                <span>{config.label}</span>
              </div>
              <motion.div animate={{ rotate: open ? 180 : 0 }} className="w-5 h-5 rounded-md bg-[var(--background)] border border-[var(--border)] flex items-center justify-center text-[var(--muted)] group-hover:text-[var(--foreground)] transition-colors">
                <FiChevronDown size={12} />
              </motion.div>
            </div>

            <span className="text-sm font-black font-mono tracking-tight text-[var(--foreground)]">
              {formatPrice(order.price)}
            </span>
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
            <div className="border-t border-[var(--border)]/60 pt-3 space-y-2.5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <InfoNode label="Player Name" value={order.playerName} icon={FiUser} mono />
                <InfoNode label="Player ID" value={order.playerId} icon={FiUser} mono />
                <InfoNode label="Zone ID" value={order.zoneId} icon={FiGrid} mono />
                <InfoNode label="Payment" value={order.paymentMethod?.toUpperCase()} icon={FiCreditCard} />
              </div>

              {/* ORDER ID ROW WITH 1-TAP COPY */}
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--background)] border border-[var(--border)] text-[10.5px]">
                <div className="flex items-center gap-2 text-[var(--muted)] font-mono min-w-0">
                  <span className="text-[10px] uppercase font-bold text-[var(--muted)] shrink-0">Order ID:</span>
                  <span className="text-[var(--foreground)] font-bold truncate select-all">{order.orderId}</span>
                </div>
                <CopyButton text={order.orderId} variant="icon" iconSize={12} title="Copy Order ID" />
              </div>

              {/* UPI CHECK NOW FOR PENDING */}
              {config.label === 'PENDING' && order.paymentMethod?.toLowerCase() === 'upi' && (
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20">
                  <p className="text-[10px] text-amber-600 dark:text-amber-400 font-medium">
                    Paid via UPI? Check payment confirmation:
                  </p>
                  <button
                    onClick={handleVerify}
                    disabled={verifyLoading}
                    className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 shrink-0 shadow-xs"
                  >
                    {verifyLoading ? <FiLoader className="animate-spin" size={10} /> : "Verify Now"}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function InfoNode({ label, value, icon: Icon, mono }: any) {
  return (
    <div className="flex flex-col p-2.5 rounded-xl bg-[var(--background)] border border-[var(--border)]">
      <div className="flex items-center gap-1.5 text-[var(--muted)] font-bold uppercase text-[9px] tracking-wider">
        <Icon size={11} className="text-[var(--accent)]" />
        <span>{label}</span>
      </div>
      <div className={`text-[var(--foreground)] uppercase font-extrabold text-[11px] mt-1 truncate ${mono ? 'font-mono' : ''}`}>
        {value || 'N/A'}
      </div>
    </div>
  );
}