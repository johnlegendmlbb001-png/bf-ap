"use client";

import { FiCheck } from "react-icons/fi";
import Image from "next/image";
import { formatPrice } from "@/utils/currency";

export default function PackageSelectorBgmi({
  items,
  activeItem,
  setActiveItem,
  viewMode,
  setViewMode,
  sliderRef,
  buyPanelRef,
  calculateDiscount,
  scrollToItem,
}) {
  return (
    <div className="w-full">
      {/* ================= HEADER ================= */}
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <h2 className="text-xs sm:text-sm font-semibold text-[var(--foreground)]">
            Select Package
          </h2>
          <span className="text-[10px] text-[var(--muted)] font-medium">
            ({items.length} {items.length === 1 ? "pack" : "packs"})
          </span>
        </div>
      </div>

      {/* ================= CONTENT ================= */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-2.5 pb-2">
        {items.map((item, idx) => {
          const discount = calculateDiscount(item.sellingPrice, item.dummyPrice);
          const isActive = activeItem?.itemSlug === item.itemSlug;

          return (
            <div
              key={item.itemSlug || idx}
              onClick={() => {
                setActiveItem(item);
                buyPanelRef.current?.scrollIntoView({
                  behavior: "smooth",
                  block: "center",
                });
              }}
              className={`relative group rounded-none p-2.5 sm:p-3 cursor-pointer border transition-all duration-150 overflow-hidden active:scale-[0.98] flex flex-col justify-between min-h-[74px] sm:min-h-[78px] ${
                isActive
                  ? "border-[var(--accent)] bg-[var(--accent)]/[0.05] shadow-xs ring-1 ring-[var(--accent)]"
                  : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--muted)]/50 hover:bg-[var(--card)]/90"
              }`}
            >
              {/* Curvy Fluid Vector Wave Art in Background */}
              <svg
                className={`absolute right-0 bottom-0 w-28 h-20 pointer-events-none transition-opacity duration-300 overflow-hidden ${
                  isActive
                    ? "text-[var(--accent)] opacity-25"
                    : "text-[var(--foreground)] opacity-[0.05] group-hover:opacity-[0.1]"
                }`}
                viewBox="0 0 120 70"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <linearGradient id={`curve-grad-bgmi-${item.itemSlug || idx}`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="currentColor" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M10 70C35 45 65 30 120 15"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />
                <path
                  d="M30 70C55 40 85 22 120 2"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
                <path
                  d="M0 50C40 50 75 15 120 28"
                  stroke="currentColor"
                  strokeWidth="1"
                  opacity="0.6"
                />
                <circle cx="105" cy="35" r="28" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
                <circle cx="105" cy="35" r="16" stroke="currentColor" strokeWidth="1" />
                <circle cx="105" cy="35" r="8" fill={`url(#curve-grad-bgmi-${item.itemSlug || idx})`} />
              </svg>

              {/* Top Row: Icon + Item Name + Active Check Badge */}
              <div className="relative z-10 flex items-center gap-2 mb-1.5">
                {/* Icon Container */}
                <div
                  className={`relative w-8 h-8 rounded-none overflow-hidden shrink-0 transition-all flex items-center justify-center ${
                    isActive
                      ? "bg-[var(--accent)]/15 border border-[var(--accent)]/30 ring-1 ring-[var(--accent)]/20"
                      : "bg-[var(--background)]/80 border border-[var(--border)]/70 group-hover:border-[var(--border)]"
                  }`}
                >
                  <Image
                    src={item?.itemImageId?.image || item?.image || "/bb-api-logo.png"}
                    alt={item.itemName}
                    fill
                    unoptimized
                    className={`object-contain p-0.5 ${
                      item.itemAvailablity === false ? "grayscale opacity-50" : ""
                    }`}
                  />
                </div>

                {/* Package Name */}
                <p
                  className={`text-xs font-semibold tracking-tight line-clamp-1 flex-1 leading-snug ${
                    isActive ? "text-[var(--accent)] font-bold" : "text-[var(--foreground)]"
                  }`}
                >
                  {item.itemName}
                </p>

                {/* Modern Active Check Badge */}
                {isActive && (
                  <div className="w-4 h-4 rounded-none bg-[var(--accent)] text-white flex items-center justify-center shrink-0 shadow-2xs">
                    <FiCheck size={10} strokeWidth={3} />
                  </div>
                )}
              </div>

              {/* Out of Stock Overlay */}
              {item.itemAvailablity === false && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-xs z-30 pointer-events-none rounded-none">
                  <span className="bg-rose-500 text-white text-[8px] font-medium px-1.5 py-0.5 rounded-none tracking-wide">
                    Out of Stock
                  </span>
                </div>
              )}

              {/* Bottom Row: Price & Discount Row */}
              <div
                className={`relative z-10 pt-1.5 border-t border-[var(--border)]/40 flex items-baseline justify-between gap-1 mt-auto ${
                  item.itemAvailablity === false ? "opacity-30" : ""
                }`}
              >
                <div className="flex items-baseline gap-1.5 min-w-0">
                  <span
                    className={`text-xs sm:text-sm font-bold tracking-tight leading-none ${
                      isActive ? "text-[var(--accent)]" : "text-[var(--foreground)]"
                    }`}
                  >
                    {formatPrice(item.sellingPrice)}
                  </span>
                  {item.dummyPrice && (
                    <span className="text-[10px] font-normal text-[var(--muted)] line-through truncate leading-none">
                      {formatPrice(item.dummyPrice)}
                    </span>
                  )}
                </div>

                {discount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-none bg-rose-500/10 text-rose-500 text-[9px] font-bold tracking-tight shrink-0 leading-none">
                    -{discount}%
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
