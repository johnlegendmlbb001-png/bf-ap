"use client";

import { useEffect, useState, useCallback } from "react";
import {
    RefreshCcw,
    Users,
    Package,
    Wallet,
    MessageSquare,
    Key,
    Clock,
    Activity,
    CheckCircle2,
    CreditCard,
    Gamepad2,
    SlidersHorizontal,
    Calendar,
    RotateCcw,
    X,
} from "lucide-react";
import { formatPrice } from "@/utils/currency";
import apiClient from "@/utils/apiClient";
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/UI/Skeleton";
import AdminDrawer from "@/components/admin/common/AdminDrawer";

const HourlyTrafficHeatmap = dynamic(
    () => import("@/components/Dashboard/AnalyticsCharts").then((mod) => mod.HourlyTrafficHeatmap),
    { ssr: false }
);

const TIMEFRAMES = [
    { value: 1, label: "1D" },
    { value: 7, label: "7D" },
    { value: 30, label: "30D" },
    { value: 90, label: "90D" },
    { value: "all", label: "ALL" },
];

export default function DashboardTab() {
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [timeframe, setTimeframe] = useState(1);
    const [dateRange, setDateRange] = useState({ from: "", to: "" });
    const [showFilters, setShowFilters] = useState(false);
    const [draftFilters, setDraftFilters] = useState({ timeframe: 1, from: "", to: "" });
    const [lastUpdated, setLastUpdated] = useState(null);

    const hasCustomRange = Boolean(dateRange.from || dateRange.to);
    const timeframeLabel = hasCustomRange
        ? `${dateRange.from || "Start"} to ${dateRange.to || "Now"}`
        : timeframe === "all"
        ? "All Time"
        : `${timeframe}d`;
    
    const [data, setData] = useState({
        walletTotalUsers: 0,
        totalRevenue: 0,
        totalOrders: 0,
        failedOrders: 0,
        pendingOrders: 0,
        successRate: 100,
        aov: 0,
        peakHour: null,
        peakHourInfo: null,
        hourlyTraffic: [],
        topCustomers: [],
        topProducts: [],
        highestSoldItem: null,
        paymentMethods: [],
        topGames: [],
    });

    const [apiBalance, setApiBalance] = useState(null);
    const [providerBalances, setProviderBalances] = useState({
        oneGame: null,
        smileOne: null,
        topzy: null,
    });

    const openFilterSheet = () => {
        setDraftFilters({
            timeframe,
            from: dateRange.from,
            to: dateRange.to,
        });
        setShowFilters(true);
    };

    const fetchDashboardData = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);

        try {
            let dashboardUrl = "/api/admin/dashboard";
            if (dateRange.from || dateRange.to) {
                const params = new URLSearchParams();
                if (dateRange.from) params.set("from", dateRange.from);
                if (dateRange.to) params.set("to", dateRange.to);
                dashboardUrl += `?${params.toString()}`;
            } else {
                dashboardUrl += `?days=${timeframe}`;
            }

            const [statsRes, balanceRes] = await Promise.all([
                apiClient.get(dashboardUrl),
                apiClient.get("/api/game/balance")
            ]);

            if (statsRes.data?.success) {
                setData(statsRes.data.data);
            }

            if (balanceRes.data?.success) {
                if (balanceRes.data?.providers) {
                    setProviderBalances({
                        oneGame: balanceRes.data.providers.oneGame?.balance ?? null,
                        smileOne: balanceRes.data.providers.smileOne?.balance ?? null,
                        topzy: balanceRes.data.providers.topzy?.balance ?? null,
                    });
                }
                setApiBalance(balanceRes.data?.balance?.data?.balance ?? balanceRes.data.balance);
            }

            setLastUpdated(new Date());
        } catch (err) {
            console.error("Dashboard fetch failed", err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [timeframe, dateRange]);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    const top6Products = (data.topProducts || []).slice(0, 6);

    return (
        <div className="space-y-4 pb-8 max-w-full overflow-x-hidden">
            {/* HEADER */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2 border-b border-[var(--border)]">
                <div className="min-w-0">
                    <h2 className="text-base font-bold text-[var(--foreground)] truncate">Overview Dashboard</h2>
                    {lastUpdated && (
                        <p className="text-[10px] text-[var(--muted)] flex items-center gap-1.5 truncate">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                            Updated at {lastUpdated.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })}
                        </p>
                    )}
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto flex-wrap">
                    {/* TIMEFRAME SELECTOR */}
                    <div className="flex bg-[var(--background)] p-0.5 sm:p-1 rounded-lg border border-[var(--border)] overflow-x-auto no-scrollbar">
                        {TIMEFRAMES.map((t) => (
                            <button
                                key={t.value}
                                onClick={() => {
                                    setDateRange({ from: "", to: "" });
                                    setTimeframe(t.value);
                                }}
                                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer shrink-0 ${
                                    !hasCustomRange && timeframe === t.value
                                        ? "bg-[var(--accent)] text-white font-bold"
                                        : "text-[var(--muted)] hover:text-[var(--foreground)]"
                                }`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>

                    {/* CUSTOM RANGE PILL (if active) */}
                    {hasCustomRange && (
                        <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[var(--accent)]/15 border border-[var(--accent)] text-[var(--accent)] text-xs font-mono font-bold shrink-0">
                            <Calendar size={11} />
                            <span>{dateRange.from || "..."} - {dateRange.to || "..."}</span>
                            <button
                                type="button"
                                onClick={() => setDateRange({ from: "", to: "" })}
                                className="p-0.5 hover:text-white rounded cursor-pointer"
                                title="Clear custom date range"
                            >
                                <X size={11} />
                            </button>
                        </div>
                    )}

                    {/* FILTER BOTTOM SHEET BUTTON */}
                    <button
                        type="button"
                        onClick={openFilterSheet}
                        className={`p-1.5 rounded-lg border transition-all cursor-pointer relative shrink-0 ${
                            hasCustomRange
                                ? "border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)] shadow-xs"
                                : "border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5"
                        }`}
                        title="Filter by Date Range"
                    >
                        <SlidersHorizontal size={13} />
                        {hasCustomRange && (
                            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[var(--accent)]" />
                        )}
                    </button>

                    {/* REFRESH BUTTON */}
                    <button
                        onClick={() => fetchDashboardData(true)}
                        disabled={refreshing || loading}
                        className="p-1.5 rounded-lg border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5 transition-colors disabled:opacity-50 shrink-0 cursor-pointer"
                        title="Refresh Stats"
                    >
                        <RefreshCcw size={13} className={refreshing ? "animate-spin" : ""} />
                    </button>
                </div>
            </div>

            {loading && !data.totalRevenue ? (
                <div className="space-y-4">
                    {/* Top 3 Command Cards Skeleton */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border)] space-y-3.5">
                                <div className="flex items-center justify-between pb-2.5 border-b border-[var(--border)]/70">
                                    <Skeleton className="h-3.5 w-36" rounded="rounded-md" />
                                    <Skeleton className="h-4 w-16" rounded="rounded-full" />
                                </div>
                                <div className="grid grid-cols-2 gap-3 py-1">
                                    <div className="space-y-2">
                                        <Skeleton className="h-2.5 w-16" />
                                        <Skeleton className="h-6 w-24" rounded="rounded-md" />
                                        <Skeleton className="h-2.5 w-20" />
                                    </div>
                                    <div className="space-y-2">
                                        <Skeleton className="h-2.5 w-16" />
                                        <Skeleton className="h-6 w-24" rounded="rounded-md" />
                                        <Skeleton className="h-2.5 w-16" />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--border)]/70">
                                    <Skeleton className="h-8 w-full" rounded="rounded-lg" />
                                    <Skeleton className="h-8 w-full" rounded="rounded-lg" />
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Middle Row Skeleton */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                        <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border)] space-y-3">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-44 w-full" rounded="rounded-xl" />
                        </div>
                        <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border)] space-y-3">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-44 w-full" rounded="rounded-xl" />
                        </div>
                    </div>
                </div>
            ) : (
                <>
                    {/* REORGANIZED HIGH-DENSITY COMMAND CARDS (3 DOMAIN GROUPS, ULTRA-COMPACT) */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5">
                        {/* 1. REVENUE & ORDER PERFORMANCE */}
                        <div className="relative overflow-hidden p-2.5 sm:p-3 rounded-2xl bg-[var(--card)]/80 hover:border-[var(--accent)]/40 backdrop-blur-md border border-[var(--border)] flex flex-col justify-between shadow-2xs group transition-all">
                            {/* Background Tech Wave SVG */}
                            <svg
                                className="absolute right-0 top-0 h-full w-36 pointer-events-none transition-opacity duration-300 opacity-15 dark:opacity-25 group-hover:opacity-25 dark:group-hover:opacity-35 text-[var(--accent)]"
                                viewBox="0 0 160 100"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <path d="M10 50 L35 50 L50 20 L65 75 L80 35 L95 50 L160 50" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                                <circle cx="50" cy="20" r="2.5" fill="currentColor" />
                                <circle cx="65" cy="75" r="2.5" fill="currentColor" />
                                <circle cx="80" cy="35" r="2.5" fill="currentColor" />
                                <circle cx="120" cy="50" r="26" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" strokeOpacity="0.5" />
                            </svg>

                            <div className="relative z-10 flex items-center justify-between pb-1.5 border-b border-[var(--border)]/50">
                                <span className="text-[10px] font-bold text-[var(--foreground)] uppercase tracking-wider flex items-center gap-1.5">
                                    <Package size={13} className="text-[var(--accent)]" /> Revenue & Orders ({timeframeLabel})
                                </span>
                                <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-[var(--accent)]/10 text-[var(--accent)] font-bold border border-[var(--accent)]/20">
                                    {data.overallOrders || 0} Total TX
                                </span>
                            </div>

                            <div className="relative z-10 grid grid-cols-2 gap-2.5 py-1.5">
                                <div>
                                    <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--muted)] block">Total GMV</span>
                                    <span className="text-base sm:text-lg font-black font-mono text-[var(--foreground)] leading-tight">
                                        {formatPrice(data.overallRevenue || 0)}
                                    </span>
                                    <div className="flex items-center gap-1 mt-0.5">
                                        <span className="text-[9.5px] font-bold text-emerald-500 font-mono flex items-center gap-0.5">
                                            <CheckCircle2 size={9} /> {data.successRate ?? 100}%
                                        </span>
                                        <span className="text-[8.5px] text-[var(--muted)] font-mono">
                                            ({data.failedOrders || 0} fail)
                                        </span>
                                    </div>
                                </div>

                                <div className="text-right">
                                    <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--muted)] block">Success Sales</span>
                                    <span className="text-base sm:text-lg font-black font-mono text-emerald-400 leading-tight">
                                        {formatPrice(data.totalRevenue || 0)}
                                    </span>
                                    <span className="text-[9px] text-[var(--muted)] font-mono block mt-0.5">
                                        {data.totalOrders || 0} fulfilled
                                    </span>
                                </div>
                            </div>

                            <div className="relative z-10 grid grid-cols-2 gap-2.5 pt-1.5 border-t border-[var(--border)]/50 text-xs">
                                <div>
                                    <span className="text-[9px] font-bold text-[var(--muted)] flex items-center gap-1">
                                        <Activity size={9} className="text-[var(--accent)]" /> Avg Order
                                    </span>
                                    <p className="font-mono font-bold text-[var(--foreground)] mt-0.5 text-xs sm:text-sm">
                                        {formatPrice(data.aov || 0)}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <span className="text-[9px] font-bold text-[var(--muted)] flex items-center justify-end gap-1">
                                        <Clock size={9} className="text-amber-500" /> Peak Hour
                                    </span>
                                    <p className="font-mono font-bold text-amber-500 mt-0.5 truncate text-xs sm:text-sm">
                                        {data.peakHour?.label ? data.peakHour.label.split("(")[0].trim() : "None"}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* 2. PROVIDER & LIQUIDITY VAULT */}
                        <div className="relative overflow-hidden p-2.5 sm:p-3 rounded-2xl bg-[var(--card)]/80 hover:border-[var(--accent)]/40 backdrop-blur-md border border-[var(--border)] flex flex-col justify-between shadow-2xs group transition-all">
                            {/* Background Hex Mesh SVG */}
                            <svg
                                className="absolute right-0 top-0 h-full w-36 pointer-events-none transition-opacity duration-300 opacity-20 dark:opacity-30 group-hover:opacity-30 dark:group-hover:opacity-40 text-cyan-400"
                                viewBox="0 0 160 100"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <polygon points="120,10 150,25 150,58 120,74 90,58 90,25" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" />
                                <polygon points="120,18 142,30 142,52 120,64 98,52 98,30" stroke="currentColor" strokeWidth="1.5" />
                                <circle cx="120" cy="41" r="2.5" fill="currentColor" />
                                <circle cx="90" cy="25" r="2" fill="currentColor" />
                                <line x1="90" y1="58" x2="40" y2="86" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" strokeOpacity="0.5" />
                            </svg>

                            <div className="relative z-10 flex items-center justify-between pb-1.5 border-b border-[var(--border)]/50">
                                <span className="text-[10px] font-bold text-[var(--foreground)] uppercase tracking-wider flex items-center gap-1.5">
                                    <Wallet size={13} className="text-cyan-400" /> Liquidity & Providers
                                </span>
                                <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20 flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Live Vault
                                </span>
                            </div>

                            <div className="relative z-10 grid grid-cols-2 gap-2.5 py-1.5">
                                <div>
                                    <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--muted)] block">User Wallets Total</span>
                                    <span className="text-base sm:text-lg font-black font-mono text-[var(--foreground)] leading-tight">
                                        {typeof data.walletTotalUsers === "number" ? formatPrice(data.walletTotalUsers) : (data.walletTotalUsers || "₹0.00")}
                                    </span>
                                    <span className="text-[9px] text-[var(--muted)] font-mono block mt-0.5">
                                        {data.activeWalletsCount || 0} active wallets
                                    </span>
                                </div>

                                <div className="text-right">
                                    <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--muted)] block">1Game Balance</span>
                                    <span className="text-base sm:text-lg font-black font-mono text-cyan-400 leading-tight">
                                        {providerBalances.oneGame !== null
                                            ? (typeof providerBalances.oneGame === 'number' ? `$${providerBalances.oneGame.toFixed(2)}` : String(providerBalances.oneGame))
                                            : (apiBalance !== null ? (typeof apiBalance === 'number' ? `$${apiBalance.toFixed(2)}` : String(apiBalance)) : "—")}
                                    </span>
                                    <span className="text-[9px] text-[var(--muted)] font-mono block mt-0.5">
                                        USD API Vault
                                    </span>
                                </div>
                            </div>

                            <div className="relative z-10 grid grid-cols-2 gap-2.5 pt-1.5 border-t border-[var(--border)]/50 text-xs">
                                <div>
                                    <span className="text-[9px] font-bold text-[var(--muted)] block">Topzy Balance</span>
                                    <p className="font-mono font-bold text-[var(--foreground)] mt-0.5 text-xs sm:text-sm">
                                        {providerBalances.topzy !== null
                                            ? (typeof providerBalances.topzy === 'number' ? `$${providerBalances.topzy.toFixed(2)}` : String(providerBalances.topzy))
                                            : "—"}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <span className="text-[9px] font-bold text-[var(--muted)] block">Smile One</span>
                                    <p className={`font-mono font-bold mt-0.5 text-xs sm:text-sm ${providerBalances.smileOne !== null ? "text-emerald-400" : "text-[var(--muted)]"}`}>
                                        {providerBalances.smileOne !== null ? "✓ Connected" : "Not Linked"}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* 3. PLATFORM OPERATIONS & USERS */}
                        <div className="relative overflow-hidden p-2.5 sm:p-3 rounded-2xl bg-[var(--card)]/80 hover:border-[var(--accent)]/40 backdrop-blur-md border border-[var(--border)] flex flex-col justify-between shadow-2xs group transition-all">
                            {/* Background Orbitals SVG */}
                            <svg
                                className="absolute right-0 top-0 h-full w-36 pointer-events-none transition-opacity duration-300 opacity-20 dark:opacity-30 group-hover:opacity-30 dark:group-hover:opacity-40 text-purple-400"
                                viewBox="0 0 160 100"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <circle cx="125" cy="40" r="32" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" />
                                <circle cx="125" cy="40" r="18" stroke="currentColor" strokeWidth="1.2" />
                                <circle cx="125" cy="40" r="2.5" fill="currentColor" />
                                <path d="M15 100C50 68 90 48 160 30" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.5" />
                            </svg>

                            <div className="relative z-10 flex items-center justify-between pb-1.5 border-b border-[var(--border)]/50">
                                <span className="text-[10px] font-bold text-[var(--foreground)] uppercase tracking-wider flex items-center gap-1.5">
                                    <Users size={13} className="text-purple-400" /> Users & Operations
                                </span>
                                <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 font-bold border border-purple-500/20">
                                    Platform
                                </span>
                            </div>

                            <div className="relative z-10 grid grid-cols-2 gap-2.5 py-1.5">
                                <div>
                                    <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--muted)] block">Registered Users</span>
                                    <span className="text-base sm:text-lg font-black font-mono text-[var(--foreground)] leading-tight">
                                        {data.totalUsers?.toString() || "0"}
                                    </span>
                                    <span className="text-[9px] text-[var(--accent)] font-mono block mt-0.5">
                                        +{data.newUsers || 0} new ({timeframeLabel})
                                    </span>
                                </div>

                                <div className="text-right">
                                    <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--muted)] block">Active Logged-in</span>
                                    <span className="text-base sm:text-lg font-black font-mono text-emerald-400 flex items-center justify-end gap-1.5 leading-tight">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                        {data.activeUsers?.toString() || "0"}
                                    </span>
                                    <span className="text-[9px] text-[var(--muted)] font-mono block mt-0.5">
                                        Live sessions
                                    </span>
                                </div>
                            </div>

                            <div className="relative z-10 grid grid-cols-2 gap-2.5 pt-1.5 border-t border-[var(--border)]/50 text-xs">
                                <div>
                                    <span className="text-[9px] font-bold text-[var(--muted)] flex items-center gap-1">
                                        <Key size={9} className="text-[var(--accent)]" /> Developers
                                    </span>
                                    <p className="font-mono font-bold text-[var(--foreground)] mt-0.5 text-xs sm:text-sm">
                                        {data.apiUsers || 0} Keys
                                    </p>
                                </div>
                                <div className="text-right">
                                    <span className="text-[9px] font-bold text-[var(--muted)] flex items-center justify-end gap-1">
                                        <MessageSquare size={9} className="text-[var(--accent)]" /> Queries
                                    </span>
                                    <p className={`font-mono font-bold mt-0.5 text-xs sm:text-sm ${(data.pendingQueries || 0) > 0 ? "text-amber-400" : "text-emerald-400"}`}>
                                        {data.pendingQueries || 0} Open
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 24-HOUR PEAK TRAFFIC HEATMAP */}
                    {data.hourlyTraffic && data.hourlyTraffic.length > 0 && (
                        <HourlyTrafficHeatmap 
                            hourlyTraffic={data.hourlyTraffic} 
                            peakHourInfo={data.peakHourInfo || data.peakHour || {}} 
                        />
                    )}

                    {/* BREAKDOWN ROW: Top Games & Payment Methods (Flat Divided Rows, No Sub-Cards) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {/* TOP GAMES */}
                        <div className="bg-[var(--card)]/80 backdrop-blur-md border border-[var(--border)] rounded-2xl p-3 sm:p-3.5 space-y-2.5 shadow-2xs">
                            <div className="flex items-center gap-2 pb-2 border-b border-[var(--border)]/60">
                                <Gamepad2 size={15} className="text-[var(--accent)] shrink-0" />
                                <h3 className="text-xs font-bold text-[var(--foreground)] truncate">Top Games / Revenue ({timeframeLabel})</h3>
                            </div>
                            <div className="divide-y divide-[var(--border)]/50">
                                {(!data.topGames || data.topGames.length === 0) ? (
                                    <p className="text-xs text-[var(--muted)] py-4 text-center font-medium">No game data for this period.</p>
                                ) : (
                                    data.topGames.map((g, i) => (
                                        <div key={g.gameSlug} className="flex items-center justify-between py-2 gap-2 group hover:bg-[var(--foreground)]/[0.02] px-1 rounded-lg transition-colors">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <span className="text-[10px] font-mono font-bold text-[var(--muted)] w-5 shrink-0">#{i + 1}</span>
                                                <div className="min-w-0">
                                                    <p className="text-xs font-semibold text-[var(--foreground)] truncate uppercase">{g.gameSlug}</p>
                                                    <p className="text-[10px] text-[var(--muted)] truncate">{g.ordersCount} orders</p>
                                                </div>
                                            </div>
                                            <span className="text-xs font-bold font-mono text-emerald-500 shrink-0 ml-2">
                                                {formatPrice(g.revenue)}
                                            </span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* PAYMENT METHODS */}
                        <div className="bg-[var(--card)]/80 backdrop-blur-md border border-[var(--border)] rounded-2xl p-3 sm:p-3.5 space-y-2.5 shadow-2xs">
                            <div className="flex items-center gap-2 pb-2 border-b border-[var(--border)]/60">
                                <CreditCard size={15} className="text-[var(--accent)] shrink-0" />
                                <h3 className="text-xs font-bold text-[var(--foreground)] truncate">Payment Methods ({timeframeLabel})</h3>
                            </div>
                            <div className="divide-y divide-[var(--border)]/50">
                                {(!data.paymentMethods || data.paymentMethods.length === 0) ? (
                                    <p className="text-xs text-[var(--muted)] py-4 text-center font-medium">No payment method data.</p>
                                ) : (
                                    data.paymentMethods.map((m) => (
                                        <div key={m.method} className="flex items-center justify-between py-2 gap-2 group hover:bg-[var(--foreground)]/[0.02] px-1 rounded-lg transition-colors">
                                            <div className="min-w-0 pr-1">
                                                <p className="text-xs font-semibold text-[var(--foreground)] uppercase truncate">{m.method}</p>
                                                <p className="text-[10px] text-[var(--muted)] truncate">{m.count} transactions</p>
                                            </div>
                                            <span className="text-xs font-bold font-mono text-[var(--foreground)] shrink-0 ml-2">
                                                {formatPrice(m.revenue)}
                                            </span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    {/* TOP CUSTOMERS & TOP PRODUCTS (Flat Divided Rows, No Sub-Cards) */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                        {/* TOP CUSTOMERS */}
                        <div className="bg-[var(--card)]/80 backdrop-blur-md border border-[var(--border)] rounded-2xl p-3 sm:p-3.5 space-y-2.5 shadow-2xs">
                            <div className="flex items-center gap-2 pb-2 border-b border-[var(--border)]/60">
                                <Users size={15} className="text-[var(--accent)] shrink-0" />
                                <h3 className="text-xs font-bold text-[var(--foreground)]">Top Customers ({timeframeLabel})</h3>
                            </div>
                            
                            <div className="divide-y divide-[var(--border)]/50">
                                {data.topCustomers.length === 0 ? (
                                    <p className="text-xs text-[var(--muted)] py-4 text-center font-medium">No sales data in this period.</p>
                                ) : (
                                    data.topCustomers.map((c, i) => (
                                        <div key={c.email} className="flex items-center justify-between py-2 gap-2 group hover:bg-[var(--foreground)]/[0.02] px-1 rounded-lg transition-colors">
                                            <div className="flex items-center gap-2 min-w-0 pr-1">
                                                <span className="text-[10px] font-mono font-bold text-[var(--muted)] w-5 shrink-0">
                                                    #{i + 1}
                                                </span>
                                                <div className="min-w-0">
                                                    <p className="text-xs font-semibold text-[var(--foreground)] truncate">{c.email}</p>
                                                    <p className="text-[10px] text-[var(--muted)] truncate">{c.ordersCount} orders</p>
                                                </div>
                                            </div>
                                            <div className="text-xs font-bold font-mono text-emerald-500 shrink-0 ml-1">
                                                {formatPrice(c.totalSpent)}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* HIGHEST SOLD ITEMS */}
                        <div className="bg-[var(--card)]/80 backdrop-blur-md border border-[var(--border)] rounded-2xl p-3 sm:p-3.5 space-y-2.5 shadow-2xs">
                            <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]/60">
                                <div className="flex items-center gap-2 min-w-0">
                                    <Package size={15} className="text-[var(--accent)] shrink-0" />
                                    <h3 className="text-xs font-bold text-[var(--foreground)] truncate">
                                        Top Selling Products ({timeframeLabel})
                                    </h3>
                                </div>
                                {top6Products.length > 0 && (
                                    <span className="text-[10px] font-mono font-bold text-[var(--accent)] bg-[var(--accent)]/10 px-2 py-0.5 rounded-full border border-[var(--accent)]/20 shrink-0">
                                        {top6Products.length} items
                                    </span>
                                )}
                            </div>
                            
                            <div className="divide-y divide-[var(--border)]/50">
                                {top6Products.length === 0 ? (
                                    <p className="text-xs text-[var(--muted)] py-4 text-center font-medium">No sales data in this period.</p>
                                ) : (
                                    top6Products.map((p, i) => (
                                        <div key={`${p.gameSlug}-${p.itemName}`} className="py-2 space-y-1.5 group hover:bg-[var(--foreground)]/[0.02] px-1 rounded-lg transition-colors">
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-2 min-w-0 pr-1">
                                                    <span className="text-[10px] font-mono font-bold text-[var(--muted)] w-5 shrink-0">
                                                        #{i + 1}
                                                    </span>
                                                    <div className="min-w-0">
                                                        <p className="text-xs font-semibold text-[var(--foreground)] truncate" title={p.itemName}>
                                                            {p.itemName}
                                                        </p>
                                                        <p className="text-[9px] uppercase font-mono text-[var(--muted)] truncate">
                                                            {p.gameSlug}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="text-right shrink-0">
                                                    <p className="text-xs font-bold font-mono text-emerald-500">
                                                        {formatPrice(p.totalRevenue)}
                                                    </p>
                                                    <p className="text-[9px] text-[var(--muted)] font-mono">
                                                        {p.unitsSold} sold
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Progress share bar */}
                                            <div className="w-full bg-[var(--foreground)]/5 rounded-full h-1 overflow-hidden">
                                                <div 
                                                    className="bg-[var(--accent)] h-full rounded-full"
                                                    style={{ width: `${Math.max(p.sharePct || 10, 5)}%` }}
                                                />
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </>
            )}

            {/* ================= FILTER BOTTOM SHEET ================= */}
            <AdminDrawer
                isOpen={showFilters}
                onClose={() => setShowFilters(false)}
                title="Filter Dashboard"
                subtitle={
                    draftFilters.from || draftFilters.to ? (
                        <span className="inline-flex items-center gap-1.5 text-[10px] text-[var(--accent)] font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
                            Custom range active
                        </span>
                    ) : (
                        <span className="text-[10px] text-[var(--muted)]">Filter sales and analytics by date range</span>
                    )
                }
                footer={
                    <div className="flex items-center justify-between gap-2.5">
                        <button
                            type="button"
                            onClick={() => {
                                setDraftFilters({ timeframe: 1, from: "", to: "" });
                            }}
                            className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-rose-500/25 bg-rose-500/10 text-rose-400 text-xs font-semibold hover:bg-rose-500/20 active:scale-95 transition-all cursor-pointer"
                        >
                            <RotateCcw size={12} />
                            <span>Reset</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setTimeframe(draftFilters.timeframe);
                                setDateRange({ from: draftFilters.from, to: draftFilters.to });
                                setShowFilters(false);
                            }}
                            className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white text-xs font-bold hover:bg-[var(--accent-hover)] active:scale-[0.98] transition-all shadow-md cursor-pointer"
                        >
                            <span>Apply Filter</span>
                        </button>
                    </div>
                }
            >
                <div className="space-y-4">
                    {/* Quick Timeframe Presets */}
                    <div className="space-y-2">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] flex items-center gap-1.5">
                            <Clock size={13} className="text-[var(--accent)]" />
                            <span>Quick Presets</span>
                        </label>
                        <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                            {[
                                { value: 1, label: "Today (1D)" },
                                { value: 7, label: "7 Days" },
                                { value: 30, label: "30 Days" },
                                { value: 90, label: "90 Days" },
                                { value: "all", label: "All Time" },
                            ].map((p) => {
                                const isSelected = !draftFilters.from && !draftFilters.to && draftFilters.timeframe === p.value;
                                return (
                                    <button
                                        key={p.value}
                                        type="button"
                                        onClick={() => {
                                            setDraftFilters({ timeframe: p.value, from: "", to: "" });
                                        }}
                                        className={`py-2 px-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer truncate text-center ${
                                            isSelected
                                                ? "bg-[var(--accent)] text-white border-[var(--accent)] shadow-xs font-bold"
                                                : "border-[var(--border)] bg-[var(--background)]/70 text-[var(--muted)] hover:text-[var(--foreground)]"
                                        }`}
                                    >
                                        {p.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Custom Date Range */}
                    <div className="space-y-2 pt-2 border-t border-[var(--border)]/60">
                        <div className="flex items-center justify-between">
                            <label className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] flex items-center gap-1.5">
                                <Calendar size={13} className="text-[var(--accent)]" />
                                <span>Custom Date Range</span>
                            </label>
                            {(draftFilters.from || draftFilters.to) && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setDraftFilters((prev) => ({ ...prev, from: "", to: "" }));
                                    }}
                                    className="text-[10px] font-medium text-[var(--muted)] hover:text-rose-400 transition-colors cursor-pointer"
                                >
                                    Clear
                                </button>
                            )}
                        </div>

                        {/* Quick Date Range Shortcuts */}
                        <div className="grid grid-cols-4 gap-1.5">
                            {[
                                {
                                    label: "Today",
                                    apply: () => {
                                        const d = new Date().toISOString().split("T")[0];
                                        setDraftFilters((prev) => ({ ...prev, from: d, to: d }));
                                    },
                                },
                                {
                                    label: "Yesterday",
                                    apply: () => {
                                        const y = new Date(Date.now() - 86400000).toISOString().split("T")[0];
                                        setDraftFilters((prev) => ({ ...prev, from: y, to: y }));
                                    },
                                },
                                {
                                    label: "Last 7D",
                                    apply: () => {
                                        const f = new Date(Date.now() - 7 * 86400000).toISOString().split("T")[0];
                                        const t = new Date().toISOString().split("T")[0];
                                        setDraftFilters((prev) => ({ ...prev, from: f, to: t }));
                                    },
                                },
                                {
                                    label: "Last 30D",
                                    apply: () => {
                                        const f = new Date(Date.now() - 30 * 86400000).toISOString().split("T")[0];
                                        const t = new Date().toISOString().split("T")[0];
                                        setDraftFilters((prev) => ({ ...prev, from: f, to: t }));
                                    },
                                },
                            ].map((s) => (
                                <button
                                    key={s.label}
                                    type="button"
                                    onClick={s.apply}
                                    className="py-1 px-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)]/60 hover:border-[var(--accent)]/50 text-[10px] font-medium text-[var(--muted)] hover:text-[var(--foreground)] transition-all cursor-pointer text-center truncate"
                                >
                                    {s.label}
                                </button>
                            ))}
                        </div>

                        {/* Date Inputs: FROM and TO */}
                        <div className="grid grid-cols-2 gap-2 pt-1">
                            <div>
                                <span className="text-[9px] uppercase font-mono text-[var(--muted)] block mb-1">From Date</span>
                                <input
                                    type="date"
                                    value={draftFilters.from}
                                    onChange={(e) => setDraftFilters((prev) => ({ ...prev, from: e.target.value }))}
                                    className="w-full px-2.5 py-2 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] font-mono transition-all"
                                />
                            </div>
                            <div>
                                <span className="text-[9px] uppercase font-mono text-[var(--muted)] block mb-1">To Date</span>
                                <input
                                    type="date"
                                    value={draftFilters.to}
                                    onChange={(e) => setDraftFilters((prev) => ({ ...prev, to: e.target.value }))}
                                    className="w-full px-2.5 py-2 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] font-mono transition-all"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </AdminDrawer>
        </div>
    );
}
