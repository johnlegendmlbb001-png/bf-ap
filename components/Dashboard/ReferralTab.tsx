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
    const [copiedShare, setCopiedShare] = useState(false);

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
            await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
            setCopiedShare(true);
            setTimeout(() => setCopiedShare(false), 2000);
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
        <div className="w-full max-w-4xl mx-auto space-y-4">
            {/* UNIFIED REFERRAL & REWARDS HUB (Single flat card) */}
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 space-y-4 shadow-xs"
            >
                {/* Header: Title + Total Referrals Badge */}
                <div className="flex items-center justify-between gap-2.5 pb-3 border-b border-[var(--border)]">
                    <h2 className="text-sm sm:text-base font-semibold text-foreground flex items-center gap-2">
                        <Gift className="text-accent" size={16} />
                        <span>Refer &amp; Earn</span>
                    </h2>

                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-accent/10 text-accent text-xs font-semibold shrink-0">
                        <Users size={12} />
                        <span>{userReferral?.referralCount || 0} Referrals</span>
                    </div>
                </div>

                {/* 2-Column Controls: Share Code & Redeem Code */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Column 1: Your Code */}
                    <div className="space-y-1.5">
                        <label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider block">
                            Your Code
                        </label>
                        <div className="flex items-center gap-2 bg-foreground/5 border border-foreground/10 rounded-xl p-1.5 pl-3">
                            <span className="text-sm font-mono font-semibold tracking-wider text-accent truncate">
                                {userReferral?.userId || "..."}
                            </span>
                            <div className="flex items-center gap-1 ml-auto shrink-0">
                                <CopyButton 
                                    text={userReferral?.userId || ""} 
                                    label="Copy" 
                                />
                                <button
                                    onClick={handleShare}
                                    className="px-2.5 py-1.5 rounded-lg bg-foreground/5 hover:bg-foreground/10 border border-foreground/10 text-foreground transition-all flex items-center gap-1 text-xs font-medium cursor-pointer"
                                    title="Share link"
                                >
                                    {copiedShare ? (
                                        <>
                                            <Check size={12} className="text-emerald-500" />
                                            <span>Copied!</span>
                                        </>
                                    ) : (
                                        <>
                                            <Share2 size={12} />
                                            <span>Share</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Column 2: Redeem Code */}
                    <div className="space-y-1.5">
                        <label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider block">
                            Redeem Code
                        </label>
                        {!userReferral?.referralUsed ? (
                            <div className="space-y-1.5">
                                <div className="flex items-center gap-1.5">
                                    <input
                                        type="text"
                                        placeholder="e.g. TK1001"
                                        value={referralCodeInput}
                                        onChange={(e) => setReferralCodeInput(e.target.value)}
                                        className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-foreground/5 border border-foreground/10 text-xs font-mono font-medium tracking-wide text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-accent uppercase transition-all"
                                    />
                                    <button
                                        onClick={handleRedeemReferral}
                                        disabled={referralLoading || !referralCodeInput.trim()}
                                        className="px-3.5 py-2 rounded-xl bg-accent text-accent-foreground text-xs font-semibold hover:opacity-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed shrink-0 cursor-pointer"
                                    >
                                        {referralLoading ? (
                                            <div className="w-3.5 h-3.5 border-2 border-current/20 border-t-current rounded-full animate-spin" />
                                        ) : (
                                            "Redeem"
                                        )}
                                    </button>
                                </div>
                                {referralMessage && (
                                    <p className={`text-xs font-medium px-1 flex items-center gap-1 ${referralSuccess ? "text-emerald-500" : "text-rose-500"}`}>
                                        {referralSuccess ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
                                        <span>{referralMessage}</span>
                                    </p>
                                )}
                            </div>
                        ) : (
                            <div className="flex items-center gap-2 h-[38px] px-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-medium">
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
                className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 space-y-3 shadow-xs"
            >
                <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
                    <h3 className="text-xs font-semibold text-foreground flex items-center gap-2">
                        <Users size={14} className="text-accent" />
                        <span>Referral Network</span>
                    </h3>
                    <button
                        onClick={fetchReferrals}
                        disabled={loadingList}
                        className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors cursor-pointer"
                        title="Refresh list"
                    >
                        <RotateCw size={12} className={loadingList ? "animate-spin text-accent" : ""} />
                    </button>
                </div>

                {loadingList && referrals.length === 0 ? (
                    <div className="flex justify-center py-6">
                        <div className="w-5 h-5 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : referrals.length === 0 ? (
                    <div className="text-center py-6 text-xs text-muted-foreground">
                        <Users size={18} className="mx-auto mb-1 opacity-30" />
                        <p className="font-medium text-foreground/80">No referrals yet</p>
                    </div>
                ) : (
                    <div className="space-y-2">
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
                                    className="p-1.5 rounded-lg bg-foreground/5 hover:bg-foreground/10 border border-foreground/10 text-muted-foreground hover:text-foreground disabled:opacity-30 transition-all"
                                    title="Previous Page"
                                >
                                    <ChevronLeft size={13} />
                                </button>
                                <span className="text-xs text-muted-foreground px-1">
                                    Page {page} of {totalPages}
                                </span>
                                <button
                                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                    disabled={page === totalPages}
                                    className="p-1.5 rounded-lg bg-foreground/5 hover:bg-foreground/10 border border-foreground/10 text-muted-foreground hover:text-foreground disabled:opacity-30 transition-all"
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