"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiGift, FiLoader, FiCheckCircle, FiXCircle, FiArrowRight, FiShield } from "react-icons/fi";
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
        if (!code.trim()) return;

        setLoading(true);
        setStatus({ type: null, message: "" });

        try {
            const res = await apiClient.post("/api/user/redeem", { code: code.trim() });
            const data = res.data;

            if (data.success) {
                setStatus({ type: 'success', message: data.message });
                setCode("");
                setWalletBalance(data.newBalance);
                window.dispatchEvent(new Event("walletUpdated"));
            } else {
                setStatus({ type: 'error', message: data.message });
            }
        } catch (err) {
            setStatus({ type: 'error', message: "Code didn't work. Please check and try again." });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-5xl mx-auto space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                {/* LEFT: FORM SIDE */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 sm:p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] shadow-sm flex flex-col justify-between space-y-4"
                >
                    <div className="space-y-3.5">
                        <div className="flex items-center gap-2 pb-1 border-b border-[var(--border)]/50">
                            <div className="w-7 h-7 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center">
                                <FiGift size={14} />
                            </div>
                            <div>
                                <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--accent)] block">Redeem Voucher</span>
                                <span className="text-xs font-bold text-[var(--muted)]">Add instant funds to your wallet</span>
                            </div>
                        </div>

                        <form onSubmit={handleRedeem} className="space-y-3 pt-1">
                            <div className="space-y-1">
                                <label className="text-[9px] uppercase tracking-wider font-bold text-[var(--muted)] block">Voucher Code *</label>
                                <input
                                    type="text"
                                    value={code}
                                    onChange={(e) => {
                                        setCode(e.target.value.toUpperCase());
                                        if (status.type) setStatus({ type: null, message: "" });
                                    }}
                                    placeholder="TK-XXXX-XXXX"
                                    className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-sm font-mono font-black tracking-widest text-[var(--foreground)] placeholder:text-[var(--muted)]/40 focus:border-[var(--accent)] outline-none transition-all"
                                    autoFocus
                                    disabled={loading}
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading || !code.trim()}
                                className="w-full py-2.5 rounded-xl font-black uppercase tracking-widest text-xs text-white overflow-hidden transition-all active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm"
                                style={{
                                    background: "linear-gradient(135deg, #c084fc 0%, #a855f7 50%, #7c3aed 100%)",
                                    boxShadow: code.trim() && !loading ? "0 4px 16px rgba(168,85,247,0.25)" : "none"
                                }}
                            >
                                {loading ? (
                                    <FiLoader className="animate-spin text-white" size={14} />
                                ) : (
                                    <>
                                        <span>Use Code Now</span>
                                        <FiArrowRight size={13} className="text-white" />
                                    </>
                                )}
                            </button>
                        </form>
                    </div>

                    <AnimatePresence mode="wait">
                        {status.type && (
                            <motion.div
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className={`p-3 rounded-xl border flex items-center gap-2 text-xs font-bold ${
                                    status.type === 'success'
                                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
                                        : 'bg-rose-500/10 border-rose-500/20 text-rose-500'
                                }`}
                            >
                                {status.type === 'success' ? <FiCheckCircle size={15} className="shrink-0" /> : <FiXCircle size={15} className="shrink-0" />}
                                <span>{status.message}</span>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>

                {/* RIGHT: STEPS SIDE */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.08 }}
                    className="p-4 sm:p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-3.5 shadow-sm flex flex-col justify-between"
                >
                    <div>
                        <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--accent)] pb-1 border-b border-[var(--border)]/50 mb-3">
                            How It Works
                        </h3>

                        <div className="space-y-3 pt-0.5">
                            <div className="flex items-start gap-3">
                                <div className="w-6 h-6 rounded-lg bg-[var(--accent)]/10 border border-[var(--accent)]/20 flex items-center justify-center text-[10px] font-black text-[var(--accent)] shrink-0">1</div>
                                <div>
                                    <p className="text-[11px] font-black uppercase tracking-tight text-[var(--foreground)]">Enter Code</p>
                                    <p className="text-[10px] text-[var(--muted)] mt-0.5 leading-relaxed font-medium">Type or paste your voucher code into the input box.</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="w-6 h-6 rounded-lg bg-[var(--accent)]/10 border border-[var(--accent)]/20 flex items-center justify-center text-[10px] font-black text-[var(--accent)] shrink-0">2</div>
                                <div>
                                    <p className="text-[11px] font-black uppercase tracking-tight text-[var(--foreground)]">Get Balance</p>
                                    <p className="text-[10px] text-[var(--muted)] mt-0.5 leading-relaxed font-medium">Click Use Code Now to add balance to your account.</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="w-6 h-6 rounded-lg bg-[var(--accent)]/10 border border-[var(--accent)]/20 flex items-center justify-center text-[10px] font-black text-[var(--accent)] shrink-0">3</div>
                                <div>
                                    <p className="text-[11px] font-black uppercase tracking-tight text-[var(--foreground)]">Use Instantly</p>
                                    <p className="text-[10px] text-[var(--muted)] mt-0.5 leading-relaxed font-medium">Your wallet balance updates immediately after redemption.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="px-3.5 py-2.5 rounded-xl bg-[var(--accent)]/5 border border-[var(--accent)]/15 flex items-center gap-2 text-[var(--accent)] mt-2">
                        <FiShield size={13} className="shrink-0" />
                        <p className="text-[9px] font-black uppercase tracking-wider">100% Safe &amp; Instant Wallet Credit</p>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}