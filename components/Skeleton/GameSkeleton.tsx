"use client";

export default function GameSkeleton() {
  return (
    <section className="min-h-screen bg-[var(--background)] text-[var(--foreground)] px-4 sm:px-6 md:px-8 pb-16 pt-3">
      <div className="max-w-5xl mx-auto w-full space-y-3">
        {/* ================= HEADER SKELETON ================= */}
        <div className="relative w-full pt-3 sm:pt-4 pb-3.5 mb-2 border-b-2 border-[var(--border)]">
          <div className="flex items-center justify-between gap-3">
            {/* LEFT: Game Identity */}
            <div className="flex items-center gap-3 sm:gap-3.5 min-w-0 flex-1">
              {/* Game Icon */}
              <div className="relative shrink-0 w-12 h-12 sm:w-13 sm:h-13 rounded-lg overflow-hidden bg-[var(--card)] border border-[var(--border)] shadow-xs shimmer-overlay" />

              {/* Title & Badge */}
              <div className="flex flex-col gap-1.5 min-w-0 flex-1">
                <div className="h-6 sm:h-7 w-32 sm:w-48 rounded-md bg-[var(--card)] border border-[var(--border)]/60 shimmer-overlay" />
                <div className="h-3 w-20 sm:w-28 rounded bg-[var(--card)]/70 border border-[var(--border)]/30 shimmer-overlay" />
              </div>
            </div>

            {/* RIGHT: Delivery Badge (Instant) */}
            <div className="flex items-center gap-1.5 shrink-0 px-2.5 py-1 rounded-md bg-[var(--card)] border border-[var(--border)]">
              <div className="w-3.5 h-3.5 rounded-full bg-amber-500/30 shimmer-overlay shrink-0" />
              <div className="h-3 w-12 rounded bg-[var(--muted)]/20 shimmer-overlay" />
            </div>
          </div>
        </div>

        {/* ================= PACKAGE SELECTOR SKELETON ================= */}
        <div className="w-full space-y-2">
          {/* Section Header */}
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-4 w-28 rounded bg-[var(--card)] border border-[var(--border)]/60 shimmer-overlay" />
              <div className="h-3.5 w-14 rounded-full bg-[var(--card)] border border-[var(--border)]/40 shimmer-overlay" />
            </div>
          </div>

          {/* Packages Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-2.5 pb-2">
            {[1, 2, 3, 4, 5, 6].map((idx) => {
              const isFirst = idx === 1;
              return (
                <div
                  key={idx}
                  className={`relative rounded-none p-2.5 sm:p-3 border min-h-[74px] sm:min-h-[78px] flex flex-col justify-between overflow-hidden shimmer-overlay ${
                    isFirst
                      ? "border-[var(--accent)]/60 bg-[var(--accent)]/[0.04] ring-1 ring-[var(--accent)]/30"
                      : "border-[var(--border)] bg-[var(--card)]"
                  }`}
                >
                  {/* Top Row: Icon + Item Name + Checkmark */}
                  <div className="relative z-10 flex items-center gap-2 mb-1.5">
                    <div
                      className={`w-8 h-8 rounded-none shrink-0 border ${
                        isFirst
                          ? "bg-[var(--accent)]/15 border-[var(--accent)]/30"
                          : "bg-[var(--background)] border-[var(--border)]/70"
                      }`}
                    />
                    <div className="flex-1 space-y-1 min-w-0">
                      <div className="h-3 bg-[var(--foreground)]/15 rounded-xs w-5/6" />
                      <div className="h-2 bg-[var(--foreground)]/10 rounded-xs w-3/5" />
                    </div>
                    {isFirst && (
                      <div className="w-4 h-4 rounded-none bg-[var(--accent)]/80 shrink-0" />
                    )}
                  </div>

                  {/* Bottom Row: Price & Discount Pill */}
                  <div className="relative z-10 pt-1.5 border-t border-[var(--border)]/40 flex items-center justify-between gap-1 mt-auto">
                    <div className="flex items-center gap-1.5">
                      <div className="h-3.5 w-11 bg-[var(--foreground)]/20 rounded-xs" />
                      <div className="h-2.5 w-7 bg-[var(--muted)]/30 rounded-xs" />
                    </div>
                    <div className="h-3.5 w-7 rounded-none bg-rose-500/15 border border-rose-500/25 shrink-0" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ================= BUY PANEL SKELETON ================= */}
        <div className="sticky bottom-3 sm:static z-30 w-full mx-auto">
          <div className="bg-[var(--card)]/95 backdrop-blur-md border border-[var(--border)] rounded-2xl p-2.5 sm:p-3.5 shadow-lg shadow-black/10 sm:shadow-xs">
            <div className="flex items-center justify-between gap-3">
              {/* Left: Selected Item Info */}
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                <div className="relative shrink-0 w-10 h-10 sm:w-11 sm:h-11 rounded-lg overflow-hidden bg-[var(--background)] border border-[var(--border)] shimmer-overlay" />
                <div className="flex flex-col gap-1.5 min-w-0 flex-1">
                  <div className="h-3.5 w-28 sm:w-44 bg-[var(--foreground)]/15 rounded-xs shimmer-overlay" />
                  <div className="flex items-baseline gap-2">
                    <div className="h-4.5 w-14 sm:w-16 bg-[var(--foreground)]/25 rounded-xs shimmer-overlay" />
                    <div className="h-3 w-8 bg-[var(--muted)]/25 rounded-xs shimmer-overlay" />
                  </div>
                </div>
              </div>

              {/* Right: Order Now Button */}
              <div className="h-10 px-4 sm:px-6 rounded-lg bg-[var(--accent)]/40 border border-[var(--accent)]/50 shimmer-overlay flex items-center justify-center gap-1.5 shrink-0 w-28 sm:w-32" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
