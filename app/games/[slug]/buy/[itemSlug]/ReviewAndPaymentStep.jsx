"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import QRCode from "qrcode";
import { FiCreditCard, FiSmartphone, FiCheck, FiShield } from "react-icons/fi";
import { Wallet } from "lucide-react";
import { formatPrice } from "@/utils/currency";
import apiClient from "@/utils/apiClient";
import Spinner from "@/components/UI/Spinner";

export default function ReviewAndPaymentStep({
  game,
  step,
  setStep,
  itemName,
  itemImage,
  price,
  discount,
  totalPrice,
  userEmail,
  userPhone,
  reviewData,
  walletBalance,
  userType,
  paymentMethod,
  setPaymentMethod,
  onPaymentComplete,
  slug,
  itemSlug,
}) {
  const fieldOneLabel = game?.inputFieldOne || "Player ID";
  const fieldTwoLabel = game?.inputFieldTwo || "Zone ID";

  const isManual = game?.isValidationRequired === false;
  const [upiQR, setUpiQR] = useState("");
  const [isRedirecting, setIsRedirecting] = useState(false);
  const isUpiAllowed = userType === "user" || userType === "owner";

  // Default to wallet if balance allows
  useEffect(() => {
    if (walletBalance >= totalPrice && !paymentMethod) {
      setPaymentMethod("wallet");
    }
  }, [walletBalance, totalPrice, paymentMethod, setPaymentMethod]);

  // Generate UPI QR
  const handleUPI = async () => {
    setPaymentMethod("upi");

    const upiId = "yourupi@bank";
    const upiString = `upi://pay?pa=${upiId}&pn=YourStore&am=${totalPrice}&cu=INR`;

    const qr = await QRCode.toDataURL(upiString);
    setUpiQR(qr);
  };

  // Handle proceed to payment
  const handleProceed = async () => {
    if (!paymentMethod) {
      alert("Please select a payment method");
      return;
    }

    setIsRedirecting(true);

    try {
      const storedPhone = userPhone || localStorage.getItem("phone");
      const orderPayload = {
        gameSlug: slug,
        itemSlug,
        itemName,
        playerName: reviewData.userName,
        playerId: reviewData.playerId,
        zoneId: reviewData.zoneId,
        paymentMethod,
        email: userEmail || null,
        phone: storedPhone,
        currency: "INR",
      };

      const res = await apiClient.post("/api/order/create-gateway-order", orderPayload);
      const data = res.data;

      if (!data.success) {
        alert("Order failed: " + data.message);
        setIsRedirecting(false);
        return;
      }

      // Handle wallet payment
      if (data.walletPayment) {
        localStorage.setItem("walletBalance", String(data.newWalletBalance));
        window.dispatchEvent(new Event("walletUpdated"));
        localStorage.setItem("pending_topup_order", data.orderId);
        window.location.href = `/payment/topup-complete?orderId=${data.orderId}&wallet=true`;
        return;
      }

      // Handle gateway payment
      localStorage.setItem("pending_topup_order", data.orderId);
      window.location.href = data.paymentUrl;
    } catch (err) {
      alert("Something went wrong. Please try again.");
      setIsRedirecting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* STEP 2: REVIEW & PAY */}
      {step === 2 && (
        <div className="space-y-4">
          {/* USER & ACCOUNT DETAILS */}
          <div className="pb-3.5 border-b border-[var(--border)]">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-1.5">
                <FiShield className="text-[var(--accent)]" size={14} />
                <span className="text-xs font-semibold text-[var(--foreground)]">Game Account</span>
              </div>
              <button
                onClick={() => setStep(1)}
                className="text-[11px] font-medium text-[var(--accent)] hover:underline cursor-pointer"
              >
                Change
              </button>
            </div>

            <div className="space-y-2.5">
              {/* Top: User ID & Server ID */}
              <div className="flex items-center gap-6 sm:gap-8">
                <div>
                  <span className="text-[10px] font-medium text-[var(--muted)] block uppercase tracking-wide">
                    {fieldOneLabel}
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-[var(--foreground)]">
                    {reviewData.playerId}
                  </span>
                </div>
                {reviewData.zoneId && (
                  <div>
                    <span className="text-[10px] font-medium text-[var(--muted)] block uppercase tracking-wide">
                      {fieldTwoLabel || "Server ID"}
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-[var(--foreground)]">
                      {reviewData.zoneId}
                    </span>
                  </div>
                )}
              </div>

              {/* Below: Username in Highlighted Color */}
              <div>
                <span className="text-[10px] font-medium text-[var(--muted)] block uppercase tracking-wide">
                  {(isManual && !slug?.includes('bgmi')) ? "Order Note" : "Username"}
                </span>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-sm sm:text-base font-bold text-[var(--accent)] tracking-tight">
                    {reviewData.userName || "Player"}
                  </span>
                  {reviewData.userName && reviewData.userName !== "Player" && (
                    <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-500/10 text-emerald-500 tracking-wide">
                      VERIFIED
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* PAYMENT METHODS */}
          <div className="space-y-2 pb-3.5 border-b border-[var(--border)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--foreground)]">Payment Method</span>
              <span className="text-[11px] text-[var(--muted)]">Select method</span>
            </div>

            <div className="space-y-2">
              {/* Wallet Option */}
              <div
                onClick={() => {
                  if (walletBalance >= totalPrice) setPaymentMethod("wallet");
                }}
                className={`p-2.5 sm:p-3 rounded-lg border transition-all cursor-pointer flex items-center justify-between ${
                  paymentMethod === "wallet"
                    ? "border-[var(--accent)] bg-[var(--accent)]/[0.04] shadow-xs ring-1 ring-[var(--accent)]"
                    : "border-[var(--border)] bg-[var(--background)] hover:border-[var(--muted)]/50"
                } ${walletBalance < totalPrice ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    paymentMethod === "wallet"
                      ? "bg-[var(--accent)] text-white"
                      : "bg-[var(--accent)]/10 text-[var(--accent)]"
                  }`}>
                    <Wallet size={16} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[var(--foreground)]">BlueBuff Wallet</span>
                      <span className="text-[10px] text-emerald-500 font-medium">Instant</span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-[var(--muted)]">Balance:</span>
                      <span className="text-xs font-semibold text-[var(--foreground)]">{formatPrice(walletBalance)}</span>
                      {walletBalance < totalPrice && (
                        <span className="text-[10px] text-rose-500 font-medium">Insufficient</span>
                      )}
                    </div>
                  </div>
                </div>

                {paymentMethod === "wallet" && (
                  <div className="w-5 h-5 rounded-full bg-[var(--accent)] text-white flex items-center justify-center shrink-0">
                    <FiCheck size={12} />
                  </div>
                )}
              </div>

              {/* UPI Option */}
              <div
                onClick={() => {
                  if (isUpiAllowed) setPaymentMethod("upi");
                }}
                className={`p-2.5 sm:p-3 rounded-lg border transition-all flex items-center justify-between ${
                  paymentMethod === "upi"
                    ? "border-[var(--accent)] bg-[var(--accent)]/[0.04] shadow-xs ring-1 ring-[var(--accent)]"
                    : "border-[var(--border)] bg-[var(--background)] hover:border-[var(--muted)]/50"
                } ${!isUpiAllowed ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    paymentMethod === "upi"
                      ? "bg-blue-600 text-white"
                      : "bg-blue-600/10 text-blue-500"
                  }`}>
                    <FiSmartphone size={16} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[var(--foreground)]">UPI Payment</span>
                      {!isUpiAllowed && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-500 font-medium">Soon</span>
                      )}
                    </div>
                    <span className="text-[11px] text-[var(--muted)]">GPay, PhonePe, Paytm</span>
                  </div>
                </div>

                {paymentMethod === "upi" && (
                  <div className="w-5 h-5 rounded-full bg-[var(--accent)] text-white flex items-center justify-center shrink-0">
                    <FiCheck size={12} />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* SUMMARY & ACTION */}
          <div className="pt-1 space-y-3.5">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-[var(--muted)] font-normal">Subtotal</span>
                <span className="font-medium text-[var(--foreground)]">{paymentMethod === "upi" ? `₹${price}` : formatPrice(price)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-xs">
                  <span className="text-[var(--muted)] font-normal">Discount</span>
                  <span className="font-medium text-emerald-500">- {paymentMethod === "upi" ? `₹${discount}` : formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between items-center pt-2 border-t border-[var(--border)]">
                <span className="font-semibold text-xs sm:text-sm text-[var(--foreground)]">Total Amount</span>
                <span className="font-bold text-base sm:text-lg text-[var(--accent)]">{paymentMethod === "upi" ? `₹${totalPrice}` : formatPrice(totalPrice)}</span>
              </div>
            </div>

            <button
              onClick={handleProceed}
              disabled={isRedirecting || !paymentMethod || (paymentMethod === "wallet" && walletBalance < totalPrice)}
              className="w-full h-10 rounded-lg bg-[var(--accent)] text-white text-xs sm:text-sm font-medium hover:opacity-90 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-xs"
            >
              {isRedirecting ? (
                <span className="flex items-center gap-2">
                  <Spinner size="xs" color="white" />
                  <span>Processing...</span>
                </span>
              ) : (
                <>
                  <span>Proceed to Pay</span>
                  <FiCheck size={15} />
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: QR CODE DISPLAY */}
      {step === 3 && paymentMethod === "upi" && (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 text-center">
          <div className="w-12 h-12 bg-[var(--accent)]/10 text-[var(--accent)] rounded-full flex items-center justify-center mx-auto mb-3">
            <FiSmartphone size={20} />
          </div>
          <h3 className="text-sm sm:text-base font-semibold text-[var(--foreground)] mb-1">Scan to Pay</h3>
          <p className="text-xs text-[var(--muted)] mb-5">Use any UPI app to scan and complete payment.</p>

          <div className="w-56 h-56 mx-auto bg-white p-3 rounded-xl border border-[var(--border)] mb-5 flex items-center justify-center">
            {upiQR ? (
              <Image src={upiQR} alt="UPI QR" width={220} height={220} className="w-full h-full object-contain" />
            ) : (
              <div className="text-neutral-500 text-xs font-medium animate-pulse">
                Generating QR code...
              </div>
            )}
          </div>

          <button
            onClick={onPaymentComplete}
            className="w-full h-10 rounded-lg bg-[var(--accent)] text-white text-xs sm:text-sm font-medium hover:opacity-90 transition-opacity"
          >
            I Have Completed Payment
          </button>
        </div>
      )}
    </div>
  );
}