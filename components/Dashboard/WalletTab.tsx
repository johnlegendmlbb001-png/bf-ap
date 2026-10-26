"use client";

import { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiPlusCircle,
  FiCreditCard,
  FiSmartphone,
  FiLoader,
  FiDollarSign,
  FiZap,
  FiCheckCircle,
  FiAlertCircle,
  FiArrowLeft,
  FiRefreshCw,
  FiClock,
  FiSearch,
  FiFilter,
  FiArrowDownLeft,
  FiArrowUpRight,
  FiXCircle,
} from "react-icons/fi";
import { formatPrice } from "@/utils/currency";
import apiClient from "@/utils/apiClient";
import CopyButton from "@/components/UI/CopyButton";
import { Skeleton } from "@/components/UI/Skeleton";
import Badge from "@/components/UI/Badge";
import EmptyState from "@/components/UI/EmptyState";


interface WalletTabProps {
  walletBalance: number;
  setWalletBalance: (balance: number) => void;
  userReferral?: {
    userId: string;
    userType?: string;
    referralUsed: boolean;
    referralCount: number;
  };
}

export default function WalletTab({
  walletBalance,
  setWalletBalance,
  userReferral,
}: WalletTabProps) {
  const [amount, setAmount] = useState("");
  const [amountError, setAmountError] = useState("");
  const [showAddFunds, setShowAddFunds] = useState(false);
  // Determine default method: 'member' role uses USDT by default, others use UPI
  const isMemberOnly = userReferral?.userType === "member";
  const isAdminOrOwner = userReferral?.userType === "admin" || userReferral?.userType === "owner";

  const [method, setMethod] = useState("usdt");
  const [loading, setLoading] = useState(false);

  // USDT flow state
  const [usdtStep, setUsdtStep] = useState<"idle" | "amount" | "deposit" | "submitted" | "confirmed">("idle");
  const [usdtAmount, setUsdtAmount] = useState("");
  const [usdtNetwork, setUsdtNetwork] = useState<"BEP20">("BEP20");
  const [usdtDeposit, setUsdtDeposit] = useState<any>(null);
  const [txHash, setTxHash] = useState("");
  const [usdtLoading, setUsdtLoading] = useState(false);
  const [usdtError, setUsdtError] = useState("");
  const pollRef = useRef<NodeJS.Timeout | null>(null);

  const presetAmounts = [50, 100, 250, 500];
  const usdtPresets = [1, 5, 10, 50];
  const USDT_RATE = 1; // 1 USDT = 1 USD
  const [timeLeft, setTimeLeft] = useState<string>("");

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (usdtStep === "deposit" && usdtDeposit?.expiresAt) {
      timer = setInterval(() => {
        const expiry = new Date(usdtDeposit.expiresAt).getTime();
        const now = new Date().getTime();
        const diff = expiry - now;

        if (diff <= 0) {
          clearInterval(timer);
          setTimeLeft("EXPIRED");
          setUsdtError("This deposit has expired. Please create a new one.");
          return;
        }

        const mins = Math.floor(diff / 60000);
        const secs = Math.floor((diff % 60000) / 1000);
        setTimeLeft(`${mins}:${secs.toString().padStart(2, '0')}`);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [usdtStep, usdtDeposit]);

  const fetchStatus = async (id: string) => {
    try {
      const res = await apiClient.get(`/api/wallet/usdt/status?depositId=${id}`);
      const data = res.data;
      if (data.success) {
        setUsdtDeposit(data.deposit);
        if (data.deposit.status === "confirmed") {
          setUsdtStep("confirmed");
          setWalletBalance(walletBalance); // Trigger some refresh
        }
        else if (data.deposit.status === "submitted") {
          setUsdtStep("submitted");
          startPolling(id);
        }
        else if (data.deposit.status === "waiting") {
           setUsdtStep("deposit");
           setMethod("usdt");
        }
      }
    } catch (err) {
      console.error("Fetch status failed:", err);
    }
  };

  const handleResumeUsdt = (txn: any) => {
    if (txn.status === "waiting") {
      setUsdtDeposit({
        depositId: txn.transactionId,
        usdtAmount: (txn.description.match(/([\d.]+) USDT/)?.[1]) || 0,
        coinsToCredit: txn.amount,
        network: (txn.description.match(/via (\w+)/)?.[1]) || "BEP20",
        depositAddress: "",
        expiresAt: txn.createdAt, // Placeholder until fetchStatus
      });
      fetchStatus(txn.transactionId);
    }
  };

  // Auto-resume active deposit on mount if user is on USDT tab
  useEffect(() => {
    const checkActive = async () => {
       const token = localStorage.getItem("token");
       if (!token) return;
       try {
         const res = await apiClient.get("/api/wallet/history?filter=usdt&page=1&limit=5");
         const data = res.data;
         if (data.success && data.data?.[0]?.status === "waiting") {
            handleResumeUsdt(data.data[0]);
         }
       } catch (err) { console.error("Auto-resume check failed", err); }
    };
    checkActive();
  }, []);

  // ============ UPI PROCEED ============
  const handleProceed = async () => {
    const rate = Number(process.env.NEXT_PUBLIC_USD_RATE) || 98;
    const numAmount = Number(amount);

    if (!amount || numAmount < 1) {
      setAmountError("Minimum amount is $1.00");
      return;
    }
    if (numAmount > 1000) {
      setAmountError("Maximum amount is $1,000");
      return;
    }

    if (!method) {
      alert("Please select a payment method");
      return;
    }

    setLoading(true);
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please log in again to continue");
      setLoading(false);
      return;
    }

    let data;
    try {
      const res = await apiClient.post("/api/wallet/create-order", {
        amount: Math.round(Number(amount) * rate),
      });
      data = res.data;
    } catch (err) {
      alert("Failed to create order");
      setLoading(false);
      return;
    }
    setLoading(false);
    if (!data.success) { alert(data.message); return; }
    localStorage.setItem("pending_order", data.orderId);
    window.location.href = data.paymentUrl;
  };

  // ============ USDT FLOW ============
  const handleUsdtInitiate = async () => {
    const num = parseFloat(usdtAmount);
    if (!usdtAmount || isNaN(num) || num < 1) {
      setUsdtError("Minimum deposit is 1 USDT");
      return;
    }
    if (num > 10000000) {
      setUsdtError("Deposit amount is too high.");
      return;
    }
    setUsdtLoading(true);
    setUsdtError("");
    try {
      const res = await apiClient.post("/api/wallet/usdt/initiate", {
        usdtAmount: num,
        network: usdtNetwork,
      });
      const data = res.data;
      if (!data.success) {
        setUsdtError(data.message || "Failed to initiate deposit");
        return;
      }
      setUsdtDeposit(data);
      setUsdtStep("deposit");
    } catch {
      setUsdtError("Network error. Please try again.");
    } finally {
      setUsdtLoading(false);
    }
  };

  const handleUsdtSubmitHash = async () => {
    if (!txHash.trim() || txHash.trim().length < 40) {
      setUsdtError("Please enter a valid transaction hash");
      return;
    }
    setUsdtLoading(true);
    setUsdtError("");
    try {
      const res = await apiClient.post("/api/wallet/usdt/submit-hash", {
        depositId: usdtDeposit.depositId,
        txHash: txHash.trim(),
      });
      const data = res.data;
      if (!data.success) {
        setUsdtError(data.message || "Failed to submit hash");
        return;
      }
      setUsdtStep("submitted");
      startPolling(usdtDeposit.depositId);
    } catch {
      setUsdtError("Network error. Please try again.");
    } finally {
      setUsdtLoading(false);
    }
  };

  const startPolling = (id: string) => {
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = setInterval(async () => {
      try {
        const res = await apiClient.get(`/api/wallet/usdt/status?depositId=${id}`);
        const data = res.data;
        if (data.success && data.deposit?.status === "confirmed") {
          clearInterval(pollRef.current!);
          setUsdtStep("confirmed");
          window.dispatchEvent(new Event("walletUpdated"));
        }
      } catch { /* silent */ }
    }, 15000); // poll every 15 seconds
  };

  useEffect(() => {
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, []);

  const resetUsdtFlow = () => {
    if (pollRef.current) clearInterval(pollRef.current);
    setUsdtStep("idle");
    setUsdtAmount("");
    setUsdtDeposit(null);
    setTxHash("");
    setUsdtError("");
    setMethod("usdt");
  };

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {/* BALANCE HEADER & QUICK DEPOSIT ACTION */}
      <div className="relative overflow-hidden p-4 sm:p-5 rounded-2xl bg-[var(--card)]/90 backdrop-blur-md border border-[var(--border)] hover:border-[var(--accent)]/40 transition-all duration-300 shadow-2xs group flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Background Curvy Vector Art with Embedded USD Dollar Icon - Visible in both Dark and Light mode */}
        <svg
          className="absolute right-0 bottom-0 top-0 h-full w-60 sm:w-84 pointer-events-none transition-opacity duration-300 opacity-20 dark:opacity-30 group-hover:opacity-30 dark:group-hover:opacity-40 text-[var(--accent)]"
          viewBox="0 0 240 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="wallet-card-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.4" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0.05" />
            </linearGradient>
          </defs>

          {/* Curvy Waves */}
          <path
            d="M30 100C80 60 140 35 240 15"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <path
            d="M10 100C65 50 130 20 240 2"
            stroke="currentColor"
            strokeWidth="1.5"
          />

          {/* Concentric Orbital Rings */}
          <circle cx="195" cy="50" r="56" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" />
          <circle cx="195" cy="50" r="36" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="195" cy="50" r="22" fill="url(#wallet-card-grad)" />

          {/* Embedded Vector USD Dollar Sign */}
          <g transform="translate(181.2, 36.5) scale(1.15)" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="1" x2="12" y2="23" />
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" fill="none" />
          </g>
        </svg>

        {/* Balance Information (Clean, No Box) */}
        <div className="relative z-10 space-y-1 min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--accent)] flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
            Wallet Balance
          </p>
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--foreground)] font-mono">
              {formatPrice(walletBalance)}
            </span>
            <span className="text-[9.5px] font-bold text-[var(--muted)] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--foreground)]/5 border border-[var(--border)] shrink-0">
              Available
            </span>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={() => setShowAddFunds(!showAddFunds)}
          className={`relative z-10 px-5 py-2.5 rounded-xl font-bold uppercase tracking-wider text-xs transition-all active:scale-[0.98] flex items-center justify-center gap-2 shrink-0 cursor-pointer shadow-sm ${
            showAddFunds
              ? "bg-[var(--card)] hover:bg-[var(--foreground)]/5 text-[var(--foreground)] border border-[var(--border)]"
              : "bg-gradient-to-r from-[var(--accent)] to-purple-600 hover:brightness-110 text-white shadow-md shadow-[var(--accent)]/20"
          }`}
        >
          {showAddFunds ? (
            <>
              <FiXCircle size={15} />
              <span>Hide Deposit</span>
            </>
          ) : (
            <>
              <FiPlusCircle size={15} />
              <span>Add Funds to Wallet</span>
            </>
          )}
        </button>
      </div>

      {/* ADD MONEY PANEL */}
      {showAddFunds && (
        <div className="p-4 sm:p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4 shadow-sm">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        <div className="space-y-4 order-2">
          <AnimatePresence mode="wait">
            {/* ─── INR Input (UPI / no method selected) ─── */}
            {method !== "usdt" && (
              <motion.div
                key="inr-input"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
              >
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--muted)] flex items-center gap-2 mb-4">
                  <FiPlusCircle className="text-[var(--accent)]" /> Enter Amount
                </label>

                <div className="relative">
                  <input
                    type="number"
                    value={amount}
                    placeholder="1.00"
                    step="0.01"
                    min="1"
                    max="1000"
                    onKeyDown={(e) => {
                      // DECIMALS ALLOWED
                    }}

                    onChange={(e) => {
                      const value = e.target.value;
                      if (value === '' || /^\d*\.?\d*$/.test(value)) {
                        setAmount(value);
                        setAmountError("");
                      }
                    }}
                    className="w-full p-3 rounded-xl border border-[var(--border)] bg-[var(--card)] focus:bg-[var(--foreground)]/[0.02] focus:border-[var(--accent)]/40 text-xl font-black italic tracking-tight text-[var(--foreground)] placeholder:text-[var(--muted)]/30 outline-none transition-all"
                  />
                  <div className="absolute right-5 top-1/2 -translate-y-1/2 text-[10px] font-black text-[var(--muted)] uppercase tracking-widest">
                    USD
                  </div>

                </div>

                {amountError && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[9px] font-bold text-red-500 mt-2 uppercase tracking-widest">
                    {amountError}
                  </motion.p>
                )}

                <div className="flex gap-2 mt-4 flex-wrap">
                  {presetAmounts.map((v) => (
                    <button
                      key={v}
                      onClick={() => { setAmount(String(v)); setAmountError(""); }}
                      className="px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border border-[var(--border)] bg-[var(--card)] text-[var(--muted)] hover:bg-[var(--accent)] hover:text-black hover:border-[var(--accent)] transition-all"
                    >
                      {formatPrice(v)}
                    </button>
                  ))}
                </div>

                {/* Add Funds button */}
                <button
                  onClick={handleProceed}
                  disabled={loading}
                  className="w-full mt-2 p-3 rounded-xl bg-[var(--accent)] text-black font-black uppercase tracking-[0.2em] italic text-xs shadow-[0_20px_40px_-10px_rgba(var(--accent-rgb),0.3)] hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:grayscale transition-all flex items-center justify-center gap-3"
                >
                  {loading ? <FiLoader className="animate-spin" size={18} /> : "Add Funds"}
                </button>
              </motion.div>
            )}

            {/* ─── USDT Input (Crypto selected) ─── */}
            {method === "usdt" && (
              <motion.div
                key="usdt-input"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--muted)] flex items-center gap-2 mb-4">
                  <FiDollarSign className="text-green-400" /> Enter USDT Amount
                </label>

                {/* Network Select (Only BEP20) */}
                <div className="flex gap-2">
                  <div className="flex-1 py-2 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest border border-green-500 bg-green-500/10 text-green-400 text-center">
                    Network: BEP20 (Recommended)
                  </div>
                </div>

                <div className="relative">
                  <input
                    type="number"
                    value={usdtAmount}
                    placeholder="0.00"
                    step="1"
                    min="1"
                    max="10000000"
                    onChange={(e) => { setUsdtAmount(e.target.value); setUsdtError(""); }}
                    className="w-full p-3 rounded-xl border border-green-500/20 bg-[var(--card)] focus:border-green-500/60 text-xl font-black italic tracking-tight text-[var(--foreground)] placeholder:text-[var(--muted)]/30 outline-none transition-all"
                  />
                  <div className="absolute right-5 top-1/2 -translate-y-1/2 text-[10px] font-black text-green-400 uppercase tracking-widest">USDT</div>
                </div>

                {/* Live preview */}
                {usdtAmount && parseFloat(usdtAmount) > 0 && (
                  <div className="flex items-center justify-between px-1">
                    <span className="text-base font-black text-green-400">{formatPrice(parseFloat(usdtAmount) * (Number(process.env.NEXT_PUBLIC_USD_RATE) || 98))}</span>
                  </div>
                )}

                {usdtError && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[9px] font-bold text-red-400 uppercase tracking-widest flex items-center gap-1">
                    <FiAlertCircle size={10} /> {usdtError}
                  </motion.p>
                )}

                <div className="flex gap-2 flex-wrap">
                  {usdtPresets.map((v) => (
                    <button key={v} onClick={() => { setUsdtAmount(String(v)); setUsdtError(""); }}
                      className="px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border border-green-500/20 bg-[var(--card)] text-green-400 hover:bg-green-500/20 hover:border-green-500 transition-all">
                      {v} USDT
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleUsdtInitiate}
                  disabled={usdtLoading}
                  className="w-full p-3 rounded-xl bg-green-500 text-black font-black uppercase tracking-[0.2em] italic text-xs hover:scale-[1.02] active:scale-95 disabled:opacity-50 transition-all flex items-center justify-center gap-3"
                >
                  {usdtLoading ? <FiLoader className="animate-spin" size={18} /> : "Get Deposit Address →"}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-4 order-1">
          <div>
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--muted)] flex items-center gap-2 mb-4">
              <FiCreditCard className="text-[var(--accent)]" /> Payment Method
            </label>

            <div className="grid gap-3">
              {/* UPI (Disabled for now) */}
              {/* {!isMemberOnly && (
                <button
                  onClick={() => { setMethod("upi"); resetUsdtFlow(); setUsdtStep("idle"); }}
                  className={`flex items-center justify-between p-4 rounded-2xl border transition-all duration-300
                    ${method === "upi"
                      ? "border-[var(--accent)] bg-[var(--accent)]/10 shadow-[0_0_20px_rgba(var(--accent-rgb),0.1)]"
                      : "border-[var(--border)] bg-[var(--card)] hover:bg-[var(--foreground)]/[0.02]"
                    }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-2.5 rounded-xl ${method === 'upi' ? 'bg-[var(--accent)] text-black' : 'bg-[var(--foreground)]/[0.05] text-[var(--muted)]'}`}>
                      <FiSmartphone size={18} />
                    </div>
                    <div className="text-left">
                      <span className={`text-[11px] font-black uppercase tracking-widest italic leading-none ${method === 'upi' ? 'text-[var(--accent)]' : 'text-[var(--foreground)]'}`}>
                        UPI / Netbanking
                      </span>
                      <p className="text-[9px] font-medium text-[var(--muted)]/60 uppercase tracking-wider mt-1">Instant Add</p>
                    </div>
                  </div>
                </button>
              )} */}

              {/* USDT (Available to Everyone) */}
              <button
                onClick={() => { setMethod("usdt"); setUsdtStep("amount"); }}
                className={`flex items-center justify-between p-3 rounded-xl border transition-all duration-300
                  ${method === "usdt"
                    ? "border-green-500 bg-green-500/10 shadow-[0_0_20px_rgba(34,197,94,0.15)]"
                    : "border-[var(--border)] bg-[var(--card)] hover:bg-green-500/5 hover:border-green-500/30"
                  }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`p-2.5 rounded-xl ${method === 'usdt' ? 'bg-green-500 text-black' : 'bg-green-500/10 text-green-500'}`}>
                    <FiDollarSign size={18} />
                  </div>
                  <div className="text-left">
                    <span className={`text-[11px] font-black uppercase tracking-widest italic leading-none ${method === 'usdt' ? 'text-green-400' : 'text-[var(--foreground)]'}`}>
                      Crypto / USDT
                    </span>
                    <p className="text-[9px] font-bold text-green-500/70 uppercase tracking-wider mt-1">1 USDT = $1.00 USD • BEP20 Only</p>
                  </div>
                </div>
                {method === "usdt" && (
                  <span className="text-[9px] font-black text-green-500 uppercase tracking-widest bg-green-500/10 px-2 py-1 rounded-lg">Selected</span>
                )}
              </button>
            </div>
          </div>

          {/* PENDING NOTICE */}
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex gap-3 items-start">
            <div className="p-1 rounded-full bg-amber-500/20 text-amber-500 mt-0.5">
              <FiLoader size={12} className="animate-spin-slow" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-amber-500 uppercase tracking-wider mb-1">Important Note</p>
              <p className="text-[10px] font-medium text-[var(--muted)] leading-relaxed">
                Pending orders usually clear in <strong>30 minutes</strong>.
                If not, please <a href="/support" className="text-[var(--accent)] underline hover:text-[var(--foreground)] transition-colors">contact support</a> with your order ID.
              </p>
            </div>
          </div>
        </div>


        {/* USDT FLOW PANEL */}
        <AnimatePresence>
          {method === "usdt" && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              className="col-span-full rounded-2xl border border-green-500/20 bg-green-500/5 p-4 md:p-5 space-y-4 order-3"
            >

              {/* STEP: Show Deposit Address */}
              {usdtStep === "deposit" && usdtDeposit && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <button onClick={() => setUsdtStep("amount")} className="p-1.5 rounded-lg bg-[var(--card)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors">
                      <FiArrowLeft size={14} />
                    </button>
                    <span className="text-[11px] font-black uppercase tracking-widest text-green-400">Send USDT</span>
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 ml-2">
                       <FiClock size={12} className="animate-spin-slow" />
                       <span className="text-[10px] font-black tracking-widest tabular-nums">{timeLeft}</span>
                    </div>
                    <span className="ml-auto text-[9px] font-bold text-green-400 bg-green-500/10 border border-green-500/20 px-2 py-1 rounded-lg">{usdtDeposit.network}</span>
                  </div>

                  {/* Summary Box */}
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="p-3 rounded-2xl bg-[var(--card)] border border-[var(--border)]">
                      <p className="text-[8px] text-[var(--muted)] uppercase tracking-wider mb-1">Send</p>
                      <p className="text-sm font-black text-green-400">{usdtDeposit.usdtAmount} USDT</p>
                    </div>
                    <div className="p-3 rounded-2xl bg-[var(--card)] border border-green-500/20 bg-green-500/5">
                      <p className="text-sm font-black text-green-400">{formatPrice(usdtDeposit.coinsToCredit)}</p>
                    </div>
                  </div>

                  {/* Wallet Address */}
                  <div>
                    <p className="text-[9px] font-bold text-[var(--muted)] uppercase tracking-widest mb-2">Deposit Address ({usdtDeposit.network})</p>
                    <div className="flex items-center gap-2 p-3 rounded-2xl bg-[var(--card)] border border-green-500/20">
                      <span className="font-mono text-[10px] text-green-400 break-all flex-1">{usdtDeposit.depositAddress}</span>
                      <CopyButton
                        text={usdtDeposit.depositAddress}
                        variant="icon"
                        iconSize={14}
                        className="bg-green-500/10 text-green-400 hover:bg-green-500/20"
                      />
                    </div>
                  </div>

                  {/* Warning */}
                  <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex gap-2 items-start">
                    <FiAlertCircle size={12} className="text-amber-400 mt-0.5 flex-shrink-0" />
                    <p className="text-[9px] text-amber-300 leading-relaxed">
                      Send <strong>exactly {usdtDeposit.usdtAmount} USDT</strong> on <strong>{usdtDeposit.network}</strong>. Wrong network = lost money. Paste your TXN hash below after sending.
                    </p>
                  </div>

                  {/* TX Hash Input */}
                  <div>
                    <p className="text-[9px] font-bold text-[var(--muted)] uppercase tracking-widest mb-2">Transaction Hash (After Sending)</p>
                    <input
                      type="text"
                      value={txHash}
                      placeholder="Paste your TX hash here..."
                      onChange={(e) => { setTxHash(e.target.value); setUsdtError(""); }}
                      className="w-full p-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] focus:border-green-500/50 text-[11px] font-mono text-[var(--foreground)] placeholder:text-[var(--muted)]/30 outline-none transition-all"
                    />
                  </div>

                  {usdtError && (
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[9px] font-bold text-red-400 uppercase tracking-widest flex items-center gap-1">
                      <FiAlertCircle size={10} /> {usdtError}
                    </motion.p>
                  )}

                  <button
                    onClick={handleUsdtSubmitHash}
                    disabled={usdtLoading || !txHash.trim()}
                    className="w-full p-4 rounded-2xl bg-green-500 text-black font-black uppercase tracking-[0.2em] italic text-xs hover:scale-[1.02] active:scale-95 disabled:opacity-50 transition-all flex items-center justify-center gap-3"
                  >
                    {usdtLoading ? <FiLoader className="animate-spin" size={18} /> : "Check Payment"}
                  </button>
                </div>
              )}

              {/* STEP: Submitted — Pending Verification */}
              {usdtStep === "submitted" && (
                <div className="space-y-4 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center mx-auto">
                    <FiClock size={24} className="text-amber-400" />
                  </div>
                  <div>
                    <p className="font-black text-[var(--foreground)] text-sm">Checking Payment</p>
                    <p className="text-[10px] text-[var(--muted)] mt-1">We are checking your payment. Your balance will be updated automatically.</p>
                  </div>
                  <div className="flex items-center justify-center gap-2 text-[9px] text-[var(--muted)]">
                    <FiRefreshCw size={10} className="animate-spin" />
                    Auto-checking every 15 seconds...
                  </div>
                  <div className="p-3 rounded-2xl bg-[var(--card)] border border-[var(--border)] text-left">
                    <p className="text-[9px] font-bold text-[var(--muted)] uppercase tracking-widest mb-1">Deposit ID</p>
                    <p className="font-mono text-[10px] text-[var(--foreground)] break-all">{usdtDeposit?.depositId}</p>
                  </div>
                  <button onClick={resetUsdtFlow} className="text-[9px] font-bold text-[var(--muted)] uppercase tracking-widest hover:text-[var(--foreground)] transition-colors underline underline-offset-2">
                    New Deposit
                  </button>
                </div>
              )}

              {/* STEP: Confirmed */}
              {usdtStep === "confirmed" && (
                <div className="space-y-4 text-center">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-14 h-14 rounded-2xl bg-green-500/20 border border-green-500/40 flex items-center justify-center mx-auto">
                    <FiCheckCircle size={24} className="text-green-400" />
                  </motion.div>
                  <div>
                    <p className="font-black text-green-400 text-sm">Deposit Confirmed! 🎉</p>
                    <p className="text-[10px] text-[var(--muted)] mt-1"><strong className="text-green-400">{formatPrice(usdtDeposit?.coinsToCredit)}</strong> have been credited to your wallet.</p>
                  </div>
                  <button
                    onClick={resetUsdtFlow}
                    className="w-full p-4 rounded-2xl bg-green-500 text-black font-black uppercase tracking-[0.2em] italic text-xs hover:scale-[1.02] active:scale-95 transition-all"
                  >
                    Done
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
        <div className="flex justify-end mt-2">
          <button onClick={() => setShowAddFunds(false)} className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-widest hover:text-[var(--foreground)] transition-colors underline underline-offset-2">Cancel / Hide Deposit</button>
        </div>
      </div>
      )}


      {/* TRANSACTION HISTORY SECTION */}
      <TransactionHistorySection onResumeUsdt={handleResumeUsdt} />
    </div >
  );
}

function TransactionHistorySection({ onResumeUsdt }: { onResumeUsdt: (txn: any) => void }) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Lock body scroll when filters bottom sheet is open
  useEffect(() => {
    if (showFilters) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [showFilters]);

  const activeFiltersCount = (type !== "all" ? 1 : 0) + (status !== "all" ? 1 : 0);
  const hasActiveFilters = activeFiltersCount > 0;

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);
    return () => clearTimeout(handler);
  }, [search]);

  return (
    <div id="transaction-history" className="pt-4 border-t border-[var(--border)]/20">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold tracking-tight text-[var(--foreground)] flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
          Transaction History
        </h3>
        <TransactionHistoryRefresh />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {/* COMBINED SEARCH AND FILTER BAR */}
        <div className="relative flex items-center w-full rounded-2xl bg-[var(--card)]/70 backdrop-blur-sm border border-[var(--border)] focus-within:border-[var(--accent)] focus-within:ring-2 focus-within:ring-[var(--accent)]/20 transition-all shadow-xs group p-1 sm:p-1.5 mb-3">
          {/* Visible Search Icon */}
          <div className="pl-3 pr-2 text-[var(--muted)] group-focus-within:text-[var(--accent)] transition-colors shrink-0 pointer-events-none flex items-center justify-center">
            <FiSearch size={15} />
          </div>

          {/* Input */}
          <input
            type="text"
            placeholder="Search ID or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 min-w-0 py-1.5 sm:py-2 px-1 bg-transparent text-xs font-semibold outline-none text-[var(--foreground)] placeholder:text-[var(--muted)]/50"
          />

          {/* Clear Search */}
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="px-2 py-1 text-[var(--muted)] hover:text-[var(--foreground)] text-xs font-bold transition-colors cursor-pointer mr-1"
              title="Clear search"
            >
              ✕
            </button>
          )}

          {/* Integrated Filter Trigger - Rounded Pill with Distinct Accent Color */}
          <button
            type="button"
            onClick={() => setShowFilters(true)}
            className={`px-3 py-1.5 sm:px-3.5 sm:py-1.5 rounded-xl flex items-center gap-1.5 text-xs font-bold transition-all shrink-0 cursor-pointer ${
              hasActiveFilters
                ? "bg-[var(--accent)] text-white shadow-xs border border-[var(--accent)]"
                : "bg-[var(--accent)]/15 text-[var(--accent)] border border-[var(--accent)]/30 hover:bg-[var(--accent)] hover:text-white"
            }`}
            title="Filter Transactions"
            aria-label="Filter Transactions"
          >
            <FiFilter size={13} className="shrink-0" />
            <span className="text-[11px] sm:text-xs"></span>
            {hasActiveFilters && (
              <span className="w-4 h-4 rounded-full bg-white text-[var(--accent)] text-[9.5px] font-mono font-extrabold flex items-center justify-center">
                {activeFiltersCount}
              </span>
            )}
          </button>
        </div>

        {/* FILTER BOTTOM SHEET (PORTALED TO ROOT) */}
        {mounted &&
          createPortal(
            <AnimatePresence>
              {showFilters && (
                <div className="fixed inset-0 z-[9999] flex flex-col justify-end">
                  {/* Backdrop */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm"
                    onClick={() => setShowFilters(false)}
                  />

                  {/* Bottom Sheet Container */}
                  <motion.div
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "100%" }}
                    transition={{ type: "spring", damping: 28, stiffness: 320 }}
                    className="relative z-10 w-full max-w-lg mx-auto bg-[var(--card)] border-t border-x border-[var(--border)] rounded-t-[1.75rem] shadow-2xl flex flex-col max-h-[85vh] overflow-hidden"
                  >
                    {/* Drag Pill Handle */}
                    <div
                      className="pt-3 pb-1 flex justify-center cursor-pointer select-none"
                      onClick={() => setShowFilters(false)}
                    >
                      <div className="w-10 h-1 rounded-full bg-[var(--muted)]/30 hover:bg-[var(--muted)]/50 transition-colors" />
                    </div>

                    {/* Sheet Header */}
                    <div className="px-5 py-3 flex items-center justify-between border-b border-[var(--border)]/70">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[var(--foreground)]">Filter Transactions</span>
                        {hasActiveFilters && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--accent)]/15 text-[var(--accent)] border border-[var(--accent)]/30">
                            {activeFiltersCount} active
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowFilters(false)}
                        className="p-1 rounded-lg hover:bg-[var(--foreground)]/5 text-[var(--muted)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
                        title="Close"
                        aria-label="Close"
                      >
                        <FiXCircle size={18} />
                      </button>
                    </div>

                    {/* Sheet Content Body */}
                    <div className="p-4 sm:p-5 space-y-4 overflow-y-auto no-scrollbar flex-1">
                      {/* Type Filter */}
                      <div>
                        <p className="text-[10.5px] text-[var(--muted)] font-bold uppercase tracking-wider mb-2">
                          Transaction Type
                        </p>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { val: "all", label: "All Types" },
                            { val: "credit", label: "Credit" },
                            { val: "debit", label: "Debit" },
                          ].map((opt) => (
                            <button
                              key={opt.val}
                              type="button"
                              onClick={() => setType(opt.val)}
                              className={`py-2 px-2 rounded-xl text-xs font-semibold text-center transition-all cursor-pointer flex items-center justify-center ${
                                type === opt.val
                                  ? "bg-[var(--accent)] text-white shadow-xs font-bold border border-[var(--accent)]"
                                  : "border border-[var(--border)] text-[var(--foreground)]/75 hover:text-[var(--foreground)] bg-[var(--card)] hover:border-[var(--accent)]/40 hover:bg-[var(--accent)]/5"
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Status Filter */}
                      <div>
                        <p className="text-[10.5px] text-[var(--muted)] font-bold uppercase tracking-wider mb-2">
                          Transaction Status
                        </p>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { val: "all", label: "All" },
                            { val: "success", label: "Success" },
                            { val: "pending", label: "Pending" },
                            { val: "failed", label: "Failed" },
                            { val: "waiting", label: "Waiting" },
                            { val: "expired", label: "Expired" },
                          ].map((opt) => (
                            <button
                              key={opt.val}
                              type="button"
                              onClick={() => setStatus(opt.val)}
                              className={`py-2 px-2 rounded-xl text-xs font-semibold text-center capitalize transition-all cursor-pointer flex items-center justify-center ${
                                status === opt.val
                                  ? "bg-[var(--accent)] text-white shadow-xs font-bold border border-[var(--accent)]"
                                  : "border border-[var(--border)] text-[var(--foreground)]/75 hover:text-[var(--foreground)] bg-[var(--card)] hover:border-[var(--accent)]/40 hover:bg-[var(--accent)]/5"
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Sheet Action Footer with Safe Bottom Clearance */}
                    <div className="p-4 sm:p-5 pb-8 sm:pb-5 border-t border-[var(--border)]/70 flex gap-3 shrink-0 bg-[var(--card)]">
                      <button
                        type="button"
                        onClick={() => {
                          setType("all");
                          setStatus("all");
                        }}
                        className="flex-1 py-2.5 rounded-xl border border-[var(--border)] text-xs font-bold text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5 transition-all cursor-pointer"
                      >
                        Reset All
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowFilters(false)}
                        className="flex-1 py-2.5 rounded-xl bg-[var(--accent)] text-white text-xs font-bold hover:brightness-110 active:scale-[0.98] transition-all shadow-sm cursor-pointer"
                      >
                        Apply Filters {hasActiveFilters && `(${activeFiltersCount})`}
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>,
            document.body
          )}

          <TransactionHistoryWrapper filter={filter} search={debouncedSearch} type={type} status={status} onResumeUsdt={onResumeUsdt} />
        </motion.div>
    </div>
  );
}

function TransactionHistoryRefresh() {
  const [spinning, setSpinning] = useState(false);

  const handleRefresh = () => {
    setSpinning(true);
    window.dispatchEvent(new Event("refreshTransactionHistory"));
    setTimeout(() => setSpinning(false), 700);
  };

  return (
    <button
      onClick={handleRefresh}
      className="p-2 rounded-xl bg-[var(--card)] hover:bg-[var(--foreground)]/5 text-[var(--muted)] hover:text-[var(--accent)] border border-[var(--border)] hover:border-[var(--accent)]/40 transition-all shadow-2xs active:scale-90 cursor-pointer flex items-center justify-center group"
      title="Refresh History"
      aria-label="Refresh History"
    >
      <FiRefreshCw
        size={13}
        className={`transition-all duration-700 ${
          spinning ? "animate-spin text-[var(--accent)]" : "group-hover:rotate-45"
        }`}
      />
    </button>
  );
}

function TransactionHistoryWrapper({ filter, search, type, status, onResumeUsdt }: { filter: string, search: string, type: string, status: string, onResumeUsdt?: (txn: any) => void }) {
  const [key, setKey] = useState(0);

  useEffect(() => {
    const handleRefresh = () => setKey(k => k + 1);
    window.addEventListener("refreshTransactionHistory", handleRefresh);
    return () => window.removeEventListener("refreshTransactionHistory", handleRefresh);
  }, []);

  return <TransactionHistory key={`${key}-${filter}`} filter={filter} search={search} type={type} status={status} onResumeUsdt={onResumeUsdt} />;
}

function TransactionHistory({ filter, search, type, status, onResumeUsdt }: { filter: string, search: string, type: string, status: string, onResumeUsdt?: (txn: any) => void }) {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [search, type, status, filter]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get(`/api/wallet/history?page=${page}&limit=20&filter=${filter}&search=${encodeURIComponent(search)}&type=${type}&status=${status}`);
      const json = res.data;
      if (json.success) {
        setHistory(json.data);
        if (json.pagination) {
          setTotalPages(json.pagination.totalPages);
        }

        // AUTO-VERIFY PENDING TRANSACTIONS
        const pendingTxns = json.data.filter((t: any) => t.status === 'pending');
        if (pendingTxns.length > 0) {
          checkPendingStatuses(pendingTxns);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const checkPendingStatuses = async (txns: any[]) => {
    const token = localStorage.getItem("token");
    let updated = false;
    const toCheck = txns.slice(0, 3);
    for (let i = 0; i < toCheck.length; i++) {
      const txn = toCheck[i];
      if (!txn.referenceId) continue;
      try {
        const res = await apiClient.post("/api/wallet/check-status", { orderId: txn.referenceId });
        const data = res.data;
        if (data.success) updated = true;
      } catch (e) {
        console.error("Auto-check failed for", txn._id);
      }
    }
    if (updated) {
      const res = await apiClient.get(`/api/wallet/history?page=${page}&limit=20&filter=${filter}&search=${encodeURIComponent(search)}&type=${type}&status=${status}`);
      const json = res.data;
      if (json.success) setHistory(json.data);
      window.dispatchEvent(new Event("walletUpdated"));
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [page, search, type, status, filter]);

  if (loading && history.length === 0) {
    return <HistorySkeleton />;
  }

  if (history.length === 0) {
    return (
      <EmptyState
        icon={<FiClock size={20} />}
        title="No transactions found"
        description="Your wallet transaction history will appear here once you add funds or make a purchase."
        variant="dashed"
        size="md"
      />
    );
  }

  return (
    <div className="space-y-3">
      {/* DESKTOP TABLE VIEW */}
      <div className="hidden sm:block rounded-2xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--foreground)]/[0.03] text-[var(--muted)] font-bold uppercase tracking-wider">
              <tr>
                <th className="px-4 py-2">Transaction ID</th>
                <th className="px-4 py-2">Type</th>
                <th className="px-4 py-2">Amount</th>
                <th className="px-4 py-2">Balance</th>
                <th className="px-4 py-2 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] text-[var(--foreground)]">
              {history.map((txn) => (
                <tr key={txn._id} className="hover:bg-[var(--foreground)]/[0.02] transition-colors">
                  <td className="px-4 py-2">
                    <span className="font-mono text-[9px] text-[var(--muted)] block">
                      {txn.transactionId || txn._id}
                    </span>
                  </td>
                  <td className="px-4 py-2">
                    <Badge variant={txn.type === 'credit' ? 'success' : 'danger'}>
                      {txn.type}
                    </Badge>
                    <p className="text-[10px] text-[var(--muted)] mt-0.5 max-w-[300px] break-words">
                      {txn.description}
                    </p>
                  </td>
                  <td className="px-4 py-2 font-mono font-bold">
                    <span className={txn.type === 'credit' ? 'text-green-500' : 'text-red-500'}>
                      {txn.type === 'credit' ? '+' : '-'}{formatPrice(txn.amount)}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-[10px] font-mono text-[var(--muted)]">
                    {txn.balanceAfter !== undefined ? formatPrice(txn.balanceAfter) : "---"}
                  </td>
                  <td className="px-4 py-2 text-right">
                    <span className={`text-[10px] font-bold uppercase tracking-wider ${
                      txn.status === 'success' ? 'text-green-500'
                      : txn.status === 'failed' ? 'text-red-500'
                      : txn.status === 'refund' || txn.status === 'refunded' ? 'text-blue-500'
                      : txn.status === 'waiting' ? 'text-amber-500'
                      : 'text-yellow-500'
                    }`}>
                      {txn.status}
                    </span>
                    {txn.status === 'waiting' && onResumeUsdt && (
                      <button 
                        onClick={() => onResumeUsdt(txn)}
                        className="block mt-1 ml-auto text-[8px] font-black uppercase tracking-[0.2em] bg-green-500 text-black px-2 py-1 rounded-lg hover:scale-105 active:scale-95 transition-all"
                      >
                        Submit Hash
                      </button>
                    )}
                    <p className="text-[8px] opacity-50 block mt-0.5 whitespace-nowrap">
                      {new Date(txn.createdAt).toLocaleDateString()} • {new Date(txn.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MOBILE CARD VIEW */}
      {/* MOBILE CARD VIEW */}
      <div className="sm:hidden space-y-2.5">
        {history.map((txn) => {
          const svgColor =
            txn.status === "failed"
              ? "text-rose-500"
              : txn.status === "waiting" || txn.status === "pending"
              ? "text-amber-500"
              : txn.type === "credit"
              ? "text-emerald-500"
              : "text-rose-500";

          return (
            <div
              key={txn._id}
              className="relative overflow-hidden p-3.5 rounded-2xl border border-[var(--border)] bg-[var(--card)]/80 hover:border-[var(--accent)]/40 backdrop-blur-sm transition-all duration-200 shadow-2xs group"
            >
              {/* Background Curvy Vector Art - Visible in both Dark and Light mode */}
              <svg
                className={`absolute right-0 bottom-0 top-0 h-full w-40 pointer-events-none transition-opacity duration-300 opacity-15 dark:opacity-25 group-hover:opacity-25 dark:group-hover:opacity-35 ${svgColor}`}
                viewBox="0 0 160 90"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <linearGradient id={`txn-grad-${txn._id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="currentColor" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="currentColor" stopOpacity="0.05" />
                  </linearGradient>
                </defs>
                <path
                  d="M25 90C55 55 95 30 160 15"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                <path
                  d="M10 90C45 45 90 18 160 2"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <circle cx="135" cy="45" r="42" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" />
                <circle cx="135" cy="45" r="26" stroke="currentColor" strokeWidth="1.2" />
                <circle cx="135" cy="45" r="14" fill={`url(#txn-grad-${txn._id})`} />
              </svg>

              <div className="relative z-10 flex flex-col gap-2">
                {/* Row 1: Type Badge, ID, Status & Amount */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-bold uppercase tracking-wider border shrink-0 ${
                        txn.type === "credit"
                          ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                          : "bg-rose-500/10 text-rose-500 border-rose-500/20"
                      }`}
                    >
                      {txn.type === "credit" ? <FiArrowDownLeft size={10} /> : <FiArrowUpRight size={10} />}
                      <span>{txn.type}</span>
                    </span>

                    <span className="text-[10px] font-mono text-[var(--muted)]/80 truncate">
                      ID: {txn.transactionId || txn._id?.slice(0, 12)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider ${
                        txn.status === "success"
                          ? "text-emerald-500"
                          : txn.status === "failed"
                          ? "text-rose-500"
                          : "text-amber-500"
                      }`}
                    >
                      {txn.status === "success" ? (
                        <FiCheckCircle size={11} />
                      ) : txn.status === "failed" ? (
                        <FiXCircle size={11} />
                      ) : (
                        <FiClock size={11} />
                      )}
                      <span>{txn.status}</span>
                    </span>

                    <span
                      className={`text-sm font-extrabold font-mono tracking-tight ${
                        txn.type === "credit" ? "text-emerald-500" : "text-rose-500"
                      }`}
                    >
                      {txn.type === "credit" ? "+" : "-"}
                      {formatPrice(txn.amount)}
                    </span>
                  </div>
                </div>

                {/* Row 2: Description */}
                <p className="text-xs font-bold text-[var(--foreground)] tracking-tight leading-snug break-words">
                  {txn.description}
                </p>

                {/* Row 3: Meta Footer (Date, Balance After & Action Button) */}
                <div className="pt-2 border-t border-[var(--border)]/40 flex items-center justify-between gap-2 text-[10.5px] text-[var(--muted)]">
                  <div className="flex items-center gap-2 min-w-0 flex-wrap">
                    <span>
                      {new Date(txn.createdAt).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      })}{" "}
                      •{" "}
                      {new Date(txn.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: false,
                      })}
                    </span>
                    <span>•</span>
                    <span className="font-mono text-[var(--foreground)]/80 font-semibold">
                      After: {txn.balanceAfter !== undefined ? formatPrice(txn.balanceAfter) : "---"}
                    </span>
                  </div>

                  {txn.status === "waiting" && onResumeUsdt && (
                    <button
                      onClick={() => onResumeUsdt(txn)}
                      className="px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider bg-amber-500/15 hover:bg-amber-500/25 text-amber-500 border border-amber-500/30 rounded-lg shrink-0 cursor-pointer transition-all"
                    >
                      Submit Hash
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Simple Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <button
            onClick={() => {
              setPage((p) => Math.max(1, p - 1));
              setTimeout(() => {
                document.getElementById("transaction-history")?.scrollIntoView({ behavior: "smooth", block: "start" });
              }, 50);
            }}
            disabled={page === 1}
            className="px-3 py-1 rounded-lg bg-[var(--card)] border border-[var(--border)] hover:bg-[var(--foreground)]/[0.05] text-[10px] font-bold text-[var(--muted)] hover:text-[var(--foreground)] uppercase disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            Prev
          </button>
          <span className="text-xs font-mono self-center text-[var(--muted)]">
            {page} / {totalPages}
          </span>
          <button
            onClick={() => {
              setPage((p) => Math.min(totalPages, p + 1));
              setTimeout(() => {
                document.getElementById("transaction-history")?.scrollIntoView({ behavior: "smooth", block: "start" });
              }, 50);
            }}
            disabled={page === totalPages}
            className="px-3 py-1 rounded-lg bg-[var(--card)] border border-[var(--border)] hover:bg-[var(--foreground)]/[0.05] text-[10px] font-bold text-[var(--muted)] hover:text-[var(--foreground)] uppercase disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

function HistorySkeleton() {
  const skeletonRows = Array(5).fill(0);

  return (
    <div className="space-y-4">
      {/* DESKTOP SKELETON */}
      <div className="hidden sm:block rounded-2xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-[var(--foreground)]/[0.03] text-[var(--muted)] font-bold uppercase tracking-wider">
            <tr>
              <th className="px-4 py-3">Transaction ID</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Balance</th>
              <th className="px-4 py-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {skeletonRows.map((_, i) => (
              <tr key={i}>
                <td className="px-4 py-4">
                  <Skeleton className="h-3 w-24" />
                </td>
                <td className="px-4 py-4">
                  <Skeleton className="h-4 w-16 mb-2" />
                  <Skeleton className="h-3 w-32" />
                </td>
                <td className="px-4 py-4">
                  <Skeleton className="h-4 w-12" />
                </td>
                <td className="px-4 py-4">
                  <Skeleton className="h-4 w-10" />
                </td>
                <td className="px-4 py-4 flex flex-col items-end">
                  <Skeleton className="h-4 w-16 mb-2" />
                  <Skeleton className="h-3 w-20" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MOBILE SKELETON */}
      <div className="sm:hidden space-y-3">
        {skeletonRows.map((_, i) => (
          <div key={i} className="p-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] space-y-4">
            <div className="flex justify-between">
              <div>
                <Skeleton className="h-4 w-20 mb-2" />
                <Skeleton className="h-3 w-32" />
              </div>
              <Skeleton className="h-4 w-16" />
            </div>
            <div className="flex justify-between items-end border-t border-[var(--border)]/10 pt-3">
              <div>
                <Skeleton className="h-3 w-24 mb-1" />
                <Skeleton className="h-3 w-16" />
              </div>
              <Skeleton className="h-5 w-12" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
