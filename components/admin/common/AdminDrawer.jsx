"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import { ADMIN_ACTIONS } from "@/utils/strings";

export default function AdminDrawer({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = "max-w-xs sm:max-w-sm",
  zIndex = "z-[1100]",
}) {
  // Close drawer on Escape key press
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 ${zIndex} flex justify-end`}>
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Slide-over panel */}
      <div
        className={`relative w-full ${maxWidth} bg-[var(--card)] border-l border-[var(--border)] shadow-2xl flex flex-col h-full animate-in slide-in-from-right duration-200`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-3.5 border-b border-[var(--border)]">
          <div>
            {subtitle && (
              <div className="flex items-center gap-1 font-mono text-[10px] text-[var(--accent)] font-semibold">
                {subtitle}
              </div>
            )}
            {title && (
              <h3 className="text-xs font-bold text-[var(--foreground)]">{title}</h3>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md hover:bg-[var(--foreground)]/5 text-[var(--muted)] transition-colors"
            title={ADMIN_ACTIONS.CLOSE}
          >
            <X size={15} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
          {children}
        </div>
      </div>
    </div>
  );
}
