"use client";

import { FiCheckCircle } from "react-icons/fi";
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
                  ? "border-[var(--accent)] bg-[var(--accent)]/[0.04] shadow-xs ring-1 ring-[var(--accent)]"
                  : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--muted)]/50"
              }`}
            >
              {/* Top Row: Icon + Name + Selection */}
              <div className="flex items-center gap-2 mb-2">
                <div className={`relative w-7 h-7 rounded-lg overflow-hidden shrink-0 border transition-all ${
                  isActive ? "border-[var(--accent)]/50 ring-1 ring-[var(--accent)]/30" : "border-[var(--border)] bg-[var(--background)]"
                }`}>
                  <Image
                    src={item?.itemImageId?.image || item?.image || "/bb-api-logo.png"}
                    alt={item.itemName}
                    fill
                    unoptimized
                    className={`object-cover ${item.itemAvailablity === false ? "grayscale opacity-50" : ""}`}
                  />
                </div>

                <p className={`text-xs font-semibold tracking-tight line-clamp-1 flex-1 leading-snug ${
                  isActive ? "text-[var(--accent)]" : "text-[var(--foreground)]"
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
                  <span className="bg-rose-500 text-white text-[8px] font-medium px-1.5 py-0.5 rounded tracking-wide">
                    Out of Stock
                  </span>
                </div>
              )}

              {/* Price & Discount Row */}
              <div className={`pt-2 border-t border-[var(--border)]/70 flex items-baseline justify-between gap-1 ${
                item.itemAvailablity === false ? "opacity-30" : ""
              }`}>
                <div className="flex items-baseline gap-1.5">
                  <span className={`text-sm sm:text-base font-bold tracking-tight leading-none ${
                    isActive ? "text-[var(--accent)]" : "text-[var(--foreground)]"
                  }`}>
                    {formatPrice(item.sellingPrice)}
                  </span>
                  {item.dummyPrice && (
                    <span className="text-[10px] font-normal text-[var(--muted)] line-through">
                      {formatPrice(item.dummyPrice)}
                    </span>
                  )}
                </div>

                {discount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-rose-500/10 text-rose-500 text-[9px] font-bold">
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
