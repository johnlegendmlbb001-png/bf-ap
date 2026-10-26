"use client";

import { useState, useEffect } from "react";
import {
    Users,
    CheckCircle2,
    Gift,
    Share2,
    Check,
    ChevronLeft,
    ChevronRight,
    RotateCw,
    AlertCircle
} from "lucide-react";
import { motion } from "framer-motion";
import apiClient from "@/utils/apiClient";
import CopyButton from "@/components/UI/CopyButton";
import Spinner from "@/components/UI/Spinner";
import EmptyState from "@/components/UI/EmptyState";
import { useClipboard } from "@/hooks/useClipboard";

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
    const { copied: copiedShare, copy: copyShare } = useClipboard();

    const handleRedeemReferral = async () => {
        if (!referralCodeInput.trim()) return;
        setReferralLoading(true);
        setReferralMessage("");
        setReferralSuccess(false);

        try {
            const res = await apiClient.post("/api/wallet/redeem-referral", {
                referralCode: referralCodeInput.trim(),
            });
            const data = res.data;
            if (data.success) {
                setReferralSuccess(true);
                setReferralMessage(data.message || "Referral redeemed successfully!");
                setTimeout(() => window.location.reload(), 1500);
            } else {
                setReferralMessage(data.message || "Redeem failed");
            }
        } catch (error: any) {
            setReferralMessage(error.response?.data?.message || "Redeem failed. Please try again.");
        } finally {
            setReferralLoading(false);
        }
    };

    const handleShare = async () => {
        const code = userReferral?.userId || "";
        const shareText = `Join BlueBuff API with my referral code: ${code}`;
        const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/register?ref=${code}` : '';

        if (navigator.share) {
            try {
                await navigator.share({ title: 'Join BlueBuff', text: shareText, url: shareUrl });
            } catch {
                // dismissed
            }
        } else {
            copyShare(`${shareText}\n${shareUrl}`);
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
                setReferrals(data.data || []);
                setTotalPages(data.pagination?.totalPages || 1);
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
        <div className="w-full max-w-4xl mx-auto space-y-4 pb-14 md:pb-4">
            {/* UNIFIED REFERRAL & REWARDS HUB */}
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]/90 hover:border-[var(--accent)]/40 backdrop-blur-md p-4 sm:p-5 space-y-4 shadow-2xs group"
            >
                {/* Background Curvy Vector Art - Visible in both Dark and Light mode */}
                <svg
                    className="absolute right-0 bottom-0 top-0 h-full w-56 sm:w-80 pointer-events-none transition-opacity duration-300 opacity-15 dark:opacity-25 group-hover:opacity-25 dark:group-hover:opacity-35 text-[var(--accent)]"
                    viewBox="0 0 220 100"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <defs>
                        <linearGradient id="refer-card-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="currentColor" stopOpacity="0.4" />
                            <stop offset="100%" stopColor="currentColor" stopOpacity="0.05" />
                        </linearGradient>
                    </defs>
                    <path
                        d="M30 100C75 60 130 35 220 15"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeDasharray="4 4"
                    />
                    <path
                        d="M10 100C60 50 120 20 220 2"
                        stroke="currentColor"
                        strokeWidth="1.5"
                    />
                    <circle cx="185" cy="50" r="55" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" />
                    <circle cx="185" cy="50" r="35" stroke="currentColor" strokeWidth="1.2" />
                    <circle cx="185" cy="50" r="18" fill="url(#refer-card-grad)" />
                </svg>

                {/* Header: Title + Total Referrals Badge */}
                <div className="relative z-10 flex items-center justify-between gap-2.5 pb-3 border-b border-[var(--border)]/70">
                    <h2 className="text-sm sm:text-base font-bold text-foreground flex items-center gap-2">
                        <Gift className="text-accent" size={17} />
                        <span>Refer &amp; Earn</span>
                    </h2>

                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-accent/10 border border-accent/25 text-accent text-xs font-bold shrink-0">
                        <Users size={12} />
                        <span>{userReferral?.referralCount || 0} Referrals</span>
                    </div>
                </div>

                {/* 2-Column Controls: Share Code & Redeem Code */}
                <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Column 1: Your Code */}
                    <div className="space-y-1.5">
                        <label className="text-[10.5px] font-bold text-muted-foreground uppercase tracking-wider block">
                            Your Code
                        </label>
                        <div className="flex items-center justify-between gap-2 bg-[var(--background)] border border-[var(--border)] rounded-xl py-2 px-3 transition-colors">
                            <span className="text-sm font-mono font-bold tracking-wider text-accent select-all truncate">
                                {userReferral?.userId || "..."}
                            </span>
                            <div className="flex items-center gap-1 ml-auto shrink-0">
                                <CopyButton 
                                    text={userReferral?.userId || ""} 
                                    variant="icon"
                                    iconSize={13}
                                    title="Copy Code"
                                />
                                <button
                                    onClick={handleShare}
                                    className="p-1.5 rounded-lg text-muted-foreground hover:text-accent hover:bg-accent/10 active:scale-95 transition-all flex items-center justify-center shrink-0 cursor-pointer"
                                    title="Share link"
                                    aria-label="Share referral link"
                                >
                                    {copiedShare ? (
                                        <Check size={13} className="text-emerald-500" />
                                    ) : (
                                        <Share2 size={13} />
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Column 2: Redeem Code */}
                    <div className="space-y-1.5">
                        <label className="text-[10.5px] font-bold text-muted-foreground uppercase tracking-wider block">
                            Redeem Code
                        </label>
                        {!userReferral?.referralUsed ? (
                            <div className="space-y-1.5">
                                <div className="flex items-center gap-2">
                                    <input
                                        type="text"
                                        placeholder="e.g. TK1001"
                                        value={referralCodeInput}
                                        onChange={(e) => setReferralCodeInput(e.target.value)}
                                        className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs font-mono font-semibold tracking-wide text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-accent uppercase transition-all"
                                    />
                                    <button
                                        onClick={handleRedeemReferral}
                                        disabled={referralLoading || !referralCodeInput.trim()}
                                        className="px-4 py-2 rounded-xl bg-accent text-accent-foreground text-xs font-bold hover:brightness-110 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed shrink-0 cursor-pointer shadow-xs"
                                    >
                                        {referralLoading ? (
                                            <Spinner size="xs" color="white" />
                                        ) : (
                                            "Redeem"
                                        )}
                                    </button>
                                </div>
                                {referralMessage && (
                                    <p className={`text-xs font-semibold px-1 flex items-center gap-1 ${referralSuccess ? "text-emerald-500" : "text-rose-500"}`}>
                                        {referralSuccess ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
                                        <span>{referralMessage}</span>
                                    </p>
                                )}
                            </div>
                        ) : (
                            <div className="flex items-center gap-2 h-[38px] px-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-bold">
                                <CheckCircle2 size={14} />
                                <span>Code already redeemed</span>
                            </div>
                        )}
                    </div>
                </div>
            </motion.div>

            {/* NETWORK SECTION */}
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]/90 hover:border-[var(--accent)]/40 backdrop-blur-md p-4 sm:p-5 space-y-3 shadow-2xs group"
            >
                {/* Background Curvy Vector Art */}
                <svg
                    className="absolute right-0 bottom-0 top-0 h-full w-48 sm:w-72 pointer-events-none transition-opacity duration-300 opacity-15 dark:opacity-25 group-hover:opacity-25 dark:group-hover:opacity-35 text-[var(--accent)]"
                    viewBox="0 0 180 90"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path d="M20 90C55 55 95 30 180 15" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" />
                    <path d="M5 90C45 45 90 18 180 2" stroke="currentColor" strokeWidth="1.5" />
                    <circle cx="150" cy="45" r="42" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" />
                    <circle cx="150" cy="45" r="26" stroke="currentColor" strokeWidth="1.2" />
                </svg>

                <div className="relative z-10 flex items-center justify-between pb-2 border-b border-[var(--border)]/70">
                    <h3 className="text-xs sm:text-sm font-bold text-foreground flex items-center gap-2">
                        <Users size={15} className="text-accent" />
                        <span>Referral Network</span>
                    </h3>
                    <button
                        onClick={fetchReferrals}
                        disabled={loadingList}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-accent hover:bg-accent/10 border border-transparent hover:border-accent/20 transition-all cursor-pointer active:scale-90"
                        title="Refresh list"
                        aria-label="Refresh list"
                    >
                        <RotateCw size={13} className={loadingList ? "animate-spin text-accent" : ""} />
                    </button>
                </div>

                {loadingList && referrals.length === 0 ? (
                    <div className="flex justify-center py-6">
                        <Spinner size="md" color="accent" />
                    </div>
                ) : referrals.length === 0 ? (
                    <EmptyState
                        icon={<Users size={20} />}
                        title="No referrals yet"
                        description="Share your referral code to earn bonuses when friends make a top-up."
                        variant="simple"
                        size="sm"
                    />
                ) : (
                    <div className="relative z-10 space-y-2">
                        <div className="divide-y divide-[var(--border)]">
                            {referrals.map((ref) => (
                                <div key={ref._id} className="py-2.5 flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-8 h-8 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-xs font-semibold text-accent shrink-0">
                                            {ref.name?.[0]?.toUpperCase() || "U"}
                                        </div>
                                        <div>
                                            <p className="font-medium text-xs text-foreground leading-none">{ref.name || "Unknown User"}</p>
                                            <p className="text-[10px] text-muted-foreground font-mono mt-0.5">{ref.userId}</p>
                                        </div>
                                    </div>
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                                        Active
                                    </span>
                                </div>
                            ))}
                        </div>

                        {totalPages > 1 && (
                            <div className="flex justify-center items-center gap-2 pt-2 border-t border-[var(--border)]">
                                <button
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                    className="p-1.5 rounded-lg bg-foreground/5 hover:bg-foreground/10 border border-foreground/10 text-muted-foreground hover:text-foreground disabled:opacity-30 transition-all cursor-pointer"
                                    title="Previous Page"
                                >
                                    <ChevronLeft size={13} />
                                </button>
                                <span className="text-xs text-muted-foreground px-1 font-mono">
                                    Page {page} of {totalPages}
                                </span>
                                <button
                                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                    disabled={page === totalPages}
                                    className="p-1.5 rounded-lg bg-foreground/5 hover:bg-foreground/10 border border-foreground/10 text-muted-foreground hover:text-foreground disabled:opacity-30 transition-all cursor-pointer"
                                    title="Next Page"
                                >
                                    <ChevronRight size={13} />
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </motion.div>
        </div>
    );
}