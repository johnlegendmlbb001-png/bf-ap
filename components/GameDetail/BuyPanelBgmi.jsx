"use client";

import Image from "next/image";
import { FiArrowRight, FiShield } from "react-icons/fi";
import { formatPrice } from "@/utils/currency";

export default function BuyPanelBgmi({
  activeItem,
  gameAvailablity,
  redirecting,
  goBuy,
  calculateDiscount,
  buyPanelRef,
}) {
  if (!activeItem) return null;

  const itemImage =
    activeItem?.itemImageId?.image ||
    activeItem?.image ||
    "/bb-api-logo.png";

  const discount = calculateDiscount(
    activeItem.sellingPrice,
    activeItem.dummyPrice
  );

  const isUnavailable = gameAvailablity === false || activeItem.itemAvailablity === false;

  return (
    <div
      ref={buyPanelRef}
      className="relative w-full mx-auto"
    >
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-3 sm:p-4 shadow-xs">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">

          {/* LEFT: Selected Item Info */}
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative shrink-0 w-11 h-11 sm:w-12 sm:h-12 rounded-lg overflow-hidden bg-[var(--background)] border border-[var(--border)]">
              <Image
                src={itemImage}
                alt={activeItem.itemName}
                fill
                unoptimized
                className="object-cover"
              />
              {discount > 0 && (
                <div className="absolute top-0.5 right-0.5 bg-rose-500 text-white text-[8px] font-semibold px-1 py-0.2 rounded">
                  -{discount}%
                </div>
              )}
            </div>

            <div className="flex flex-col min-w-0">
              <span className="text-[11px] font-medium text-[var(--muted)]">Selected Package</span>
              <h3 className="text-sm sm:text-base font-semibold text-[var(--foreground)] tracking-tight line-clamp-1">
                {activeItem.itemName}
              </h3>
            </div>
          </div>

          {/* RIGHT: Price & CTA Button */}
          <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-[var(--border)]">
            <div className="flex flex-col items-start sm:items-end">
              <div className="flex items-baseline gap-1.5">
                <span className="text-lg sm:text-xl font-bold text-[var(--foreground)] tracking-tight">
                  {formatPrice(activeItem.sellingPrice)}
                </span>
                {activeItem.dummyPrice && (
                  <span className="text-xs text-[var(--muted)] line-through">
                    {formatPrice(activeItem.dummyPrice)}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1 text-[var(--muted)]">
                <FiShield size={10} className="text-emerald-500" />
                <span className="text-[10px] font-medium">Secure Checkout</span>
              </div>
            </div>

            <button
              onClick={() => goBuy(activeItem)}
              disabled={redirecting || isUnavailable}
              className={`
                h-10 px-5 rounded-lg flex items-center justify-center gap-2 text-xs sm:text-sm font-medium transition-opacity
                ${redirecting || isUnavailable
                  ? 'bg-[var(--card)] text-[var(--muted)] border border-[var(--border)] cursor-not-allowed'
                  : 'bg-[var(--accent)] text-white hover:opacity-90 active:scale-[0.98]'
                }
              `}
            >
              {redirecting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : isUnavailable ? (
                <span>{gameAvailablity === false ? "Unavailable" : "Out of Stock"}</span>
              ) : (
                <>
                  <span>Order Now</span>
                  <FiArrowRight size={14} />
                </>
              )}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
