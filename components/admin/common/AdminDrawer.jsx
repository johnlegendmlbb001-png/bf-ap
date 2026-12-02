"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import { ADMIN_ACTIONS } from "@/utils/strings";

const MAX_WIDTH_CLASSES = {
  "max-w-xs": "sm:max-w-xs",
  "max-w-sm": "sm:max-w-sm",
  "max-w-md": "sm:max-w-md",
  "max-w-lg": "sm:max-w-lg",
  "max-w-xl": "sm:max-w-xl",
  "max-w-2xl": "sm:max-w-2xl",
  "max-w-3xl": "sm:max-w-3xl",
  "max-w-none": "sm:max-w-none",
};

export default function AdminDrawer({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidth = "max-w-md",
  zIndex = "z-[1100]",
}) {
  const smMaxWidth = MAX_WIDTH_CLASSES[maxWidth] || "sm:max-w-md";
  // Close drawer on Escape key press and lock body scroll
  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 ${zIndex} flex flex-col justify-end sm:flex-row sm:justify-end overflow-hidden`}>
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Sheet on Mobile / Slide-over Drawer on Tablet & Desktop */}
      <div
        className={`relative w-full ${smMaxWidth} bg-[var(--card)] border-t sm:border-t-0 sm:border-l border-[var(--border)] rounded-t-[1.75rem] sm:rounded-none shadow-2xl flex flex-col max-h-[92vh] sm:max-h-full sm:h-full z-10 transition-transform duration-200 animate-in slide-in-from-bottom sm:slide-in-from-right`}
      >
        {/* Mobile Pull Handle */}
        <div className="pt-2.5 pb-1 flex justify-center sm:hidden shrink-0 cursor-pointer" onClick={onClose}>
          <div className="w-10 h-1 rounded-full bg-[var(--muted)]/30 hover:bg-[var(--muted)]/50 transition-colors" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 sm:px-5 sm:py-3.5 border-b border-[var(--border)]/60 shrink-0">
          <div className="min-w-0 pr-2">
            {subtitle && (
              <div className="flex items-center gap-1.5 font-mono text-[10px] text-[var(--accent)] font-semibold tracking-wide truncate">
                {subtitle}
              </div>
            )}
            {title && (
              <h3 className="text-sm font-bold text-[var(--foreground)] tracking-tight truncate">{title}</h3>
            )}
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-[var(--foreground)]/5 hover:bg-[var(--foreground)]/10 text-[var(--muted)] hover:text-[var(--foreground)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            title={ADMIN_ACTIONS.CLOSE}
          >
            <X size={14} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 no-scrollbar">
          {children}
        </div>

        {/* Optional Sticky Footer */}
        {footer && (
          <div className="p-3.5 sm:p-4 border-t border-[var(--border)] bg-[var(--card)] shrink-0 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
