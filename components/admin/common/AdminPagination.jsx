"use client";

import React from "react";

export default function AdminPagination({
  page,
  totalPages,
  total,
  onPageChange,
  className = ""
}) {
  if (!totalPages || totalPages <= 1) return null;

  return (
    <div className={`flex items-center justify-between pt-2 border-t border-[var(--border)] ${className}`}>
      <p className="text-[11px] text-[var(--muted)]">
        Page <strong className="text-[var(--foreground)] font-semibold">{page}</strong> of{" "}
        <strong className="text-[var(--foreground)] font-semibold">{totalPages}</strong>
        {total !== undefined && total !== null && (
          <span className="opacity-75"> ({total.toLocaleString()} total)</span>
        )}
      </p>
      <div className="flex gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page <= 1}
          className="px-2.5 py-1 rounded-lg border border-[var(--border)] text-[11px] font-medium text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5 disabled:opacity-30 disabled:pointer-events-none transition-colors"
        >
          Previous
        </button>
        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page >= totalPages}
          className="px-2.5 py-1 rounded-lg border border-[var(--border)] text-[11px] font-medium text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5 disabled:opacity-30 disabled:pointer-events-none transition-colors"
        >
          Next
        </button>
      </div>
    </div>
  );
}
