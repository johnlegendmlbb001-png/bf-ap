"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import { FiCheck } from "react-icons/fi";
import Spinner from "@/components/UI/Spinner";

import AuthGuard from "@/components/AuthGuard";
import ValidationStep from "./ValidationStep";
import ReviewAndPaymentStep from "./ReviewAndPaymentStep";
import { saveVerifiedPlayer } from "@/utils/storage/verifiedPlayerStorage";
import { formatPrice } from "@/utils/currency";
import { useAuthStore } from "@/store/useAuthStore";
import apiClient from "@/utils/apiClient";

function BuyFlowContent() {
  const { slug, itemSlug } = useParams();
  const params = useSearchParams();

  /* ================= STATE ================= */
  const [step, setStep] = useState(1);

  const [playerId, setPlayerId] = useState("");
  const [zoneId, setZoneId] = useState("");

  const [reviewData, setReviewData] = useState(null);

  const [paymentMethod, setPaymentMethod] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [userEmail, setUserEmail] = useState("");
  const [userPhone, setUserPhone] = useState("");
  const { walletBalance, userDetails } = useAuthStore(); // ✅ Use global state instead of local state

  /* ================= VERIFIED ITEM STATE ================= */
  const [game, setGame] = useState(null);
  const [item, setItem] = useState(null);

  const [price, setPrice] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [totalPrice, setTotalPrice] = useState(0);

  /* ================= FALLBACK DISPLAY PARAMS ================= */
  const fallbackName = params.get("name");
  const fallbackImage = params.get("image");

  /* ================= LOAD USER DATA ================= */
  useEffect(() => {
    window.scrollTo(0, 0);
    setUserEmail(localStorage.getItem("email") || "");
    setUserPhone(localStorage.getItem("phone") || "");
  }, []);

  /* ================= FETCH GAME & VERIFY PRICE ================= */
  useEffect(() => {
    if (!slug || !itemSlug) return;

    apiClient.get(`/api/games/${slug}`)
      .then((res) => {
        const gameData = res.data?.data;
        if (!gameData) return;

        const foundItem = gameData.itemId.find(
          (i) => i.itemSlug === itemSlug
        );

        if (!foundItem) {
          setError("Invalid item selected");
          return;
        }

        const sellingPrice = Number(foundItem.sellingPrice);
        const dummyPrice = Number(foundItem.dummyPrice || 0);

        const calculatedDiscount =
          dummyPrice > sellingPrice ? dummyPrice - sellingPrice : 0;

        setGame(gameData);
        setItem(foundItem);

        setPrice(sellingPrice);
        setDiscount(calculatedDiscount);
        setTotalPrice(sellingPrice);
      });
  }, [slug, itemSlug]);

  /* ================= LABELS ================= */
  const fieldOneLabel = game?.inputFieldOne || "Player ID";
  const fieldTwoLabel = game?.inputFieldTwo || "Zone ID";

  const gameWithOptions = {
    ...game,
    inputFieldTwoOptions: game?.inputFieldTwoOptions?.length > 0
      ? game.inputFieldTwoOptions
      : (slug?.includes("genshin-impact")
        ? [
          { label: "America", value: "america" },
          { label: "Asia", value: "asia" },
          { label: "Europe", value: "europe" },
          { label: "TW_HK_MO", value: "tw_hk_mo" },
        ]
        : slug?.includes("wuthering-of-waves")
          ? [
            { label: "America", value: "america" },
            { label: "Asia", value: "asia" },
            { label: "Europe", value: "europe" },
            { label: "SEA", value: "sea" },
          ]
          : [])
  };

  /* ================= VALIDATION ================= */
  const handleValidate = async () => {
    setError(""); // reset error
    if (!playerId || (gameWithOptions?.inputFieldTwo && !zoneId)) {
      setError(`Please enter your ${fieldOneLabel}${gameWithOptions?.inputFieldTwo ? ` and ${fieldTwoLabel}` : ""}`);
      return;
    }

    setLoading(true);

    if (game?.isValidationRequired === false) {
      setReviewData({
        userName: game?.gameName || "Player",
        region: "Global",
        playerId,
        zoneId,
      });
      setLoading(false);
      setStep(2);
      return;
    }

    try {
      let username = "Unknown";
      let region = "Global";
      let isValid = false;

      // Check name for ALL games via namecheck
      const productId = `${game?.gameId || slug}_${item?.itemId || itemSlug}`;
      const nameRes = await apiClient.post("/api/check-region/namecheck", {
          productId,
          playerId,
          zoneId: zoneId || "NA",
      });
      const nameData = nameRes.data;

      if (
        (nameData?.success === 200 || nameData?.success === true) &&
        (nameData?.data?.username || nameData?.data?.name) &&
        nameData?.data?.valid !== false
      ) {
        username = nameData?.data?.username || nameData?.data?.name || "Unknown";
        region = nameData?.data?.region || "Global";
        isValid = true;
      }

      if (isValid) {
        // Filter restricted regions for SPECIFIC MLBB slugs
        const restrictedSlugs = ["mobile-legends114", "mlbb-double332", "weeklymonthly-bundle646"];
        if (restrictedSlugs.includes(slug)) {
          const restrictedRegions = ["INDO", "ID", "PH", "SG", "RU", "MY", "MM"];
          const playerRegion = region.toUpperCase();

          if (restrictedRegions.includes(playerRegion)) {
            setError(`Sorry, we don't support orders from ${playerRegion} region for this item.`);
            setLoading(false);
            return;
          }
        }

        saveVerifiedPlayer({
          playerId,
          zoneId,
          username,
          region,
          savedAt: Date.now(),
        });

        setReviewData({
          userName: username,
          region,
          playerId,
          zoneId,
        });

        setLoading(false);
        setStep(2);
      } else {
        const serverMsg = nameData?.message || "Player not found";
        setError(serverMsg.toLowerCase().includes("success") ? "Player ID not found." : serverMsg);
        setLoading(false);
      }
    } catch (err) {
      console.error("Validation Error:", err);
      setError("Validation failed. Please try again.");
      setLoading(false);
    }
  };

  /* ================= PAYMENT ================= */
  const handlePayment = async () => {
    // Example secure order creation
    const res = await apiClient.post("/api/create-order", {
        slug,
        itemSlug,
        price: totalPrice, // ✅ VERIFIED PRICE
        playerId,
        zoneId,
    });

    const data = res.data;

    if (data.success) {
      setShowSuccess(true);
      window.scrollTo(0, 0);
    }
  };

  return (
    <AuthGuard>
      <section className="min-h-screen px-4 pt-3 pb-12 md:pt-5 md:pb-16 bg-[var(--background)]">
        <div className="max-w-4xl mx-auto">

          {/* ================= HEADER & PROGRESS ================= */}
          <div className="mb-4 sm:mb-6 relative">
            <div className="max-w-xs mx-auto">
              <div className="flex items-center justify-between relative">
                {/* Connecting Line */}
                <div className="absolute top-3 left-6 right-6 h-[1px] bg-[var(--border)] -z-0" />

                {/* Steps */}
                {[
                  { id: 1, label: "Verify" },
                  { id: 2, label: "Confirm" },
                  { id: 3, label: "Pay" },
                ].map((s) => {
                  const isActive = step === s.id;
                  const isCompleted = step > s.id;

                  return (
                    <div key={s.id} className="flex flex-col items-center gap-1 z-10">
                      <div
                        className={`
                          w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-medium transition-colors
                          ${isCompleted
                            ? "bg-[var(--accent)] text-white"
                            : isActive
                              ? "bg-[var(--foreground)] text-[var(--background)] shadow-xs"
                              : "bg-[var(--card)] text-[var(--muted)] border border-[var(--border)]"
                          }
                        `}
                      >
                        {isCompleted ? <FiCheck size={11} /> : s.id}
                      </div>

                      <span className={`text-[11px] font-medium transition-colors ${isActive || isCompleted ? "text-[var(--foreground)]" : "text-[var(--muted)]"}`}>
                        {s.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-3 sm:gap-4 md:gap-5 items-start">

            {/* ================= MAIN FORM STEPS ================= */}
            <div className="w-full md:w-2/3 order-2 md:order-1">
              <AnimatePresence mode="wait">
                {showSuccess ? (
                  <div
                    key="success"
                    className="bg-[var(--card)] border border-[var(--border)] p-8 rounded-xl text-center shadow-xs"
                  >
                    <div className="w-12 h-12 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-3">
                      <FiCheck size={22} />
                    </div>
                    <h2 className="text-base font-semibold text-[var(--foreground)] mb-1">Payment Successful</h2>
                    <p className="text-xs text-[var(--muted)] max-w-sm mx-auto mb-6">
                      Your order has been placed successfully and is being processed.
                    </p>
                    <button
                      onClick={() => window.location.href = "/"}
                      className="px-5 py-2.5 bg-[var(--accent)] text-white rounded-lg text-xs font-medium hover:opacity-90 transition-opacity"
                    >
                      Return to Home
                    </button>
                  </div>
                ) : (
                  step === 1 ? (
                    <div
                      key="step1"
                      className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-3.5 sm:p-5 shadow-xs"
                    >
                      <ValidationStep
                        game={gameWithOptions}
                        playerId={playerId}
                        setPlayerId={setPlayerId}
                        zoneId={zoneId}
                        setZoneId={setZoneId}
                        onValidate={handleValidate}
                        loading={loading}
                        error={error}
                        setError={setError}
                      />
                    </div>
                  ) : (
                    <div
                      key="step2"
                      className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-3.5 sm:p-5 shadow-xs"
                    >
                      {(step === 2 || step === 3) && reviewData && (
                        <ReviewAndPaymentStep
                          game={gameWithOptions}
                          step={step}
                          setStep={setStep}
                          itemName={item?.itemName || fallbackName}
                          itemImage={item?.itemImageId?.image || fallbackImage}
                          price={price}
                          discount={discount}
                          totalPrice={totalPrice}
                          userEmail={userEmail}
                          userPhone={userPhone}
                          reviewData={reviewData}
                          walletBalance={walletBalance}
                          userType={userDetails?.userType}
                          paymentMethod={paymentMethod}
                          setPaymentMethod={setPaymentMethod}
                          onPaymentComplete={handlePayment}
                          slug={slug}
                          itemSlug={itemSlug}
                        />
                      )}
                    </div>
                  )
                )}
              </AnimatePresence>
            </div>

            {/* ================= COMPACT ITEM SUMMARY CARD ================= */}
            {(item || fallbackName) && (
              <div className="w-full md:w-1/3 order-1 md:order-2">
                <div className="sticky top-20 bg-[var(--card)] border border-[var(--border)] rounded-xl p-3 sm:p-3.5 shadow-2xs">
                  <div className="flex items-center gap-3">
                    <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-lg overflow-hidden border border-[var(--border)] bg-[var(--background)] shrink-0">
                      {(item?.itemImageId?.image || fallbackImage) && (
                        <img
                          src={item?.itemImageId?.image || fallbackImage || ""}
                          alt={item?.itemName || fallbackName}
                          className="object-cover w-full h-full"
                        />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] font-medium text-[var(--muted)] block">Selected Item</span>
                      <h4 className="font-semibold text-xs sm:text-sm text-[var(--foreground)] truncate">
                        {item?.itemName || fallbackName}
                      </h4>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-sm sm:text-base font-bold text-[var(--foreground)] leading-none">
                        {formatPrice(totalPrice)}
                      </div>
                      {discount > 0 && (
                        <span className="text-[10px] text-[var(--muted)] line-through block mt-0.5">
                          {formatPrice(price + discount)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </section>
    </AuthGuard>
  );
}

export default function BuyFlowPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
        <Spinner size="xl" color="accent" />
      </div>
    }>
      <BuyFlowContent />
    </Suspense>
  );
}
