"use client";

import Image from "next/image";
import { FiArrowRight, FiShield } from "react-icons/fi";
import { formatPrice } from "@/utils/currency";
import { CHECKOUT_ACTIONS, CHECKOUT_LABELS } from "@/utils/strings";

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
      className="sticky bottom-3 sm:static z-30 w-full mx-auto"
    >
      <div className="bg-[var(--card)]/95 backdrop-blur-md border border-[var(--border)] rounded-2xl p-2.5 sm:p-3.5 shadow-lg shadow-black/10 sm:shadow-xs">
        <div className="flex items-center justify-between gap-3">

          {/* LEFT: Selected Item Info & Pricing */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="relative shrink-0 w-10 h-10 sm:w-11 sm:h-11 rounded-lg overflow-hidden bg-[var(--background)] border border-[var(--border)]">
              <Image
                src={itemImage}
                alt={activeItem.itemName}
                fill
                unoptimized
                className="object-cover"
              />
              {discount > 0 && (
                <div className="absolute top-0.5 right-0.5 bg-rose-500 text-white text-[7px] font-bold px-1 py-0.2 rounded">
                  -{discount}%
                </div>
              )}
            </div>

            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-[var(--muted)] font-medium hidden xs:inline">{CHECKOUT_LABELS.SELECTED}</span>
                <h3 className="text-xs sm:text-sm font-semibold text-[var(--foreground)] truncate leading-tight">
                  {activeItem.itemName}
                </h3>
              </div>
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span className="text-base sm:text-lg font-bold text-[var(--foreground)] leading-none">
                  {formatPrice(activeItem.sellingPrice)}
                </span>
                {activeItem.dummyPrice && (
                  <span className="text-[10px] text-[var(--muted)] line-through">
                    {formatPrice(activeItem.dummyPrice)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT: Secure badge (desktop) + CTA Button */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden md:flex items-center gap-1 text-[var(--muted)]">
              <FiShield size={11} className="text-emerald-500" />
              <span className="text-[10px] font-medium">{CHECKOUT_ACTIONS.SECURE_CHECKOUT}</span>
            </div>

            <button
              onClick={() => goBuy(activeItem)}
              disabled={redirecting || isUnavailable}
              className={`
                h-10 px-4 sm:px-6 rounded-lg flex items-center justify-center gap-1.5 text-xs sm:text-sm font-medium transition-all
                ${redirecting || isUnavailable
                  ? 'bg-[var(--card)] text-[var(--muted)] border border-[var(--border)] cursor-not-allowed'
                  : 'bg-[var(--accent)] text-white hover:opacity-90 active:scale-[0.98] shadow-xs'
                }
              `}
            >
              {redirecting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : isUnavailable ? (
                <span>{gameAvailablity === false ? CHECKOUT_LABELS.UNAVAILABLE : CHECKOUT_LABELS.OUT_OF_STOCK}</span>
              ) : (
                <>
                  <span>{CHECKOUT_ACTIONS.ORDER_NOW}</span>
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
