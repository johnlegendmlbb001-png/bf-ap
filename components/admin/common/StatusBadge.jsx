"use client";

import React from "react";
import { CheckCircle2, XCircle, Clock, RotateCcw, AlertCircle } from "lucide-react";
import Badge from "@/components/UI/Badge";

export const STATUS_META = {
  success: {
    label: "Success",
    variant: "success",
    dot: "bg-emerald-500",
    text: "text-emerald-500",
    bg: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    icon: CheckCircle2,
  },
  completed: {
    label: "Completed",
    variant: "success",
    dot: "bg-emerald-500",
    text: "text-emerald-500",
    bg: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    icon: CheckCircle2,
  },
  paid: {
    label: "Paid",
    variant: "success",
    dot: "bg-emerald-500",
    text: "text-emerald-500",
    bg: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    icon: CheckCircle2,
  },
  delivered: {
    label: "Delivered",
    variant: "success",
    dot: "bg-emerald-500",
    text: "text-emerald-500",
    bg: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    icon: CheckCircle2,
  },
  pending: {
    label: "Pending",
    variant: "warning",
    dot: "bg-amber-500",
    text: "text-amber-500",
    bg: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    icon: Clock,
  },
  processing: {
    label: "Processing",
    variant: "info",
    dot: "bg-blue-500",
    text: "text-blue-500",
    bg: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    icon: Clock,
  },
  in_progress: {
    label: "In Progress",
    variant: "info",
    dot: "bg-blue-500",
    text: "text-blue-500",
    bg: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    icon: Clock,
  },
  failed: {
    label: "Failed",
    variant: "danger",
    dot: "bg-rose-500",
    text: "text-rose-500",
    bg: "bg-rose-500/10 text-rose-500 border-rose-500/20",
    icon: XCircle,
  },
  cancelled: {
    label: "Cancelled",
    variant: "danger",
    dot: "bg-rose-500",
    text: "text-rose-500",
    bg: "bg-rose-500/10 text-rose-500 border-rose-500/20",
    icon: XCircle,
  },
  refund: {
    label: "Refund",
    variant: "neutral",
    dot: "bg-blue-500",
    text: "text-blue-400",
    bg: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    icon: RotateCcw,
  },
  refunded: {
    label: "Refunded",
    variant: "neutral",
    dot: "bg-blue-500",
    text: "text-blue-400",
    bg: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    icon: RotateCcw,
  },
};

export const ORDER_STATUS_OPTIONS = [
  { value: "pending", label: "Pending", dot: "bg-amber-500", text: "text-amber-500" },
  { value: "success", label: "Success", dot: "bg-emerald-500", text: "text-emerald-500" },
  { value: "failed", label: "Failed", dot: "bg-rose-500", text: "text-rose-500" },
  { value: "refund", label: "Refund", dot: "bg-blue-500", text: "text-blue-500" },
];

export function getStatusMeta(status) {
  if (!status) return STATUS_META.pending;
  const key = String(status).toLowerCase().trim();
  return (
    STATUS_META[key] || {
      label: String(status).toUpperCase(),
      variant: "neutral",
      dot: "bg-[var(--muted)]",
      text: "text-[var(--muted)]",
      bg: "bg-[var(--foreground)]/5 text-[var(--muted)] border-[var(--border)]",
      icon: AlertCircle,
    }
  );
}

export default function StatusBadge({
  status,
  size = "xs",
  variant = "badge", // "badge" | "pill"
  showIcon = true,
  className = "",
}) {
  const meta = getStatusMeta(status);
  const Icon = meta.icon;

  if (variant === "pill") {
    return (
      <span
        className={`px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border ${meta.bg} ${className}`}
      >
        {status ? String(status).toUpperCase() : meta.label.toUpperCase()}
      </span>
    );
  }

  return (
    <Badge
      variant={meta.variant}
      size={size}
      icon={showIcon && Icon ? <Icon size={size === "xs" ? 10 : 12} /> : undefined}
      className={className}
    >
      {meta.label}
    </Badge>
  );
}
