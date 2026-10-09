"use client";

import React, { useState } from "react";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from "recharts";
import {
    ArrowDownLeft, ArrowUpRight, BarChart3, TrendingUp, Flame,
    Sunrise, Sun, Sunset, Moon, Clock
} from "lucide-react";
import { formatPrice } from "@/utils/currency";
import { motion } from "framer-motion";

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-[var(--card)] border border-[var(--border)] p-3 rounded-xl shadow-xl font-sans">
                <p className="text-[10px] font-black text-[var(--muted)] mb-2 uppercase tracking-widest">{label}</p>
                <div className="space-y-1 font-mono">
                    <p className="text-xs font-bold text-emerald-500 flex items-center gap-1.5">
                        <ArrowDownLeft size={11} /> +{formatPrice(payload[0]?.value || 0)}
                    </p>
                    <p className="text-xs font-bold text-rose-500 flex items-center gap-1.5">
                        <ArrowUpRight size={11} /> -{formatPrice(payload[1]?.value || 0)}
                    </p>
                </div>
            </div>
        );
    }
    return null;
};

export function ActivityLineChart({ chartData, loading }) {
    if (loading) {
        return (
            <div className="w-full h-full flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!chartData || chartData.length === 0) {
        return (
            <div className="w-full h-full flex flex-col items-center justify-center text-[var(--muted)]">
                <BarChart3 size={24} className="opacity-30 mb-1" />
                <p className="text-xs font-bold uppercase tracking-wider">No Activity Logged</p>
            </div>
        );
    }

    return (
        <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.5} />
                <XAxis
                    dataKey="date"
                    tick={{ fontSize: 9, fill: "var(--muted)", fontWeight: "bold" }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) => (val?.includes("-") ? val.split("-").slice(1).join("/") : val)}
                />
                <YAxis
                    tick={{ fontSize: 9, fill: "var(--muted)", fontWeight: "bold" }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) => `₹${val}`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Line
                    type="monotone"
                    dataKey="credit"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    dot={chartData.length <= 1 ? { r: 5, fill: "#10b981" } : false}
                    activeDot={{ r: 4, fill: "#10b981" }}
                />
                <Line
                    type="monotone"
                    dataKey="debit"
                    stroke="#f43f5e"
                    strokeWidth={2.5}
                    dot={chartData.length <= 1 ? { r: 5, fill: "#f43f5e" } : false}
                    activeDot={{ r: 4, fill: "#f43f5e" }}
                />
            </LineChart>
        </ResponsiveContainer>
    );
}

export function formatGameTitle(slug = "") {
    if (!slug) return "Game";
    const s = String(slug).toLowerCase().trim();
    if (s.includes("mobile-legends") || s.includes("mlbb")) return "Mobile Legends";
    if (s.includes("free-fire") || s.includes("freefire")) return "Free Fire";
    if (s.includes("pubg")) return "PUBG Mobile";
    if (s.includes("honor-of-kings") || s.startsWith("hok")) return "Honor of Kings";
    if (s.includes("genshin")) return "Genshin Impact";
    if (s.includes("valorant")) return "Valorant";
    return s
        .replace(/[0-9]+$/, "")
        .replace(/[-_]/g, " ")
        .trim()
        .replace(/\b\w/g, (c) => c.toUpperCase()) || slug;
}

const PIE_COLORS = ["#8b5cf6", "#3b82f6", "#ec4899", "#10b981", "#f59e0b", "#06b6d4"];

export function SpendPieChart({ spendByGame }) {
    if (!spendByGame || spendByGame.length === 0) return null;

    const totalSpend = spendByGame.reduce((acc, g) => acc + (g.value || 0), 0);

    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-4 sm:p-5 rounded-2xl bg-[var(--card)]/60 backdrop-blur-sm border border-[var(--border)] shadow-xs flex flex-col justify-between"
        >
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-xl bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center">
                        <TrendingUp size={14} />
                    </div>
                    <div>
                        <h3 className="text-xs font-bold text-[var(--foreground)] tracking-tight">Spend By Game</h3>
                        <p className="text-[10px] text-[var(--muted)]">Volume distribution across games</p>
                    </div>
                </div>
                <span className="text-[11px] font-mono font-bold text-[var(--foreground)] bg-[var(--background)] px-2.5 py-1 rounded-lg border border-[var(--border)]">
                    {formatPrice(totalSpend)}
                </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 my-auto py-2">
                {/* Donut with Total in Center */}
                <div className="relative w-[140px] h-[140px] shrink-0 flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={spendByGame}
                                cx="50%"
                                cy="50%"
                                innerRadius={44}
                                outerRadius={64}
                                paddingAngle={spendByGame.length > 1 ? 4 : 0}
                                dataKey="value"
                                stroke="none"
                            >
                                {spendByGame.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip
                                formatter={(value) => [formatPrice(value), "Spend"]}
                                contentStyle={{ backgroundColor: "var(--card)", borderColor: "var(--border)", borderRadius: "0.75rem", fontSize: "11px" }}
                                itemStyle={{ color: "var(--foreground)", fontWeight: "bold" }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <span className="text-[8px] uppercase font-bold tracking-wider text-[var(--muted)]">Total</span>
                        <span className="text-xs font-black font-mono text-[var(--foreground)]">{formatPrice(totalSpend)}</span>
                    </div>
                </div>

                {/* Game Distribution List */}
                <div className="flex-1 w-full space-y-1.5 min-w-0">
                    {spendByGame.map((entry, idx) => {
                        const pct = totalSpend > 0 ? Math.round((entry.value / totalSpend) * 100) : 0;
                        const color = PIE_COLORS[idx % PIE_COLORS.length];
                        return (
                            <div key={idx} className="p-2 sm:p-2.5 rounded-xl bg-[var(--background)]/70 border border-[var(--border)]/70 hover:border-[var(--accent)]/40 transition-colors">
                                <div className="flex items-center justify-between gap-2 mb-1.5">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
                                        <span className="text-xs font-semibold text-[var(--foreground)] truncate">
                                            {formatGameTitle(entry.name)}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <span className="text-xs font-mono font-bold text-[var(--foreground)]">{formatPrice(entry.value)}</span>
                                        <span className="text-[10px] font-mono text-[var(--muted)] bg-[var(--card)] px-1.5 py-0.5 rounded border border-[var(--border)]">{pct}%</span>
                                    </div>
                                </div>
                                <div className="w-full bg-[var(--card)] rounded-full h-1 overflow-hidden">
                                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: color }} />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </motion.div>
    );
}

export function HourlyTrafficHeatmap({ hourlyTraffic = [], peakHourInfo = {} }) {
    const [selectedHour, setSelectedHour] = useState(null);
    if (!hourlyTraffic || hourlyTraffic.length === 0) return null;

    const totalOrders = hourlyTraffic.reduce((acc, h) => acc + (h.orders || 0), 0);
    const maxOrders = Math.max(...hourlyTraffic.map((h) => h.orders), 1);
    const hasRush = totalOrders > 0 && ((peakHourInfo?.orders || peakHourInfo?.peakOrders || 0) > 0);

    // Calculate time segment distribution
    const morningOrders = hourlyTraffic.slice(6, 12).reduce((a, b) => a + b.orders, 0);
    const afternoonOrders = hourlyTraffic.slice(12, 18).reduce((a, b) => a + b.orders, 0);
    const eveningOrders = hourlyTraffic.slice(18, 24).reduce((a, b) => a + b.orders, 0);
    const nightOrders = hourlyTraffic.slice(0, 6).reduce((a, b) => a + b.orders, 0);

    const segments = [
        { label: "Morning", hours: "06:00 - 12:00", orders: morningOrders, icon: Sunrise, color: "text-amber-400", bg: "bg-amber-400/10" },
        { label: "Afternoon", hours: "12:00 - 18:00", orders: afternoonOrders, icon: Sun, color: "text-amber-300", bg: "bg-amber-300/10" },
        { label: "Evening", hours: "18:00 - 24:00", orders: eveningOrders, icon: Sunset, color: "text-purple-400", bg: "bg-purple-400/10" },
        { label: "Night", hours: "00:00 - 06:00", orders: nightOrders, icon: Moon, color: "text-cyan-400", bg: "bg-cyan-400/10" },
    ];

    const activeDisplayHour = selectedHour || (hasRush ? hourlyTraffic.find(h => h.hourNum === peakHourInfo?.peakHour) : null);

    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-4 sm:p-5 rounded-2xl bg-[var(--card)]/60 backdrop-blur-sm border border-[var(--border)] shadow-xs space-y-3"
        >
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center justify-center shrink-0">
                        <Clock size={14} />
                    </div>
                    <div>
                        <h3 className="text-xs font-bold text-[var(--foreground)] tracking-tight">Hourly Rush</h3>
                        <p className="text-[10px] text-[var(--muted)]">Order activity across 24 hours (IST)</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                    {activeDisplayHour && (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--accent)]/10 border border-[var(--accent)]/20 text-[var(--accent)] text-[11px] font-mono font-bold shrink-0">
                            <span>{activeDisplayHour.hour}:</span>
                            <span className="text-[var(--foreground)]">{activeDisplayHour.orders} {activeDisplayHour.orders === 1 ? "order" : "orders"}</span>
                            {activeDisplayHour.revenue > 0 && (
                                <span className="text-emerald-500">({formatPrice(activeDisplayHour.revenue)})</span>
                            )}
                        </div>
                    )}
                    {hasRush && peakHourInfo?.peakHourLabel && (
                        <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-[11px] font-bold font-mono shrink-0">
                            <Flame size={12} className="text-rose-400 shrink-0" />
                            <span>Peak: {peakHourInfo.peakHourLabel}</span>
                        </div>
                    )}
                </div>
            </div>

            {/* 24-Hour Sleek Continuous Bar Chart */}
            <div className="bg-[var(--background)]/80 p-2.5 sm:p-3 rounded-xl border border-[var(--border)]/70">
                <div 
                    className="gap-0.5 sm:gap-1 items-end h-20 sm:h-24 pt-2"
                    style={{ display: "grid", gridTemplateColumns: "repeat(24, minmax(0, 1fr))" }}
                >
                    {hourlyTraffic.map((h, i) => {
                        const isPeak = hasRush && peakHourInfo?.peakHour === h.hourNum && h.orders > 0;
                        const isSelected = selectedHour?.hourNum === h.hourNum;
                        const heightPct = h.orders > 0 ? Math.max((h.orders / maxOrders) * 100, 20) : 0;

                        return (
                            <div
                                key={i}
                                title={`${h.hour}: ${h.orders} orders (${formatPrice(h.revenue)})`}
                                onClick={() => setSelectedHour(isSelected ? null : h)}
                                className="group relative flex flex-col items-center h-full justify-end cursor-pointer"
                            >
                                {/* Tooltip */}
                                <div className="absolute -top-7 left-1/2 -translate-x-1/2 hidden group-hover:flex items-center px-1.5 py-0.5 rounded-md bg-black/95 border border-white/10 text-white text-[9px] font-mono whitespace-nowrap z-20 shadow-lg pointer-events-none">
                                    {h.hour}: <strong className="ml-1 text-[var(--accent)]">{h.orders} {h.orders === 1 ? "order" : "orders"}</strong>
                                </div>

                                {/* Track & Bar */}
                                <div className={`w-full max-w-[12px] sm:max-w-[16px] rounded-full h-full flex flex-col justify-end p-0.5 border transition-all ${
                                    isSelected
                                        ? "bg-[var(--accent)]/20 border-[var(--accent)] shadow-[0_0_8px_rgba(var(--accent-rgb),0.5)]"
                                        : isPeak 
                                        ? "bg-rose-500/15 border-rose-500/60 shadow-xs" 
                                        : h.orders > 0 
                                        ? "bg-[var(--accent)]/10 border-[var(--accent)]/40" 
                                        : "bg-[var(--card)]/50 border-[var(--border)]/20"
                                } group-hover:border-[var(--accent)]`}>
                                    <div
                                        className={`w-full rounded-full transition-all duration-300 ${
                                            isSelected || isPeak
                                                ? "bg-gradient-to-t from-purple-500 via-pink-500 to-rose-400"
                                                : h.orders > 0
                                                ? "bg-gradient-to-t from-[var(--accent)] to-purple-400"
                                                : "bg-transparent"
                                        }`}
                                        style={{ height: `${heightPct}%` }}
                                    />
                                </div>

                                {/* Clean Hour Labels */}
                                <div className="flex flex-col items-center justify-center mt-1.5 h-3">
                                    {isPeak ? (
                                        <span className="text-[7.5px] sm:text-[9px] font-mono leading-none text-rose-400 font-bold">{h.hourNum}h</span>
                                    ) : (i % 6 === 0) ? (
                                        <span className="text-[7.5px] sm:text-[9px] font-mono leading-none text-[var(--muted)] font-medium">{h.hourNum}h</span>
                                    ) : (i % 3 === 0) ? (
                                        <span className="hidden sm:inline text-[8.5px] font-mono leading-none text-[var(--muted)] font-medium">{h.hourNum}h</span>
                                    ) : (
                                        <span className="w-0.5 h-0.5 rounded-full bg-[var(--muted)]/30" />
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Streamlined Day Segments Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {segments.map((seg, idx) => {
                    const hasActivity = seg.orders > 0;
                    const IconComponent = seg.icon;
                    return (
                        <div
                            key={idx}
                            className={`p-2.5 sm:px-3 sm:py-2.5 rounded-xl border transition-all flex items-center justify-between ${
                                hasActivity
                                    ? "bg-[var(--accent)]/10 border-[var(--accent)]/40 shadow-xs"
                                    : "bg-[var(--background)]/60 border-[var(--border)]/70 hover:border-[var(--border)]"
                            }`}
                        >
                            <div className="flex items-center gap-2 min-w-0">
                                <div className={`w-6 h-6 rounded-lg ${seg.bg} ${seg.color} flex items-center justify-center shrink-0`}>
                                    <IconComponent size={13} />
                                </div>
                                <div className="min-w-0">
                                    <span className="text-[10px] font-bold text-[var(--foreground)] truncate block leading-tight">
                                        {seg.label}
                                    </span>
                                    <span className="text-[9px] text-[var(--muted)] font-mono block leading-tight mt-0.5">{seg.hours}</span>
                                </div>
                            </div>
                            <span className={`text-xs font-mono font-bold shrink-0 ml-1.5 ${hasActivity ? "text-[var(--accent)]" : "text-[var(--muted)]"}`}>
                                {seg.orders} {seg.orders === 1 ? "order" : "orders"}
                            </span>
                        </div>
                    );
                })}
            </div>
        </motion.div>
    );
}
