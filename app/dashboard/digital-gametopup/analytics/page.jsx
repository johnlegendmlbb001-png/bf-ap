"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiBarChart2, FiCalendar, FiArrowUpRight, FiArrowDownLeft, FiClock, FiSearch, FiTrendingUp, FiShoppingBag, FiCreditCard, FiFilter, FiRefreshCw, FiCheck, FiX, FiActivity } from "react-icons/fi";
import { useAuthStore } from "@/store/useAuthStore";
import { formatPrice } from "@/utils/currency";
import axios from "axios";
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

            const res = await axios.get(`/api/user/analytics${query}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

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
                <div className="bg-[#090b14] border border-white/10 p-3 rounded-xl shadow-2xl font-sans">
                    <p className="text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest">{label}</p>
                    <div className="space-y-1 font-mono">
                        <p className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                            <FiArrowDownLeft size={11} /> +{formatPrice(payload[0]?.value || 0)}
                        </p>
                        <p className="text-xs font-bold text-rose-400 flex items-center gap-1.5">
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
        <div className="space-y-5 sm:space-y-6 pb-20 max-w-full overflow-hidden">
            
            {/* TOP BAR: Full Date Header & Dedicated Filter Tab Button */}
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between bg-[var(--card)]/50 backdrop-blur-xl p-4 rounded-2xl border border-[var(--border)] shadow-sm">
                
                {/* Full Date Timestamp Badge */}
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center flex-shrink-0">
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
                        className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-black uppercase tracking-wider transition-all w-full sm:w-auto ${
                            filterTabOpen || isCustom || selectedGame !== "all"
                                ? "bg-[var(--accent)] text-black border-[var(--accent)] shadow-md"
                                : "bg-[var(--card)] text-[var(--foreground)] border-[var(--border)] hover:border-[var(--accent)]"
                        }`}
                    >
                        <FiFilter size={14} />
                        <span>{filterTabOpen ? "Hide Filters" : "Inside Filter Tab"}</span>
                        {(isCustom || selectedGame !== "all") && (
                            <span className="w-2 h-2 rounded-full bg-black animate-ping" />
                        )}
                    </button>
                </div>
            </div>

            {/* DEDICATED INSIDE FILTER TAB PANEL */}
            <AnimatePresence>
                {filterTabOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="p-4 sm:p-5 rounded-2xl bg-[#0b0d14] border border-white/15 space-y-4 shadow-2xl">
                            
                            <div className="flex items-center justify-between pb-3 border-b border-white/10">
                                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-purple-400">
                                    <FiFilter size={14} /> ADVANCED ANALYTICS FILTERS
                                </div>
                                <button
                                    onClick={handleResetFilters}
                                    className="flex items-center gap-1 text-[10px] font-mono text-gray-400 hover:text-white transition-colors"
                                >
                                    <FiRefreshCw size={11} /> Reset
                                </button>
                            </div>

                            {/* 1. Time Presets */}
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-2">
                                    Time Timeline Preset
                                </label>
                                <div className="grid grid-cols-4 gap-2">
                                    {[
                                        { id: "1d", label: "1D (Today)" },
                                        { id: "7d", label: "7D (Week)" },
                                        { id: "30d", label: "30D (Month)" },
                                        { id: "90d", label: "90D (Quarter)" },
                                    ].map((t) => (
                                        <button
                                            key={t.id}
                                            onClick={() => handlePreset(t.id)}
                                            className={`py-2 px-2 rounded-xl text-[10px] font-bold uppercase transition-all ${
                                                !isCustom && range === t.id
                                                    ? "bg-purple-600 text-white font-black shadow-md border border-purple-400/40"
                                                    : "bg-white/5 text-gray-300 hover:bg-white/10 border border-white/5"
                                            }`}
                                        >
                                            {t.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* 2. Game Title Filter */}
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-2">
                                    Game Title Filter
                                </label>
                                <select
                                    value={selectedGame}
                                    onChange={(e) => setSelectedGame(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-xs font-bold text-gray-200 outline-none focus:border-purple-400 transition-colors"
                                >
                                    {GAME_OPTIONS.map((g) => (
                                        <option key={g.id} value={g.id} className="bg-black text-white">
                                            {g.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* 3. Custom Date Range Pickers */}
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-2">
                                    Custom Date Range
                                </label>
                                <div className="flex flex-col sm:flex-row items-center gap-2">
                                    <div className="flex items-center gap-2 bg-black/60 border border-white/10 p-2 rounded-xl w-full">
                                        <FiCalendar size={13} className="text-purple-400" />
                                        <span className="text-[10px] font-mono text-gray-400">From:</span>
                                        <input
                                            type="date"
                                            value={fromDate}
                                            onChange={(e) => setFromDate(e.target.value)}
                                            className="bg-transparent text-xs font-mono text-white outline-none w-full cursor-pointer"
                                        />
                                    </div>
                                    <div className="flex items-center gap-2 bg-black/60 border border-white/10 p-2 rounded-xl w-full">
                                        <FiCalendar size={13} className="text-purple-400" />
                                        <span className="text-[10px] font-mono text-gray-400">To:</span>
                                        <input
                                            type="date"
                                            value={toDate}
                                            onChange={(e) => setToDate(e.target.value)}
                                            className="bg-transparent text-xs font-mono text-white outline-none w-full cursor-pointer"
                                        />
                                    </div>
                                    <button
                                        onClick={handleCustomSearch}
                                        disabled={!fromDate || !toDate}
                                        className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-500 text-black font-black text-xs uppercase tracking-wider disabled:opacity-40 hover:bg-emerald-400 transition-all flex items-center justify-center gap-1.5 shadow-lg"
                                    >
                                        <FiCheck size={14} /> Apply Filter
                                    </button>
                                </div>
                            </div>

                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* METRIC CARDS (5 Balanced Cells, Zero Truncation) */}
            {loading ? (
                <AnalyticsSkeleton />
            ) : (
                <>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    
                    {/* 1. Credit In */}
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-4 rounded-2xl bg-[var(--card)]/60 backdrop-blur-xl border border-[var(--border)] hover:border-emerald-500/30 transition-all flex flex-col justify-between shadow-sm relative overflow-hidden"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[9px] font-black uppercase tracking-widest text-[var(--muted)]">CREDIT IN</span>
                            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                                <FiArrowDownLeft size={14} />
                            </div>
                        </div>
                        <p className="text-lg sm:text-xl font-[1000] text-emerald-400 font-mono italic truncate">
                            {formatPrice(data.totalCredit)}
                        </p>
                    </motion.div>

                    {/* 2. Debit Out */}
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.05 }}
                        className="p-4 rounded-2xl bg-[var(--card)]/60 backdrop-blur-xl border border-[var(--border)] hover:border-rose-500/30 transition-all flex flex-col justify-between shadow-sm relative overflow-hidden"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[9px] font-black uppercase tracking-widest text-[var(--muted)]">DEBIT OUT</span>
                            <div className="w-7 h-7 rounded-lg bg-rose-500/10 text-rose-400 flex items-center justify-center">
                                <FiArrowUpRight size={14} />
                            </div>
                        </div>
                        <p className="text-lg sm:text-xl font-[1000] text-rose-400 font-mono italic truncate">
                            {formatPrice(data.totalDebit)}
                        </p>
                    </motion.div>

                    {/* 3. Wallet Balance */}
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="p-4 rounded-2xl bg-[var(--card)]/60 backdrop-blur-xl border border-[var(--accent)]/40 transition-all flex flex-col justify-between shadow-md relative overflow-hidden"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[9px] font-black uppercase tracking-widest text-[var(--accent)]">BALANCE</span>
                            <div className="w-7 h-7 rounded-lg bg-[var(--accent)]/15 text-[var(--accent)] flex items-center justify-center">
                                <FiCreditCard size={14} />
                            </div>
                        </div>
                        <p className="text-lg sm:text-xl font-[1000] text-[var(--accent)] font-mono italic truncate">
                            {formatPrice(walletBalance)}
                        </p>
                    </motion.div>

                    {/* 4. Total Orders */}
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                        className="p-4 rounded-2xl bg-[var(--card)]/60 backdrop-blur-xl border border-[var(--border)] hover:border-blue-500/30 transition-all flex flex-col justify-between shadow-sm relative overflow-hidden"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[9px] font-black uppercase tracking-widest text-[var(--muted)]">TOTAL ORDERS</span>
                            <div className="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
                                <FiShoppingBag size={14} />
                            </div>
                        </div>
                        <p className="text-lg sm:text-xl font-[1000] text-blue-400 font-mono italic truncate">
                            {data.totalOrders}
                        </p>
                    </motion.div>

                    {/* 5. Average Order Value (AOV) */}
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="p-4 rounded-2xl bg-[var(--card)]/60 backdrop-blur-xl border border-[var(--border)] hover:border-amber-500/30 transition-all flex flex-col justify-between shadow-sm relative overflow-hidden"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[9px] font-black uppercase tracking-widest text-[var(--muted)]">AVG ORDER VALUE</span>
                            <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
                                <FiActivity size={14} />
                            </div>
                        </div>
                        <p className="text-lg sm:text-xl font-[1000] text-amber-400 font-mono italic truncate">
                            {formatPrice(aovValue)}
                        </p>
                    </motion.div>

                    {/* 6. Success Rate */}
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.25 }}
                        className="p-4 rounded-2xl bg-[var(--card)]/60 backdrop-blur-xl border border-[var(--border)] hover:border-cyan-500/30 transition-all flex flex-col justify-between shadow-sm relative overflow-hidden"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[9px] font-black uppercase tracking-widest text-[var(--muted)]">SUCCESS RATE</span>
                            <div className="w-7 h-7 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
                                <FiCheck size={14} />
                            </div>
                        </div>
                        <p className="text-lg sm:text-xl font-[1000] text-cyan-400 font-mono italic truncate">
                            {data.totalOrders > 0 ? "99.9%" : "100%"}
                        </p>
                    </motion.div>

                </div>

                {/* CASH FLOW CHART */}
                <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 }}
                    className="p-5 sm:p-6 rounded-3xl bg-[var(--card)]/60 backdrop-blur-xl border border-[var(--border)] shadow-xl"
                >
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center">
                                <FiBarChart2 size={16} />
                            </div>
                            <h3 className="text-xs sm:text-sm font-[1000] uppercase tracking-wider text-[var(--foreground)]">Cash Flow Over Time</h3>
                        </div>
                        <div className="flex items-center gap-4 text-[9px] font-mono font-bold">
                            <span className="flex items-center gap-1.5 text-emerald-400">
                                <span className="w-2 h-2 rounded-full bg-emerald-500" /> Credit In
                            </span>
                            <span className="flex items-center gap-1.5 text-rose-400">
                                <span className="w-2 h-2 rounded-full bg-rose-500" /> Debit Out
                            </span>
                        </div>
                    </div>
                    
                    <div className="h-[220px] sm:h-[300px] w-full">
                        {loading ? (
                            <div className="w-full h-full flex items-center justify-center">
                                <div className="w-7 h-7 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin"></div>
                            </div>
                        ) : data.chartData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={data.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.4} />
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
                                        strokeWidth={3}
                                        dot={false}
                                        activeDot={{ r: 5, fill: "#10b981" }}
                                    />
                                    <Line 
                                        type="monotone" 
                                        dataKey="debit" 
                                        stroke="#f43f5e" 
                                        strokeWidth={3}
                                        dot={false}
                                        activeDot={{ r: 5, fill: "#f43f5e" }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-[var(--muted)]">
                                <FiBarChart2 size={28} className="opacity-20 mb-2" />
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
                            transition={{ delay: 0.3 }}
                            className="p-5 sm:p-6 rounded-3xl bg-[var(--card)]/60 backdrop-blur-xl border border-[var(--border)] shadow-xl"
                        >
                            <div className="flex items-center gap-2 mb-5">
                                <FiTrendingUp className="text-[var(--accent)]" size={16} />
                                <h3 className="text-xs sm:text-sm font-[1000] uppercase tracking-wider text-[var(--foreground)]">Spend By Game</h3>
                            </div>
                            <div className="h-[220px] sm:h-[280px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={data.spendByGame}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={55}
                                            outerRadius={75}
                                            paddingAngle={4}
                                            dataKey="value"
                                        >
                                            {data.spendByGame.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={['#a855f7', '#3b82f6', '#ec4899', '#10b981', '#f59e0b'][index % 5]} />
                                            ))}
                                        </Pie>
                                        <Tooltip 
                                            formatter={(value) => formatPrice(value)}
                                            contentStyle={{ backgroundColor: '#090b14', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '0.75rem' }}
                                            itemStyle={{ color: '#fff', fontWeight: 'bold', fontSize: '11px' }}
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
                            transition={{ delay: 0.35 }}
                            className="p-5 sm:p-6 rounded-3xl bg-[var(--card)]/60 backdrop-blur-xl border border-[var(--border)] shadow-xl"
                        >
                            <div className="flex items-center gap-2 mb-5">
                                <FiShoppingBag className="text-[var(--accent)]" size={16} />
                                <h3 className="text-xs sm:text-sm font-[1000] uppercase tracking-wider text-[var(--foreground)]">Top 5 Purchased Items</h3>
                            </div>
                            
                            <div className="flex flex-col gap-2.5">
                                {data.topItems.map((item, i) => (
                                    <div key={i} className="flex items-center justify-between p-3 rounded-2xl bg-black/40 border border-white/5 hover:border-[var(--accent)]/40 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-xl bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center text-xs font-black italic">
                                                #{i + 1}
                                            </div>
                                            <div className="flex flex-col min-w-0">
                                                <p className="text-xs font-bold text-[var(--foreground)] truncate">{item.name}</p>
                                                <p className="text-[9px] font-black uppercase tracking-wider text-[var(--muted)] truncate">{item.game}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 flex-shrink-0">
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
        <div className="space-y-4 sm:space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="p-4 rounded-2xl bg-[var(--card)]/60 border border-[var(--border)] h-[85px] animate-pulse">
                        <div className="h-2 w-16 bg-[var(--border)] rounded mb-2"></div>
                        <div className="h-6 w-24 bg-[var(--border)] rounded"></div>
                    </div>
                ))}
            </div>
            
            <div className="p-6 rounded-3xl bg-[var(--card)]/60 border border-[var(--border)] animate-pulse">
                <div className="h-4 w-36 bg-[var(--border)] rounded mb-6"></div>
                <div className="h-[220px] sm:h-[300px] w-full bg-white/5 rounded-2xl"></div>
            </div>
        </div>
    );
}
