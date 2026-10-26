"use client";

import { useState } from "react";
import {
  FiUser,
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
        label: "SUCCESS",
        svgColor: "text-emerald-500"
      };
    }
    if (s.includes("failed") || s.includes("cancelled") || s.includes("error")) {
      return { 
        bg: "bg-rose-500/10", 
        border: "border-rose-500/20", 
        text: "text-rose-500", 
        icon: FiAlertCircle, 
        label: "FAILED",
        svgColor: "text-rose-500"
      };
    }
    if (s.includes("refund")) {
      return { 
        bg: "bg-blue-500/10", 
        border: "border-blue-500/20", 
        text: "text-blue-500", 
        icon: FiCheckCircle, 
        label: "REFUNDED",
        svgColor: "text-blue-500"
      };
    }
    if (s.includes("processing")) {
      return { 
        bg: "bg-blue-500/10", 
        border: "border-blue-500/20", 
        text: "text-blue-500", 
        icon: FiLoader, 
        label: "PROCESSING",
        svgColor: "text-blue-500"
      };
    }
    return { 
      bg: "bg-amber-500/10", 
      border: "border-amber-500/20", 
      text: "text-amber-500", 
      icon: FiLoader, 
      label: "PENDING",
      svgColor: "text-amber-500"
    };
  };

  const config = getStatusConfig(rawStatus);

  const formattedDate = new Date(order.createdAt).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
  });
  const formattedTime = new Date(order.createdAt).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]/80 hover:border-[var(--accent)]/40 backdrop-blur-sm transition-all duration-200 shadow-2xs group p-3 sm:p-3.5">
      {/* Background Curvy Vector Art - Visible in both Dark and Light mode */}
      <svg
        className={`absolute right-0 bottom-0 top-0 h-full w-44 pointer-events-none transition-opacity duration-300 opacity-15 dark:opacity-25 group-hover:opacity-25 dark:group-hover:opacity-35 ${config.svgColor}`}
        viewBox="0 0 160 90"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`order-grad-${order.orderId}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.35" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0.05" />
          </linearGradient>
        </defs>
        <path
          d="M25 90C55 55 95 30 160 15"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        <path
          d="M10 90C45 45 90 18 160 2"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <circle cx="135" cy="45" r="42" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" />
        <circle cx="135" cy="45" r="26" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="135" cy="45" r="14" fill={`url(#order-grad-${order.orderId})`} />
      </svg>

      <div className="relative z-10 flex flex-col gap-2">
        {/* ROW 1: Game Title, Package Tag, Status & Price */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <h3 className="text-xs sm:text-sm font-bold text-[var(--foreground)] tracking-tight truncate">
              {getGameName(order.gameSlug)}
            </h3>
            <span className="text-[10px] font-bold text-[var(--accent)] bg-[var(--accent)]/10 px-1.5 py-0.2 rounded border border-[var(--accent)]/20 truncate">
              {order.itemName}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[9px] font-bold uppercase tracking-wider ${config.bg} ${config.border} ${config.text}`}>
              <config.icon size={9.5} className={config.label === 'PENDING' || config.label === 'PROCESSING' ? 'animate-spin' : ''} />
              <span>{config.label}</span>
            </div>
            <span className="text-xs sm:text-sm font-extrabold font-mono text-[var(--foreground)]">
              {formatPrice(order.price)}
            </span>
          </div>
        </div>

        {/* ROW 2: Player Details & Player Name */}
        <div className="flex items-center gap-2 text-[11px] font-mono text-[var(--foreground)]">
          <div className="flex items-center gap-1.5 font-semibold min-w-0">
            <FiUser size={12} className="text-[var(--accent)] shrink-0" />
            <span className="truncate">{order.playerId}</span>
            {order.zoneId && (
              <span className="text-[var(--muted)] font-normal">({order.zoneId})</span>
            )}
          </div>
          {order.playerName && (
            <span className="text-[10.5px] font-bold text-[var(--accent)] truncate pl-2 border-l border-[var(--border)]">
              {order.playerName}
            </span>
          )}
        </div>

        {/* ROW 3: Meta Footer (Date, Payment method, Order ID + Copy, and UPI Verify if pending) */}
        <div className="pt-2 border-t border-[var(--border)]/50 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 text-[10.5px] text-[var(--muted)]">
          <div className="flex items-center gap-2 shrink-0">
            <span>{formattedDate}, {formattedTime}</span>
            <span>•</span>
            <span className="uppercase font-semibold tracking-wide text-[var(--foreground)]/80">
              {order.paymentMethod || "WALLET"}
            </span>
          </div>

          <div className="flex items-center gap-2 min-w-0">
            <div className="flex items-center gap-1 min-w-0 font-mono">
              <span className="text-[9px] font-bold uppercase tracking-wider text-[var(--muted)]/70 shrink-0">ID:</span>
              <span className="text-[var(--foreground)] font-semibold truncate select-all text-[10.5px] max-w-[140px] sm:max-w-[200px]">
                {order.orderId}
              </span>
              <CopyButton text={order.orderId} variant="icon" iconSize={11} title="Copy Order ID" />
            </div>

            {config.label === 'PENDING' && order.paymentMethod?.toLowerCase() === 'upi' && (
              <button
                onClick={handleVerify}
                disabled={verifyLoading}
                className="px-2 py-0.5 rounded bg-amber-500/15 hover:bg-amber-500/25 text-amber-500 border border-amber-500/30 text-[9px] font-bold uppercase tracking-wider transition-all flex items-center gap-1 shrink-0 cursor-pointer"
              >
                {verifyLoading ? <FiLoader className="animate-spin" size={9} /> : "Verify UPI"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}