"use client";

import { useEffect, useState, useCallback } from "react";
import {
    Loader2,
    RefreshCcw,
    DollarSign,
    Users,
    Package,
    TrendingUp,
    Wallet,
    MessageSquare,
    Key,
    Clock,
    Activity,
    CheckCircle2,
    CreditCard,
    Gamepad2,
} from "lucide-react";
import { formatPrice } from "@/utils/currency";
import apiClient from "@/utils/apiClient";
import dynamic from "next/dynamic";

const HourlyTrafficHeatmap = dynamic(
    () => import("@/components/Dashboard/AnalyticsCharts").then((mod) => mod.HourlyTrafficHeatmap),
    { ssr: false }
);

const TIMEFRAMES = [
    { value: 1, label: "1D" },
    { value: 7, label: "7D" },
    { value: 30, label: "30D" },
];

export default function DashboardTab() {
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [timeframe, setTimeframe] = useState(1);
    const [lastUpdated, setLastUpdated] = useState(null);
    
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

    const fetchDashboardData = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);

        try {
            const [statsRes, balanceRes] = await Promise.all([
                apiClient.get(`/api/admin/dashboard?days=${timeframe}`),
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
    }, [timeframe]);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    const MetricCard = ({ title, value, subValue, icon: Icon }) => (
        <div className="px-2.5 py-2 rounded-lg bg-[var(--card)] border border-[var(--border)] flex flex-col justify-between hover:border-[var(--accent)]/30 transition-colors shadow-xs">
            <div className="flex items-center justify-between gap-1 min-w-0">
                <span className="text-[10px] font-medium text-[var(--muted)] truncate flex items-center gap-1.5 min-w-0">
                    <Icon size={11} className="text-[var(--accent)] shrink-0 opacity-80" />
                    <span className="truncate">{title}</span>
                </span>
                {subValue && (
                    <span className="text-[9px] text-[var(--muted)] font-mono shrink-0">
                        {subValue}
                    </span>
                )}
            </div>
            <div className="mt-1.5">
                <p className="text-xs sm:text-sm font-bold text-[var(--foreground)] font-mono truncate leading-none">
                    {typeof value === "number" ? formatPrice(value) : value}
                </p>
            </div>
        </div>
    );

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

                <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
                    {/* TIMEFRAME SELECTOR */}
                    <div className="flex bg-[var(--background)] p-0.5 sm:p-1 rounded-lg border border-[var(--border)]">
                        {TIMEFRAMES.map((t) => (
                            <button
                                key={t.value}
                                onClick={() => setTimeframe(t.value)}
                                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                                    timeframe === t.value
                                        ? "bg-[var(--accent)] text-white font-bold"
                                        : "text-[var(--muted)] hover:text-[var(--foreground)]"
                                }`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>

                    {/* REFRESH BUTTON */}
                    <button
                        onClick={() => fetchDashboardData(true)}
                        disabled={refreshing || loading}
                        className="p-1.5 rounded-lg border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5 transition-colors disabled:opacity-50 shrink-0"
                        title="Refresh Stats"
                    >
                        <RefreshCcw size={13} className={refreshing ? "animate-spin" : ""} />
                    </button>
                </div>
            </div>

            {loading && !data.totalRevenue ? (
                <div className="py-20 flex flex-col items-center justify-center gap-2">
                    <Loader2 className="animate-spin text-[var(--accent)]" size={24} />
                    <p className="text-xs text-[var(--muted)]">Loading metrics...</p>
                </div>
            ) : (
                <>
                    {/* KPIS (METRICS IN DIRECT COMPACT FORM) */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-1.5 sm:gap-2">
                        {/* COMBINED: TOTAL GMV & SUCCESS RATE */}
                        <div 
                            className="px-2.5 py-2 rounded-lg bg-[var(--card)] border border-[var(--border)] flex flex-col justify-between hover:border-[var(--accent)]/30 transition-colors shadow-xs min-w-0"
                            title={`Total GMV: ${formatPrice(data.overallRevenue || 0)} (${data.overallOrders || 0} TX) | Success Rate: ${data.successRate ?? 100}% (${data.failedOrders || 0} failed)`}
                        >
                            <div className="flex items-center justify-between gap-1 min-w-0">
                                <span className="text-[10px] font-medium text-[var(--muted)] truncate flex items-center gap-1.5 min-w-0">
                                    <Package size={11} className="text-[var(--accent)] shrink-0 opacity-80" />
                                    <span className="truncate">Total GMV ({timeframe}d)</span>
                                </span>
                                <span className="text-[9px] text-[var(--muted)] font-mono shrink-0">
                                    {(data.overallOrders || 0)} TX
                                </span>
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-1.5 mt-1.5">
                                <p className="text-xs sm:text-sm font-bold text-[var(--foreground)] font-mono truncate leading-none">
                                    {formatPrice(data.overallRevenue || 0)}
                                </p>
                                <div className="flex items-center gap-1 shrink-0 flex-wrap">
                                    <span className="text-[10px] font-bold text-emerald-500 dark:text-emerald-400 font-mono flex items-center gap-0.5">
                                        <CheckCircle2 size={10} className="text-emerald-500 dark:text-emerald-400 shrink-0" />
                                        {data.successRate ?? 100}%
                                    </span>
                                    <span className={`text-[9px] font-mono ${
                                        (data.failedOrders || 0) > 0 ? "text-rose-500 dark:text-rose-400 font-medium" : "text-[var(--muted)]"
                                    }`}>
                                        ({data.failedOrders || 0} fail)
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* COMBINED: SUCCESS SALES & REFUNDED */}
                        <div 
                            className="px-2.5 py-2 rounded-lg bg-[var(--card)] border border-[var(--border)] flex flex-col justify-between hover:border-[var(--accent)]/30 transition-colors shadow-xs min-w-0"
                            title={`Successful Sales: ${formatPrice(data.totalRevenue || 0)} (${data.totalOrders || 0} TX) | Refunded: ${formatPrice(data.refundRevenue || 0)} (${data.refundOrders || 0} TX)`}
                        >
                            <div className="flex items-center justify-between gap-1 min-w-0">
                                <span className="text-[10px] font-medium text-[var(--muted)] truncate flex items-center gap-1.5 min-w-0">
                                    <TrendingUp size={11} className="text-[var(--accent)] shrink-0 opacity-80" />
                                    <span className="truncate">Success Sales ({timeframe}d)</span>
                                </span>
                                <span className="text-[9px] text-[var(--muted)] font-mono shrink-0">
                                    {data.totalOrders || 0} TX
                                </span>
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-1.5 mt-1.5">
                                <p className="text-xs sm:text-sm font-bold text-[var(--foreground)] font-mono truncate leading-none">
                                    {formatPrice(data.totalRevenue || 0)}
                                </p>
                                <div className="flex items-center gap-1 shrink-0">
                                    {(data.refundRevenue || 0) > 0 ? (
                                        <span className="text-[10px] font-semibold text-rose-500 dark:text-rose-400 font-mono flex items-center gap-0.5" title="Total Refunded">
                                            <RefreshCcw size={9} className="shrink-0" />
                                            -{formatPrice(data.refundRevenue || 0)}
                                        </span>
                                    ) : (
                                        <span className="text-[9px] text-[var(--muted)] font-mono flex items-center gap-0.5">
                                            <RefreshCcw size={9} className="shrink-0 opacity-60" />
                                            0 ref
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* COMBINED: AVG ORDER VALUE (AOV) & PEAK RUSH HOUR */}
                        <div 
                            className="px-2.5 py-2 rounded-lg bg-[var(--card)] border border-[var(--border)] flex flex-col justify-between hover:border-[var(--accent)]/30 transition-colors shadow-xs min-w-0"
                            title={`Avg Order Value (AOV): ${formatPrice(data.aov || 0)} | Peak Rush Hour: ${data.peakHour?.label || "None"} (${data.peakHour?.orders || 0} orders)`}
                        >
                            <div className="flex items-center justify-between gap-1 min-w-0">
                                <span className="text-[10px] font-medium text-[var(--muted)] truncate flex items-center gap-1.5 min-w-0">
                                    <Activity size={11} className="text-[var(--accent)] shrink-0 opacity-80" />
                                    <span className="truncate">Avg Order (AOV)</span>
                                </span>
                                <span className="text-[9px] text-[var(--muted)] font-mono shrink-0">
                                    {data.peakHour?.orders ? `${data.peakHour.orders} Peak` : "Per Order"}
                                </span>
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-1.5 mt-1.5">
                                <p className="text-xs sm:text-sm font-bold text-[var(--foreground)] font-mono truncate leading-none">
                                    {formatPrice(data.aov || 0)}
                                </p>
                                <div className="flex items-center gap-1 shrink-0">
                                    <span className="text-[10px] font-semibold text-amber-500 dark:text-amber-400 font-mono flex items-center gap-0.5" title="Peak Rush Hour">
                                        <Clock size={10} className="shrink-0" />
                                        {data.peakHour?.label ? data.peakHour.label.split("(")[0].trim() : "No Peak"}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <MetricCard 
                            title="1Game Balance" 
                            value={providerBalances.oneGame !== null
                                ? (typeof providerBalances.oneGame === 'number' ? `$${providerBalances.oneGame.toFixed(2)}` : String(providerBalances.oneGame))
                                : (apiBalance !== null ? (typeof apiBalance === 'number' ? `$${apiBalance.toFixed(2)}` : String(apiBalance)) : "—")} 
                            subValue="USD"
                            icon={DollarSign} 
                        />
                        <MetricCard 
                            title="User Wallets" 
                            value={data.walletTotalUsers} 
                            subValue={(data.activeWalletsCount?.toString() || "0") + " Active"}
                            icon={Wallet} 
                        />
                        <MetricCard 
                            title="Smile One" 
                            value={providerBalances.smileOne !== null ? "Connected" : "—"} 
                            subValue={providerBalances.smileOne !== null ? "✓ Active" : "Not Connected"}
                            icon={DollarSign} 
                        />
                        <MetricCard 
                            title="Topzy Balance" 
                            value={providerBalances.topzy !== null
                                ? (typeof providerBalances.topzy === 'number' ? `₹${providerBalances.topzy.toFixed(2)}` : String(providerBalances.topzy))
                                : "—"} 
                            subValue="INR"
                            icon={DollarSign} 
                        />

                        {/* COMBINED: USERS & ACTIVE USERS */}
                        <div 
                            className="px-2.5 py-2 rounded-lg bg-[var(--card)] border border-[var(--border)] flex flex-col justify-between hover:border-[var(--accent)]/30 transition-colors shadow-xs min-w-0"
                            title={`Total Users: ${data.totalUsers || 0} | Active (Logged In): ${data.activeUsers || 0} | New: ${data.newUsers || 0}`}
                        >
                            <div className="flex items-center justify-between gap-1 min-w-0">
                                <span className="text-[10px] font-medium text-[var(--muted)] truncate flex items-center gap-1.5 min-w-0">
                                    <Users size={11} className="text-[var(--accent)] shrink-0 opacity-80" />
                                    <span className="truncate">Users ({timeframe}d)</span>
                                </span>
                                <span className="text-[9px] text-[var(--muted)] font-mono shrink-0">
                                    {data.newUsers || 0} New
                                </span>
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-1.5 mt-1.5">
                                <p className="text-xs sm:text-sm font-bold text-[var(--foreground)] font-mono truncate leading-none">
                                    {data.totalUsers?.toString() || "0"}
                                </p>
                                <div className="flex items-center gap-1 shrink-0">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse inline-block" />
                                    <span className="text-[10px] font-semibold text-emerald-500 dark:text-emerald-400 font-mono">
                                        {data.activeUsers?.toString() || "0"} Active
                                    </span>
                                </div>
                            </div>
                        </div>

                        <MetricCard 
                            title="Support Queries" 
                            value={`${data.pendingQueries || 0} Open`} 
                            subValue={(data.totalQueries || 0) + " Total"}
                            icon={MessageSquare} 
                        />
                        <MetricCard 
                            title="API Key Users" 
                            value={data.apiUsers?.toString() || "0"} 
                            subValue="Developers"
                            icon={Key} 
                        />
                    </div>

                    {/* 24-HOUR PEAK TRAFFIC HEATMAP */}
                    {data.hourlyTraffic && data.hourlyTraffic.length > 0 && (
                        <HourlyTrafficHeatmap 
                            hourlyTraffic={data.hourlyTraffic} 
                            peakHourInfo={data.peakHourInfo || data.peakHour || {}} 
                        />
                    )}

                    {/* BREAKDOWN ROW: Top Games & Payment Methods */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {/* TOP GAMES */}
                        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-3 sm:p-3.5 space-y-3">
                            <div className="flex items-center gap-2 pb-2 border-b border-[var(--border)]">
                                <div className="w-5 h-5 rounded-md bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center shrink-0">
                                    <Gamepad2 size={12} />
                                </div>
                                <h3 className="text-xs font-semibold text-[var(--foreground)] truncate">Top Games / Revenue ({timeframe}d)</h3>
                            </div>
                            <div className="space-y-2">
                                {(!data.topGames || data.topGames.length === 0) ? (
                                    <p className="text-xs text-[var(--muted)] py-4 text-center">No game data for this period.</p>
                                ) : (
                                    data.topGames.map((g, i) => (
                                        <div key={g.gameSlug} className="flex items-center justify-between p-2 rounded-lg bg-[var(--background)] border border-[var(--border)] gap-2">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <span className="text-[10px] font-mono text-[var(--muted)] w-4 text-center shrink-0">#{i + 1}</span>
                                                <div className="min-w-0">
                                                    <p className="text-xs font-medium text-[var(--foreground)] truncate uppercase">{g.gameSlug}</p>
                                                    <p className="text-[10px] text-[var(--muted)] truncate">{g.ordersCount} orders</p>
                                                </div>
                                            </div>
                                            <span className="text-xs font-semibold font-mono text-emerald-500 shrink-0 ml-2">
                                                {formatPrice(g.revenue)}
                                            </span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* PAYMENT METHODS */}
                        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-3 sm:p-3.5 space-y-3">
                            <div className="flex items-center gap-2 pb-2 border-b border-[var(--border)]">
                                <div className="w-5 h-5 rounded-md bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center shrink-0">
                                    <CreditCard size={12} />
                                </div>
                                <h3 className="text-xs font-semibold text-[var(--foreground)] truncate">Payment Methods ({timeframe}d)</h3>
                            </div>
                            <div className="space-y-2">
                                {(!data.paymentMethods || data.paymentMethods.length === 0) ? (
                                    <p className="text-xs text-[var(--muted)] py-4 text-center">No payment method data.</p>
                                ) : (
                                    data.paymentMethods.map((m) => (
                                        <div key={m.method} className="flex items-center justify-between p-2 rounded-lg bg-[var(--background)] border border-[var(--border)] gap-2">
                                            <div className="min-w-0 pr-1">
                                                <p className="text-xs font-medium text-[var(--foreground)] uppercase truncate">{m.method}</p>
                                                <p className="text-[10px] text-[var(--muted)] truncate">{m.count} transactions</p>
                                            </div>
                                            <span className="text-xs font-semibold font-mono text-[var(--foreground)] shrink-0 ml-2">
                                                {formatPrice(m.revenue)}
                                            </span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    {/* TOP CUSTOMERS & TOP PRODUCTS */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                        {/* TOP CUSTOMERS */}
                        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-3.5 space-y-3">
                            <div className="flex items-center gap-2 pb-2 border-b border-[var(--border)]">
                                <div className="w-5 h-5 rounded-md bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center">
                                    <Users size={12} />
                                </div>
                                <h3 className="text-xs font-semibold text-[var(--foreground)]">Top Customers ({timeframe}d)</h3>
                            </div>
                            
                            <div className="space-y-1">
                                {data.topCustomers.length === 0 ? (
                                    <p className="text-xs text-[var(--muted)] py-4 text-center">No sales data in this period.</p>
                                ) : (
                                    data.topCustomers.map((c, i) => (
                                        <div key={c.email} className="flex items-center justify-between p-2 rounded-lg hover:bg-[var(--foreground)]/[0.02] transition-colors gap-2">
                                            <div className="flex items-center gap-2 min-w-0 pr-1">
                                                <span className="text-[10px] font-mono text-[var(--muted)] w-4 text-center shrink-0">
                                                    #{i + 1}
                                                </span>
                                                <div className="min-w-0">
                                                    <p className="text-xs font-medium text-[var(--foreground)] truncate">{c.email}</p>
                                                    <p className="text-[10px] text-[var(--muted)] truncate">{c.ordersCount} orders</p>
                                                </div>
                                            </div>
                                            <div className="text-xs font-semibold font-mono text-emerald-500 shrink-0 ml-1">
                                                {formatPrice(c.totalSpent)}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* HIGHEST SOLD ITEMS */}
                        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-3 sm:p-3.5 space-y-3">
                            <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
                                <div className="flex items-center gap-2 min-w-0">
                                    <div className="w-5 h-5 rounded-md bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center shrink-0">
                                        <Package size={12} />
                                    </div>
                                    <h3 className="text-xs font-semibold text-[var(--foreground)] truncate">
                                        Top Selling Products ({timeframe}d)
                                    </h3>
                                </div>
                                {data.topProducts?.length > 0 && (
                                    <span className="text-[10px] text-[var(--muted)] shrink-0">
                                        {data.topProducts.length} items
                                    </span>
                                )}
                            </div>
                            
                            <div className="space-y-2">
                                {data.topProducts.length === 0 ? (
                                    <p className="text-xs text-[var(--muted)] py-4 text-center">No sales data in this period.</p>
                                ) : (
                                    data.topProducts.map((p, i) => (
                                        <div key={`${p.gameSlug}-${p.itemName}`} className="p-2 rounded-lg bg-[var(--background)] border border-[var(--border)] space-y-1.5">
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-2 min-w-0 pr-1">
                                                    <span className="text-[10px] font-mono text-[var(--muted)] w-4 text-center shrink-0">
                                                        #{i + 1}
                                                    </span>
                                                    <div className="min-w-0">
                                                        <p className="text-xs font-medium text-[var(--foreground)] truncate" title={p.itemName}>
                                                            {p.itemName}
                                                        </p>
                                                        <p className="text-[9px] uppercase font-mono text-[var(--muted)] truncate">
                                                            {p.gameSlug}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="text-right shrink-0">
                                                    <p className="text-xs font-semibold font-mono text-emerald-500">
                                                        {formatPrice(p.totalRevenue)}
                                                    </p>
                                                    <p className="text-[9px] text-[var(--muted)] font-mono">
                                                        {p.unitsSold} sold
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Progress share bar */}
                                            <div className="w-full bg-[var(--card)] rounded-full h-1 overflow-hidden border border-[var(--border)]">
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
        </div>
    );
}
