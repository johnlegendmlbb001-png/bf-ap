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
            setStatus({ type: 'error', message: "Code didn't work. Try again." });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-4xl mx-auto space-y-6 py-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 items-stretch">
                {/* LEFT: FORM SIDE */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="p-5 sm:p-6 rounded-2xl bg-[var(--card)]/40 border border-white/10 backdrop-blur-xl shadow-xl relative overflow-hidden flex flex-col justify-between space-y-4"
                >
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 mb-1">
                            <div className="w-8 h-8 rounded-xl bg-[var(--accent)]/15 border border-[var(--accent)]/30 flex items-center justify-center text-[var(--accent)]">
                                <FiGift size={16} />
                            </div>
                            <div>
                                <span className="text-[9px] font-black uppercase tracking-[0.25em] text-[var(--accent)] block">Redeem Voucher</span>
                                <span className="text-xs font-bold text-[var(--muted)]">Add instant funds to your wallet</span>
                            </div>
                        </div>

                        <form onSubmit={handleRedeem} className="space-y-4 pt-2">
                            <div className="space-y-1.5">
                                <label className="text-[9px] uppercase tracking-widest font-black text-[var(--muted)]/70 ml-1">Enter Code</label>
                                <input
                                    type="text"
                                    value={code}
                                    onChange={(e) => {
                                        setCode(e.target.value.toUpperCase());
                                        if (status.type) setStatus({ type: null, message: "" });
                                    }}
                                    placeholder="TK-XXXX-XXXX"
                                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-base font-black tracking-widest text-[var(--foreground)] placeholder:text-[var(--muted)]/30 focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 outline-none transition-all"
                                    autoFocus
                                    disabled={loading}
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading || !code.trim()}
                                className="w-full h-11 rounded-xl bg-[var(--accent)] text-black font-black uppercase tracking-wider text-xs shadow-lg shadow-[var(--accent)]/20 hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-30"
                            >
                                {loading ? (
                                    <FiLoader className="animate-spin text-black" size={16} />
                                ) : (
                                    <>
                                        <span>Use Code Now</span>
                                        <FiArrowRight size={14} className="text-black" />
                                    </>
                                )}
                            </button>
                        </form>
                    </div>

                    <AnimatePresence mode="wait">
                        {status.type && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className={`p-3 rounded-xl border flex items-center gap-2.5 shadow-sm mt-2 ${status.type === 'success'
                                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                                    : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                                    }`}
                            >
                                {status.type === 'success' ? <FiCheckCircle size={16} /> : <FiXCircle size={16} />}
                                <span className="text-[10px] font-black uppercase tracking-widest">{status.message}</span>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>

                {/* RIGHT: STEPS SIDE */}
                <motion.div
                    initial={{ opacity: 0, x: 15 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.25 }}
                    className="flex flex-col justify-between space-y-4"
                >
                    <div className="p-5 sm:p-6 rounded-2xl bg-[var(--card)]/40 border border-white/10 backdrop-blur-xl space-y-4 shadow-xl relative overflow-hidden flex-1 flex flex-col justify-between">
                        <div>
                            <h3 className="text-[9px] font-black uppercase tracking-[0.3em] text-[var(--accent)] mb-3">How It Works</h3>

                            <div className="space-y-4 pt-1">
                                <div className="flex items-start gap-3.5">
                                    <div className="w-8 h-8 rounded-xl bg-[var(--accent)]/10 border border-[var(--accent)]/20 flex items-center justify-center text-[11px] font-black text-[var(--accent)] shrink-0">1</div>
                                    <div>
                                        <p className="text-[11px] font-black uppercase tracking-tight text-[var(--foreground)]">Enter Code</p>
                                        <p className="text-[10px] text-[var(--muted)] mt-0.5 tracking-wide leading-relaxed font-semibold">Type or paste your voucher code into the input box.</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3.5">
                                    <div className="w-8 h-8 rounded-xl bg-[var(--accent)]/10 border border-[var(--accent)]/20 flex items-center justify-center text-[11px] font-black text-[var(--accent)] shrink-0">2</div>
                                    <div>
                                        <p className="text-[11px] font-black uppercase tracking-tight text-[var(--foreground)]">Get Balance</p>
                                        <p className="text-[10px] text-[var(--muted)] mt-0.5 tracking-wide leading-relaxed font-semibold">Click Use Code Now to add balance to your account.</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3.5">
                                    <div className="w-8 h-8 rounded-xl bg-[var(--accent)]/10 border border-[var(--accent)]/20 flex items-center justify-center text-[11px] font-black text-[var(--accent)] shrink-0">3</div>
                                    <div>
                                        <p className="text-[11px] font-black uppercase tracking-tight text-[var(--foreground)]">Use Instantly</p>
                                        <p className="text-[10px] text-[var(--muted)] mt-0.5 tracking-wide leading-relaxed font-semibold">Your wallet balance updates immediately after redemption.</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="px-4 py-3 rounded-xl bg-[var(--accent)]/10 border border-[var(--accent)]/20 flex items-center gap-2.5 text-[var(--accent)] mt-4">
                            <FiShield size={14} className="shrink-0" />
                            <p className="text-[9px] font-black uppercase tracking-[0.2em]">100% Safe & Instant Wallet Credit</p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
