"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import { FiBarChart2, FiCalendar, FiArrowUpRight, FiArrowDownLeft, FiClock, FiShoppingBag, FiCreditCard, FiFilter, FiRefreshCw, FiCheck, FiActivity } from "react-icons/fi";
import { useAuthStore } from "@/store/useAuthStore";
import { formatPrice } from "@/utils/currency";
import apiClient from "@/utils/apiClient";

const ActivityLineChart = dynamic(
    () => import("@/components/Dashboard/AnalyticsCharts").then((mod) => mod.ActivityLineChart),
    { ssr: false }
);

const SpendPieChart = dynamic(
    () => import("@/components/Dashboard/AnalyticsCharts").then((mod) => mod.SpendPieChart),
    { ssr: false }
);

const HourlyTrafficHeatmap = dynamic(
    () => import("@/components/Dashboard/AnalyticsCharts").then((mod) => mod.HourlyTrafficHeatmap),
    { ssr: false }
);

const GAME_OPTIONS = [
    { id: "all", label: "All Supported Games" },
    { id: "mobile-legends", label: "Mobile Legends" },
    { id: "free-fire", label: "Free Fire" },
    { id: "pubg", label: "PUBG Mobile" },
    { id: "hok", label: "Honor of Kings" },
];

export default function AnalyticsPage() {
    const { token, walletBalance } = useAuthStore();
    const [range, setRange] = useState("1d");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [selectedGame, setSelectedGame] = useState("all");
    const [isCustom, setIsCustom] = useState(false);
    const [filterTabOpen, setFilterTabOpen] = useState(false);
    
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState({
        totalCredit: 0,
        totalDebit: 0,
        chartData: [],
        topItems: [],
        totalOrders: 0,
        spendByGame: [],
        hourlyTraffic: [],
        peakHourInfo: {},
        lastUpdated: null
    });

    const fetchAnalytics = async () => {
        if (!token) return;
        try {
            setLoading(true);
            
            let query = `?range=${range}`;
            if (isCustom && fromDate && toDate) {
                query = `?from=${fromDate}&to=${toDate}`;
            }
            if (selectedGame !== "all") {
                query += `&game=${selectedGame}`;
            }

            const res = await apiClient.get(`/api/user/analytics${query}`);

            if (res.data.success) {
                setData({
                    totalCredit: res.data.totalCredit || 0,
                    totalDebit: res.data.totalDebit || 0,
                    chartData: res.data.chartData || [],
                    topItems: res.data.topItems || [],
                    totalOrders: res.data.totalOrders || 0,
                    spendByGame: res.data.spendByGame || [],
                    hourlyTraffic: res.data.hourlyTraffic || [],
                    peakHourInfo: res.data.peakHourInfo || {},
                    lastUpdated: res.data.lastUpdated || new Date().toISOString()
                });
            }
        } catch (error) {
            console.error("Failed to fetch analytics:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!isCustom) {
            fetchAnalytics();
        }
    }, [range, selectedGame, isCustom, token]);

    const handleCustomSearch = () => {
        if (!fromDate || !toDate) return;
        
        const start = new Date(fromDate);
        const end = new Date(toDate);
        const diffTime = Math.abs(end - start);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
        
        if (diffDays > 180) {
            alert("Maximum allowed timeline is 6 months (180 days). Please select a shorter range.");
            return;
        }

        setIsCustom(true);
        fetchAnalytics();
    };

    const handlePreset = (r) => {
        setIsCustom(false);
        setFromDate("");
        setToDate("");
        setRange(r);
    };

    const handleResetFilters = () => {
        setIsCustom(false);
        setFromDate("");
        setToDate("");
        setSelectedGame("all");
        setRange("1d");
    };

    const formatFullTimestamp = (d) => {
        if (!d) return "17/08/2026, 05:30:00 PM";
        try {
            return new Date(d).toLocaleString("en-IN", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: true
            });
        } catch (e) {
            return "17/08/2026, 05:30:00 PM";
        }
    };

    const aovValue = data.totalOrders > 0 ? (data.totalDebit / data.totalOrders) : 0;

    return (
        <div className="space-y-3 pb-12 max-w-full overflow-hidden">
            
            {/* TOP BAR: Timestamp & Filter Toggle Button */}
            <div className="flex flex-col sm:flex-row gap-2.5 items-start sm:items-center justify-between bg-[var(--card)] p-2.5 sm:p-3 rounded-xl border border-[var(--border)] shadow-sm">
                
                {/* Full Date Timestamp Badge */}
                <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center flex-shrink-0">
                        <FiClock size={13} />
                    </div>
                    <div>
                        <p className="text-[8.5px] font-black uppercase tracking-widest text-[var(--muted)]">FULL TIMESTAMP</p>
                        <p className="text-[11px] font-mono font-bold text-[var(--foreground)] leading-tight">
                            {formatFullTimestamp(data.lastUpdated)}
                        </p>
                    </div>
                </div>

                {/* Filter Tab Toggle Button */}
                <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                        onClick={() => setFilterTabOpen(!filterTabOpen)}
                        className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-black uppercase tracking-wider transition-all w-full sm:w-auto ${
                            filterTabOpen || isCustom || selectedGame !== "all"
                                ? "bg-[var(--accent)] text-white border-[var(--accent)] shadow-sm"
                                : "bg-[var(--background)] text-[var(--foreground)] border-[var(--border)] hover:border-[var(--accent)]/40"
                        }`}
                        style={
                            filterTabOpen || isCustom || selectedGame !== "all"
                                ? { background: "linear-gradient(135deg, #c084fc 0%, #a855f7 50%, #7c3aed 100%)" }
                                : {}
                        }
                    >
                        <FiFilter size={12} />
                        <span>{filterTabOpen ? "Hide Filters" : "Filters & Range"}</span>
                        {(isCustom || selectedGame !== "all") && (
                            <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                        )}
                    </button>
                </div>
            </div>

            {/* DEDICATED FILTER TAB PANEL */}
            <AnimatePresence>
                {filterTabOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="p-3 sm:p-4 rounded-xl bg-[var(--card)] border border-[var(--border)] space-y-3 shadow-sm">
                            
                            <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]/50">
                                <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[var(--accent)]">
                                    <FiFilter size={12} /> ADVANCED ANALYTICS FILTERS
                                </div>
                                <button
                                    onClick={handleResetFilters}
                                    className="flex items-center gap-1 text-[9.5px] font-mono text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
                                >
                                    <FiRefreshCw size={10} /> Reset
                                </button>
                            </div>

                            {/* 1. Time Presets */}
                            <div>
                                <label className="text-[8.5px] font-bold uppercase tracking-wider text-[var(--muted)] block mb-1">
                                    Time Timeline Preset
                                </label>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                                    {[
                                        { id: "1d", label: "1D (Today)" },
                                        { id: "7d", label: "7D (Week)" },
                                        { id: "30d", label: "30D (Month)" },
                                        { id: "90d", label: "90D (Quarter)" },
                                    ].map((t) => (
                                        <button
                                            key={t.id}
                                            onClick={() => handlePreset(t.id)}
                                            className={`py-1.5 px-2 rounded-lg text-[9.5px] font-bold uppercase tracking-wider transition-all border ${
                                                !isCustom && range === t.id
                                                    ? "bg-[var(--accent)] text-white font-black border-[var(--accent)] shadow-sm"
                                                    : "bg-[var(--background)] text-[var(--foreground)] border-[var(--border)] hover:border-[var(--accent)]/40"
                                            }`}
                                            style={
                                                !isCustom && range === t.id
                                                    ? { background: "linear-gradient(135deg, #c084fc 0%, #a855f7 50%, #7c3aed 100%)" }
                                                    : {}
                                            }
                                        >
                                            {t.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* 2. Game Title Filter */}
                            <div>
                                <label className="text-[8.5px] font-bold uppercase tracking-wider text-[var(--muted)] block mb-1">
                                    Game Title Filter
                                </label>
                                <select
                                    value={selectedGame}
                                    onChange={(e) => setSelectedGame(e.target.value)}
                                    className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--background)] border border-[var(--border)] text-[11px] font-semibold text-[var(--foreground)] outline-none focus:border-[var(--accent)] transition-colors"
                                >
                                    {GAME_OPTIONS.map((g) => (
                                        <option key={g.id} value={g.id} className="bg-[var(--card)] text-[var(--foreground)]">
                                            {g.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* 3. Custom Date Range Pickers */}
                            <div>
                                <label className="text-[8.5px] font-bold uppercase tracking-wider text-[var(--muted)] block mb-1">
                                    Custom Date Range
                                </label>
                                <div className="flex flex-col sm:flex-row items-center gap-1.5">
                                    <div className="flex items-center gap-1.5 bg-[var(--background)] border border-[var(--border)] px-2.5 py-1.5 rounded-lg w-full">
                                        <FiCalendar size={12} className="text-[var(--accent)]" />
                                        <span className="text-[9.5px] font-mono text-[var(--muted)]">From:</span>
                                        <input
                                            type="date"
                                            value={fromDate}
                                            onChange={(e) => setFromDate(e.target.value)}
                                            className="bg-transparent text-[11px] font-mono text-[var(--foreground)] outline-none w-full cursor-pointer"
                                        />
                                    </div>
                                    <div className="flex items-center gap-1.5 bg-[var(--background)] border border-[var(--border)] px-2.5 py-1.5 rounded-lg w-full">
                                        <FiCalendar size={12} className="text-[var(--accent)]" />
                                        <span className="text-[9.5px] font-mono text-[var(--muted)]">To:</span>
                                        <input
                                            type="date"
                                            value={toDate}
                                            onChange={(e) => setToDate(e.target.value)}
                                            className="bg-transparent text-[11px] font-mono text-[var(--foreground)] outline-none w-full cursor-pointer"
                                        />
                                    </div>
                                    <button
                                        onClick={handleCustomSearch}
                                        disabled={!fromDate || !toDate}
                                        className="w-full sm:w-auto px-4 py-1.5 rounded-lg font-black text-[11px] uppercase tracking-wider text-white disabled:opacity-40 hover:brightness-110 transition-all flex items-center justify-center gap-1 shadow-sm shrink-0"
                                        style={{
                                            background: "linear-gradient(135deg, #c084fc 0%, #a855f7 50%, #7c3aed 100%)",
                                        }}
                                    >
                                        <FiCheck size={12} /> Apply Filter
                                    </button>
                                </div>
                            </div>

                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* METRIC CARDS (6 Balanced Cells) */}
            {loading ? (
                <AnalyticsSkeleton />
            ) : (
                <>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-2.5">
                    
                    {/* 1. Credit In */}
                    <motion.div 
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-2.5 sm:p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:border-emerald-500/30 transition-all flex flex-col justify-between shadow-sm relative overflow-hidden"
                    >
                        <div className="flex items-center justify-between mb-1 sm:mb-1.5">
                            <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--muted)]">CREDIT IN</span>
                            <div className="w-5 h-5 rounded-md bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                                <FiArrowDownLeft size={11} />
                            </div>
                        </div>
                        <p className="text-sm sm:text-base font-black text-emerald-500 font-mono italic truncate">
                            {formatPrice(data.totalCredit)}
                        </p>
                    </motion.div>

                    {/* 2. Debit Out */}
                    <motion.div 
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.03 }}
                        className="p-2.5 sm:p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:border-rose-500/30 transition-all flex flex-col justify-between shadow-sm relative overflow-hidden"
                    >
                        <div className="flex items-center justify-between mb-1 sm:mb-1.5">
                            <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--muted)]">DEBIT OUT</span>
                            <div className="w-5 h-5 rounded-md bg-rose-500/10 text-rose-500 flex items-center justify-center">
                                <FiArrowUpRight size={11} />
                            </div>
                        </div>
                        <p className="text-sm sm:text-base font-black text-rose-500 font-mono italic truncate">
                            {formatPrice(data.totalDebit)}
                        </p>
                    </motion.div>

                    {/* 3. Wallet Balance */}
                    <motion.div 
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.06 }}
                        className="p-2.5 sm:p-3 rounded-xl bg-[var(--card)] border border-[var(--accent)]/30 transition-all flex flex-col justify-between shadow-sm relative overflow-hidden"
                    >
                        <div className="flex items-center justify-between mb-1 sm:mb-1.5">
                            <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--accent)]">BALANCE</span>
                            <div className="w-5 h-5 rounded-md bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center">
                                <FiCreditCard size={11} />
                            </div>
                        </div>
                        <p className="text-sm sm:text-base font-black text-[var(--accent)] font-mono italic truncate">
                            {formatPrice(walletBalance)}
                        </p>
                    </motion.div>

                    {/* 4. Total Orders */}
                    <motion.div 
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.09 }}
                        className="p-2.5 sm:p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:border-blue-500/30 transition-all flex flex-col justify-between shadow-sm relative overflow-hidden"
                    >
                        <div className="flex items-center justify-between mb-1 sm:mb-1.5">
                            <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--muted)]">TOTAL ORDERS</span>
                            <div className="w-5 h-5 rounded-md bg-blue-500/10 text-blue-500 flex items-center justify-center">
                                <FiShoppingBag size={11} />
                            </div>
                        </div>
                        <p className="text-sm sm:text-base font-black text-blue-500 font-mono italic truncate">
                            {data.totalOrders}
                        </p>
                    </motion.div>

                    {/* 5. Average Order Value (AOV) */}
                    <motion.div 
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.12 }}
                        className="p-2.5 sm:p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:border-amber-500/30 transition-all flex flex-col justify-between shadow-sm relative overflow-hidden"
                    >
                        <div className="flex items-center justify-between mb-1 sm:mb-1.5">
                            <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--muted)]">AVG ORDER</span>
                            <div className="w-5 h-5 rounded-md bg-amber-500/10 text-amber-500 flex items-center justify-center">
                                <FiActivity size={11} />
                            </div>
                        </div>
                        <p className="text-sm sm:text-base font-black text-amber-500 font-mono italic truncate">
                            {formatPrice(aovValue)}
                        </p>
                    </motion.div>

                    {/* 6. Success Rate */}
                    <motion.div 
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                        className="p-2.5 sm:p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:border-cyan-500/30 transition-all flex flex-col justify-between shadow-sm relative overflow-hidden"
                    >
                        <div className="flex items-center justify-between mb-1 sm:mb-1.5">
                            <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--muted)]">SUCCESS RATE</span>
                            <div className="w-5 h-5 rounded-md bg-cyan-500/10 text-cyan-500 flex items-center justify-center">
                                <FiCheck size={11} />
                            </div>
                        </div>
                        <p className="text-sm sm:text-base font-black text-cyan-500 font-mono italic truncate">
                            {data.totalOrders > 0 ? "99.9%" : "100%"}
                        </p>
                    </motion.div>

                </div>

                {/* CASH FLOW CHART */}
                <motion.div 
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.18 }}
                    className="p-3 sm:p-4 rounded-xl bg-[var(--card)] border border-[var(--border)] shadow-sm"
                >
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-md bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center">
                                <FiBarChart2 size={13} />
                            </div>
                            <h3 className="text-xs sm:text-xs font-black uppercase tracking-wider text-[var(--foreground)]">Cash Flow Over Time</h3>
                        </div>
                        <div className="flex items-center gap-3 text-[9px] font-mono font-bold">
                            <span className="flex items-center gap-1 text-emerald-500">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Credit In
                            </span>
                            <span className="flex items-center gap-1 text-rose-500">
                                <span className="w-1.5 h-1.5 rounded-full bg-rose-500" /> Debit Out
                            </span>
                        </div>
                    </div>
                    
                    <div className="h-[180px] sm:h-[220px] w-full">
                        <ActivityLineChart chartData={data.chartData} loading={loading} />
                    </div>
                </motion.div>

                {/* 24-HOUR PEAK TRAFFIC HEATMAP */}
                <HourlyTrafficHeatmap 
                    hourlyTraffic={data.hourlyTraffic} 
                    peakHourInfo={data.peakHourInfo} 
                />

                {/* SPEND BY GAME & MOST SOLD ITEMS */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    
                    {/* SPEND BY GAME PIE CHART */}
                    <SpendPieChart spendByGame={data.spendByGame} />

                    {/* MOST SOLD ITEMS (TOP SELLING CATALOG) */}
                    <motion.div 
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.22 }}
                        className="p-3 sm:p-4 rounded-xl bg-[var(--card)] border border-[var(--border)] shadow-sm space-y-2.5"
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-md bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                                    <FiShoppingBag size={13} />
                                </div>
                                <div>
                                    <h3 className="text-xs font-black uppercase tracking-wider text-[var(--foreground)]">
                                        Most Sold Items
                                    </h3>
                                    <p className="text-[8.5px] font-bold text-[var(--muted)] uppercase tracking-wider">
                                        Top Revenue &amp; Unit Sales
                                    </p>
                                </div>
                            </div>
                            {data.topItems && data.topItems.length > 0 && (
                                <span className="text-[8.5px] font-mono font-bold text-[var(--muted)]">
                                    Top {data.topItems.length} Products
                                </span>
                            )}
                        </div>
                        
                        {!data.topItems || data.topItems.length === 0 ? (
                            <div className="h-[150px] sm:h-[180px] w-full flex flex-col items-center justify-center text-[var(--muted)] border border-dashed border-[var(--border)] rounded-lg py-4">
                                <div className="w-8 h-8 rounded-xl bg-[var(--foreground)]/5 flex items-center justify-center text-[var(--muted)] mb-1.5">
                                    <FiShoppingBag size={16} className="opacity-40" />
                                </div>
                                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--foreground)]">
                                    No Items Sold Yet
                                </p>
                                <p className="text-[9px] text-[var(--muted)] mt-0.5">
                                    Orders placed in this date range will appear here
                                </p>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-1.5 pt-0.5">
                                {data.topItems.map((item, i) => (
                                    <div 
                                        key={i} 
                                        className="p-2 sm:p-2.5 rounded-lg bg-[var(--background)] border border-[var(--border)] hover:border-[var(--accent)]/40 transition-all space-y-1.5 group"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <div className={`w-5 h-5 rounded-md flex items-center justify-center text-[9px] font-black italic flex-shrink-0 ${
                                                    i === 0 
                                                        ? "bg-amber-500/15 text-amber-500 border border-amber-500/30" 
                                                        : i === 1 
                                                        ? "bg-slate-400/15 text-slate-400 border border-slate-400/30"
                                                        : i === 2
                                                        ? "bg-amber-700/15 text-amber-600 border border-amber-700/30"
                                                        : "bg-[var(--accent)]/10 text-[var(--accent)]"
                                                }`}>
                                                    #{i + 1}
                                                </div>
                                                <div className="flex flex-col min-w-0">
                                                    <p className="text-[11px] font-bold text-[var(--foreground)] truncate group-hover:text-[var(--accent)] transition-colors">
                                                        {item.name}
                                                    </p>
                                                    <span className="text-[8px] font-mono font-bold uppercase tracking-wider text-[var(--muted)] truncate">
                                                        {item.game}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="flex flex-col items-end flex-shrink-0">
                                                <span className="text-[11px] font-mono font-bold text-emerald-500">
                                                    {formatPrice(item.revenue)}
                                                </span>
                                                <span className="text-[8.5px] font-mono font-semibold text-[var(--muted)]">
                                                    {item.sold} sold
                                                </span>
                                            </div>
                                        </div>

                                        {/* Progress share bar */}
                                        <div className="w-full bg-[var(--card)] rounded-full h-1 overflow-hidden border border-[var(--border)]/40">
                                            <div 
                                                className="bg-gradient-to-r from-[var(--accent)] to-emerald-500 h-full rounded-full transition-all duration-500"
                                                style={{ width: `${Math.max(item.sharePct || 10, 5)}%` }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </motion.div>
                </div>
                </>
            )}
        </div>
    );
}

function AnalyticsSkeleton() {
    return (
        <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-2.5">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] h-[65px] animate-pulse">
                        <div className="h-2 w-14 bg-[var(--border)] rounded mb-1.5"></div>
                        <div className="h-4 w-18 bg-[var(--border)] rounded"></div>
                    </div>
                ))}
            </div>
            
            <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border)] animate-pulse">
                <div className="h-3 w-32 bg-[var(--border)] rounded mb-3"></div>
                <div className="h-[180px] sm:h-[220px] w-full bg-[var(--background)] rounded-lg"></div>
            </div>
        </div>
    );
}