"use client";

export default function GamesCatalogSkeleton() {
  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* 1. MLBB India Special Section Skeleton */}
      <div>
        <div className="flex items-center justify-between gap-3 mb-4 pb-2 border-b border-[var(--border)]">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-amber-500/25 shimmer-overlay shrink-0" />
            <div className="h-4 sm:h-4.5 w-36 rounded-md bg-[var(--card)] border border-[var(--border)]/60 shimmer-overlay" />
          </div>
          <div className="h-4 w-12 rounded-md bg-[var(--card)] border border-[var(--border)]/40 shimmer-overlay" />
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-2 md:gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-full flex flex-col gap-1.5">
              <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-[var(--card)] border border-[var(--border)] shadow-2xs shimmer-overlay" />
              <div className="h-3 w-4/5 rounded bg-[var(--card)] border border-[var(--border)]/40 shimmer-overlay px-0.5" />
            </div>
          ))}
        </div>
      </div>

      {/* 2. MLBB Special Section Skeleton */}
      <div>
        <div className="flex items-center justify-between gap-3 mb-4 pb-2 border-b border-[var(--border)]">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-cyan-500/25 shimmer-overlay shrink-0" />
            <div className="h-4 sm:h-4.5 w-28 rounded-md bg-[var(--card)] border border-[var(--border)]/60 shimmer-overlay" />
          </div>
          <div className="h-4 w-12 rounded-md bg-[var(--card)] border border-[var(--border)]/40 shimmer-overlay" />
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-2 md:gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-full flex flex-col gap-1.5">
              <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-[var(--card)] border border-[var(--border)] shadow-2xs shimmer-overlay" />
              <div className="h-3 w-4/5 rounded bg-[var(--card)] border border-[var(--border)]/40 shimmer-overlay px-0.5" />
            </div>
          ))}
        </div>
      </div>

      {/* 3. MLBB Philippines Section Skeleton */}
      <div>
        <div className="flex items-center justify-between gap-3 mb-4 pb-2 border-b border-[var(--border)]">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-amber-500/25 shimmer-overlay shrink-0" />
            <div className="h-4 sm:h-4.5 w-32 rounded-md bg-[var(--card)] border border-[var(--border)]/60 shimmer-overlay" />
          </div>
          <div className="h-4 w-12 rounded-md bg-[var(--card)] border border-[var(--border)]/40 shimmer-overlay" />
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-2 md:gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-full flex flex-col gap-1.5">
              <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-[var(--card)] border border-[var(--border)] shadow-2xs shimmer-overlay" />
              <div className="h-3 w-4/5 rounded bg-[var(--card)] border border-[var(--border)]/40 shimmer-overlay px-0.5" />
            </div>
          ))}
        </div>
      </div>

      {/* 4. All Games Section Skeleton */}
      <div>
        <div className="flex items-center justify-between gap-3 mb-4 pb-2 border-b border-[var(--border)]">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-[var(--accent)]/25 shimmer-overlay shrink-0" />
            <div className="h-4 sm:h-4.5 w-24 rounded-md bg-[var(--card)] border border-[var(--border)]/60 shimmer-overlay" />
          </div>
          <div className="h-4 w-14 rounded-md bg-[var(--card)] border border-[var(--border)]/40 shimmer-overlay" />
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-2 md:gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((i) => (
            <div key={i} className="h-full flex flex-col gap-1.5">
              <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-[var(--card)] border border-[var(--border)] shadow-2xs shimmer-overlay" />
              <div className="h-3 w-3/4 rounded bg-[var(--card)] border border-[var(--border)]/40 shimmer-overlay px-0.5" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
