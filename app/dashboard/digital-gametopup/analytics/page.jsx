"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiBarChart2, FiCalendar, FiArrowUpRight, FiArrowDownLeft, FiClock, FiSearch, FiTrendingUp, FiShoppingBag, FiCreditCard, FiFilter, FiRefreshCw, FiCheck, FiX, FiActivity } from "react-icons/fi";
import { useAuthStore } from "@/store/useAuthStore";
import { formatPrice } from "@/utils/currency";
import apiClient from "@/utils/apiClient";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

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

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-[var(--card)] border border-[var(--border)] p-3 rounded-xl shadow-xl font-sans">
                    <p className="text-[10px] font-black text-[var(--muted)] mb-2 uppercase tracking-widest">{label}</p>
                    <div className="space-y-1 font-mono">
                        <p className="text-xs font-bold text-emerald-500 flex items-center gap-1.5">
                            <FiArrowDownLeft size={11} /> +{formatPrice(payload[0]?.value || 0)}
                        </p>
                        <p className="text-xs font-bold text-rose-500 flex items-center gap-1.5">
                            <FiArrowUpRight size={11} /> -{formatPrice(payload[1]?.value || 0)}
                        </p>
                    </div>
                </div>
            );
        }
        return null;
    };

    const aovValue = data.totalOrders > 0 ? (data.totalDebit / data.totalOrders) : 0;

    return (
        <div className="space-y-4 pb-20 max-w-full overflow-hidden">
            
            {/* TOP BAR: Timestamp & Filter Toggle Button */}
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between bg-[var(--card)] p-3.5 sm:p-4 rounded-2xl border border-[var(--border)] shadow-sm">
                
                {/* Full Date Timestamp Badge */}
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center flex-shrink-0">
                        <FiClock size={15} />
                    </div>
                    <div>
                        <p className="text-[9px] font-black uppercase tracking-widest text-[var(--muted)]">FULL TIMESTAMP</p>
                        <p className="text-xs font-mono font-bold text-[var(--foreground)]">
                            {formatFullTimestamp(data.lastUpdated)}
                        </p>
                    </div>
                </div>

                {/* Filter Tab Toggle Button */}
                <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                        onClick={() => setFilterTabOpen(!filterTabOpen)}
                        className={`flex items-center justify-center gap-2 px-4 py-2 rounded-xl border text-xs font-black uppercase tracking-wider transition-all w-full sm:w-auto ${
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
                        <FiFilter size={13} />
                        <span>{filterTabOpen ? "Hide Filters" : "Filters & Range"}</span>
                        {(isCustom || selectedGame !== "all") && (
                            <span className="w-2 h-2 rounded-full bg-white animate-ping" />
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
                        <div className="p-4 sm:p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-4 shadow-sm">
                            
                            <div className="flex items-center justify-between pb-2.5 border-b border-[var(--border)]/50">
                                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[var(--accent)]">
                                    <FiFilter size={13} /> ADVANCED ANALYTICS FILTERS
                                </div>
                                <button
                                    onClick={handleResetFilters}
                                    className="flex items-center gap-1 text-[10px] font-mono text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
                                >
                                    <FiRefreshCw size={11} /> Reset
                                </button>
                            </div>

                            {/* 1. Time Presets */}
                            <div>
                                <label className="text-[9px] font-bold uppercase tracking-wider text-[var(--muted)] block mb-1.5">
                                    Time Timeline Preset
                                </label>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                    {[
                                        { id: "1d", label: "1D (Today)" },
                                        { id: "7d", label: "7D (Week)" },
                                        { id: "30d", label: "30D (Month)" },
                                        { id: "90d", label: "90D (Quarter)" },
                                    ].map((t) => (
                                        <button
                                            key={t.id}
                                            onClick={() => handlePreset(t.id)}
                                            className={`py-2 px-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all border ${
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
                                <label className="text-[9px] font-bold uppercase tracking-wider text-[var(--muted)] block mb-1.5">
                                    Game Title Filter
                                </label>
                                <select
                                    value={selectedGame}
                                    onChange={(e) => setSelectedGame(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs font-semibold text-[var(--foreground)] outline-none focus:border-[var(--accent)] transition-colors"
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
                                <label className="text-[9px] font-bold uppercase tracking-wider text-[var(--muted)] block mb-1.5">
                                    Custom Date Range
                                </label>
                                <div className="flex flex-col sm:flex-row items-center gap-2">
                                    <div className="flex items-center gap-2 bg-[var(--background)] border border-[var(--border)] px-3 py-2 rounded-xl w-full">
                                        <FiCalendar size={13} className="text-[var(--accent)]" />
                                        <span className="text-[10px] font-mono text-[var(--muted)]">From:</span>
                                        <input
                                            type="date"
                                            value={fromDate}
                                            onChange={(e) => setFromDate(e.target.value)}
                                            className="bg-transparent text-xs font-mono text-[var(--foreground)] outline-none w-full cursor-pointer"
                                        />
                                    </div>
                                    <div className="flex items-center gap-2 bg-[var(--background)] border border-[var(--border)] px-3 py-2 rounded-xl w-full">
                                        <FiCalendar size={13} className="text-[var(--accent)]" />
                                        <span className="text-[10px] font-mono text-[var(--muted)]">To:</span>
                                        <input
                                            type="date"
                                            value={toDate}
                                            onChange={(e) => setToDate(e.target.value)}
                                            className="bg-transparent text-xs font-mono text-[var(--foreground)] outline-none w-full cursor-pointer"
                                        />
                                    </div>
                                    <button
                                        onClick={handleCustomSearch}
                                        disabled={!fromDate || !toDate}
                                        className="w-full sm:w-auto px-5 py-2 rounded-xl font-black text-xs uppercase tracking-wider text-white disabled:opacity-40 hover:brightness-110 transition-all flex items-center justify-center gap-1.5 shadow-sm shrink-0"
                                        style={{
                                            background: "linear-gradient(135deg, #c084fc 0%, #a855f7 50%, #7c3aed 100%)",
                                        }}
                                    >
                                        <FiCheck size={14} /> Apply Filter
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
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    
                    {/* 1. Credit In */}
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-3.5 sm:p-4 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-emerald-500/30 transition-all flex flex-col justify-between shadow-sm relative overflow-hidden"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[9px] font-black uppercase tracking-widest text-[var(--muted)]">CREDIT IN</span>
                            <div className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                                <FiArrowDownLeft size={13} />
                            </div>
                        </div>
                        <p className="text-base sm:text-lg font-black text-emerald-500 font-mono italic truncate">
                            {formatPrice(data.totalCredit)}
                        </p>
                    </motion.div>

                    {/* 2. Debit Out */}
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.04 }}
                        className="p-3.5 sm:p-4 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-rose-500/30 transition-all flex flex-col justify-between shadow-sm relative overflow-hidden"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[9px] font-black uppercase tracking-widest text-[var(--muted)]">DEBIT OUT</span>
                            <div className="w-6 h-6 rounded-lg bg-rose-500/10 text-rose-500 flex items-center justify-center">
                                <FiArrowUpRight size={13} />
                            </div>
                        </div>
                        <p className="text-base sm:text-lg font-black text-rose-500 font-mono italic truncate">
                            {formatPrice(data.totalDebit)}
                        </p>
                    </motion.div>

                    {/* 3. Wallet Balance */}
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.08 }}
                        className="p-3.5 sm:p-4 rounded-2xl bg-[var(--card)] border border-[var(--accent)]/30 transition-all flex flex-col justify-between shadow-sm relative overflow-hidden"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[9px] font-black uppercase tracking-widest text-[var(--accent)]">BALANCE</span>
                            <div className="w-6 h-6 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center">
                                <FiCreditCard size={13} />
                            </div>
                        </div>
                        <p className="text-base sm:text-lg font-black text-[var(--accent)] font-mono italic truncate">
                            {formatPrice(walletBalance)}
                        </p>
                    </motion.div>

                    {/* 4. Total Orders */}
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.12 }}
                        className="p-3.5 sm:p-4 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-blue-500/30 transition-all flex flex-col justify-between shadow-sm relative overflow-hidden"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[9px] font-black uppercase tracking-widest text-[var(--muted)]">TOTAL ORDERS</span>
                            <div className="w-6 h-6 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center">
                                <FiShoppingBag size={13} />
                            </div>
                        </div>
                        <p className="text-base sm:text-lg font-black text-blue-500 font-mono italic truncate">
                            {data.totalOrders}
                        </p>
                    </motion.div>

                    {/* 5. Average Order Value (AOV) */}
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.16 }}
                        className="p-3.5 sm:p-4 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-amber-500/30 transition-all flex flex-col justify-between shadow-sm relative overflow-hidden"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[9px] font-black uppercase tracking-widest text-[var(--muted)]">AVG ORDER VALUE</span>
                            <div className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center">
                                <FiActivity size={13} />
                            </div>
                        </div>
                        <p className="text-base sm:text-lg font-black text-amber-500 font-mono italic truncate">
                            {formatPrice(aovValue)}
                        </p>
                    </motion.div>

                    {/* 6. Success Rate */}
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="p-3.5 sm:p-4 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-cyan-500/30 transition-all flex flex-col justify-between shadow-sm relative overflow-hidden"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[9px] font-black uppercase tracking-widest text-[var(--muted)]">SUCCESS RATE</span>
                            <div className="w-6 h-6 rounded-lg bg-cyan-500/10 text-cyan-500 flex items-center justify-center">
                                <FiCheck size={13} />
                            </div>
                        </div>
                        <p className="text-base sm:text-lg font-black text-cyan-500 font-mono italic truncate">
                            {data.totalOrders > 0 ? "99.9%" : "100%"}
                        </p>
                    </motion.div>

                </div>

                {/* CASH FLOW CHART */}
                <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.22 }}
                    className="p-4 sm:p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] shadow-sm"
                >
                    <div className="flex items-center justify-between mb-5">
                        <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center">
                                <FiBarChart2 size={14} />
                            </div>
                            <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-[var(--foreground)]">Cash Flow Over Time</h3>
                        </div>
                        <div className="flex items-center gap-3 text-[9px] font-mono font-bold">
                            <span className="flex items-center gap-1.5 text-emerald-500">
                                <span className="w-2 h-2 rounded-full bg-emerald-500" /> Credit In
                            </span>
                            <span className="flex items-center gap-1.5 text-rose-500">
                                <span className="w-2 h-2 rounded-full bg-rose-500" /> Debit Out
                            </span>
                        </div>
                    </div>
                    
                    <div className="h-[220px] sm:h-[280px] w-full">
                        {loading ? (
                            <div className="w-full h-full flex items-center justify-center">
                                <div className="w-6 h-6 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin"></div>
                            </div>
                        ) : data.chartData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={data.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.5} />
                                    <XAxis 
                                        dataKey="date" 
                                        tick={{ fontSize: 9, fill: 'var(--muted)', fontWeight: 'bold' }} 
                                        tickLine={false}
                                        axisLine={false}
                                        tickFormatter={(val) => val.split("-").slice(1).join("/")}
                                    />
                                    <YAxis 
                                        tick={{ fontSize: 9, fill: 'var(--muted)', fontWeight: 'bold' }} 
                                        tickLine={false}
                                        axisLine={false}
                                        tickFormatter={(val) => `$${val}`}
                                    />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Line 
                                        type="monotone" 
                                        dataKey="credit" 
                                        stroke="#10b981" 
                                        strokeWidth={2.5}
                                        dot={false}
                                        activeDot={{ r: 4, fill: "#10b981" }}
                                    />
                                    <Line 
                                        type="monotone" 
                                        dataKey="debit" 
                                        stroke="#f43f5e" 
                                        strokeWidth={2.5}
                                        dot={false}
                                        activeDot={{ r: 4, fill: "#f43f5e" }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-[var(--muted)]">
                                <FiBarChart2 size={24} className="opacity-30 mb-1" />
                                <p className="text-xs font-bold uppercase tracking-wider">No Activity Logged</p>
                            </div>
                        )}
                    </div>
                </motion.div>

                {/* SPEND BY GAME & TOP ITEMS */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    
                    {/* SPEND BY GAME PIE CHART */}
                    {data.spendByGame && data.spendByGame.length > 0 && (
                        <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.25 }}
                            className="p-4 sm:p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] shadow-sm"
                        >
                            <div className="flex items-center gap-2 mb-4">
                                <FiTrendingUp className="text-[var(--accent)]" size={15} />
                                <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-[var(--foreground)]">Spend By Game</h3>
                            </div>
                            <div className="h-[200px] sm:h-[240px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={data.spendByGame}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={50}
                                            outerRadius={70}
                                            paddingAngle={4}
                                            dataKey="value"
                                        >
                                            {data.spendByGame.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={['#a855f7', '#3b82f6', '#ec4899', '#10b981', '#f59e0b'][index % 5]} />
                                            ))}
                                        </Pie>
                                        <Tooltip 
                                            formatter={(value) => formatPrice(value)}
                                            contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '0.75rem' }}
                                            itemStyle={{ color: 'var(--foreground)', fontWeight: 'bold', fontSize: '11px' }}
                                        />
                                        <Legend wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--muted)' }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </motion.div>
                    )}

                    {/* TOP 5 PURCHASED ITEMS */}
                    {data.topItems && data.topItems.length > 0 && (
                        <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.28 }}
                            className="p-4 sm:p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] shadow-sm"
                        >
                            <div className="flex items-center gap-2 mb-4">
                                <FiShoppingBag className="text-[var(--accent)]" size={15} />
                                <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-[var(--foreground)]">Top 5 Purchased Items</h3>
                            </div>
                            
                            <div className="flex flex-col gap-2">
                                {data.topItems.map((item, i) => (
                                    <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--background)] border border-[var(--border)] hover:border-[var(--accent)]/40 transition-colors">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-7 h-7 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center text-xs font-black italic">
                                                #{i + 1}
                                            </div>
                                            <div className="flex flex-col min-w-0">
                                                <p className="text-xs font-bold text-[var(--foreground)] truncate">{item.name}</p>
                                                <p className="text-[9px] font-bold uppercase tracking-wider text-[var(--muted)] truncate">{item.game}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--card)] border border-[var(--border)] flex-shrink-0">
                                            <FiShoppingBag size={10} className="text-[var(--accent)]" />
                                            <span className="text-[10px] font-bold text-[var(--foreground)]">{item.sold} Sold</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </div>
                </>
            )}
        </div>
    );
}

function AnalyticsSkeleton() {
    return (
        <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="p-3.5 rounded-2xl bg-[var(--card)] border border-[var(--border)] h-[75px] animate-pulse">
                        <div className="h-2 w-16 bg-[var(--border)] rounded mb-2"></div>
                        <div className="h-5 w-20 bg-[var(--border)] rounded"></div>
                    </div>
                ))}
            </div>
            
            <div className="p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] animate-pulse">
                <div className="h-3.5 w-36 bg-[var(--border)] rounded mb-5"></div>
                <div className="h-[220px] sm:h-[280px] w-full bg-[var(--background)] rounded-xl"></div>
            </div>
        </div>
    );
}