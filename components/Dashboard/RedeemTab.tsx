"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Ticket,
    CheckCircle2,
    AlertCircle,
    ArrowRight,
    ShieldCheck,
    X,
    Sparkles
} from "lucide-react";
import { FiLoader } from "react-icons/fi";
import apiClient from "@/utils/apiClient";

interface RedeemTabProps {
    setWalletBalance: (balance: number) => void;
}

export default function RedeemTab({ setWalletBalance }: RedeemTabProps) {
    const [code, setCode] = useState("");
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<{ type: 'success' | 'error' | null, message: string }>({ type: null, message: "" });

    const handleRedeem = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = code.trim();
        if (!trimmed) return;

        setLoading(true);
        setStatus({ type: null, message: "" });

        try {
            const res = await apiClient.post("/api/user/redeem", { code: trimmed });
            const data = res.data;

            if (data.success) {
                setStatus({ type: 'success', message: data.message || "Voucher redeemed successfully!" });
                setCode("");
                if (typeof data.newBalance === "number") {
                    setWalletBalance(data.newBalance);
                }
                window.dispatchEvent(new Event("walletUpdated"));
            } else {
                setStatus({ type: 'error', message: data.message || "Invalid or expired voucher code." });
            }
        } catch (err: any) {
            setStatus({
                type: 'error',
                message: err.response?.data?.message || "Code didn't work. Please check and try again."
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto space-y-4">
            {/* UNIFIED REDEEM CARD (Flat, matching dashboard cards with SVG waves) */}
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]/80 hover:border-[var(--accent)]/40 backdrop-blur-md p-4 sm:p-6 space-y-5 shadow-2xs group transition-all"
            >
                {/* Background Curvy Vector Art */}
                <svg
                    className="absolute right-0 bottom-0 top-0 h-full w-48 sm:w-80 pointer-events-none transition-opacity duration-300 opacity-15 dark:opacity-25 group-hover:opacity-25 dark:group-hover:opacity-35 text-[var(--accent)]"
                    viewBox="0 0 200 100"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <defs>
                        <linearGradient id="voucher-card-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="currentColor" stopOpacity="0.35" />
                            <stop offset="100%" stopColor="currentColor" stopOpacity="0.05" />
                        </linearGradient>
                    </defs>
                    <path d="M20 100C65 60 120 35 200 15" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" />
                    <path d="M5 100C50 50 110 20 200 2" stroke="currentColor" strokeWidth="1.5" />
                    <circle cx="165" cy="50" r="48" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" />
                    <circle cx="165" cy="50" r="30" stroke="currentColor" strokeWidth="1.2" />
                    <circle cx="165" cy="50" r="16" fill="url(#voucher-card-grad)" />
                </svg>

                {/* Header Strip */}
                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border)]/60">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[var(--accent)]/10 border border-[var(--accent)]/20 text-[var(--accent)] flex items-center justify-center shrink-0 shadow-2xs">
                            <Ticket size={20} className="rotate-[-10deg]" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 className="text-sm sm:text-base font-bold text-[var(--foreground)] tracking-tight">
                                    Redeem Voucher
                                </h2>
                                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--accent)] bg-[var(--accent)]/10 px-2 py-0.5 rounded-full border border-[var(--accent)]/20">
                                    <Sparkles size={10} /> Instant
                                </span>
                            </div>
                            <p className="text-xs text-[var(--muted)] mt-0.5">
                                Add instant funds to your wallet with a gift or voucher code.
                            </p>
                        </div>
                    </div>

                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[11px] font-bold self-start sm:self-auto shrink-0">
                        <ShieldCheck size={13} />
                        <span>Instant Credit</span>
                    </div>
                </div>

                {/* Redeem Form */}
                <form onSubmit={handleRedeem} className="relative z-10 space-y-3">
                    <label className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--muted)] block">
                        Enter Voucher Code
                    </label>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <div className="relative flex-1">
                            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[var(--muted)]">
                                <Ticket size={16} />
                            </div>
                            <input
                                type="text"
                                value={code}
                                onChange={(e) => {
                                    setCode(e.target.value.toUpperCase());
                                    if (status.type) setStatus({ type: null, message: "" });
                                }}
                                placeholder="E.G. TK-XXXX-XXXX"
                                className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[var(--background)] border border-[var(--border)] text-sm font-mono font-semibold tracking-wider text-[var(--foreground)] placeholder:text-[var(--muted)]/40 placeholder:font-mono placeholder:text-xs placeholder:tracking-normal focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/20 outline-none transition-all uppercase"
                                autoFocus
                                disabled={loading}
                            />
                            {code && !loading && (
                                <button
                                    type="button"
                                    onClick={() => setCode("")}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-[var(--muted)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
                                >
                                    <X size={14} />
                                </button>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={loading || !code.trim()}
                            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[var(--accent)] to-purple-600 hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:grayscale text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shrink-0 shadow-md shadow-[var(--accent)]/20 cursor-pointer"
                        >
                            {loading ? (
                                <>
                                    <FiLoader size={14} className="animate-spin" />
                                    <span>Redeeming...</span>
                                </>
                            ) : (
                                <>
                                    <span>Redeem Code</span>
                                    <ArrowRight size={14} />
                                </>
                            )}
                        </button>
                    </div>

                    {/* Animated Feedback Alert */}
                    <AnimatePresence mode="wait">
                        {status.type && (
                            <motion.div
                                initial={{ opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.98 }}
                                className={`p-3 rounded-xl border flex items-center gap-2.5 text-xs font-medium ${
                                    status.type === 'success'
                                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
                                        : 'bg-rose-500/10 border-rose-500/20 text-rose-500'
                                }`}
                            >
                                {status.type === 'success' ? (
                                    <CheckCircle2 size={16} className="shrink-0" />
                                ) : (
                                    <AlertCircle size={16} className="shrink-0" />
                                )}
                                <span>{status.message}</span>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </form>

                {/* Cardless Footer Info */}
                <div className="relative z-10 pt-3 border-t border-[var(--border)]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-[var(--muted)]">
                    <span className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0" />
                        <span>Vouchers are single-use and credit your wallet immediately upon redemption.</span>
                    </span>
                    <span className="text-[var(--muted)]/70 hidden sm:inline font-medium">
                        Case-insensitive
                    </span>
                </div>
            </motion.div>
        </div>
    );
}