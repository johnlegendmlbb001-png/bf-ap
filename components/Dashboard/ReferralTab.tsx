"use client";

import { useState, useEffect } from "react";
import {
    FiUsers,
    FiCheckCircle,
    FiLoader,
    FiGift,
    FiShare2,
    FiDownload,
    FiActivity,
} from "react-icons/fi";
import { motion } from "framer-motion";
import apiClient from "@/utils/apiClient";
import CopyButton from "@/components/UI/CopyButton";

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
        <div className="w-full max-w-5xl mx-auto space-y-4">
            {/* OVERVIEW STATS */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 sm:p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex items-center justify-between shadow-sm"
            >
                <div className="space-y-0.5">
                    <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--accent)]">
                        Total Referrals
                    </p>
                    <div className="flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-black italic tracking-tighter uppercase text-[var(--foreground)]">
                            {userReferral?.referralCount || 0}
                        </span>
                        <span className="text-[10px] font-bold text-[var(--muted)]/60 uppercase tracking-widest">
                            Users Joined
                        </span>
                    </div>
                </div>

                <div className="w-9 h-9 rounded-xl bg-[var(--accent)]/10 border border-[var(--accent)]/20 flex items-center justify-center text-[var(--accent)] shrink-0">
                    <FiActivity size={18} />
                </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* SHARE YOUR CODE CARD */}
                <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.08 }}
                    className="p-4 sm:p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-3.5 shadow-sm flex flex-col justify-between"
                >
                    <div className="space-y-3">
                        <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center">
                                <FiShare2 size={12} />
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--accent)]">
                                Your Referral Code
                            </span>
                        </div>

                        <div className="w-full p-2.5 sm:p-3 rounded-xl border border-[var(--border)] bg-[var(--background)] flex items-center justify-between gap-2.5">
                            <code className="text-base sm:text-lg font-mono font-black tracking-widest text-[var(--accent)] truncate px-1">
                                {userReferral?.userId || "..."}
                            </code>
                            <div className="flex items-center gap-1.5 shrink-0">
                                <CopyButton 
                                    text={userReferral?.userId || ""} 
                                    label="Copy" 
                                />
                                <button
                                    onClick={() => {
                                        const shareText = `Join BlueBuff API with my referral code: ${userReferral?.userId}`;
                                        if (navigator.share) {
                                            navigator.share({ title: 'Join BlueBuff', text: shareText });
                                        } else {
                                            navigator.clipboard.writeText(shareText);
                                            alert("Copied share link!");
                                        }
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-[var(--card)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] transition-all flex items-center gap-1 text-[10px] font-black uppercase tracking-wider"
                                    title="Share"
                                >
                                    <FiShare2 size={12} />
                                    <span>Share</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 rounded-xl bg-[var(--accent)]/5 border border-[var(--accent)]/15">
                        <div className="p-2 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] shrink-0">
                            <FiGift size={15} />
                        </div>
                        <div>
                            <span className="text-[10px] font-black uppercase tracking-wider text-[var(--foreground)] block">Invite Friends &amp; Earn</span>
                            <span className="text-[9px] font-medium text-[var(--muted)]">Share your code with friends to earn bonus rewards on every topup.</span>
                        </div>
                    </div>
                </motion.div>

                {/* REDEEM CODE CARD */}
                <motion.div
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.12 }}
                    className="p-4 sm:p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-3.5 shadow-sm flex flex-col justify-between"
                >
                    <div className="space-y-3">
                        <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center">
                                <FiDownload size={12} />
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--accent)]">
                                Redeem Friend's Code
                            </span>
                        </div>

                        {!userReferral?.referralUsed ? (
                            <div className="space-y-2.5">
                                <input
                                    type="text"
                                    placeholder="Enter referral code..."
                                    value={referralCodeInput}
                                    onChange={(e) => setReferralCodeInput(e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] text-xs font-mono font-bold tracking-widest text-[var(--foreground)] placeholder:text-[var(--muted)]/50 outline-none focus:border-[var(--accent)] uppercase transition-all"
                                />
                                {referralMessage && (
                                    <p className={`text-[9px] font-black uppercase tracking-wider px-1 ${referralSuccess ? "text-emerald-500" : "text-rose-500"}`}>
                                        {referralMessage}
                                    </p>
                                )}
                                <button
                                    onClick={handleRedeemReferral}
                                    disabled={referralLoading || !referralCodeInput.trim()}
                                    className="w-full py-2.5 rounded-xl font-black uppercase tracking-widest text-xs text-white overflow-hidden transition-all active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm"
                                    style={{
                                        background: "linear-gradient(135deg, #c084fc 0%, #a855f7 50%, #7c3aed 100%)",
                                        boxShadow: referralCodeInput.trim() && !referralLoading ? "0 4px 16px rgba(168,85,247,0.25)" : "none"
                                    }}
                                >
                                    {referralLoading ? <FiLoader className="animate-spin text-white" size={14} /> : "Redeem Code Now"}
                                </button>
                            </div>
                        ) : (
                            <div className="w-full p-3.5 rounded-xl border border-dashed border-emerald-500/30 bg-emerald-500/10 flex items-center justify-center gap-2 text-emerald-500">
                                <FiCheckCircle size={16} />
                                <span className="text-[11px] font-black uppercase tracking-wider">Referral Code Already Redeemed</span>
                            </div>
                        )}
                    </div>

                    <p className="text-[9px] font-semibold text-[var(--muted)]/70 uppercase tracking-wider flex items-center gap-1">
                        <span>&#x1F4A1;</span> Referral codes can only be redeemed within 24 hours of joining.
                    </p>
                </motion.div>
            </div>

            {/* MY NETWORK LIST */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.16 }}
                className="p-4 sm:p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-3.5 shadow-sm"
            >
                <div className="flex items-center justify-between pb-1 border-b border-[var(--border)]/50">
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center">
                            <FiUsers size={12} />
                        </div>
                        <h3 className="text-xs font-black tracking-wider text-[var(--foreground)] uppercase">
                            My Referral Network
                        </h3>
                    </div>
                    <button
                        onClick={fetchReferrals}
                        className="px-2.5 py-1 rounded-lg bg-[var(--background)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] transition-all flex items-center gap-1 text-[9px] font-black uppercase tracking-wider"
                        title="Refresh List"
                    >
                        <FiLoader size={11} className={loadingList ? "animate-spin text-[var(--accent)]" : ""} />
                        <span>Refresh</span>
                    </button>
                </div>

                {loadingList && referrals.length === 0 ? (
                    <div className="flex justify-center py-6">
                        <FiLoader className="animate-spin text-[var(--accent)]" size={18} />
                    </div>
                ) : referrals.length === 0 ? (
                    <div className="text-center py-6 text-[10px] uppercase font-bold tracking-widest text-[var(--muted)]/60 bg-[var(--background)] rounded-xl border border-dashed border-[var(--border)]">
                        No users have joined using your referral code yet.
                    </div>
                ) : (
                    <div className="space-y-2.5">
                        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
                            <table className="w-full text-left border-collapse text-xs">
                                <thead className="bg-[var(--foreground)]/[0.03] text-[9px] font-black uppercase tracking-[0.15em] text-[var(--muted)] border-b border-[var(--border)]">
                                    <tr>
                                        <th className="px-4 py-2.5">User</th>
                                        <th className="px-4 py-2.5 text-right">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[var(--border)] text-[var(--foreground)]">
                                    {referrals.map((ref) => (
                                        <tr key={ref._id} className="hover:bg-[var(--foreground)]/[0.02] transition-colors">
                                            <td className="px-4 py-2.5">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="w-7 h-7 rounded-lg bg-[var(--accent)]/15 border border-[var(--accent)]/30 flex items-center justify-center text-xs font-black text-[var(--accent)] shrink-0">
                                                        {ref.name?.[0]?.toUpperCase() || "U"}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold uppercase text-[11px] leading-none">{ref.name || "Unknown User"}</p>
                                                        <p className="text-[9px] text-[var(--muted)] font-mono mt-0.5">{ref.userId}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-2.5 text-right">
                                                <span className="inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-emerald-500/10 border border-emerald-500/20 text-emerald-500">
                                                    Active
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {totalPages > 1 && (
                            <div className="flex justify-center items-center gap-3 pt-1">
                                <button
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                    className="px-2.5 py-1 rounded-lg bg-[var(--background)] border border-[var(--border)] text-[9px] font-black uppercase tracking-wider text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-30 transition-all"
                                >
                                    Previous
                                </button>
                                <span className="text-[9px] font-black text-[var(--muted)]">
                                    Page {page} of {totalPages}
                                </span>
                                <button
                                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                    disabled={page === totalPages}
                                    className="px-2.5 py-1 rounded-lg bg-[var(--background)] border border-[var(--border)] text-[9px] font-black uppercase tracking-wider text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-30 transition-all"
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