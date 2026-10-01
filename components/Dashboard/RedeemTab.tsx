"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Gift,
    Ticket,
    CheckCircle2,
    AlertCircle,
    ArrowRight,
    ShieldCheck,
    RotateCw,
    X
} from "lucide-react";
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
            {/* UNIFIED REDEEM CARD (Flat, single surface) */}
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-6 space-y-5 shadow-xs"
            >
                {/* Header Strip */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-accent/10 border border-accent/20 text-accent flex items-center justify-center shrink-0">
                            <Gift size={18} />
                        </div>
                        <div>
                            <h2 className="text-sm sm:text-base font-semibold text-foreground flex items-center gap-2">
                                <span>Redeem Voucher</span>
                                <span className="text-[11px] font-normal text-muted-foreground hidden sm:inline">•</span>
                                <span className="text-xs font-normal text-muted-foreground hidden sm:inline">Add instant wallet credit</span>
                            </h2>
                            <p className="text-xs text-muted-foreground mt-0.5 sm:hidden">
                                Add instant funds to your wallet with a voucher code.
                            </p>
                        </div>
                    </div>

                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-semibold self-start sm:self-auto shrink-0">
                        <ShieldCheck size={13} />
                        <span>Instant Credit</span>
                    </div>
                </div>

                {/* Redeem Form */}
                <form onSubmit={handleRedeem} className="space-y-3">
                    <label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider block">
                        Enter Voucher Code
                    </label>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <div className="relative flex-1">
                            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-foreground">
                                <Ticket size={16} />
                            </div>
                            <input
                                type="text"
                                value={code}
                                onChange={(e) => {
                                    setCode(e.target.value.toUpperCase());
                                    if (status.type) setStatus({ type: null, message: "" });
                                }}
                                placeholder="e.g. TK-XXXX-XXXX"
                                className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-foreground/5 border border-foreground/10 text-sm font-mono font-semibold tracking-wider text-foreground placeholder:text-muted-foreground/40 placeholder:font-normal placeholder:tracking-normal focus:border-accent outline-none transition-all uppercase"
                                autoFocus
                                disabled={loading}
                            />
                            {code && !loading && (
                                <button
                                    type="button"
                                    onClick={() => setCode("")}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-muted-foreground hover:text-foreground transition-colors"
                                >
                                    <X size={14} />
                                </button>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={loading || !code.trim()}
                            className="px-5 py-2.5 rounded-xl bg-accent text-accent-foreground text-xs font-semibold hover:opacity-95 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 shrink-0 shadow-xs"
                        >
                            {loading ? (
                                <>
                                    <RotateCw size={14} className="animate-spin" />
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
                <div className="pt-3 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                        <span>Vouchers are single-use and credit your wallet immediately upon redemption.</span>
                    </span>
                    <span className="text-muted-foreground/60 hidden sm:inline">
                        Codes are case-insensitive
                    </span>
                </div>
            </motion.div>
        </div>
    );
}