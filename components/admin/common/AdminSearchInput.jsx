"use client";

import React, { useEffect } from "react";
import { Search, X } from "lucide-react";

export default function AdminSearchInput({
  value,
  onChange,
  onDebounce,
  debounceMs = 350,
  placeholder = "Search...",
  className = "",
  maxWidth = "max-w-sm"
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
        className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)] pointer-events-none"
        size={12}
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-7 pr-7 py-1.5 rounded-lg bg-[var(--card)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] placeholder:text-[var(--muted)]/60 transition-all"
      />
      {value ? (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--foreground)] p-0.5 rounded transition-colors"
          title="Clear search"
          aria-label="Clear search"
        >
          <X size={11} />
        </button>
      ) : null}
    </div>
  );
}
