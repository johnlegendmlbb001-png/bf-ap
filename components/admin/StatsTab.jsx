"use client";

import { useEffect, useState } from "react";
import {
    FiUser,
    FiRefreshCw,
    FiPlus,
    FiMinus,
    FiMail,
    FiDollarSign,
    FiSearch,
    FiFilter,
    FiCheckCircle,
    FiXCircle,
    FiChevronDown,
    FiClock,
    FiArrowDownLeft,
    FiArrowUpRight
} from "react-icons/fi";
import { Loader2 } from "lucide-react";
import { formatPrice } from "@/utils/currency";
import apiClient from "@/utils/apiClient";
import CopyButton from "@/components/UI/CopyButton";

export default function StatsTab() {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState({
        totalBalance: 0,
        activeWallets: 0,
        wallets: [],
        pagination: { total: 0, page: 1, limit: 10, totalPages: 1 }
    });

    // Wallet List State
    const [walletPage, setWalletPage] = useState(1);
    const [walletSearch, setWalletSearch] = useState("");
    const [walletLoading, setWalletLoading] = useState(false);

    // Manage Wallet State
    const [manageEmail, setManageEmail] = useState("");
    const [manageAmount, setManageAmount] = useState("");
    const [manageDesc, setManageDesc] = useState("");
    const [updating, setUpdating] = useState(false);
    const [isManageOpen, setIsManageOpen] = useState(false);

    // History State
    const [history, setHistory] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [historyPage, setHistoryPage] = useState(1);
    const [historySearch, setHistorySearch] = useState("");
    const [historyType, setHistoryType] = useState("");
    const [historyStatus, setHistoryStatus] = useState("");
    const [historyTotalPages, setHistoryTotalPages] = useState(1);
    const [showHistoryFilters, setShowHistoryFilters] = useState(false);
    const hasActiveHistoryFilters = Boolean(historyType || historyStatus);

    // Tab State
    const [activeTab, setActiveTab] = useState("history"); // history | wallets

    // Modal State
    const [selectedUserForWallet, setSelectedUserForWallet] = useState(null);
    const [quickAmount, setQuickAmount] = useState("");
    const [quickDesc, setQuickDesc] = useState("");

    /* ================= FETCH STATS ================= */
    const fetchStats = async () => {
        try {
            setLoading(true);
            const res = await apiClient.get(`/api/admin/stats`);
            const json = res.data;
            if (json.success) {
                setData(prev => ({
                    ...prev,
                    totalBalance: json.data.totalBalance,
                    activeWallets: json.data.activeWallets
                }));
            }
        } catch (err) {
            console.error("Failed to fetch statistics", err);
        } finally {
            setLoading(false);
        }
    };

    /* ================= FETCH WALLET LIST ================= */
    const fetchWallets = async () => {
        try {
            setWalletLoading(true);
            const params = new URLSearchParams({
                page: walletPage,
                limit: 10,
                search: walletSearch
            });

            const res = await apiClient.get(`/api/admin/stats/data?${params}`);
            const json = res.data;
            if (json.success) {
                setData(prev => ({
                    ...prev,
                    wallets: json.data || [],
                    pagination: json.pagination || { total: 0, page: 1, limit: 10, totalPages: 1 }
                }));
            }
        } catch (err) {
            console.error("Failed to fetch wallet list", err);
        } finally {
            setWalletLoading(false);
        }
    };

    /* ================= FETCH HISTORY ================= */
    const fetchHistory = async () => {
        try {
            setHistoryLoading(true);
            const params = new URLSearchParams({
                page: historyPage,
                limit: 10,
                search: historySearch,
                type: historyType,
                status: historyStatus
            });

            const res = await apiClient.get(`/api/admin/wallet/history?${params}`);
            const json = res.data;
            if (json.success) {
                setHistory(json.data || []);
                setHistoryTotalPages(json.pagination?.totalPages || 1);
            }
        } catch (err) {
            console.error("Failed to fetch history", err);
        } finally {
            setHistoryLoading(false);
        }
    };

    /* ================= MANAGE WALLET ================= */
    const handleManageWallet = async (action, overrideEmail = null, overrideAmount = null, overrideDesc = null) => {
        const finalEmail = overrideEmail || manageEmail;
        const finalAmount = overrideAmount || manageAmount;
        const finalDesc = overrideDesc !== null ? overrideDesc : manageDesc;

        if (!finalEmail || !finalAmount || Number(finalAmount) <= 0) {
            alert("Please enter a valid email and amount");
            return;
        }

        try {
            setUpdating(true);
            const rate = Number(process.env.NEXT_PUBLIC_USD_RATE) || 98;

            const res = await apiClient.post("/api/admin/wallet/manage", {
                email: finalEmail,
                amount: Math.round(Number(finalAmount) * rate),
                action,
                description: finalDesc
            });

            const json = res.data;

            if (res.status !== 200 && res.status !== 201) {
                alert(json.message || "Failed to update wallet");
            } else {
                setManageEmail("");
                setManageAmount("");
                setManageDesc("");
                setQuickAmount("");
                setQuickDesc("");
                setSelectedUserForWallet(null);
                fetchStats();
                fetchWallets();
                fetchHistory();
            }
        } catch (err) {
            console.error("Wallet update error", err);
            alert("Something went wrong");
        } finally {
            setUpdating(false);
        }
    };

    /* ================= UPDATE STATUS ================= */
    const handleStatusUpdate = async (id, newStatus) => {
        if (!confirm(`Are you sure you want to mark this transaction as ${newStatus}?`)) return;

        try {
            const res = await apiClient.post("/api/admin/wallet/update-status", { id, status: newStatus });
            const json = res.data;

            if (json.success) {
                alert(json.message);
                fetchHistory();
                fetchStats();
                fetchWallets();
            } else {
                alert(json.message || "Failed to update status");
            }
        } catch (err) {
            console.error("Status update error", err);
            alert("Failed to update status");
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    useEffect(() => {
        if (activeTab === "history") {
            fetchHistory();
        }
    }, [historyPage, historySearch, historyType, historyStatus, activeTab]);

    useEffect(() => {
        if (activeTab === "wallets") {
            fetchWallets();
        }
    }, [walletPage, walletSearch, activeTab]);

    return (
        <div className="space-y-4 pb-8">
            {/* ================= HEADER ================= */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
                <div>
                    <h2 className="text-base font-bold text-[var(--foreground)]">
                        Wallet Management
                    </h2>
                    <p className="text-xs text-[var(--muted)]">
                        Manage user balances &amp; view transaction history
                    </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                    {/* TABS */}
                    <div className="flex bg-[var(--background)] p-1 rounded-lg border border-[var(--border)]">
                        <button
                            onClick={() => setActiveTab("history")}
                            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                                activeTab === "history" ? "bg-[var(--accent)] text-white" : "text-[var(--muted)] hover:text-[var(--foreground)]"
                            }`}
                        >
                            History
                        </button>
                        <button
                            onClick={() => setActiveTab("wallets")}
                            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                                activeTab === "wallets" ? "bg-[var(--accent)] text-white" : "text-[var(--muted)] hover:text-[var(--foreground)]"
                            }`}
                        >
                            Wallets
                        </button>
                    </div>

                    <button
                        onClick={() => {
                            fetchStats();
                            if (activeTab === "history") fetchHistory();
                            else fetchWallets();
                        }}
                        disabled={loading || (activeTab === "history" ? historyLoading : walletLoading)}
                        className="p-1.5 rounded-lg border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors disabled:opacity-50"
                        title="Refresh Data"
                    >
                        <FiRefreshCw size={13} className={loading || (activeTab === "history" ? historyLoading : walletLoading) ? "animate-spin" : ""} />
                    </button>
                </div>
            </div>

            {/* ================= MANUAL ADJUST ACCORDION ================= */}
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
                <button
                    onClick={() => setIsManageOpen(!isManageOpen)}
                    className="w-full flex items-center justify-between p-3.5 text-left text-xs font-semibold text-[var(--foreground)] hover:bg-[var(--foreground)]/[0.01] transition-colors"
                >
                    <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
                        <span>Add or Remove Money Manually</span>
                    </div>
                    <FiChevronDown size={14} className={`text-[var(--muted)] transition-transform ${isManageOpen ? "rotate-180" : ""}`} />
                </button>

                {isManageOpen && (
                    <div className="p-3.5 pt-0 border-t border-[var(--border)]/60">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 items-end gap-2.5 pt-3">
                            <div className="flex flex-col gap-1">
                                <label className="text-[10px] text-[var(--muted)]">User Email</label>
                                <div className="relative">
                                    <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={12} />
                                    <input
                                        type="email"
                                        value={manageEmail}
                                        onChange={(e) => setManageEmail(e.target.value)}
                                        placeholder="user@example.com"
                                        className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-[10px] text-[var(--muted)]">Amount ($)</label>
                                <div className="relative">
                                    <FiDollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={12} />
                                    <input
                                        type="number"
                                        value={manageAmount}
                                        onChange={(e) => setManageAmount(e.target.value)}
                                        placeholder="0.00"
                                        min="0"
                                        className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-[10px] text-[var(--muted)]">Description (optional)</label>
                                <input
                                    type="text"
                                    value={manageDesc}
                                    onChange={(e) => setManageDesc(e.target.value)}
                                    placeholder="Bonus, Refund..."
                                    className="w-full px-3 py-1.5 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
                                />
                            </div>

                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleManageWallet("add")}
                                    disabled={updating}
                                    className="flex-1 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-xs font-medium flex items-center justify-center gap-1 hover:bg-emerald-500/20 transition-colors disabled:opacity-50"
                                >
                                    <FiPlus size={12} /> Add
                                </button>
                                <button
                                    onClick={() => handleManageWallet("remove")}
                                    disabled={updating}
                                    className="flex-1 py-1.5 rounded-lg bg-rose-500/10 text-rose-500 border border-rose-500/20 text-xs font-medium flex items-center justify-center gap-1 hover:bg-rose-500/20 transition-colors disabled:opacity-50"
                                >
                                    <FiMinus size={12} /> Deduct
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* ================= TAB 1: HISTORY ================= */}
            {activeTab === "history" && (
                <div className="space-y-3">
                    <div className="flex gap-2 items-center">
                        <div className="relative flex-1">
                            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={13} />
                            <input
                                value={historySearch}
                                onChange={(e) => { setHistorySearch(e.target.value); setHistoryPage(1); }}
                                placeholder="Search transactions..."
                                className="w-full pl-9 pr-3 py-2 rounded-lg bg-[var(--card)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] placeholder:text-[var(--muted)]/50"
                            />
                        </div>
                        
                        <div className="flex gap-1.5 shrink-0">
                            <button
                                onClick={() => setShowHistoryFilters(true)}
                                className={`px-3 py-2 rounded-lg border text-xs flex items-center gap-1.5 transition-colors ${
                                    hasActiveHistoryFilters
                                        ? "bg-[var(--accent)] text-white border-[var(--accent)] font-semibold shadow-sm"
                                        : "bg-[var(--card)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)]"
                                }`}
                                title="Filters"
                            >
                                <FiFilter size={12} /> Filter
                                {hasActiveHistoryFilters && (
                                    <span className="w-1.5 h-1.5 rounded-full bg-white ml-0.5" />
                                )}
                            </button>

                            {hasActiveHistoryFilters && (
                                <button
                                    onClick={() => {
                                        setHistoryType("");
                                        setHistoryStatus("");
                                        setHistoryPage(1);
                                    }}
                                    className="px-3 py-2 rounded-lg border border-rose-500/20 text-rose-500 hover:bg-rose-500/10 text-xs transition-colors"
                                >
                                    Clear
                                </button>
                            )}
                        </div>
                    </div>

                    {/* TABLE */}
                    <div className="hidden md:block rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-[var(--background)] border-b border-[var(--border)] text-[var(--muted)]">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Transaction ID</th>
                                    <th className="px-4 py-3 font-medium">User</th>
                                    <th className="px-4 py-3 font-medium">Type</th>
                                    <th className="px-4 py-3 font-medium">Amount</th>
                                    <th className="px-4 py-3 font-medium">Status</th>
                                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                                    <th className="px-4 py-3 font-medium text-right">Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--border)]">
                                {historyLoading ? (
                                    <tr>
                                        <td colSpan="7" className="px-4 py-12 text-center text-[var(--muted)]">
                                            <Loader2 className="animate-spin mx-auto mb-2" size={18} />
                                            Loading history...
                                        </td>
                                    </tr>
                                ) : history.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="px-4 py-12 text-center text-[var(--muted)]">
                                            No transactions found.
                                        </td>
                                    </tr>
                                ) : (
                                    history.map((txn) => (
                                        <tr key={txn._id} className="hover:bg-[var(--foreground)]/[0.01] transition-colors">
                                            <td className="px-4 py-3">
                                                <span className="font-mono text-[10px] text-[var(--muted)] block">{txn.transactionId}</span>
                                                <span className="text-[10px] text-[var(--muted)]/70 block mt-0.5">{txn.description}</span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="font-medium text-[var(--foreground)] block">{txn.userId}</span>
                                                {txn.email && <span className="text-[10px] text-[var(--muted)] block">{txn.email}</span>}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`inline-flex px-1.5 py-0.5 rounded text-[9px] font-semibold uppercase ${
                                                    txn.type === "credit" ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500"
                                                }`}>
                                                    {txn.type}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`font-mono font-semibold ${txn.type === "credit" ? "text-emerald-500" : "text-rose-500"}`}>
                                                    {txn.type === "credit" ? "+" : "-"}{formatPrice(txn.amount)}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium ${
                                                    txn.status === "success" ? "bg-emerald-500/10 text-emerald-500" : txn.status === "failed" ? "bg-rose-500/10 text-rose-500" : "bg-amber-500/10 text-amber-500"
                                                }`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${
                                                        txn.status === "success" ? "bg-emerald-500" : txn.status === "failed" ? "bg-rose-500" : "bg-amber-500"
                                                    }`} />
                                                    {txn.status || "success"}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    {txn.status !== "success" && (
                                                        <button
                                                            onClick={() => handleStatusUpdate(txn._id, "success")}
                                                            className="p-1 rounded text-emerald-500 hover:bg-emerald-500/10 transition-colors"
                                                            title="Mark Success"
                                                        >
                                                            <FiCheckCircle size={13} />
                                                        </button>
                                                    )}
                                                    {txn.status !== "failed" && (
                                                        <button
                                                            onClick={() => handleStatusUpdate(txn._id, "failed")}
                                                            className="p-1 rounded text-rose-500 hover:bg-rose-500/10 transition-colors"
                                                            title="Mark Failed"
                                                        >
                                                            <FiXCircle size={13} />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-right text-[10px] text-[var(--muted)] font-mono">
                                                {new Date(txn.createdAt).toLocaleString("en-IN")}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* MOBILE CARDS */}
                    <div className="md:hidden space-y-2.5">
                        {historyLoading ? (
                            <div className="p-8 text-center text-[var(--muted)] border border-[var(--border)] rounded-xl bg-[var(--card)]">
                                <Loader2 className="animate-spin mx-auto mb-2 text-[var(--accent)]" size={18} />
                                Loading history...
                            </div>
                        ) : history.length === 0 ? (
                            <div className="p-8 text-center text-[var(--muted)] border border-[var(--border)] rounded-xl bg-[var(--card)] text-xs">
                                No transactions found.
                            </div>
                        ) : (
                            history.map((txn) => (
                                <div key={txn._id} className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--card)] space-y-2.5 shadow-sm">
                                    {/* Top Row: User details & Amount */}
                                    <div className="flex justify-between items-start gap-2">
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                <span className="text-xs font-semibold text-[var(--foreground)] truncate">
                                                    {txn.userId || txn.email || "Unknown User"}
                                                </span>
                                                {txn.userId && (
                                                    <CopyButton text={txn.userId} variant="icon" iconSize={10} className="p-0.5 text-[var(--muted)] hover:text-[var(--accent)]" title="Copy User ID" />
                                                )}
                                            </div>
                                            {txn.email && txn.userId && (
                                                <p className="text-[10px] text-[var(--muted)] truncate mt-0.5">{txn.email}</p>
                                            )}
                                        </div>
                                        <div className="text-right shrink-0">
                                            <span className={`text-xs font-bold font-mono block ${txn.type === "credit" ? "text-emerald-500" : "text-rose-500"}`}>
                                                {txn.type === "credit" ? "+" : "-"}{formatPrice(txn.amount)}
                                            </span>
                                            <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider mt-0.5 ${
                                                txn.type === "credit" ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20" : "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                                            }`}>
                                                {txn.type === "credit" ? <FiArrowDownLeft size={9} /> : <FiArrowUpRight size={9} />}
                                                {txn.type === "credit" ? "Added" : "Spent"}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Middle: Txn ID & Description */}
                                    <div className="bg-[var(--background)]/70 rounded-lg p-2 border border-[var(--border)]/40 space-y-1">
                                        <div className="flex items-center justify-between gap-1 text-[10px] font-mono">
                                            <span className="text-[var(--muted)] truncate" title={txn.transactionId}>
                                                {txn.transactionId}
                                            </span>
                                            <CopyButton text={txn.transactionId} variant="icon" iconSize={10} className="p-0.5 text-[var(--muted)]" title="Copy Txn ID" />
                                        </div>
                                        {txn.description && (
                                            <p className="text-[11px] text-[var(--foreground)] font-medium leading-tight break-words">
                                                {txn.description}
                                            </p>
                                        )}
                                    </div>

                                    {/* Bottom: Date/Time, Status & Actions */}
                                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-[var(--border)]/40 text-[10px]">
                                        <div className="flex items-center gap-1 text-[var(--muted)] font-mono">
                                            <FiClock size={10} className="shrink-0" />
                                            <span>
                                                {new Date(txn.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "2-digit" })}{" "}
                                                {new Date(txn.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-semibold uppercase ${
                                                txn.status === "success"
                                                    ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                                                    : txn.status === "failed"
                                                    ? "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                                                    : "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                                            }`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${
                                                    txn.status === "success" ? "bg-emerald-500" : txn.status === "failed" ? "bg-rose-500" : "bg-amber-500 animate-pulse"
                                                }`} />
                                                {txn.status || "success"}
                                            </span>

                                            {/* Action buttons on mobile */}
                                            {txn.status !== "success" && (
                                                <button
                                                    onClick={() => handleStatusUpdate(txn._id, "success")}
                                                    className="p-1 rounded bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 hover:bg-emerald-500/20 transition-colors"
                                                    title="Mark Success"
                                                >
                                                    <FiCheckCircle size={12} />
                                                </button>
                                            )}
                                            {txn.status !== "failed" && (
                                                <button
                                                    onClick={() => handleStatusUpdate(txn._id, "failed")}
                                                    className="p-1 rounded bg-rose-500/10 text-rose-500 border border-rose-500/20 hover:bg-rose-500/20 transition-colors"
                                                    title="Mark Failed"
                                                >
                                                    <FiXCircle size={12} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* PAGINATION */}
                    {historyTotalPages > 1 && (
                        <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]">
                            <span className="text-xs text-[var(--muted)]">Page {historyPage} of {historyTotalPages}</span>
                            <div className="flex gap-2">
                                <button
                                    disabled={historyPage === 1}
                                    onClick={() => setHistoryPage(p => Math.max(1, p - 1))}
                                    className="px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-30 transition-colors"
                                >
                                    Prev
                                </button>
                                <button
                                    disabled={historyPage === historyTotalPages}
                                    onClick={() => setHistoryPage(p => Math.min(historyTotalPages, p + 1))}
                                    className="px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-30 transition-colors"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* ================= TAB 2: WALLETS ================= */}
            {activeTab === "wallets" && (
                <div className="space-y-3">
                    <div className="flex gap-2 items-center justify-between">
                        <div className="relative flex-1">
                            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={13} />
                            <input
                                value={walletSearch}
                                onChange={(e) => { setWalletSearch(e.target.value); setWalletPage(1); }}
                                placeholder="Search users by name or email..."
                                className="w-full pl-9 pr-3 py-2 rounded-lg bg-[var(--card)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
                            />
                        </div>
                    </div>

                    {/* WALLETS TABLE (DESKTOP) */}
                    <div className="hidden md:block rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
                        <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs min-w-[380px]">
                            <thead className="bg-[var(--background)] border-b border-[var(--border)] text-[var(--muted)]">
                                <tr>
                                    <th className="px-4 py-3 font-medium w-12 text-center">#</th>
                                    <th className="px-4 py-3 font-medium">User</th>
                                    <th className="px-4 py-3 font-medium">Email / ID</th>
                                    <th className="px-4 py-3 font-medium text-right">Balance</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--border)]">
                                {walletLoading ? (
                                    <tr><td colSpan="4" className="px-4 py-12 text-center text-[var(--muted)]"><Loader2 className="animate-spin mx-auto mb-2" size={18} />Loading wallets...</td></tr>
                                ) : (!data.wallets || !data.wallets.length) ? (
                                    <tr><td colSpan="4" className="px-4 py-12 text-center text-[var(--muted)]">No users found.</td></tr>
                                ) : (
                                    data.wallets.map((user, idx) => (
                                        <tr key={user._id} className="hover:bg-[var(--foreground)]/[0.01] transition-colors">
                                            <td className="px-4 py-3 text-center text-[var(--muted)] font-mono">
                                                {(data.pagination.page - 1) * data.pagination.limit + idx + 1}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-medium text-[var(--foreground)]">{user.name || "Unknown"}</span>
                                                    {user.userType === "owner" && (
                                                        <span className="px-1.5 py-0.5 rounded text-[9px] bg-rose-500/10 text-rose-500 font-semibold">OWNER</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <p className="text-[var(--foreground)]">{user.email || "No Email"}</p>
                                                <p className="text-[10px] text-[var(--muted)] font-mono">{user.userId}</p>
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <span className="font-mono font-semibold text-[var(--foreground)]">{formatPrice(user.wallet)}</span>
                                                    <button
                                                        onClick={() => {
                                                            setSelectedUserForWallet(user);
                                                            setQuickAmount("");
                                                        }}
                                                        className="p-1 rounded-md border border-[var(--border)] text-[var(--muted)] hover:text-[var(--accent)] hover:border-[var(--accent)]/30 transition-colors"
                                                        title="Adjust Balance"
                                                    >
                                                        <FiDollarSign size={13} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                        </div>
                    </div>

                    {/* WALLETS MOBILE CARDS */}
                    <div className="md:hidden space-y-2.5">
                        {walletLoading ? (
                            <div className="p-8 text-center text-[var(--muted)] border border-[var(--border)] rounded-xl bg-[var(--card)]">
                                <Loader2 className="animate-spin mx-auto mb-2 text-[var(--accent)]" size={18} />
                                Loading wallets...
                            </div>
                        ) : (!data.wallets || !data.wallets.length) ? (
                            <div className="p-8 text-center text-[var(--muted)] border border-[var(--border)] rounded-xl bg-[var(--card)] text-xs">
                                No users found.
                            </div>
                        ) : (
                            data.wallets.map((user, idx) => (
                                <div key={user._id} className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--card)] space-y-2.5 shadow-sm">
                                    <div className="flex justify-between items-start gap-2">
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                <span className="text-xs font-semibold text-[var(--foreground)] truncate">
                                                    {user.name || "Unknown User"}
                                                </span>
                                                {user.userType === "owner" && (
                                                    <span className="px-1.5 py-0.5 rounded text-[8px] bg-rose-500/10 text-rose-500 font-bold border border-rose-500/20">
                                                        OWNER
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-[11px] text-[var(--foreground)]/80 truncate mt-0.5">{user.email || "No Email"}</p>
                                            <div className="flex items-center gap-1 text-[10px] font-mono text-[var(--muted)] mt-1">
                                                <span>ID: {user.userId}</span>
                                                {user.userId && (
                                                    <CopyButton text={user.userId} variant="icon" iconSize={10} className="p-0.5 text-[var(--muted)]" title="Copy User ID" />
                                                )}
                                            </div>
                                        </div>

                                        <div className="text-right shrink-0">
                                            <span className="text-xs font-bold font-mono text-[var(--foreground)] block">
                                                {formatPrice(user.wallet)}
                                            </span>
                                            <button
                                                onClick={() => {
                                                    setSelectedUserForWallet(user);
                                                    setQuickAmount("");
                                                }}
                                                className="mt-1.5 px-2.5 py-1 rounded-lg border border-[var(--accent)]/30 bg-[var(--accent)]/10 text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white text-[10px] font-semibold flex items-center gap-1 transition-all"
                                                title="Adjust Balance"
                                            >
                                                <FiDollarSign size={10} /> Adjust
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* PAGINATION */}
                    {data.pagination?.totalPages > 1 && (
                        <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]">
                            <span className="text-xs text-[var(--muted)]">Page {data.pagination.page} of {data.pagination.totalPages}</span>
                            <div className="flex gap-2">
                                <button
                                    disabled={data.pagination.page === 1}
                                    onClick={() => setWalletPage(p => Math.max(1, p - 1))}
                                    className="px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-30 transition-colors"
                                >
                                    Prev
                                </button>
                                <button
                                    disabled={data.pagination.page === data.pagination.totalPages}
                                    onClick={() => setWalletPage(p => Math.min(data.pagination.totalPages, p + 1))}
                                    className="px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-30 transition-colors"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* ================= QUICK ADJUST MODAL ================= */}
            {selectedUserForWallet && (
                <div className="fixed inset-0 z-[1500] flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSelectedUserForWallet(null)} />
                    <div className="relative w-full max-w-sm bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-2xl p-5 space-y-4">
                        <div className="flex justify-between items-center pb-2 border-b border-[var(--border)]">
                            <div>
                                <h3 className="text-sm font-semibold text-[var(--foreground)]">Quick Adjust</h3>
                                <p className="text-xs text-[var(--muted)]">{selectedUserForWallet.email}</p>
                            </div>
                            <button onClick={() => setSelectedUserForWallet(null)} className="p-1 rounded text-[var(--muted)] hover:text-[var(--foreground)]">
                                <FiXCircle size={16} />
                            </button>
                        </div>

                        <div className="flex justify-between items-center text-xs p-2.5 rounded-lg bg-[var(--background)] border border-[var(--border)]">
                            <span className="text-[var(--muted)]">Current Balance:</span>
                            <span className="font-semibold text-[var(--foreground)] font-mono">{formatPrice(selectedUserForWallet.wallet)}</span>
                        </div>

                        <div className="space-y-3">
                            <div>
                                <label className="text-[10px] text-[var(--muted)] block mb-1">Amount ($)</label>
                                <input
                                    autoFocus
                                    type="number"
                                    value={quickAmount}
                                    onChange={(e) => setQuickAmount(e.target.value)}
                                    placeholder="Enter amount..."
                                    className="w-full px-3 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)] text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] font-mono"
                                />
                            </div>

                            <div>
                                <label className="text-[10px] text-[var(--muted)] block mb-1">Reason (Optional)</label>
                                <input
                                    type="text"
                                    value={quickDesc}
                                    onChange={(e) => setQuickDesc(e.target.value)}
                                    placeholder="e.g. Manual topup adjustment"
                                    className="w-full px-3 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
                                />
                            </div>

                            <div className="flex gap-2 pt-2">
                                <button
                                    onClick={() => handleManageWallet("remove", selectedUserForWallet.email, quickAmount, quickDesc)}
                                    disabled={updating || !quickAmount}
                                    className="flex-1 py-2 rounded-lg bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white border border-rose-500/20 text-xs font-medium flex items-center justify-center gap-1 transition-colors disabled:opacity-40"
                                >
                                    <FiMinus size={13} /> Deduct
                                </button>
                                <button
                                    onClick={() => handleManageWallet("add", selectedUserForWallet.email, quickAmount, quickDesc)}
                                    disabled={updating || !quickAmount}
                                    className="flex-1 py-2 rounded-lg bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white border border-emerald-500/20 text-xs font-medium flex items-center justify-center gap-1 transition-colors disabled:opacity-40"
                                >
                                    <FiPlus size={13} /> Add
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ================= HISTORY FILTER DRAWER ================= */}
            {showHistoryFilters && (
                <div className="fixed inset-0 z-[1200] flex justify-end">
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowHistoryFilters(false)} />
                    <div className="relative w-full max-w-xs bg-[var(--card)] border-l border-[var(--border)] shadow-2xl p-5 space-y-5 flex flex-col justify-between">
                        <div className="space-y-4">
                            <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
                                <span className="text-sm font-semibold text-[var(--foreground)]">Filter Transactions</span>
                                <button onClick={() => setShowHistoryFilters(false)} className="p-1.5 rounded-lg hover:bg-[var(--foreground)]/5 text-[var(--muted)]">
                                    <FiXCircle size={15} />
                                </button>
                            </div>

                            {/* Action / Type Filter */}
                            <div>
                                <p className="text-[10px] text-[var(--muted)] font-semibold uppercase tracking-wider mb-2">Action / Type</p>
                                <div className="grid grid-cols-3 gap-1.5">
                                    {[
                                        { val: "", label: "All" },
                                        { val: "credit", label: "Added (+)" },
                                        { val: "debit", label: "Spent (-)" },
                                    ].map((opt) => (
                                        <button
                                            key={opt.val}
                                            onClick={() => {
                                                setHistoryType(opt.val);
                                                setHistoryPage(1);
                                            }}
                                            className={`py-2 px-1 rounded-lg text-xs font-medium text-center transition-all ${
                                                historyType === opt.val
                                                    ? "bg-[var(--accent)] text-white font-semibold"
                                                    : "border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] bg-[var(--background)]"
                                            }`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Status Filter */}
                            <div>
                                <p className="text-[10px] text-[var(--muted)] font-semibold uppercase tracking-wider mb-2">Status</p>
                                <div className="grid grid-cols-2 gap-1.5">
                                    {[
                                        { val: "", label: "All Status" },
                                        { val: "success", label: "Success" },
                                        { val: "failed", label: "Failed" },
                                        { val: "pending", label: "Pending" },
                                    ].map((opt) => (
                                        <button
                                            key={opt.val}
                                            onClick={() => {
                                                setHistoryStatus(opt.val);
                                                setHistoryPage(1);
                                            }}
                                            className={`py-2 px-2 rounded-lg text-xs font-medium text-center capitalize transition-all ${
                                                historyStatus === opt.val
                                                    ? "bg-[var(--accent)] text-white font-semibold"
                                                    : "border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] bg-[var(--background)]"
                                            }`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Drawer Actions */}
                        <div className="flex gap-2 pt-4 border-t border-[var(--border)]">
                            <button
                                onClick={() => {
                                    setHistoryType("");
                                    setHistoryStatus("");
                                    setHistoryPage(1);
                                }}
                                className="flex-1 py-2 rounded-lg border border-[var(--border)] text-xs font-medium text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
                            >
                                Reset
                            </button>
                            <button
                                onClick={() => setShowHistoryFilters(false)}
                                className="flex-1 py-2 rounded-lg bg-[var(--accent)] text-white text-xs font-semibold hover:brightness-110 transition-colors"
                            >
                                Apply
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
