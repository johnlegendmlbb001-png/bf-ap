"use client";

import { useState, useEffect } from "react";
import {
    FiUsers,
    FiCopy,
    FiCheckCircle,
    FiLoader,
    FiGift,
    FiShare2,
    FiDownload,
    FiActivity,
    FiZap
} from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import apiClient from "@/utils/apiClient";

interface ReferralTabProps {
    userReferral?: {
        userId: string;
        referralUsed: boolean;
        referralCount: number;
    };
}

export default function ReferralTab({
    userReferral,
}: ReferralTabProps) {
    const [referralCodeInput, setReferralCodeInput] = useState("");
    const [referralLoading, setReferralLoading] = useState(false);
    const [referralMessage, setReferralMessage] = useState("");
    const [referralSuccess, setReferralSuccess] = useState(false);
    const [copied, setCopied] = useState(false);

    const handleCopyCode = () => {
        if (userReferral?.userId) {
            navigator.clipboard.writeText(userReferral.userId);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const handleRedeemReferral = async () => {
        if (!referralCodeInput.trim()) return;
        setReferralLoading(true);
        setReferralMessage("");
        setReferralSuccess(false);

        try {
            const res = await apiClient.post("/api/wallet/redeem-referral", {
                referralCode: referralCodeInput,
            });
            const data = res.data;
            if (data.success) {
                setReferralSuccess(true);
                setReferralMessage(data.message);
                setTimeout(() => window.location.reload(), 1500);
            } else {
                setReferralMessage(data.message);
            }
        } catch (error) {
            setReferralMessage("Redeem failed.");
        } finally {
            setReferralLoading(false);
        }
    };

    const [referrals, setReferrals] = useState<any[]>([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loadingList, setLoadingList] = useState(true);

    const fetchReferrals = async () => {
        try {
            setLoadingList(true);
            const res = await apiClient.get(`/api/wallet/referrals?page=${page}&limit=5`);
            const data = res.data;
            if (data.success) {
                setReferrals(data.data);
                setTotalPages(data.pagination.totalPages);
            }
        } catch (error) {
            console.error("Failed to fetch referrals", error);
        } finally {
            setLoadingList(false);
        }
    };

    useEffect(() => {
        fetchReferrals();
    }, [page]);

    return (
        <div className="w-full max-w-4xl mx-auto space-y-6 py-2">
            {/* OVERVIEW STATS */}
            <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative p-5 sm:p-6 rounded-2xl bg-[var(--card)]/40 border border-white/10 backdrop-blur-xl flex items-center justify-between overflow-hidden shadow-xl"
            >
                <div className="relative z-10 space-y-1">
                    <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--accent)]">
                        Total Referrals
                    </p>
                    <div className="flex items-baseline gap-2">
                        <span className="text-3xl sm:text-4xl font-[1000] tracking-tighter uppercase text-[var(--foreground)]">
                            {userReferral?.referralCount || 0}
                        </span>
                        <span className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-wider">
                            Users Joined
                        </span>
                    </div>
                </div>

                <div className="w-12 h-12 rounded-2xl bg-[var(--accent)]/10 border border-[var(--accent)]/30 flex items-center justify-center text-[var(--accent)] shadow-[0_0_20px_rgba(var(--accent-rgb),0.15)] shrink-0">
                    <FiActivity size={22} />
                </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                {/* SHARE YOUR CODE CARD */}
                <motion.div
                    initial={{ opacity: 0, x: -15 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 }}
                    className="p-5 sm:p-6 rounded-2xl bg-[var(--card)]/40 border border-white/10 backdrop-blur-xl space-y-4 shadow-xl flex flex-col justify-between"
                >
                    <div className="space-y-3">
                        <div className="flex items-center gap-2">
                            <FiShare2 className="text-[var(--accent)]" size={14} />
                            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--accent)]">
                                Your Referral Code
                            </span>
                        </div>

                        <div className="w-full p-3 sm:p-3.5 rounded-xl border border-white/10 bg-black/40 flex items-center justify-between gap-3 shadow-inner">
                            <code className="text-lg sm:text-xl font-mono font-black tracking-widest text-[var(--foreground)] truncate">
                                {userReferral?.userId || "..."}
                            </code>
                            <div className="flex items-center gap-2 shrink-0">
                                <button
                                    onClick={handleCopyCode}
                                    className="p-2 sm:px-3 sm:py-2 rounded-lg bg-[var(--accent)]/15 border border-[var(--accent)]/30 text-[var(--accent)] hover:bg-[var(--accent)] hover:text-black transition-all flex items-center gap-1.5 text-xs font-black"
                                    title="Copy Code"
                                >
                                    {copied ? <FiCheckCircle size={14} /> : <FiCopy size={14} />}
                                    <span className="hidden sm:inline text-[10px] uppercase tracking-wider">{copied ? "Copied" : "Copy"}</span>
                                </button>
                                <button
                                    onClick={() => {
                                        const shareText = `Join mlbbtopup.in\nCode: ${userReferral?.userId}`;
                                        if (navigator.share) {
                                            navigator.share({ title: 'Join now', text: shareText });
                                        } else {
                                            navigator.clipboard.writeText(shareText);
                                            alert("Copied share link!");
                                        }
                                    }}
                                    className="p-2 sm:px-3 sm:py-2 rounded-lg bg-white/5 border border-white/10 text-[var(--muted)] hover:text-[var(--foreground)] transition-all flex items-center gap-1.5 text-xs font-black"
                                    title="Share"
                                >
                                    <FiShare2 size={14} />
                                    <span className="hidden sm:inline text-[10px] uppercase tracking-wider">Share</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 rounded-xl bg-[var(--accent)]/10 border border-[var(--accent)]/20 mt-2">
                        <div className="p-2 rounded-lg bg-[var(--accent)]/20 text-[var(--accent)] shrink-0">
                            <FiGift size={16} />
                        </div>
                        <div>
                            <span className="text-[10px] font-black uppercase tracking-wider text-[var(--foreground)] block">Invite Friends & Earn</span>
                            <span className="text-[9px] font-semibold text-[var(--muted)]">Share your code with friends to earn bonus rewards.</span>
                        </div>
                    </div>
                </motion.div>

                {/* REDEEM CODE CARD */}
                <motion.div
                    initial={{ opacity: 0, x: 15 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="p-5 sm:p-6 rounded-2xl bg-[var(--card)]/40 border border-white/10 backdrop-blur-xl space-y-4 shadow-xl flex flex-col justify-between"
                >
                    <div className="space-y-3">
                        <div className="flex items-center gap-2">
                            <FiDownload className="text-[var(--accent)]" size={14} />
                            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--accent)]">
                                Redeem Friend's Code
                            </span>
                        </div>

                        {!userReferral?.referralUsed ? (
                            <div className="space-y-3">
                                <input
                                    type="text"
                                    placeholder="ENTER REFERRAL CODE"
                                    value={referralCodeInput}
                                    onChange={(e) => setReferralCodeInput(e.target.value)}
                                    className="w-full p-3 rounded-xl border border-white/10 bg-black/40 text-sm font-black tracking-widest text-[var(--foreground)] placeholder:text-[var(--muted)]/30 outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 transition-all uppercase"
                                />
                                {referralMessage && (
                                    <p className={`text-[10px] font-black uppercase tracking-wider px-1 ${referralSuccess ? "text-emerald-400" : "text-rose-400"}`}>
                                        {referralMessage}
                                    </p>
                                )}
                                <button
                                    onClick={handleRedeemReferral}
                                    disabled={referralLoading || !referralCodeInput.trim()}
                                    className="w-full h-11 rounded-xl bg-[var(--accent)] text-black font-black uppercase tracking-wider text-xs shadow-lg shadow-[var(--accent)]/20 hover:brightness-110 active:scale-95 disabled:opacity-30 transition-all flex items-center justify-center gap-2"
                                >
                                    {referralLoading ? <FiLoader className="animate-spin text-black" size={16} /> : "Redeem Code Now"}
                                </button>
                            </div>
                        ) : (
                            <div className="w-full p-4 rounded-xl border border-dashed border-emerald-500/30 bg-emerald-500/10 flex items-center justify-center gap-2 text-emerald-400">
                                <FiCheckCircle size={18} />
                                <span className="text-xs font-black uppercase tracking-wider">Referral Code Already Redeemed</span>
                            </div>
                        )}
                    </div>

                    <p className="text-[9px] font-semibold text-[var(--muted)]/60 uppercase tracking-wider">
                        💡 Referral codes can be redeemed within 24 hours of joining.
                    </p>
                </motion.div>
            </div>

            {/* MY NETWORK LIST */}
            <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="p-5 sm:p-6 rounded-2xl bg-[var(--card)]/40 border border-white/10 backdrop-blur-xl space-y-4 shadow-xl"
            >
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <FiUsers className="text-[var(--accent)]" size={16} />
                        <h3 className="text-xs sm:text-sm font-black tracking-wider text-[var(--foreground)] uppercase">
                            My Referral Network
                        </h3>
                    </div>
                    <button
                        onClick={fetchReferrals}
                        className="p-2 rounded-lg bg-white/5 border border-white/10 text-[var(--muted)] hover:text-[var(--accent)] transition-all flex items-center gap-1 text-[10px] font-black uppercase"
                        title="Refresh List"
                    >
                        <FiLoader size={12} className={loadingList ? "animate-spin text-[var(--accent)]" : ""} />
                        <span className="hidden sm:inline">Refresh</span>
                    </button>
                </div>

                {loadingList && referrals.length === 0 ? (
                    <div className="flex justify-center py-8">
                        <FiLoader className="animate-spin text-[var(--accent)]" size={20} />
                    </div>
                ) : referrals.length === 0 ? (
                    <div className="text-center py-8 text-xs uppercase font-black tracking-widest text-[var(--muted)]/40 italic bg-black/20 rounded-xl border border-dashed border-white/5">
                        No users have joined using your referral code yet.
                    </div>
                ) : (
                    <div className="space-y-3">
                        <div className="rounded-xl border border-white/10 bg-black/40 overflow-x-auto">
                            <table className="w-full text-left border-collapse min-w-[320px]">
                                <thead className="bg-white/5 text-[9px] font-black uppercase tracking-[0.2em] text-[var(--muted)] border-b border-white/10">
                                    <tr>
                                        <th className="px-4 py-3">User</th>
                                        <th className="px-4 py-3 text-right">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5 text-xs text-[var(--foreground)]">
                                    {referrals.map((ref) => (
                                        <tr key={ref._id} className="hover:bg-white/[0.02] transition-colors">
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-xl bg-[var(--accent)]/15 border border-[var(--accent)]/30 flex items-center justify-center text-xs font-black text-[var(--accent)] shrink-0">
                                                        {ref.name?.[0]?.toUpperCase() || "U"}
                                                    </div>
                                                    <div>
                                                        <p className="font-black uppercase leading-none">{ref.name || "Unknown User"}</p>
                                                        <p className="text-[9px] text-[var(--muted)] font-mono mt-1">{ref.userId}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-black uppercase tracking-wider text-emerald-400">
                                                    Active
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {totalPages > 1 && (
                            <div className="flex justify-center items-center gap-4 pt-2">
                                <button
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                    className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-wider text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-20 transition-all"
                                >
                                    Previous
                                </button>
                                <span className="text-[10px] font-black text-[var(--muted)]">
                                    Page {page} of {totalPages}
                                </span>
                                <button
                                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                    disabled={page === totalPages}
                                    className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-wider text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-20 transition-all"
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </motion.div>
        </div>
    );
}
