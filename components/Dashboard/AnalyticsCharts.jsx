"use client";

import React from "react";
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
import { FiArrowDownLeft, FiArrowUpRight, FiBarChart2, FiTrendingUp } from "react-icons/fi";
import { formatPrice } from "@/utils/currency";
import { motion } from "framer-motion";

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
                <FiBarChart2 size={24} className="opacity-30 mb-1" />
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
                    <FiTrendingUp size={13} />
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
    if (!hourlyTraffic || hourlyTraffic.length === 0) return null;

    const maxOrders = Math.max(...hourlyTraffic.map((h) => h.orders), 1);

    // Calculate time segment distribution
    const morningOrders = hourlyTraffic.slice(6, 12).reduce((a, b) => a + b.orders, 0);
    const afternoonOrders = hourlyTraffic.slice(12, 18).reduce((a, b) => a + b.orders, 0);
    const eveningOrders = hourlyTraffic.slice(18, 24).reduce((a, b) => a + b.orders, 0);
    const nightOrders = hourlyTraffic.slice(0, 6).reduce((a, b) => a + b.orders, 0);

    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-3 sm:p-4 rounded-xl bg-[var(--card)] border border-[var(--border)] shadow-sm space-y-2.5"
        >
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-md bg-purple-500/10 text-purple-500 flex items-center justify-center flex-shrink-0">
                        <FiBarChart2 size={13} />
                    </div>
                    <div>
                        <h3 className="text-xs font-black uppercase tracking-wider text-[var(--foreground)]">
                            Hourly Peak Traffic (24-Hour Rush Analysis)
                        </h3>
                        <p className="text-[8.5px] font-bold text-[var(--muted)] uppercase tracking-wider">
                            Order Frequency &amp; Customer Rush by Hour (IST)
                        </p>
                    </div>
                </div>

                {peakHourInfo?.peakHourLabel && (
                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[var(--accent)]/10 border border-[var(--accent)]/30 text-[var(--accent)] text-[8.5px] font-black uppercase tracking-wider self-start sm:self-auto">
                        <span>🔥 Peak:</span>
                        <span className="font-mono text-[var(--foreground)]">{peakHourInfo.peakHourLabel}</span>
                    </div>
                )}
            </div>

            {/* 24-Hour Visual Intensity Heatmap Grid */}
            <div>
                <div className="grid grid-cols-6 sm:grid-cols-12 md:grid-cols-24 gap-1">
                    {hourlyTraffic.map((h, i) => {
                        const intensity = h.orders > 0 ? Math.max(h.orders / maxOrders, 0.15) : 0.04;
                        const isPeak = peakHourInfo?.peakHour === h.hourNum && h.orders > 0;

                        return (
                            <div
                                key={i}
                                title={`${h.hour}: ${h.orders} orders (${formatPrice(h.revenue)})`}
                                className={`group relative flex flex-col items-center justify-end h-12 sm:h-14 p-0.5 rounded-lg border transition-all cursor-pointer ${
                                    isPeak
                                        ? "border-[var(--accent)] bg-[var(--accent)]/25 ring-1.5 ring-[var(--accent)]/40"
                                        : "border-[var(--border)]/60 bg-[var(--background)] hover:border-[var(--accent)]/50"
                                }`}
                            >
                                {/* Fill bar */}
                                <div
                                    className={`w-full rounded transition-all ${
                                        isPeak ? "bg-gradient-to-t from-[var(--accent)] to-pink-500" : "bg-[var(--accent)]"
                                    }`}
                                    style={{
                                        height: `${Math.max((h.orders / maxOrders) * 100, h.orders > 0 ? 15 : 4)}%`,
                                        opacity: intensity < 0.1 ? 0.2 : intensity
                                    }}
                                />

                                {/* Hour Label */}
                                <span className="text-[7px] sm:text-[7.5px] font-mono font-bold text-[var(--muted)] group-hover:text-[var(--foreground)] mt-0.5 truncate">
                                    {h.hour.split(":")[0]}h
                                </span>

                                {/* Hover tooltip badge */}
                                <div className="absolute -top-7 left-1/2 -translate-x-1/2 hidden group-hover:flex items-center px-1.5 py-0.5 rounded bg-black text-white text-[8px] font-mono whitespace-nowrap z-20 shadow-lg pointer-events-none">
                                    {h.orders} orders
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Day Segment Quick Insights */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1.5 border-t border-[var(--border)]/50">
                <div className="p-2 rounded-lg bg-[var(--background)] border border-[var(--border)] flex items-center justify-between">
                    <div>
                        <p className="text-[7.5px] font-black uppercase tracking-wider text-[var(--muted)]">🌅 Morning (6-12h)</p>
                        <p className="text-[11px] font-mono font-black text-[var(--foreground)]">{morningOrders} orders</p>
                    </div>
                </div>
                <div className="p-2 rounded-lg bg-[var(--background)] border border-[var(--border)] flex items-center justify-between">
                    <div>
                        <p className="text-[7.5px] font-black uppercase tracking-wider text-[var(--muted)]">☀️ Afternoon (12-18h)</p>
                        <p className="text-[11px] font-mono font-black text-[var(--foreground)]">{afternoonOrders} orders</p>
                    </div>
                </div>
                <div className="p-2 rounded-lg bg-[var(--background)] border border-[var(--border)] flex items-center justify-between">
                    <div>
                        <p className="text-[7.5px] font-black uppercase tracking-wider text-[var(--muted)]">🌙 Evening Peak (18-24h)</p>
                        <p className="text-[11px] font-mono font-black text-emerald-500">{eveningOrders} orders</p>
                    </div>
                </div>
                <div className="p-2 rounded-lg bg-[var(--background)] border border-[var(--border)] flex items-center justify-between">
                    <div>
                        <p className="text-[7.5px] font-black uppercase tracking-wider text-[var(--muted)]">🌌 Night (0-6h)</p>
                        <p className="text-[11px] font-mono font-black text-[var(--foreground)]">{nightOrders} orders</p>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
