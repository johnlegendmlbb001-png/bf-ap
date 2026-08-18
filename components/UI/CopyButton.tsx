"use client";

import React from "react";
import { FiCopy, FiCheck } from "react-icons/fi";
import { useClipboard } from "@/hooks/useClipboard";

export interface CopyButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  text: string;
  label?: string;
  copiedLabel?: string;
  iconSize?: number;
  variant?: "icon" | "badge" | "button";
  showIcon?: boolean;
}

export function CopyButton({
  text,
  label,
  copiedLabel = "Copied",
  iconSize = 12,
  variant = "badge",
  showIcon = true,
  className = "",
  onClick,
  ...props
}: CopyButtonProps) {
  const { copied, copy } = useClipboard();

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    copy(text);
    onClick?.(e);
  };

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={handleClick}
        className={`p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--accent)] hover:bg-[var(--accent)]/10 active:scale-95 transition-all flex items-center justify-center shrink-0 ${className}`}
        title={copied ? copiedLabel : label || "Copy to clipboard"}
        {...props}
      >
        {copied ? <FiCheck size={iconSize} className="text-emerald-500" /> : <FiCopy size={iconSize} />}
      </button>
    );
  }

  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={handleClick}
        className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1.5 shrink-0 ${
          copied
            ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-500"
            : "bg-[var(--accent)] text-white hover:brightness-110 active:scale-95 shadow-sm"
        } ${className}`}
        {...props}
      >
        {showIcon && (copied ? <FiCheck size={iconSize} /> : <FiCopy size={iconSize} />)}
        <span>{copied ? copiedLabel : label || "Copy"}</span>
      </button>
    );
  }

  // Default: "badge" variant
  return (
    <button
      type="button"
      onClick={handleClick}
      className={`px-2.5 py-1 rounded-lg border text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 shrink-0 ${
        copied
          ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
          : "bg-[var(--accent)]/10 border-[var(--accent)]/20 text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white active:scale-95"
      } ${className}`}
      title={copied ? copiedLabel : label || "Copy to clipboard"}
      {...props}
    >
      {showIcon && (copied ? <FiCheck size={iconSize} /> : <FiCopy size={iconSize} />)}
      {label && <span>{copied ? copiedLabel : label}</span>}
    </button>
  );
}

export default CopyButton;