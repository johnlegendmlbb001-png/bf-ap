"use client";

import { FiGrid, FiList, FiCheckCircle } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { formatPrice } from "@/utils/currency";


export default function PackageSelector({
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
    <div className="max-w-7xl mx-auto px-4 md:px-0">
      {/* ================= HEADER ================= */}
      <div className="mb-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-sm sm:text-base font-extrabold uppercase tracking-wider text-[var(--foreground)]">
            Select <span className="text-[var(--accent)]">Package</span>
          </h2>
          <span className="text-[11px] font-semibold text-[var(--muted)]">
            ({items.length})
          </span>
        </div>
      </div>

      {/* ================= CONTENT ================= */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-2.5 pb-8">
        {items.map((item) => {
          const discount = calculateDiscount(item.sellingPrice, item.dummyPrice);
          const isActive = activeItem?.itemSlug === item.itemSlug;

          return (
            <div
              key={item.itemSlug}
              onClick={() => {
                setActiveItem(item);
                buyPanelRef.current?.scrollIntoView({
                  behavior: "smooth",
                  block: "center",
                });
              }}
              className={`relative group rounded-xl p-2.5 sm:p-3 cursor-pointer border transition-all duration-150 overflow-hidden active:scale-[0.98] flex flex-col justify-between ${
                isActive
                  ? "border-[var(--accent)] bg-[var(--accent)]/[0.06] shadow-md shadow-purple-500/10 ring-1 ring-[var(--accent)]/50"
                  : "border-[var(--border)] bg-[var(--card)]/60 hover:bg-[var(--card)] hover:border-[var(--accent)]/40"
              }`}
            >
              {/* Top Row: Icon + Name + Selection */}
              <div className="flex items-center gap-2 mb-2">
                <div className={`relative w-6 h-6 rounded-md overflow-hidden shrink-0 transition-all ${
                  isActive ? "ring-1 ring-[var(--accent)]" : "bg-[var(--foreground)]/5"
                }`}>
                  <Image
                    src={item?.itemImageId?.image || item?.image || "/logo.png"}
                    alt={item.itemName}
                    fill
                    unoptimized
                    className={`object-cover ${item.itemAvailablity === false ? "grayscale opacity-50" : ""}`}
                  />
                </div>

                <p className={`text-[11px] font-bold tracking-tight line-clamp-1 flex-1 leading-snug ${
                  isActive ? "text-[var(--foreground)] font-extrabold" : "text-[var(--foreground)]/90"
                }`}>
                  {item.itemName}
                </p>

                {isActive && (
                  <span className="text-[var(--accent)] shrink-0">
                    <FiCheckCircle size={13} />
                  </span>
                )}
              </div>

              {/* Out of Stock Overlay */}
              {item.itemAvailablity === false && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-xs z-30 pointer-events-none">
                  <span className="bg-rose-500 text-white text-[7px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider">
                    Out of Stock
                  </span>
                </div>
              )}

              {/* Price & Discount Row */}
              <div className={`pt-2 border-t border-[var(--border)]/60 flex items-baseline justify-between gap-1 ${
                item.itemAvailablity === false ? "opacity-30" : ""
              }`}>
                <div className="flex items-baseline gap-1.5">
                  <span className={`text-sm sm:text-base font-black tracking-tight leading-none ${
                    isActive ? "text-[var(--accent)]" : "text-[var(--foreground)]"
                  }`}>
                    {formatPrice(item.sellingPrice)}
                  </span>
                  {item.dummyPrice && (
                    <span className="text-[9px] font-semibold text-[var(--muted)] line-through opacity-50">
                      {formatPrice(item.dummyPrice)}
                    </span>
                  )}
                </div>

                {discount > 0 && (
                  <span className="px-1.5 py-0.2 rounded bg-[var(--accent)]/15 text-[var(--accent)] text-[8px] font-black uppercase">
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
