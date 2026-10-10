"use client";

import React, { useEffect } from "react";
import { Search, X, Filter } from "lucide-react";
import { ADMIN_ACTIONS } from "@/utils/strings";

export default function AdminSearchInput({
  value,
  onChange,
  onDebounce,
  debounceMs = 350,
  placeholder = "Search...",
  className = "",
  maxWidth = "max-w-md",
  onFilter,
  hasActiveFilter = false,
  filterTitle = ADMIN_ACTIONS.FILTER
}) {
  // If parent wants debounced updates directly via callback
  useEffect(() => {
    if (!onDebounce) return;
    const timer = setTimeout(() => {
      onDebounce(value || "");
    }, debounceMs);
    return () => clearTimeout(timer);
  }, [value, debounceMs, onDebounce]);

  const handleClear = () => {
    onChange?.("");
    onDebounce?.("");
  };

  return (
    <div className={`relative flex-1 ${maxWidth} ${className}`}>
      <Search
        className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)] pointer-events-none"
        size={14}
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        className={`w-full pl-9 py-2 rounded-xl bg-[var(--card)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] placeholder:text-[var(--muted)]/60 transition-all ${
          onFilter ? (value ? "pr-16" : "pr-9") : (value ? "pr-8" : "pr-3.5")
        }`}
      />
      <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
        {value ? (
          <button
            type="button"
            onClick={handleClear}
            className="text-[var(--muted)] hover:text-[var(--foreground)] p-1 rounded-full hover:bg-[var(--foreground)]/5 transition-colors"
            title={ADMIN_ACTIONS.CLEAR_SEARCH}
            aria-label={ADMIN_ACTIONS.CLEAR_SEARCH}
          >
            <X size={12} />
          </button>
        ) : null}

        {onFilter && (
          <button
            type="button"
            onClick={onFilter}
            className={`w-7 h-7 rounded-full transition-all flex items-center justify-center ${
              hasActiveFilter
                ? "bg-[var(--accent)] text-white shadow-sm ring-2 ring-[var(--accent)]/30 border border-transparent"
                : "border border-[var(--border)] bg-[var(--background)]/60 text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/10"
            }`}
            title={filterTitle}
            aria-label={filterTitle}
          >
            <Filter size={12} />
          </button>
        )}
      </div>
    </div>
  );
}
