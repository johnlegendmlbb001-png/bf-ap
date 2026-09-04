"use client";

import { useEffect, useState, useCallback } from "react";
import { Loader2, RefreshCcw, DollarSign, Users, Package, TrendingUp, Wallet, MessageSquare, Key, Clock, Activity } from "lucide-react";
import { motion } from "framer-motion";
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
        aov: 0,
        peakHour: null,
        peakHourInfo: null,
        hourlyTraffic: [],
        topCustomers: [],
        topProducts: [],
        highestSoldItem: null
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

    const COLOR_STYLES = {
        indigo: "bg-indigo-500/10 text-indigo-500 border-indigo-500/20",
        emerald: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
        red: "bg-rose-500/10 text-rose-500 border-rose-500/20",
        blue: "bg-blue-500/10 text-blue-500 border-blue-500/20",
        purple: "bg-purple-500/10 text-purple-500 border-purple-500/20",
        orange: "bg-orange-500/10 text-orange-500 border-orange-500/20",
        amber: "bg-amber-500/10 text-amber-500 border-amber-500/20",
        cyan: "bg-cyan-500/10 text-cyan-500 border-cyan-500/20",
        rose: "bg-rose-500/10 text-rose-500 border-rose-500/20",
    };

    const MetricCard = ({ title, value, subValue, icon: Icon, color = "blue", delay }) => {
        const badgeStyle = COLOR_STYLES[color] || COLOR_STYLES.blue;
        return (
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay, duration: 0.2 }}
                className="p-2.5 sm:p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--accent)]/30 flex flex-col justify-between shadow-sm relative overflow-hidden transition-all group"
            >
                <div className="flex items-center justify-between gap-1.5 mb-1.5">
                    <span className="text-[8.5px] sm:text-[9px] font-black uppercase tracking-wider text-[var(--muted)] truncate">
                        {title}
                    </span>
                    <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-lg flex items-center justify-center shrink-0 ${badgeStyle}`}>
                        <Icon size={12} />
                    </div>
                </div>
                <div className="flex items-baseline justify-between gap-1">
                    <p className="text-sm sm:text-base font-black text-[var(--foreground)] font-mono italic tracking-tight truncate">
                        {typeof value === 'number' ? formatPrice(value) : value}
                    </p>
                    {subValue && (
                        <p className="text-[9px] font-bold text-[var(--muted)] font-mono shrink-0 truncate max-w-[50%] text-right">
                            {subValue.startsWith("(") ? subValue : `(${subValue})`}
                        </p>
                    )}
                </div>
            </motion.div>
        );
    };

    return (
        <div className="space-y-3.5 pb-10 max-w-full overflow-x-hidden">
            {/* HEADER */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-[var(--card)] p-2.5 sm:p-3 rounded-xl border border-[var(--border)] shadow-sm">
                <div className="space-y-0.5">
                    <h2 className="text-base sm:text-lg font-black tracking-tight text-[var(--foreground)] uppercase">Overall Stats</h2>
                    {lastUpdated && (
                        <p className="text-[10px] font-mono text-[var(--muted)] flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Last updated: {lastUpdated.toLocaleTimeString()}
                        </p>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    {/* TIMEFRAME SELECTOR */}
                    <div className="flex bg-[var(--background)] p-0.5 rounded-lg border border-[var(--border)]">
                        {TIMEFRAMES.map((t) => (
                            <button
                                key={t.value}
                                onClick={() => setTimeframe(t.value)}
                                className={`px-3 py-1 rounded-md text-[11px] font-black uppercase tracking-wider transition-all ${
                                    timeframe === t.value
                                        ? "bg-[var(--accent)] text-white shadow-sm"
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
                        className="w-8 h-8 flex items-center justify-center rounded-lg bg-[var(--background)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] active:scale-95 transition-all outline-none disabled:opacity-50"
                        title="Refresh Stats"
                    >
                        <RefreshCcw size={13} className={refreshing ? "animate-spin" : ""} />
                    </button>
                </div>
            </div>

            {loading && !data.totalRevenue ? (
                <div className="py-20 flex flex-col items-center justify-center space-y-3">
                    <Loader2 className="animate-spin text-[var(--accent)]" size={24} />
                    <p className="text-xs font-bold text-[var(--muted)] uppercase tracking-widest">Loading Dashboard...</p>
                </div>
            ) : (
                <>
                    {/* KPIS (Clean 12-Card Grid: 2 Rows of 6 on Desktop, Responsive on Mobile) */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-2.5">
                        {/* 1. Total Value */}
                        <MetricCard 
                            title={`Total Value (${timeframe}d)`} 
                            value={data.overallRevenue || 0} 
                            subValue={(data.overallOrders || 0) + " TX"}
                            icon={Package} 
                            color="indigo" 
                            delay={0.04} 
                        />
                        {/* 2. Success Sell */}
                        <MetricCard 
                            title={`Success Sell (${timeframe}d)`} 
                            value={data.totalRevenue} 
                            subValue={(data.totalOrders || 0) + " TX"}
                            icon={TrendingUp} 
                            color="emerald" 
                            delay={0.07} 
                        />
                        {/* 3. Average Order Value (AOV) */}
                        <MetricCard 
                            title={`Avg Order Value (AOV)`} 
                            value={data.aov || 0} 
                            subValue="Per Order"
                            icon={Activity} 
                            color="cyan" 
                            delay={0.1} 
                        />
                        {/* 4. Peak Rush Hour */}
                        <MetricCard 
                            title={`Peak Rush Hour (${timeframe}d)`} 
                            value={data.peakHour?.label ? data.peakHour.label.split("(")[0].trim() : "—"} 
                            subValue={data.peakHour?.orders ? `${data.peakHour.orders} Orders` : "No Peak"}
                            icon={Clock} 
                            color="amber" 
                            delay={0.13} 
                        />
                        {/* 5. Refunded */}
                        <MetricCard 
                            title={`Refunded (${timeframe}d)`} 
                            value={data.refundRevenue || 0} 
                            subValue={(data.refundOrders || 0) + " TX"}
                            icon={RefreshCcw} 
                            color="red" 
                            delay={0.16} 
                        />
                        {/* 6. 1Game Balance */}
                        <MetricCard 
                            title="1Game Balance" 
                            value={providerBalances.oneGame !== null
                                ? (typeof providerBalances.oneGame === 'number' ? `$${providerBalances.oneGame.toFixed(2)}` : String(providerBalances.oneGame))
                                : (apiBalance !== null ? (typeof apiBalance === 'number' ? `$${apiBalance.toFixed(2)}` : String(apiBalance)) : "—")} 
                            subValue="USD"
                            icon={DollarSign} 
                            color="blue" 
                            delay={0.19} 
                        />
                        {/* 7. Smile One Balance */}
                        <MetricCard 
                            title="Smile One Balance" 
                            value={providerBalances.smileOne !== null
                                ? (typeof providerBalances.smileOne === 'number' ? providerBalances.smileOne.toLocaleString() : String(providerBalances.smileOne))
                                : "—"} 
                            subValue="Coins"
                            icon={DollarSign} 
                            color="purple" 
                            delay={0.22} 
                        />
                        {/* 8. Topzy Balance */}
                        <MetricCard 
                            title="Topzy Balance" 
                            value={providerBalances.topzy !== null
                                ? (typeof providerBalances.topzy === 'number' ? `₹${providerBalances.topzy.toFixed(2)}` : String(providerBalances.topzy))
                                : "—"} 
                            subValue="INR"
                            icon={DollarSign} 
                            color="emerald" 
                            delay={0.25} 
                        />
                        {/* 9. User Wallets */}
                        <MetricCard 
                            title="User Wallets (Active)" 
                            value={data.walletTotalUsers} 
                            subValue={(data.activeWalletsCount?.toString() || "0") + " Active"}
                            icon={Wallet} 
                            color="indigo" 
                            delay={0.28} 
                        />
                        {/* 10. Users Tracker */}
                        <MetricCard 
                            title={`Users Tracker (${timeframe}d)`} 
                            value={data.totalUsers?.toString() || "0"} 
                            subValue={`${data.newUsers || 0} New · ${data.activeUsers || 0} Active`}
                            icon={Users} 
                            color="orange" 
                            delay={0.31} 
                        />
                        {/* 11. Support Queries */}
                        <MetricCard 
                            title={`Support Queries (${timeframe}d)`} 
                            value={`${data.pendingQueries || 0} Pending`} 
                            subValue={(data.totalQueries || 0) + " Total"}
                            icon={MessageSquare} 
                            color="rose" 
                            delay={0.34} 
                        />
                        {/* 12. API Key Users */}
                        <MetricCard 
                            title="API Key Users" 
                            value={data.apiUsers?.toString() || "0"} 
                            icon={Key} 
                            color="blue" 
                            delay={0.37} 
                        />
                    </div>

                    {/* 24-HOUR PEAK TRAFFIC HEATMAP */}
                    {data.hourlyTraffic && data.hourlyTraffic.length > 0 && (
                        <HourlyTrafficHeatmap 
                            hourlyTraffic={data.hourlyTraffic} 
                            peakHourInfo={data.peakHourInfo || data.peakHour || {}} 
                        />
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                        {/* TOP CUSTOMERS */}
                        <motion.div 
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-3 sm:p-4 shadow-sm"
                        >
                            <div className="flex items-center gap-2 mb-3 pb-2.5 border-b border-[var(--border)]">
                                <div className="w-6 h-6 rounded-md bg-orange-500/10 text-orange-500 flex items-center justify-center">
                                    <Users size={13} />
                                </div>
                                <h3 className="text-xs font-black text-[var(--foreground)] uppercase tracking-wider">Top Customers ({timeframe}d)</h3>
                            </div>
                            
                            <div className="space-y-1">
                                {data.topCustomers.length === 0 ? (
                                    <p className="text-[11px] text-[var(--muted)] py-4 text-center">No sales data in this period.</p>
                                ) : (
                                    data.topCustomers.map((c, i) => (
                                        <div key={c.email} className="flex items-center justify-between p-2 rounded-lg hover:bg-[var(--foreground)]/[0.02] border border-transparent hover:border-[var(--border)] transition-all">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <div className={`w-5 h-5 rounded-md flex items-center justify-center text-[9px] font-black shrink-0 ${
                                                    i === 0 ? "bg-amber-500/15 text-amber-500 border border-amber-500/30" :
                                                    i === 1 ? "bg-slate-400/15 text-slate-400 border border-slate-400/30" :
                                                    i === 2 ? "bg-amber-700/15 text-amber-600 border border-amber-700/30" :
                                                    "bg-[var(--foreground)]/5 text-[var(--muted)]"
                                                }`}>
                                                    #{i + 1}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-[11px] font-bold text-[var(--foreground)] truncate">{c.email}</p>
                                                    <p className="text-[9px] font-mono text-[var(--muted)]">{c.ordersCount} orders</p>
                                                </div>
                                            </div>
                                            <div className="text-xs font-black font-mono text-emerald-500 tracking-tight shrink-0">
                                                {formatPrice(c.totalSpent)}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </motion.div>

                        {/* HIGHEST SOLD ITEMS / TOP SELLING CATALOG */}
                        <motion.div 
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.43 }}
                            className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-3 sm:p-4 shadow-sm space-y-2.5"
                        >
                            <div className="flex items-center justify-between pb-2.5 border-b border-[var(--border)]">
                                <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 rounded-md bg-blue-500/10 text-blue-500 flex items-center justify-center">
                                        <Package size={13} />
                                    </div>
                                    <div>
                                        <h3 className="text-xs font-black text-[var(--foreground)] uppercase tracking-wider">
                                            Top Selling Products ({timeframe}d)
                                        </h3>
                                    </div>
                                </div>
                                {data.topProducts?.length > 0 && (
                                    <span className="text-[9px] font-mono font-bold text-[var(--muted)]">
                                        {data.topProducts.length} Top Items
                                    </span>
                                )}
                            </div>
                            
                            <div className="space-y-1.5">
                                {data.topProducts.length === 0 ? (
                                    <p className="text-[11px] text-[var(--muted)] py-4 text-center">No sales data in this period.</p>
                                ) : (
                                    data.topProducts.map((p, i) => (
                                        <div key={`${p.gameSlug}-${p.itemName}`} className="p-2 rounded-lg bg-[var(--background)] border border-[var(--border)] hover:border-[var(--accent)]/40 transition-all space-y-1.5 group">
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <div className={`w-5 h-5 rounded-md flex items-center justify-center text-[9px] font-black shrink-0 ${
                                                        i === 0 ? "bg-amber-500/15 text-amber-500 border border-amber-500/30" :
                                                        i === 1 ? "bg-slate-400/15 text-slate-400 border border-slate-400/30" :
                                                        i === 2 ? "bg-amber-700/15 text-amber-600 border border-amber-700/30" :
                                                        "bg-[var(--foreground)]/5 text-[var(--muted)]"
                                                    }`}>
                                                        #{i + 1}
                                                    </div>
                                                    <div className="min-w-0 flex flex-col">
                                                        <p className="text-[11px] font-bold text-[var(--foreground)] truncate leading-tight group-hover:text-[var(--accent)] transition-colors">
                                                            {p.itemName}
                                                        </p>
                                                        <p className="text-[8px] font-mono font-bold uppercase tracking-widest text-[var(--muted)] leading-tight">
                                                            {p.gameSlug}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex flex-col items-end shrink-0">
                                                    <div className="text-xs font-black font-mono text-emerald-500 tracking-tight">
                                                        {formatPrice(p.totalRevenue)}
                                                    </div>
                                                    <p className="text-[8.5px] font-mono font-bold text-[var(--muted)]">
                                                        {p.unitsSold} sold {p.sharePct ? `(${p.sharePct}%)` : ''}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Progress share bar */}
                                            <div className="w-full bg-[var(--card)] rounded-full h-1 overflow-hidden border border-[var(--border)]/30">
                                                <div 
                                                    className="bg-gradient-to-r from-[var(--accent)] to-emerald-500 h-full rounded-full transition-all duration-500"
                                                    style={{ width: `${Math.max(p.sharePct || 10, 5)}%` }}
                                                />
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </motion.div>
                    </div>
                </>
            )}
        </div>
    );
}
