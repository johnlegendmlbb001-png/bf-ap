import React from "react";

export type BadgeVariant =
  | "success"
  | "danger"
  | "warning"
  | "info"
  | "neutral"
  | "accent";

export type BadgeSize = "xs" | "sm" | "md";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
  pulse?: boolean;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const VARIANT_STYLES: Record<BadgeVariant, { badge: string; dot: string }> = {
  success: {
    badge: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    dot: "bg-emerald-500",
  },
  danger: {
    badge: "bg-rose-500/10 text-rose-500 border-rose-500/20",
    dot: "bg-rose-500",
  },
  warning: {
    badge: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    dot: "bg-amber-500",
  },
  info: {
    badge: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    dot: "bg-blue-500",
  },
  accent: {
    badge: "bg-[var(--accent)]/10 text-[var(--accent)] border-[var(--accent)]/20",
    dot: "bg-[var(--accent)]",
  },
  neutral: {
    badge: "bg-[var(--foreground)]/5 text-[var(--muted)] border-[var(--border)]",
    dot: "bg-[var(--muted)]",
  },
};

const SIZE_STYLES: Record<BadgeSize, string> = {
  xs: "px-1.5 py-0.2 text-[9px]",
  sm: "px-2 py-0.5 text-[10px]",
  md: "px-2.5 py-1 text-xs",
};

export function Badge({
  variant = "neutral",
  size = "sm",
  dot = false,
  pulse = false,
  icon,
  children,
  className = "",
  ...props
}: BadgeProps) {
  const styles = VARIANT_STYLES[variant] || VARIANT_STYLES.neutral;
  const sizeClass = SIZE_STYLES[size] || SIZE_STYLES.sm;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded font-medium border ${styles.badge} ${sizeClass} ${className}`}
      {...props}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full ${styles.dot} ${pulse ? "animate-pulse" : ""}`}
        />
      )}
      {icon}
      {children}
    </span>
  );
}

export default Badge;
