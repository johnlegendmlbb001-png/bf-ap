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
    Cell,
    Legend
} from "recharts";
import { ArrowDownLeft, ArrowUpRight, BarChart3, TrendingUp, Flame } from "lucide-react";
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
                    tickFormatter={(val) => val.split("-").slice(1).join("/")}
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
    );
}

export function SpendPieChart({ spendByGame }) {
    if (!spendByGame || spendByGame.length === 0) return null;

    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-3 sm:p-4 rounded-xl bg-[var(--card)] border border-[var(--border)] shadow-sm"
        >
            <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-md bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center">
                    <TrendingUp size={13} />
                </div>
                <h3 className="text-xs font-black uppercase tracking-wider text-[var(--foreground)]">Spend By Game</h3>
            </div>
            <div className="h-[150px] sm:h-[180px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={spendByGame}
                            cx="50%"
                            cy="50%"
                            innerRadius={40}
                            outerRadius={58}
                            paddingAngle={4}
                            dataKey="value"
                        >
                            {spendByGame.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={["#a855f7", "#3b82f6", "#ec4899", "#10b981", "#f59e0b"][index % 5]} />
                            ))}
                        </Pie>
                        <Tooltip
                            formatter={(value) => formatPrice(value)}
                            contentStyle={{ backgroundColor: "var(--card)", borderColor: "var(--border)", borderRadius: "0.75rem" }}
                            itemStyle={{ color: "var(--foreground)", fontWeight: "bold", fontSize: "11px" }}
                        />
                        <Legend wrapperStyle={{ fontSize: "9px", fontWeight: "bold", color: "var(--muted)" }} />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </motion.div>
    );
}


export function HourlyTrafficHeatmap({ hourlyTraffic = [], peakHourInfo = {} }) {
    const [selectedHour, setSelectedHour] = useState(null);
    if (!hourlyTraffic || hourlyTraffic.length === 0) return null;

    const totalOrders = hourlyTraffic.reduce((acc, h) => acc + (h.orders || 0), 0);
    const maxOrders = Math.max(...hourlyTraffic.map((h) => h.orders), 1);
    const hasRush = totalOrders > 0 && peakHourInfo?.orders > 0;

    // Calculate time segment distribution
    const morningOrders = hourlyTraffic.slice(6, 12).reduce((a, b) => a + b.orders, 0);
    const afternoonOrders = hourlyTraffic.slice(12, 18).reduce((a, b) => a + b.orders, 0);
    const eveningOrders = hourlyTraffic.slice(18, 24).reduce((a, b) => a + b.orders, 0);
    const nightOrders = hourlyTraffic.slice(0, 6).reduce((a, b) => a + b.orders, 0);
    const maxSegmentOrders = Math.max(morningOrders, afternoonOrders, eveningOrders, nightOrders);

    const activeDisplayHour = selectedHour || (hasRush ? hourlyTraffic.find(h => h.hourNum === peakHourInfo?.peakHour) : null);

    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-3 sm:p-3.5 rounded-xl bg-[var(--card)] border border-[var(--border)] shadow-sm space-y-2.5"
        >
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                <div className="flex items-center gap-2 min-w-0">
                    <div className="w-6 h-6 rounded-md bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0">
                        <BarChart3 size={13} />
                    </div>
                    <div className="min-w-0">
                        <h3 className="text-xs font-bold text-[var(--foreground)] truncate">
                            Hourly Peak Traffic (24-Hour Rush)
                        </h3>
                        <p className="text-[9px] text-[var(--muted)] truncate">
                            Order frequency &amp; customer rush by hour (IST)
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                    {activeDisplayHour && (
                        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--accent)]/10 border border-[var(--accent)]/20 text-[var(--accent)] text-[10px] font-mono font-bold shrink-0">
                            <span>{activeDisplayHour.hour}:</span>
                            <span className="text-[var(--foreground)]">{activeDisplayHour.orders} orders</span>
                            <span className="text-emerald-500 hidden sm:inline">({formatPrice(activeDisplayHour.revenue)})</span>
                        </div>
                    )}
                    {hasRush && peakHourInfo?.peakHourLabel && (
                        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-[10px] font-bold font-mono shrink-0 shadow-xs">
                            <Flame size={12} className="text-rose-400 shrink-0" />
                            <span>Peak: {peakHourInfo.peakHourLabel}</span>
                        </div>
                    )}
                </div>
            </div>

            {/* 24-Hour Sleek Continuous Single-Row Bar Chart */}
            <div className="bg-[var(--background)]/70 p-2 sm:p-2.5 rounded-xl border border-[var(--border)]/70">
                <div 
                    className="gap-0.5 sm:gap-1 items-end h-20 sm:h-24 pt-2"
                    style={{ display: "grid", gridTemplateColumns: "repeat(24, minmax(0, 1fr))" }}
                >
                    {hourlyTraffic.map((h, i) => {
                        const isPeak = hasRush && peakHourInfo?.peakHour === h.hourNum && h.orders > 0;
                        const isSelected = selectedHour?.hourNum === h.hourNum;
                        const heightPct = h.orders > 0 ? Math.max((h.orders / maxOrders) * 100, 15) : 0;

                        return (
                            <div
                                key={i}
                                title={`${h.hour}: ${h.orders} orders (${formatPrice(h.revenue)})`}
                                onClick={() => setSelectedHour(isSelected ? null : h)}
                                className="group relative flex flex-col items-center h-full justify-end cursor-pointer"
                            >
                                {/* Hover tooltip badge */}
                                <div className="absolute -top-7 left-1/2 -translate-x-1/2 hidden group-hover:flex items-center px-1.5 py-0.5 rounded bg-black/90 border border-white/10 text-white text-[8px] font-mono whitespace-nowrap z-20 shadow-lg pointer-events-none">
                                    {h.hour}: <strong className="ml-1 text-[var(--accent)]">{h.orders} {h.orders === 1 ? "order" : "orders"}</strong>
                                </div>

                                {/* Track & Bar */}
                                <div className={`w-full max-w-[10px] sm:max-w-[14px] rounded-full h-full flex flex-col justify-end p-0.5 border transition-all ${
                                    isSelected
                                        ? "bg-[var(--accent)]/20 border-[var(--accent)] shadow-[0_0_8px_rgba(var(--accent-rgb),0.5)]"
                                        : isPeak 
                                        ? "bg-rose-500/10 border-rose-500/50 shadow-xs" 
                                        : h.orders > 0 
                                        ? "bg-[var(--accent)]/5 border-[var(--accent)]/30" 
                                        : "bg-[var(--card)] border-[var(--border)]/30"
                                } group-hover:border-[var(--accent)]`}>
                                    <div
                                        className={`w-full rounded-full transition-all duration-300 ${
                                            isSelected || isPeak
                                                ? "bg-gradient-to-t from-[var(--accent)] via-pink-500 to-rose-400"
                                                : h.orders > 0
                                                ? "bg-gradient-to-t from-[var(--accent)] to-purple-400"
                                                : "bg-transparent"
                                        }`}
                                        style={{ height: `${heightPct}%` }}
                                    />
                                </div>

                                {/* Clean Non-Overlapping Hour Axis Labels */}
                                <div className="flex flex-col items-center justify-center mt-1 h-3">
                                    {isPeak ? (
                                        <span className="text-[7px] sm:text-[8.5px] font-mono leading-none text-rose-400 font-bold">
                                            {h.hourNum}h
                                        </span>
                                    ) : (i % 6 === 0) ? (
                                        <span className="text-[7px] sm:text-[8.5px] font-mono leading-none text-[var(--muted)] font-medium">
                                            {h.hourNum}h
                                        </span>
                                    ) : (i % 3 === 0) ? (
                                        <span className="hidden sm:inline text-[8.5px] font-mono leading-none text-[var(--muted)] font-medium">
                                            {h.hourNum}h
                                        </span>
                                    ) : (
                                        <span className="w-0.5 h-0.5 rounded-full bg-[var(--muted)]/40" />
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Day Segment Quick Insights */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-0.5">
                <div className={`p-1.5 sm:p-2 rounded-lg border flex items-center justify-between transition-colors ${
                    morningOrders === maxSegmentOrders && maxSegmentOrders > 0
                        ? "bg-[var(--accent)]/5 border-[var(--accent)]/40"
                        : "bg-[var(--background)] border-[var(--border)]/70"
                }`}>
                    <div>
                        <p className="text-[7.5px] font-bold uppercase tracking-wider text-[var(--muted)]">🌅 Morning (6-12h)</p>
                        <p className="text-[11px] font-mono font-bold text-[var(--foreground)]">
                            {morningOrders} {morningOrders === 1 ? "order" : "orders"}
                        </p>
                    </div>
                </div>
                <div className={`p-1.5 sm:p-2 rounded-lg border flex items-center justify-between transition-colors ${
                    afternoonOrders === maxSegmentOrders && maxSegmentOrders > 0
                        ? "bg-[var(--accent)]/5 border-[var(--accent)]/40"
                        : "bg-[var(--background)] border-[var(--border)]/70"
                }`}>
                    <div>
                        <p className="text-[7.5px] font-bold uppercase tracking-wider text-[var(--muted)]">☀️ Afternoon (12-18h)</p>
                        <p className="text-[11px] font-mono font-bold text-[var(--foreground)]">
                            {afternoonOrders} {afternoonOrders === 1 ? "order" : "orders"}
                        </p>
                    </div>
                </div>
                <div className={`p-1.5 sm:p-2 rounded-lg border flex items-center justify-between transition-colors ${
                    eveningOrders === maxSegmentOrders && maxSegmentOrders > 0
                        ? "bg-[var(--accent)]/5 border-[var(--accent)]/40"
                        : "bg-[var(--background)] border-[var(--border)]/70"
                }`}>
                    <div>
                        <p className="text-[7.5px] font-bold uppercase tracking-wider text-[var(--muted)]">🌙 Evening (18-24h)</p>
                        <p className={`text-[11px] font-mono font-bold ${eveningOrders > 0 ? "text-emerald-400" : "text-[var(--foreground)]"}`}>
                            {eveningOrders} {eveningOrders === 1 ? "order" : "orders"}
                        </p>
                    </div>
                </div>
                <div className={`p-1.5 sm:p-2 rounded-lg border flex items-center justify-between transition-colors ${
                    nightOrders === maxSegmentOrders && maxSegmentOrders > 0
                        ? "bg-[var(--accent)]/5 border-[var(--accent)]/40"
                        : "bg-[var(--background)] border-[var(--border)]/70"
                }`}>
                    <div>
                        <p className="text-[7.5px] font-bold uppercase tracking-wider text-[var(--muted)]">🌌 Night (0-6h)</p>
                        <p className="text-[11px] font-mono font-bold text-[var(--foreground)]">
                            {nightOrders} {nightOrders === 1 ? "order" : "orders"}
                        </p>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
