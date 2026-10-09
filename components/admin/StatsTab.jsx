"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import {
    Wallet,
    DollarSign,
    Users,
    ArrowDownLeft,
    ArrowUpRight,
    RefreshCcw,
    X,
    CheckCircle2,
    XCircle,
    Clock,
    Plus,
    Minus,
    Mail,
    FileText,
    ChevronDown,
    AlertCircle,
    Loader2,
    SlidersHorizontal,
    RotateCcw,
    ChevronRight,
    Eye
} from "lucide-react";
import { formatPrice, getUsdRate } from "@/utils/currency";
import { formatDate, formatTime } from "@/utils/dateTime";
import apiClient from "@/utils/apiClient";
import CopyButton from "@/components/UI/CopyButton";
import AdminPagination from "@/components/admin/common/AdminPagination";
import AdminSearchInput from "@/components/admin/common/AdminSearchInput";

export default function StatsTab() {
    // Top summary stats state
    const [statsLoading, setStatsLoading] = useState(true);
    const [stats, setStats] = useState({
        totalBalance: 0,
        activeWallets: 0,
        deposits: { day: 0, week: 0, month: 0 },
        usage: { day: 0, week: 0, month: 0 }
    });

    // Active sub-tab
    const [activeTab, setActiveTab] = useState("history"); // "history" | "wallets"

    // Manual Adjust (Top Accordion)
    const [isManageOpen, setIsManageOpen] = useState(false);
    const [manageEmail, setManageEmail] = useState("");
    const [manageAmount, setManageAmount] = useState("");
    const [manageDesc, setManageDesc] = useState("");
    const [updating, setUpdating] = useState(false);

    // History state
    const [history, setHistory] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [historyPage, setHistoryPage] = useState(1);
    const [historySearch, setHistorySearch] = useState("");
    const [debouncedHistorySearch, setDebouncedHistorySearch] = useState("");
    const [historyType, setHistoryType] = useState(""); // "" | "credit" | "debit"
    const [historyStatus, setHistoryStatus] = useState(""); // "" | "success" | "pending" | "failed"
    const [showHistoryFilters, setShowHistoryFilters] = useState(false);
    const filterPopoverRef = useRef(null);
    const [historyTotalPages, setHistoryTotalPages] = useState(1);
    const [historyTotal, setHistoryTotal] = useState(0);
    const [selectedTxn, setSelectedTxn] = useState(null);

    // Wallets list state
    const [wallets, setWallets] = useState([]);
    const [walletLoading, setWalletLoading] = useState(false);
    const [walletPage, setWalletPage] = useState(1);
    const [walletSearch, setWalletSearch] = useState("");
    const [debouncedWalletSearch, setDebouncedWalletSearch] = useState("");
    const [walletTotalPages, setWalletTotalPages] = useState(1);
    const [walletTotal, setWalletTotal] = useState(0);

    // Quick Adjust Modal state
    const [selectedUserForWallet, setSelectedUserForWallet] = useState(null);
    const [quickAmount, setQuickAmount] = useState("");
    const [quickDesc, setQuickDesc] = useState("");
    const [quickUpdating, setQuickUpdating] = useState(false);

    // Feedback notification state
    const [feedback, setFeedback] = useState(null);

    const showFeedback = (text, type = "success") => {
        setFeedback({ text, type });
        setTimeout(() => setFeedback(null), 3500);
    };

    // Debounce search inputs
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedHistorySearch(historySearch);
        }, 300);
        return () => clearTimeout(handler);
    }, [historySearch]);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedWalletSearch(walletSearch);
        }, 300);
        return () => clearTimeout(handler);
    }, [walletSearch]);

    // Close history filter dropdown on click outside
    useEffect(() => {
        if (!showHistoryFilters) return;
        const handleClickOutside = (e) => {
            if (filterPopoverRef.current && !filterPopoverRef.current.contains(e.target)) {
                setShowHistoryFilters(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [showHistoryFilters]);

    /* ================= FETCH STATS ================= */
    const fetchStats = useCallback(async () => {
        try {
            setStatsLoading(true);
            const res = await apiClient.get("/api/admin/stats");
            const json = res.data;
            if (json.success && json.data) {
                setStats({
                    totalBalance: json.data.totalBalance || 0,
                    activeWallets: json.data.activeWallets || 0,
                    deposits: json.data.deposits || { day: 0, week: 0, month: 0 },
                    usage: json.data.usage || { day: 0, week: 0, month: 0 }
                });
            }
        } catch (err) {
            console.error("Failed to fetch wallet stats", err);
        } finally {
            setStatsLoading(false);
        }
    }, []);

    /* ================= FETCH WALLETS ================= */
    const fetchWallets = useCallback(async () => {
        try {
            setWalletLoading(true);
            const params = new URLSearchParams({
                page: String(walletPage),
                limit: "10",
                search: debouncedWalletSearch
            });
            const res = await apiClient.get(`/api/admin/stats/data?${params.toString()}`);
            const json = res.data;
            if (json.success) {
                setWallets(json.data || []);
                setWalletTotalPages(json.pagination?.totalPages || 1);
                setWalletTotal(json.pagination?.total || 0);
            }
        } catch (err) {
            console.error("Failed to fetch wallets", err);
            setWallets([]);
        } finally {
            setWalletLoading(false);
        }
    }, [walletPage, debouncedWalletSearch]);

    /* ================= FETCH HISTORY ================= */
    const fetchHistory = useCallback(async () => {
        try {
            setHistoryLoading(true);
            const params = new URLSearchParams({
                page: String(historyPage),
                limit: "10",
                search: debouncedHistorySearch,
                ...(historyType ? { type: historyType } : {}),
                ...(historyStatus ? { status: historyStatus } : {})
            });
            const res = await apiClient.get(`/api/admin/wallet/history?${params.toString()}`);
            const json = res.data;
            if (json.success) {
                setHistory(json.data || []);
                setHistoryTotalPages(json.pagination?.totalPages || 1);
                setHistoryTotal(json.pagination?.total || 0);
            }
        } catch (err) {
            console.error("Failed to fetch wallet history", err);
            setHistory([]);
        } finally {
            setHistoryLoading(false);
        }
    }, [historyPage, debouncedHistorySearch, historyType, historyStatus]);

    // Initial and reactive effects
    useEffect(() => {
        fetchStats();
    }, [fetchStats]);

    useEffect(() => {
        if (activeTab === "history") {
            fetchHistory();
        }
    }, [activeTab, fetchHistory]);

    useEffect(() => {
        if (activeTab === "wallets") {
            fetchWallets();
        }
    }, [activeTab, fetchWallets]);

    /* ================= MANAGE WALLET (ADD / DEDUCT) ================= */
    const handleManageWallet = async (action, overrideEmail = null, overrideAmount = null, overrideDesc = null) => {
        const finalEmail = (overrideEmail || manageEmail || "").trim();
        const finalAmount = overrideAmount || manageAmount;
        const finalDesc = overrideDesc !== null ? overrideDesc : manageDesc;

        if (!finalEmail) {
            showFeedback("Please enter a user Gmail address", "error");
            return;
        }

        const num = Number(finalAmount);
        if (!num || num <= 0) {
            showFeedback("Please enter a valid amount greater than 0", "error");
            return;
        }

        const isQuickModal = Boolean(overrideEmail);
        if (isQuickModal) setQuickUpdating(true);
        else setUpdating(true);

        try {
            const rate = getUsdRate();
            const res = await apiClient.post("/api/admin/wallet/manage", {
                email: finalEmail.toLowerCase(),
                amount: Math.round(num * rate),
                action,
                description: finalDesc || `Manual ${action === "add" ? "credit" : "debit"} by admin`
            });

            const json = res.data;
            if (res.status === 200 || res.status === 201 || json.success) {
                showFeedback(
                    `Successfully ${action === "add" ? "added $" : "deducted $"}${num.toFixed(2)} ${action === "add" ? "to" : "from"} ${finalEmail}`
                );

                if (isQuickModal) {
                    setSelectedUserForWallet(null);
                    setQuickAmount("");
                    setQuickDesc("");
                } else {
                    setManageEmail("");
                    setManageAmount("");
                    setManageDesc("");
                }

                fetchStats();
                if (activeTab === "history") fetchHistory();
                else fetchWallets();
            } else {
                showFeedback(json.message || "Failed to update wallet", "error");
            }
        } catch (err) {
            console.error("Wallet update error", err);
            const msg = err.response?.data?.message || "Failed to update wallet balance";
            showFeedback(msg, "error");
        } finally {
            if (isQuickModal) setQuickUpdating(false);
            else setUpdating(false);
        }
    };

    /* ================= UPDATE TRANSACTION STATUS ================= */
    const handleStatusUpdate = async (id, newStatus) => {
        if (!confirm(`Mark this transaction as ${newStatus.toUpperCase()}?`)) return;

        try {
            const res = await apiClient.post("/api/admin/wallet/update-status", { id, status: newStatus });
            const json = res.data;
            if (json.success) {
                showFeedback(`Transaction status changed to ${newStatus}`);
                fetchHistory();
                fetchStats();
            } else {
                showFeedback(json.message || "Status update failed", "error");
            }
        } catch (err) {
            console.error("Status update error", err);
            showFeedback("Failed to update transaction status", "error");
        }
    };

    const hasActiveFilters = Boolean(historyType || historyStatus);

    return (
        <div className="space-y-2.5 pb-6 max-w-7xl mx-auto">
            {/* ================= TOAST NOTIFICATION ================= */}
            {feedback && (
                <div
                    className={`fixed top-3 right-3 z-50 flex items-center gap-1.5 px-3 py-1.5 rounded-lg shadow-md border text-xs font-semibold backdrop-blur-md transition-all animate-in fade-in slide-in-from-top-2 ${
                        feedback.type === "error"
                            ? "bg-rose-500/15 border-rose-500/30 text-rose-400"
                            : "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                    }`}
                >
                    {feedback.type === "error" ? <AlertCircle size={13} /> : <CheckCircle2 size={13} />}
                    <span>{feedback.text}</span>
                </div>
            )}

            {/* ================= COMBINED 2 KPI SUMMARY CARDS IN ONE ROW ================= */}
            <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                {/* Card 1: Total Wallet Funds & Active Wallets */}
                <div className="p-2.5 sm:p-3.5 rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-xs flex items-center justify-between gap-2 sm:gap-3">
                    <div className="min-w-0 flex-1">
                        <span className="text-[9px] sm:text-[10px] font-medium text-[var(--muted)] block truncate">Total Wallet Funds</span>
                        {statsLoading ? (
                            <div className="h-5 sm:h-6 w-20 sm:w-24 bg-[var(--background)] rounded animate-pulse mt-0.5 sm:mt-1" />
                        ) : (
                            <span className="text-xs sm:text-lg font-bold font-mono text-[var(--foreground)] tracking-tight block mt-0.5 truncate">
                                {formatPrice(stats.totalBalance)}
                            </span>
                        )}
                        <div className="flex items-center gap-1 sm:gap-1.5 mt-0.5 sm:mt-1 text-[9px] sm:text-[11px] text-[var(--muted)] truncate">
                            <Users size={10} className="text-indigo-400 shrink-0" />
                            <span className="hidden xs:inline">Active:</span>
                            {statsLoading ? (
                                <div className="h-3 w-5 bg-[var(--background)] rounded animate-pulse" />
                            ) : (
                                <span className="font-semibold font-mono text-[var(--foreground)]">
                                    {stats.activeWallets.toLocaleString()}
                                </span>
                            )}
                        </div>
                    </div>
                    <div className="p-1.5 sm:p-2.5 rounded-lg sm:rounded-xl bg-[var(--accent)]/10 text-[var(--accent)] shrink-0 self-start">
                        <Wallet size={13} className="sm:w-4 sm:h-4" />
                    </div>
                </div>

                {/* Card 2: Combined Cashflow (Today's Inflow & Outflow) */}
                <div className="p-2.5 sm:p-3.5 rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-xs flex items-center justify-between gap-2 sm:gap-3">
                    <div className="min-w-0 flex-1">
                        <span className="text-[9px] sm:text-[10px] font-medium text-[var(--muted)] block truncate">Today&apos;s Activity</span>
                        <div className="grid grid-cols-2 gap-1 sm:gap-2 mt-0.5 sm:mt-1">
                            {/* Inflow */}
                            <div className="min-w-0">
                                <span className="text-[8px] sm:text-[9px] uppercase font-bold tracking-wider text-[var(--muted)] block truncate">Inflow</span>
                                {statsLoading ? (
                                    <div className="h-4 sm:h-5 w-12 sm:w-16 bg-[var(--background)] rounded animate-pulse mt-0.5" />
                                ) : (
                                    <span className="text-[10px] sm:text-sm font-bold font-mono text-emerald-500 tracking-tight block mt-0.5 truncate">
                                        +{formatPrice(stats.deposits?.day || 0)}
                                    </span>
                                )}
                            </div>
                            {/* Outflow */}
                            <div className="min-w-0">
                                <span className="text-[8px] sm:text-[9px] uppercase font-bold tracking-wider text-[var(--muted)] block truncate">Outflow</span>
                                {statsLoading ? (
                                    <div className="h-4 sm:h-5 w-12 sm:w-16 bg-[var(--background)] rounded animate-pulse mt-0.5" />
                                ) : (
                                    <span className="text-[10px] sm:text-sm font-bold font-mono text-rose-500 tracking-tight block mt-0.5 truncate">
                                        -{formatPrice(stats.usage?.day || 0)}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-col gap-0.5 sm:gap-1 shrink-0 self-start">
                        <div className="p-0.5 sm:p-1 rounded-md sm:rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                            <ArrowDownLeft size={9} className="sm:w-3 sm:h-3" />
                        </div>
                        <div className="p-0.5 sm:p-1 rounded-md sm:rounded-lg bg-rose-500/10 text-rose-500 flex items-center justify-center">
                            <ArrowUpRight size={9} className="sm:w-3 sm:h-3" />
                        </div>
                    </div>
                </div>
            </div>

            {/* ================= CONTROLS & TAB NAVIGATION (SINGLE ROW) ================= */}
            <div className="flex items-center justify-between gap-1.5 flex-nowrap">
                {/* Segmented Tab Buttons */}
                <div className="flex items-center bg-[var(--card)] p-0.5 rounded-xl border border-[var(--border)] shrink-0 shadow-xs">
                    <button
                        type="button"
                        onClick={() => {
                            setActiveTab("history");
                            setHistoryPage(1);
                        }}
                        className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] font-semibold transition-all ${
                            activeTab === "history"
                                ? "bg-[var(--accent)] text-white shadow-xs"
                                : "text-[var(--muted)] hover:text-[var(--foreground)]"
                        }`}
                    >
                        <Clock size={11} className="sm:w-3 sm:h-3" />
                        <span>History</span>
                        {historyTotal > 0 && (
                            <span
                                className={`text-[8px] sm:text-[9px] px-1 py-0.1 rounded-full font-mono ${
                                    activeTab === "history"
                                        ? "bg-white/20 text-white"
                                        : "bg-[var(--foreground)]/5 text-[var(--muted)]"
                                    }`}
                            >
                                {historyTotal}
                            </span>
                        )}
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setActiveTab("wallets");
                            setWalletPage(1);
                        }}
                        className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] font-semibold transition-all ${
                            activeTab === "wallets"
                                ? "bg-[var(--accent)] text-white shadow-xs"
                                : "text-[var(--muted)] hover:text-[var(--foreground)]"
                        }`}
                    >
                        <Wallet size={11} className="sm:w-3 sm:h-3" />
                        <span>Wallets</span>
                        {walletTotal > 0 && (
                            <span
                                className={`text-[8px] sm:text-[9px] px-1 py-0.1 rounded-full font-mono ${
                                    activeTab === "wallets"
                                        ? "bg-white/20 text-white"
                                        : "bg-[var(--foreground)]/5 text-[var(--muted)]"
                                    }`}
                            >
                                {walletTotal}
                            </span>
                        )}
                    </button>
                </div>

                {/* Right Action buttons */}
                <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                    <button
                        type="button"
                        onClick={() => setIsManageOpen(!isManageOpen)}
                        className={`flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-xl border text-[10px] sm:text-[11px] font-semibold transition-all ${
                            isManageOpen
                                ? "bg-[var(--accent)]/15 border-[var(--accent)]/40 text-[var(--accent)]"
                                : "bg-[var(--card)] border-[var(--border)] text-[var(--foreground)] hover:border-[var(--accent)]/40 hover:bg-[var(--foreground)]/5"
                        }`}
                        title="Add or deduct user balance"
                    >
                        <DollarSign size={11} className="sm:w-3 sm:h-3" />
                        <span className="hidden xs:inline">Manual Adjust</span>
                        <span className="xs:hidden">Adjust</span>
                        <ChevronDown size={10} className={`transition-transform duration-200 ${isManageOpen ? "rotate-180" : ""}`} />
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            fetchStats();
                            if (activeTab === "history") fetchHistory();
                            else fetchWallets();
                        }}
                        disabled={statsLoading || (activeTab === "history" ? historyLoading : walletLoading)}
                        className="p-1 sm:p-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5 transition-all disabled:opacity-50"
                        title="Refresh data"
                    >
                        <RefreshCcw
                            size={11}
                            className={`sm:w-3 sm:h-3 ${statsLoading || (activeTab === "history" ? historyLoading : walletLoading) ? "animate-spin" : ""}`}
                        />
                    </button>
                </div>
            </div>

            {/* ================= COMPACT MANUAL ADJUST ACCORDION ================= */}
            {isManageOpen && (
                <div className="p-3 sm:p-3.5 rounded-xl border border-[var(--accent)]/30 bg-gradient-to-b from-[var(--card)] to-[var(--background)] shadow-xs space-y-2.5 transition-all animate-in fade-in-50 duration-150">
                    <div className="flex items-center justify-between pb-1.5 border-b border-[var(--border)]/60">
                        <div className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
                            <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--foreground)]">
                                Manual Credit / Debit
                            </h3>
                        </div>
                        <span className="text-[9px] text-[var(--muted)]">Adjust balance directly using user&apos;s Gmail</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 items-end">
                        {/* Gmail input */}
                        <div className="space-y-0.5">
                            <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                                User Gmail
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={12} />
                                <input
                                    type="email"
                                    value={manageEmail}
                                    onChange={(e) => setManageEmail(e.target.value)}
                                    placeholder="user@gmail.com"
                                    className="w-full pl-7 pr-2.5 py-1.5 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] font-mono"
                                />
                            </div>
                        </div>

                        {/* Amount USD input */}
                        <div className="space-y-0.5">
                            <div className="flex justify-between items-center">
                                <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                                    Amount ($ USD)
                                </label>
                                <div className="flex gap-0.5">
                                    {[5, 10, 25, 50].map((val) => (
                                        <button
                                            key={val}
                                            type="button"
                                            onClick={() => setManageAmount(String(val))}
                                            className="text-[8px] px-1 py-0.1 rounded border border-[var(--border)] text-[var(--muted)] hover:text-[var(--accent)] transition-colors font-mono"
                                        >
                                            ${val}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="relative">
                                <DollarSign className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={12} />
                                <input
                                    type="number"
                                    step="any"
                                    min="0"
                                    value={manageAmount}
                                    onChange={(e) => setManageAmount(e.target.value)}
                                    placeholder="0.00"
                                    className="w-full pl-7 pr-2.5 py-1.5 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs font-mono font-semibold text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
                                />
                            </div>
                        </div>

                        {/* Note / Description */}
                        <div className="space-y-0.5">
                            <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                                Note (Optional)
                            </label>
                            <div className="relative">
                                <FileText className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={12} />
                                <input
                                    type="text"
                                    value={manageDesc}
                                    onChange={(e) => setManageDesc(e.target.value)}
                                    placeholder="Bonus, refund..."
                                    className="w-full pl-7 pr-2.5 py-1.5 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
                                />
                            </div>
                        </div>

                        {/* Dual Actions: Add or Deduct */}
                        <div className="flex gap-1.5">
                            <button
                                onClick={() => handleManageWallet("add")}
                                disabled={updating || !manageEmail || !manageAmount}
                                className="flex-1 py-1.5 px-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-500 hover:bg-emerald-500 hover:text-white text-xs font-bold flex items-center justify-center gap-1 transition-all disabled:opacity-40"
                            >
                                {updating ? <Loader2 size={12} className="animate-spin" /> : <Plus size={12} />}
                                <span>+ Add</span>
                            </button>
                            <button
                                onClick={() => handleManageWallet("remove")}
                                disabled={updating || !manageEmail || !manageAmount}
                                className="flex-1 py-1.5 px-2.5 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-500 hover:bg-rose-500 hover:text-white text-xs font-bold flex items-center justify-center gap-1 transition-all disabled:opacity-40"
                            >
                                {updating ? <Loader2 size={12} className="animate-spin" /> : <Minus size={12} />}
                                <span>- Deduct</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ================= TAB 1: TRANSACTION HISTORY ================= */}
            {activeTab === "history" && (
                <div className="space-y-2">
                    {/* Search & In-Input Filter */}
                    <div className="relative" ref={filterPopoverRef}>
                        <AdminSearchInput
                            value={historySearch}
                            onChange={(val) => {
                                setHistorySearch(val);
                                setHistoryPage(1);
                            }}
                            placeholder="Search by Gmail, Txn ID..."
                            onFilter={() => setShowHistoryFilters(!showHistoryFilters)}
                            hasActiveFilter={hasActiveFilters}
                            filterTitle="Filter transactions"
                            maxWidth="max-w-md"
                        />

                        {/* Filter Popover Dropdown */}
                        {showHistoryFilters && (
                            <div className="absolute left-0 mt-2 z-30 w-72 sm:w-80 p-3.5 rounded-2xl bg-[var(--card)] border border-[var(--border)] shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-top-2 duration-150 space-y-3">
                                <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]/60">
                                    <div className="flex items-center gap-1.5">
                                        <SlidersHorizontal size={13} className="text-[var(--accent)]" />
                                        <span className="text-xs font-semibold text-[var(--foreground)]">Filter Transactions</span>
                                    </div>
                                    <button
                                        onClick={() => setShowHistoryFilters(false)}
                                        className="p-1 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5 transition-colors"
                                        title="Close"
                                    >
                                        <X size={13} />
                                    </button>
                                </div>

                                {/* Transaction Type Filter */}
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-semibold text-[var(--muted)] uppercase tracking-wider block">
                                        Transaction Type
                                    </label>
                                    <div className="grid grid-cols-3 gap-1 p-0.5 rounded-lg border border-[var(--border)] bg-[var(--background)]">
                                        {[
                                            { id: "", label: "All" },
                                            { id: "credit", label: "+ Added" },
                                            { id: "debit", label: "- Spent" }
                                        ].map((t) => (
                                            <button
                                                key={t.id}
                                                type="button"
                                                onClick={() => {
                                                    setHistoryType(t.id);
                                                    setHistoryPage(1);
                                                }}
                                                className={`py-1 rounded-md text-[11px] font-medium transition-all ${
                                                    historyType === t.id
                                                        ? "bg-[var(--foreground)] text-[var(--background)] font-bold shadow-xs"
                                                        : "text-[var(--muted)] hover:text-[var(--foreground)]"
                                                }`}
                                            >
                                                {t.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Transaction Status Filter */}
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-semibold text-[var(--muted)] uppercase tracking-wider block">
                                        Status
                                    </label>
                                    <div className="grid grid-cols-4 gap-1 p-0.5 rounded-lg border border-[var(--border)] bg-[var(--background)]">
                                        {[
                                            { id: "", label: "All" },
                                            { id: "success", label: "Success" },
                                            { id: "pending", label: "Pending" },
                                            { id: "failed", label: "Failed" }
                                        ].map((s) => (
                                            <button
                                                key={s.id}
                                                type="button"
                                                onClick={() => {
                                                    setHistoryStatus(s.id);
                                                    setHistoryPage(1);
                                                }}
                                                className={`py-1 rounded-md text-[11px] font-medium transition-all ${
                                                    historyStatus === s.id
                                                        ? "bg-[var(--accent)] text-white font-bold shadow-xs"
                                                        : "text-[var(--muted)] hover:text-[var(--foreground)]"
                                                }`}
                                            >
                                                {s.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Bottom actions: Reset / Done */}
                                <div className="flex items-center justify-between pt-1 border-t border-[var(--border)]/60">
                                    {hasActiveFilters ? (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setHistoryType("");
                                                setHistoryStatus("");
                                                setHistoryPage(1);
                                            }}
                                            className="inline-flex items-center gap-1 text-[11px] text-rose-500 hover:text-rose-400 font-medium py-1 px-2 rounded-lg hover:bg-rose-500/10 transition-colors"
                                        >
                                            <RotateCcw size={11} />
                                            Reset filters
                                        </button>
                                    ) : (
                                        <span className="text-[10px] text-[var(--muted)]">No active filters</span>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => setShowHistoryFilters(false)}
                                        className="text-[11px] font-semibold text-white bg-[var(--accent)] hover:opacity-90 px-3 py-1 rounded-lg transition-opacity ml-auto"
                                    >
                                        Apply
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* COMPACT HISTORY DESKTOP TABLE */}
                    <div className="hidden md:block rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden shadow-xs">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-[var(--background)]/80 border-b border-[var(--border)] text-[9px] uppercase font-bold tracking-wider text-[var(--muted)]">
                                <tr>
                                    <th className="px-3 py-2">User (Gmail)</th>
                                    <th className="px-3 py-2">Transaction</th>
                                    <th className="px-3 py-2">Type</th>
                                    <th className="px-3 py-2 font-mono">Amount</th>
                                    <th className="px-3 py-2">Status</th>
                                    <th className="px-3 py-2 text-right">Date</th>
                                    <th className="px-3 py-2 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--border)]">
                                {historyLoading ? (
                                    <>
                                        {[1, 2, 3, 4, 5, 6].map((i) => (
                                            <tr key={i} className="animate-pulse">
                                                <td className="px-3 py-2.5">
                                                    <div className="h-3 w-32 bg-[var(--background)] rounded" />
                                                </td>
                                                <td className="px-3 py-2.5">
                                                    <div className="h-3 w-28 bg-[var(--background)] rounded" />
                                                </td>
                                                <td className="px-3 py-2.5">
                                                    <div className="h-4 w-14 bg-[var(--background)] rounded-full" />
                                                </td>
                                                <td className="px-3 py-2.5">
                                                    <div className="h-3 w-16 bg-[var(--background)] rounded" />
                                                </td>
                                                <td className="px-3 py-2.5">
                                                    <div className="h-4 w-16 bg-[var(--background)] rounded-full" />
                                                </td>
                                                <td className="px-3 py-2.5 text-right">
                                                    <div className="h-3 w-20 bg-[var(--background)] rounded ml-auto" />
                                                </td>
                                                <td className="px-3 py-2.5 text-right">
                                                    <div className="h-5 w-12 bg-[var(--background)] rounded ml-auto" />
                                                </td>
                                            </tr>
                                        ))}
                                    </>
                                ) : history.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="px-3 py-10 text-center text-[var(--muted)]">
                                            <div className="max-w-xs mx-auto space-y-0.5">
                                                <Clock size={18} className="mx-auto text-[var(--muted)]/50 mb-1" />
                                                <p className="font-semibold text-xs text-[var(--foreground)]">No transactions found</p>
                                                <p className="text-[10px] text-[var(--muted)]">
                                                    {historySearch || hasActiveFilters
                                                        ? "Try clearing filters or search query."
                                                        : "No wallet activity recorded yet."}
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    history.map((txn) => {
                                        const userEmail = txn.email || txn.userId || "Unknown";
                                        return (
                                            <tr key={txn._id} className="hover:bg-[var(--foreground)]/[0.015] transition-colors">
                                                {/* USER GMAIL + COPY BUTTON */}
                                                <td className="px-3 py-2 max-w-[210px]">
                                                    <div className="flex items-center gap-1">
                                                        <span
                                                            className="font-medium text-[var(--foreground)] truncate font-mono text-[11px]"
                                                            title={userEmail}
                                                        >
                                                            {userEmail}
                                                        </span>
                                                        {txn.email && (
                                                            <CopyButton
                                                                text={txn.email}
                                                                variant="icon"
                                                                iconSize={10}
                                                                className="p-0.5 text-[var(--muted)] hover:text-[var(--accent)]"
                                                                title="Copy Gmail"
                                                                copiedLabel="Copied!"
                                                            />
                                                        )}
                                                    </div>
                                                    {txn.userId && txn.userId !== txn.email && (
                                                        <span className="text-[9px] text-[var(--muted)] font-mono block truncate">
                                                            ID: {txn.userId}
                                                        </span>
                                                    )}
                                                </td>

                                                {/* TRANSACTION DETAILS */}
                                                <td className="px-3 py-2 max-w-[240px]">
                                                    <div className="flex items-center gap-1 text-[10px] font-mono text-[var(--muted)]">
                                                        <span className="truncate" title={txn.transactionId}>
                                                            {txn.transactionId}
                                                        </span>
                                                        <CopyButton
                                                            text={txn.transactionId}
                                                            variant="icon"
                                                            iconSize={9}
                                                            className="p-0.5 text-[var(--muted)] hover:text-[var(--foreground)]"
                                                            title="Copy Txn ID"
                                                        />
                                                    </div>
                                                    {txn.description && (
                                                        <span className="text-[10px] text-[var(--foreground)]/75 block truncate" title={txn.description}>
                                                            {txn.description}
                                                        </span>
                                                    )}
                                                </td>

                                                {/* TYPE BADGE */}
                                                <td className="px-3 py-2">
                                                    <span
                                                        className={`inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[9px] font-bold uppercase tracking-wider ${
                                                            txn.type === "credit"
                                                                ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                                                                : "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                                                        }`}
                                                    >
                                                        {txn.type === "credit" ? <ArrowDownLeft size={9} /> : <ArrowUpRight size={9} />}
                                                        <span>{txn.type === "credit" ? "Added" : "Spent"}</span>
                                                    </span>
                                                </td>

                                                {/* AMOUNT */}
                                                <td className="px-3 py-2">
                                                    <span
                                                        className={`font-mono font-bold text-xs ${
                                                            txn.type === "credit" ? "text-emerald-500" : "text-rose-500"
                                                        }`}
                                                    >
                                                        {txn.type === "credit" ? "+" : "-"}
                                                        {formatPrice(txn.amount)}
                                                    </span>
                                                </td>

                                                {/* STATUS */}
                                                <td className="px-3 py-2">
                                                    <span
                                                        className={`inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full text-[9px] font-semibold capitalize ${
                                                            txn.status === "success"
                                                                ? "bg-emerald-500/10 text-emerald-500"
                                                                : txn.status === "failed"
                                                                ? "bg-rose-500/10 text-rose-500"
                                                                : "bg-amber-500/10 text-amber-500"
                                                        }`}
                                                    >
                                                        <span
                                                            className={`w-1.5 h-1.5 rounded-full ${
                                                                txn.status === "success"
                                                                    ? "bg-emerald-500"
                                                                    : txn.status === "failed"
                                                                    ? "bg-rose-500"
                                                                    : "bg-amber-500 animate-pulse"
                                                            }`}
                                                        />
                                                        {txn.status || "success"}
                                                    </span>
                                                </td>

                                                {/* DATE */}
                                                <td className="px-3 py-2 text-right text-[10px] text-[var(--muted)] font-mono whitespace-nowrap">
                                                    {formatDate(txn.createdAt)}{" "}
                                                    <span className="opacity-75">
                                                        {formatTime(txn.createdAt)}
                                                    </span>
                                                </td>

                                                {/* ACTIONS */}
                                                <td className="px-3 py-2 text-right">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <button
                                                            type="button"
                                                            onClick={() => setSelectedTxn(txn)}
                                                            className="p-1 rounded text-[var(--muted)] hover:text-[var(--accent)] hover:bg-[var(--accent)]/10 transition-all"
                                                            title="View Details"
                                                        >
                                                            <Eye size={12} />
                                                        </button>
                                                        {txn.status !== "success" && (
                                                            <button
                                                                onClick={() => handleStatusUpdate(txn._id, "success")}
                                                                className="p-1 rounded text-emerald-500 hover:bg-emerald-500/15 transition-all"
                                                                title="Mark Success"
                                                            >
                                                                <CheckCircle2 size={12} />
                                                            </button>
                                                        )}
                                                        {txn.status !== "failed" && (
                                                            <button
                                                                onClick={() => handleStatusUpdate(txn._id, "failed")}
                                                                className="p-1 rounded text-rose-500 hover:bg-rose-500/15 transition-all"
                                                                title="Mark Failed"
                                                            >
                                                                <XCircle size={12} />
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* COMPACT HISTORY MOBILE CARDS */}
                    <div className="md:hidden space-y-2">
                        {historyLoading ? (
                            <div className="space-y-2 animate-pulse">
                                {[1, 2, 3, 4].map((i) => (
                                    <div key={i} className="p-3 rounded-xl border border-[var(--border)] bg-[var(--card)] space-y-2">
                                        <div className="flex justify-between items-start gap-2">
                                            <div className="space-y-1">
                                                <div className="h-3.5 w-32 bg-[var(--background)] rounded" />
                                                <div className="h-2.5 w-24 bg-[var(--background)] rounded" />
                                            </div>
                                            <div className="h-4 w-14 bg-[var(--background)] rounded" />
                                        </div>
                                        <div className="flex justify-between items-center pt-1 border-t border-[var(--border)]/40">
                                            <div className="h-4 w-12 bg-[var(--background)] rounded-full" />
                                            <div className="h-2.5 w-16 bg-[var(--background)] rounded" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : history.length === 0 ? (
                            <div className="p-6 text-center text-[var(--muted)] border border-[var(--border)] rounded-xl bg-[var(--card)] text-xs">
                                No transactions found.
                            </div>
                        ) : (
                            history.map((txn) => {
                                const userEmail = txn.email || txn.userId || "Unknown";
                                return (
                                    <div
                                        key={txn._id}
                                        className="p-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-xs space-y-1.5"
                                    >
                                        {/* Top Row: User Gmail + Amount */}
                                        <div className="flex justify-between items-start gap-1.5">
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-1">
                                                    <span className="text-xs font-bold text-[var(--foreground)] truncate font-mono">
                                                        {userEmail}
                                                    </span>
                                                    {txn.email && (
                                                        <CopyButton
                                                            text={txn.email}
                                                            variant="icon"
                                                            iconSize={10}
                                                            className="p-0.5 text-[var(--muted)] hover:text-[var(--accent)]"
                                                            title="Copy Gmail"
                                                            copiedLabel="Copied!"
                                                        />
                                                    )}
                                                </div>
                                                {txn.userId && txn.userId !== txn.email && (
                                                    <p className="text-[9px] text-[var(--muted)] font-mono truncate">
                                                        ID: {txn.userId}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="text-right shrink-0">
                                                <span
                                                    className={`text-xs font-bold font-mono block ${
                                                        txn.type === "credit" ? "text-emerald-500" : "text-rose-500"
                                                    }`}
                                                >
                                                    {txn.type === "credit" ? "+" : "-"}
                                                    {formatPrice(txn.amount)}
                                                </span>
                                                <span
                                                    className={`inline-flex items-center gap-0.5 px-1 py-0.1 rounded text-[8px] font-bold uppercase tracking-wider ${
                                                        txn.type === "credit"
                                                            ? "bg-emerald-500/10 text-emerald-500"
                                                            : "bg-rose-500/10 text-rose-500"
                                                    }`}
                                                >
                                                    {txn.type === "credit" ? "Added" : "Spent"}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Middle: Txn ID & Description */}
                                        <div className="bg-[var(--background)] rounded-lg p-1.5 border border-[var(--border)]/50 space-y-0.5 text-[10px]">
                                            <div className="flex items-center justify-between gap-1 font-mono">
                                                <span className="text-[var(--muted)] truncate" title={txn.transactionId}>
                                                    {txn.transactionId}
                                                </span>
                                                <CopyButton
                                                    text={txn.transactionId}
                                                    variant="icon"
                                                    iconSize={9}
                                                    className="p-0.5 text-[var(--muted)]"
                                                    title="Copy Txn ID"
                                                />
                                            </div>
                                            {txn.description && (
                                                <p className="text-[10px] text-[var(--foreground)]/80 leading-tight truncate">
                                                    {txn.description}
                                                </p>
                                            )}
                                        </div>

                                        {/* Bottom: Date/Time, Status & Actions */}
                                        <div className="flex items-center justify-between gap-2 pt-0.5 text-[9px]">
                                            <div className="flex items-center gap-1 text-[var(--muted)] font-mono">
                                                <Clock size={9} className="shrink-0" />
                                                <span>
                                                    {formatDate(txn.createdAt)} {formatTime(txn.createdAt)}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-1 shrink-0">
                                                <span
                                                    className={`inline-flex items-center gap-1 px-1.5 py-0.1 rounded-full font-bold capitalize ${
                                                        txn.status === "success"
                                                            ? "bg-emerald-500/10 text-emerald-500"
                                                            : txn.status === "failed"
                                                            ? "bg-rose-500/10 text-rose-500"
                                                            : "bg-amber-500/10 text-amber-500"
                                                    }`}
                                                >
                                                    <span
                                                        className={`w-1 h-1 rounded-full ${
                                                            txn.status === "success"
                                                                ? "bg-emerald-500"
                                                                : txn.status === "failed"
                                                                ? "bg-rose-500"
                                                                : "bg-amber-500 animate-pulse"
                                                        }`}
                                                    />
                                                    {txn.status || "success"}
                                                </span>

                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedTxn(txn)}
                                                    className="flex items-center gap-0.5 font-medium text-[var(--accent)] hover:underline active:scale-95 transition-all text-[10px] px-1 py-0.5 rounded"
                                                >
                                                    <span>Details</span>
                                                    <ChevronRight size={10} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {/* COMPACT HISTORY PAGINATION */}
                    <AdminPagination
                        page={historyPage}
                        totalPages={historyTotalPages}
                        total={historyTotal}
                        onPageChange={setHistoryPage}
                    />
                </div>
            )}

            {/* ================= TAB 2: USER WALLETS ================= */}
            {activeTab === "wallets" && (
                <div className="space-y-2">
                    {/* Compact Wallets Search */}
                    <div className="flex gap-2 items-center justify-between">
                        <AdminSearchInput
                            value={walletSearch}
                            onChange={(val) => {
                                setWalletSearch(val);
                                setWalletPage(1);
                            }}
                            placeholder="Search by name, Gmail, ID..."
                        />
                    </div>

                    {/* COMPACT WALLETS DESKTOP TABLE */}
                    <div className="hidden md:block rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden shadow-xs">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs min-w-[460px]">
                                <thead className="bg-[var(--background)]/80 border-b border-[var(--border)] text-[9px] uppercase font-bold tracking-wider text-[var(--muted)]">
                                    <tr>
                                        <th className="px-3 py-2 w-10 text-center">#</th>
                                        <th className="px-3 py-2">User</th>
                                        <th className="px-3 py-2">Gmail</th>
                                        <th className="px-3 py-2 text-right">Balance</th>
                                        <th className="px-3 py-2 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[var(--border)]">
                                    {walletLoading ? (
                                        <>
                                            {[1, 2, 3, 4, 5, 6].map((i) => (
                                                <tr key={i} className="animate-pulse">
                                                    <td className="px-3 py-2.5 text-center">
                                                        <div className="h-3 w-4 bg-[var(--background)] rounded mx-auto" />
                                                    </td>
                                                    <td className="px-3 py-2.5">
                                                        <div className="h-3 w-28 bg-[var(--background)] rounded" />
                                                    </td>
                                                    <td className="px-3 py-2.5">
                                                        <div className="h-3 w-36 bg-[var(--background)] rounded" />
                                                    </td>
                                                    <td className="px-3 py-2.5 text-right">
                                                        <div className="h-3 w-16 bg-[var(--background)] rounded ml-auto" />
                                                    </td>
                                                    <td className="px-3 py-2.5 text-right">
                                                        <div className="h-5 w-14 bg-[var(--background)] rounded ml-auto" />
                                                    </td>
                                                </tr>
                                            ))}
                                        </>
                                    ) : !wallets.length ? (
                                        <tr>
                                            <td colSpan="5" className="px-3 py-10 text-center text-[var(--muted)]">
                                                <div className="max-w-xs mx-auto space-y-0.5">
                                                    <Wallet size={18} className="mx-auto text-[var(--muted)]/50 mb-1" />
                                                    <p className="font-semibold text-xs text-[var(--foreground)]">No wallets found</p>
                                                    <p className="text-[10px] text-[var(--muted)]">
                                                        {walletSearch ? "No users match your search." : "No users currently have wallet balance."}
                                                    </p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        wallets.map((user, idx) => (
                                            <tr key={user._id} className="hover:bg-[var(--foreground)]/[0.015] transition-colors">
                                                {/* Index */}
                                                <td className="px-3 py-2 text-center text-[var(--muted)] font-mono text-[10px]">
                                                    {(walletPage - 1) * 10 + idx + 1}
                                                </td>

                                                {/* User Name */}
                                                <td className="px-3 py-2">
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="font-medium text-[var(--foreground)]">
                                                            {user.name || "Unknown"}
                                                        </span>
                                                        {user.userType === "owner" && (
                                                            <span className="px-1 py-0.1 rounded text-[8px] bg-rose-500/10 text-rose-500 font-bold border border-rose-500/20">
                                                                OWNER
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>

                                                {/* GMAIL + COPY BUTTON */}
                                                <td className="px-3 py-2">
                                                    <div className="flex items-center gap-1">
                                                        <span className="text-[var(--foreground)] font-mono text-[11px]">
                                                            {user.email || "No Email"}
                                                        </span>
                                                        {user.email && (
                                                            <CopyButton
                                                                text={user.email}
                                                                variant="icon"
                                                                iconSize={10}
                                                                className="p-0.5 text-[var(--muted)] hover:text-[var(--accent)]"
                                                                title="Copy Gmail"
                                                                copiedLabel="Copied!"
                                                            />
                                                        )}
                                                    </div>
                                                    <span className="text-[9px] text-[var(--muted)] font-mono block">
                                                        ID: {user.userId}
                                                    </span>
                                                </td>

                                                {/* Balance */}
                                                <td className="px-3 py-2 text-right">
                                                    <span className="font-mono font-bold text-xs text-[var(--foreground)]">
                                                        {formatPrice(user.wallet)}
                                                    </span>
                                                </td>

                                                {/* Action */}
                                                <td className="px-3 py-2 text-right">
                                                    <button
                                                        onClick={() => {
                                                            setSelectedUserForWallet(user);
                                                            setQuickAmount("");
                                                            setQuickDesc("");
                                                        }}
                                                        className="px-2 py-0.5 rounded-md border border-[var(--border)] bg-[var(--background)] hover:border-[var(--accent)]/40 hover:text-[var(--accent)] text-[11px] font-semibold inline-flex items-center gap-0.5 transition-all"
                                                        title="Quick balance adjust"
                                                    >
                                                        <DollarSign size={11} />
                                                        <span>Adjust</span>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* COMPACT WALLETS MOBILE CARDS */}
                    <div className="md:hidden space-y-2">
                        {walletLoading ? (
                            <div className="space-y-2 animate-pulse">
                                {[1, 2, 3, 4].map((i) => (
                                    <div key={i} className="p-3 rounded-xl border border-[var(--border)] bg-[var(--card)] space-y-2">
                                        <div className="flex justify-between items-start gap-2">
                                            <div className="space-y-1">
                                                <div className="h-3.5 w-28 bg-[var(--background)] rounded" />
                                                <div className="h-2.5 w-36 bg-[var(--background)] rounded" />
                                            </div>
                                            <div className="h-4 w-16 bg-[var(--background)] rounded" />
                                        </div>
                                        <div className="flex justify-between items-center pt-1 border-t border-[var(--border)]/40">
                                            <div className="h-2.5 w-16 bg-[var(--background)] rounded" />
                                            <div className="h-6 w-14 bg-[var(--background)] rounded-md" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : !wallets.length ? (
                            <div className="p-6 text-center text-[var(--muted)] border border-[var(--border)] rounded-xl bg-[var(--card)] text-xs">
                                No users found.
                            </div>
                        ) : (
                            wallets.map((user) => (
                                <div
                                    key={user._id}
                                    className="p-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-xs space-y-1.5"
                                >
                                    <div className="flex justify-between items-start gap-1.5">
                                        <div className="min-w-0 flex-1">
                                            {/* Name + Badge */}
                                            <div className="flex items-center gap-1 flex-wrap">
                                                <span className="text-xs font-bold text-[var(--foreground)] truncate">
                                                    {user.name || "Unknown"}
                                                </span>
                                                {user.userType === "owner" && (
                                                    <span className="px-1 py-0.1 rounded text-[8px] bg-rose-500/10 text-rose-500 font-bold border border-rose-500/20">
                                                        OWNER
                                                    </span>
                                                )}
                                            </div>

                                            {/* Gmail with Copy Button */}
                                            <div className="flex items-center gap-1 mt-0.5">
                                                <span className="text-[11px] text-[var(--foreground)]/90 font-mono truncate">
                                                    {user.email || "No Email"}
                                                </span>
                                                {user.email && (
                                                    <CopyButton
                                                        text={user.email}
                                                        variant="icon"
                                                        iconSize={10}
                                                        className="p-0.5 text-[var(--muted)] hover:text-[var(--accent)]"
                                                        title="Copy Gmail"
                                                        copiedLabel="Copied!"
                                                    />
                                                )}
                                            </div>

                                            {/* User ID without copy button */}
                                            <p className="text-[9px] text-[var(--muted)] font-mono">
                                                ID: {user.userId}
                                            </p>
                                        </div>

                                        {/* Balance + Adjust Button */}
                                        <div className="text-right shrink-0">
                                            <span className="text-xs font-bold font-mono text-[var(--foreground)] block">
                                                {formatPrice(user.wallet)}
                                            </span>
                                            <button
                                                onClick={() => {
                                                    setSelectedUserForWallet(user);
                                                    setQuickAmount("");
                                                    setQuickDesc("");
                                                }}
                                                className="mt-1 px-2 py-0.5 rounded-md border border-[var(--accent)]/30 bg-[var(--accent)]/10 text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white text-[9px] font-bold flex items-center gap-0.5 transition-all"
                                            >
                                                <DollarSign size={9} /> Adjust
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* COMPACT WALLETS PAGINATION */}
                    <AdminPagination
                        page={walletPage}
                        totalPages={walletTotalPages}
                        total={walletTotal}
                        onPageChange={setWalletPage}
                    />
                </div>
            )}

            {/* ================= COMPACT QUICK ADJUST MODAL ================= */}
            {selectedUserForWallet && (
                <div className="fixed inset-0 z-[1500] flex items-center justify-center p-3">
                    <div
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
                        onClick={() => !quickUpdating && setSelectedUserForWallet(null)}
                    />
                    <div className="relative w-full max-w-xs sm:max-w-sm bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-2xl p-4 space-y-3 animate-in zoom-in-95 duration-150">
                        {/* Modal Header */}
                        <div className="flex justify-between items-start pb-2 border-b border-[var(--border)]">
                            <div className="min-w-0 flex-1">
                                <h3 className="text-xs font-bold text-[var(--foreground)] truncate">Quick Adjust Balance</h3>
                                <div className="flex items-center gap-1 mt-0.5">
                                    <span className="text-[11px] font-mono text-[var(--muted)] truncate max-w-[180px]">
                                        {selectedUserForWallet.email}
                                    </span>
                                    {selectedUserForWallet.email && (
                                        <CopyButton
                                            text={selectedUserForWallet.email}
                                            variant="icon"
                                            iconSize={10}
                                            className="p-0.5 text-[var(--muted)] hover:text-[var(--accent)]"
                                            title="Copy Gmail"
                                            copiedLabel="Copied!"
                                        />
                                    )}
                                </div>
                            </div>
                            <button
                                onClick={() => !quickUpdating && setSelectedUserForWallet(null)}
                                className="p-1 rounded-md text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
                            >
                                <X size={14} />
                            </button>
                        </div>

                        {/* Current Balance Row */}
                        <div className="flex justify-between items-center text-xs p-2 rounded-lg bg-[var(--background)] border border-[var(--border)]">
                            <span className="text-[11px] text-[var(--muted)] font-medium">Current Balance:</span>
                            <span className="font-bold text-xs text-[var(--foreground)] font-mono">
                                {formatPrice(selectedUserForWallet.wallet)}
                            </span>
                        </div>

                        {/* Amount & Presets */}
                        <div className="space-y-2">
                            <div>
                                <div className="flex justify-between items-center mb-0.5">
                                    <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                                        Amount ($ USD)
                                    </label>
                                    <div className="flex gap-1">
                                        {[5, 10, 25, 50].map((val) => (
                                            <button
                                                key={val}
                                                type="button"
                                                onClick={() => setQuickAmount(String(val))}
                                                className="text-[8px] px-1 py-0.1 rounded border border-[var(--border)] text-[var(--muted)] hover:text-[var(--accent)] transition-colors font-mono"
                                            >
                                                ${val}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="relative">
                                    <DollarSign className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={12} />
                                    <input
                                        autoFocus
                                        type="number"
                                        step="any"
                                        min="0"
                                        value={quickAmount}
                                        onChange={(e) => setQuickAmount(e.target.value)}
                                        placeholder="0.00"
                                        className="w-full pl-7 pr-2.5 py-1.5 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs font-mono font-bold text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
                                    />
                                </div>
                            </div>

                            {/* Reason Input */}
                            <div>
                                <label className="text-[9px] font-semibold uppercase tracking-wider text-[var(--muted)] block mb-0.5">
                                    Reason (Optional)
                                </label>
                                <input
                                    type="text"
                                    value={quickDesc}
                                    onChange={(e) => setQuickDesc(e.target.value)}
                                    placeholder="e.g. Manual topup adjustment"
                                    className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
                                />
                            </div>

                            {/* Dual Buttons: Deduct & Add */}
                            <div className="flex gap-2 pt-1">
                                <button
                                    onClick={() =>
                                        handleManageWallet(
                                            "remove",
                                            selectedUserForWallet.email,
                                            quickAmount,
                                            quickDesc
                                        )
                                    }
                                    disabled={quickUpdating || !quickAmount}
                                    className="flex-1 py-1.5 rounded-lg bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white border border-rose-500/25 text-xs font-bold flex items-center justify-center gap-1 transition-all disabled:opacity-40"
                                >
                                    {quickUpdating ? <Loader2 size={12} className="animate-spin" /> : <Minus size={12} />}
                                    <span>Deduct</span>
                                </button>
                                <button
                                    onClick={() =>
                                        handleManageWallet(
                                            "add",
                                            selectedUserForWallet.email,
                                            quickAmount,
                                            quickDesc
                                        )
                                    }
                                    disabled={quickUpdating || !quickAmount}
                                    className="flex-1 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white border border-emerald-500/25 text-xs font-bold flex items-center justify-center gap-1 transition-all disabled:opacity-40"
                                >
                                    {quickUpdating ? <Loader2 size={12} className="animate-spin" /> : <Plus size={12} />}
                                    <span>Add Funds</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ================= TRANSACTION DETAILS DRAWER / MODAL ================= */}
            {selectedTxn && (
                <div className="fixed inset-0 z-[1100] flex justify-end">
                    <div
                        className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
                        onClick={() => setSelectedTxn(null)}
                    />
                    <div className="relative w-full max-w-sm bg-[var(--card)] border-l border-[var(--border)] shadow-2xl flex flex-col h-full animate-in slide-in-from-right duration-200">
                        {/* Drawer Header */}
                        <div className="flex items-center justify-between px-4 py-3.5 border-b border-[var(--border)]">
                            <div className="flex items-center gap-2">
                                <FileText size={16} className="text-[var(--accent)]" />
                                <h3 className="text-sm font-semibold text-[var(--foreground)]">Transaction Details</h3>
                            </div>
                            <button
                                onClick={() => setSelectedTxn(null)}
                                className="w-7 h-7 rounded-lg bg-[var(--foreground)]/[0.04] flex items-center justify-center text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/10 transition-colors"
                            >
                                <X size={15} />
                            </button>
                        </div>

                        {/* Drawer Body */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
                            {/* Amount & Type Hero Card */}
                            <div className="p-4 rounded-xl bg-[var(--background)] border border-[var(--border)]/60 text-center space-y-1">
                                <span
                                    className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                                        selectedTxn.type === "credit"
                                            ? "bg-emerald-500/10 text-emerald-500"
                                            : "bg-rose-500/10 text-rose-500"
                                    }`}
                                >
                                    {selectedTxn.type === "credit" ? "Credit / Added" : "Debit / Spent"}
                                </span>
                                <p
                                    className={`text-2xl font-bold font-mono tracking-tight ${
                                        selectedTxn.type === "credit" ? "text-emerald-500" : "text-rose-500"
                                    }`}
                                >
                                    {selectedTxn.type === "credit" ? "+" : "-"}
                                    {formatPrice(selectedTxn.amount)}
                                </p>
                                <div className="flex items-center justify-center gap-1.5 pt-1">
                                    <span
                                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                                            selectedTxn.status === "success"
                                                ? "bg-emerald-500/10 text-emerald-500"
                                                : selectedTxn.status === "failed"
                                                ? "bg-rose-500/10 text-rose-500"
                                                : "bg-amber-500/10 text-amber-500"
                                        }`}
                                    >
                                        <span
                                            className={`w-1.5 h-1.5 rounded-full ${
                                                selectedTxn.status === "success"
                                                    ? "bg-emerald-500"
                                                    : selectedTxn.status === "failed"
                                                    ? "bg-rose-500"
                                                    : "bg-amber-500 animate-pulse"
                                            }`}
                                        />
                                        {selectedTxn.status || "success"}
                                    </span>
                                </div>
                            </div>

                            {/* User details */}
                            <div className="p-3 rounded-xl bg-[var(--background)] border border-[var(--border)]/60 space-y-2">
                                <span className="text-[9px] font-bold uppercase tracking-wider text-[var(--muted)] block">
                                    User Information
                                </span>
                                <div className="space-y-1.5 text-xs">
                                    <div>
                                        <span className="text-[10px] text-[var(--muted)] block">Gmail</span>
                                        <div className="flex items-center justify-between gap-1 font-mono">
                                            <span className="font-semibold text-[var(--foreground)] truncate">
                                                {selectedTxn.email || selectedTxn.userId || "Unknown"}
                                            </span>
                                            {selectedTxn.email && (
                                                <CopyButton
                                                    text={selectedTxn.email}
                                                    variant="icon"
                                                    iconSize={11}
                                                    className="p-1 text-[var(--muted)] hover:text-[var(--accent)]"
                                                    title="Copy Gmail"
                                                />
                                            )}
                                        </div>
                                    </div>
                                    {selectedTxn.userId && selectedTxn.userId !== selectedTxn.email && (
                                        <div>
                                            <span className="text-[10px] text-[var(--muted)] block">User ID</span>
                                            <p className="font-mono text-[var(--foreground)]/80 text-[11px] truncate">
                                                {selectedTxn.userId}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Transaction Reference & Description */}
                            <div className="p-3 rounded-xl bg-[var(--background)] border border-[var(--border)]/60 space-y-2">
                                <span className="text-[9px] font-bold uppercase tracking-wider text-[var(--muted)] block">
                                    Reference & Description
                                </span>
                                <div className="space-y-2 text-xs">
                                    <div>
                                        <span className="text-[10px] text-[var(--muted)] block">Transaction ID</span>
                                        <div className="flex items-center justify-between gap-1 font-mono">
                                            <span className="font-semibold text-[var(--foreground)] text-[11px] break-all">
                                                {selectedTxn.transactionId}
                                            </span>
                                            <CopyButton
                                                text={selectedTxn.transactionId}
                                                variant="icon"
                                                iconSize={11}
                                                className="p-1 text-[var(--muted)] hover:text-[var(--accent)] shrink-0"
                                                title="Copy Txn ID"
                                            />
                                        </div>
                                    </div>

                                    {selectedTxn.description && (
                                        <div>
                                            <span className="text-[10px] text-[var(--muted)] block">Description / Note</span>
                                            <p className="text-[11px] text-[var(--foreground)]/90 bg-[var(--card)] p-2 rounded-lg border border-[var(--border)]/40 leading-relaxed">
                                                {selectedTxn.description}
                                            </p>
                                        </div>
                                    )}

                                    <div>
                                        <span className="text-[10px] text-[var(--muted)] block">Date & Time</span>
                                        <p className="font-mono text-[11px] text-[var(--foreground)]">
                                            {formatDate(selectedTxn.createdAt)} at {formatTime(selectedTxn.createdAt)}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Status Change Actions */}
                            <div className="p-3 rounded-xl bg-[var(--background)] border border-[var(--border)]/60 space-y-2">
                                <span className="text-[9px] font-bold uppercase tracking-wider text-[var(--muted)] block">
                                    Update Status
                                </span>
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        type="button"
                                        disabled={selectedTxn.status === "success"}
                                        onClick={() => {
                                            handleStatusUpdate(selectedTxn._id, "success");
                                            setSelectedTxn(null);
                                        }}
                                        className="py-2 px-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-all disabled:opacity-40"
                                    >
                                        <CheckCircle2 size={13} />
                                        <span>Mark Success</span>
                                    </button>
                                    <button
                                        type="button"
                                        disabled={selectedTxn.status === "failed"}
                                        onClick={() => {
                                            handleStatusUpdate(selectedTxn._id, "failed");
                                            setSelectedTxn(null);
                                        }}
                                        className="py-2 px-3 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-all disabled:opacity-40"
                                    >
                                        <XCircle size={13} />
                                        <span>Mark Failed</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
