"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import {
  BarChart3, Calendar, ArrowUpRight, ArrowDownLeft,
  Clock, ShoppingBag, Wallet, Filter, RotateCw,
  Check, Activity, ChevronDown, X, AlertCircle
} from "lucide-react";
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
  { id: "all", label: "All Games" },
  { id: "mobile-legends", label: "Mobile Legends" },
  { id: "free-fire", label: "Free Fire" },
  { id: "pubg", label: "PUBG Mobile" },
  { id: "hok", label: "Honor of Kings" },
];

const PRESETS = [
  { id: "1d", label: "Today" },
  { id: "7d", label: "7D" },
  { id: "30d", label: "30D" },
  { id: "90d", label: "90D" },
];

export default function AnalyticsPage() {
  const { token, walletBalance } = useAuthStore();
  const [range, setRange] = useState("1d");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedGame, setSelectedGame] = useState("all");
  const [isCustom, setIsCustom] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filterError, setFilterError] = useState("");

  const [data, setData] = useState({
    totalCredit: 0, totalDebit: 0, chartData: [],
    topItems: [], totalOrders: 0, spendByGame: [],
    hourlyTraffic: [], peakHourInfo: {}, lastUpdated: null
  });

  const fetchAnalytics = async () => {
    if (!token) return;
    try {
      setLoading(true);
      let query = `?range=${range}`;
      if (isCustom && fromDate && toDate) query = `?from=${fromDate}&to=${toDate}`;
      if (selectedGame !== "all") query += `&game=${selectedGame}`;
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
    } catch (e) {
      console.error("Failed to fetch analytics:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (!isCustom) fetchAnalytics(); }, [range, selectedGame, isCustom, token]);

  const handleCustomSearch = () => {
    if (!fromDate || !toDate) return;
    const diff = Math.ceil(Math.abs(new Date(toDate) - new Date(fromDate)) / (1000 * 60 * 60 * 24));
    if (diff > 180) {
      setFilterError("Maximum range is 6 months (180 days).");
      return;
    }
    setFilterError("");
    setIsCustom(true);
    fetchAnalytics();
  };

  const handlePreset = (r) => {
    setIsCustom(false);
    setFromDate("");
    setToDate("");
    setFilterError("");
    setRange(r);
  };

  const handleReset = () => {
    setIsCustom(false);
    setFromDate("");
    setToDate("");
    setSelectedGame("all");
    setFilterError("");
    setRange("1d");
  };

  const aovValue = data.totalOrders > 0 ? (data.totalDebit / data.totalOrders) : 0;

  const formatTs = (d) => {
    if (!d) return "—";
    try {
      return new Date(d).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "—";
    }
  };

  const isFiltered = isCustom || selectedGame !== "all";

  const METRICS = [
    { label: "Credit In", value: formatPrice(data.totalCredit), color: "text-emerald-500", bg: "bg-emerald-500/10", icon: <ArrowDownLeft size={13} />, border: "hover:border-emerald-500/30" },
    { label: "Debit Out", value: formatPrice(data.totalDebit), color: "text-rose-500", bg: "bg-rose-500/10", icon: <ArrowUpRight size={13} />, border: "hover:border-rose-500/30" },
    { label: "Wallet Balance", value: formatPrice(walletBalance), color: "text-accent", bg: "bg-accent/10", icon: <Wallet size={13} />, border: "border-accent/20" },
    { label: "Total Orders", value: data.totalOrders, color: "text-blue-500", bg: "bg-blue-500/10", icon: <ShoppingBag size={13} />, border: "hover:border-blue-500/30" },
    { label: "Avg Order", value: formatPrice(aovValue), color: "text-amber-500", bg: "bg-amber-500/10", icon: <Activity size={13} />, border: "hover:border-amber-500/30" },
    { label: "Success Rate", value: data.totalOrders > 0 ? "99.9%" : "100%", color: "text-cyan-500", bg: "bg-cyan-500/10", icon: <Check size={13} />, border: "hover:border-cyan-500/30" },
  ];

  return (
    <div className="space-y-3.5 pb-12 max-w-full overflow-hidden">

      {/* ── TOP BAR: Compact Controls ── */}
      <div className="flex flex-col sm:flex-row gap-2.5 items-start sm:items-center justify-between bg-[var(--card)] p-3 sm:px-4 sm:py-2.5 rounded-2xl border border-[var(--border)]">
        {/* Page Title + Timestamp + Refresh */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-accent/10 text-accent flex items-center justify-center shrink-0">
            <BarChart3 size={16} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-semibold text-foreground leading-tight">Analytics</h1>
              <button
                onClick={fetchAnalytics}
                disabled={loading}
                className="p-1 rounded-lg hover:bg-foreground/5 text-muted-foreground hover:text-foreground transition-colors"
                title="Refresh Analytics"
              >
                <RotateCw size={11} className={loading ? "animate-spin" : ""} />
              </button>
            </div>
            <p className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5">
              <Clock size={10} /> Updated {formatTs(data.lastUpdated)}
            </p>
          </div>
        </div>

        {/* Right: Presets + Filter button */}
        <div className="flex items-center gap-1.5 flex-wrap w-full sm:w-auto">
          <div className="flex items-center gap-1 bg-foreground/5 p-0.5 rounded-xl border border-foreground/5">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                onClick={() => handlePreset(p.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  !isCustom && range === p.id
                    ? "bg-accent text-accent-foreground shadow-xs font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setFilterOpen(!filterOpen)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-medium transition-all ${
              filterOpen || isFiltered
                ? "bg-accent text-accent-foreground border-accent"
                : "bg-foreground/5 text-muted-foreground border-foreground/10 hover:text-foreground hover:bg-foreground/10"
            }`}
          >
            <Filter size={12} />
            <span>Filter</span>
            {isFiltered && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
            <ChevronDown size={12} className={`transition-transform duration-200 ${filterOpen ? "rotate-180" : ""}`} />
          </button>
        </div>
      </div>

      {/* ── FILTER PANEL ── */}
      <AnimatePresence>
        {filterOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-3.5 sm:p-4 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <Filter size={12} className="text-accent" /> Filter Criteria
                </span>
                <button
                  onClick={handleReset}
                  className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
                >
                  <RotateCw size={11} /> Reset
                </button>
              </div>

              {filterError && (
                <div className="p-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs flex items-center gap-1.5">
                  <AlertCircle size={13} className="shrink-0" />
                  <span>{filterError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {/* Game filter */}
                <div>
                  <label className="text-[10px] font-medium text-muted-foreground block mb-1">Game</label>
                  <select
                    value={selectedGame}
                    onChange={(e) => setSelectedGame(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs font-medium text-foreground outline-none focus:border-accent transition-colors"
                  >
                    {GAME_OPTIONS.map((g) => (
                      <option key={g.id} value={g.id}>{g.label}</option>
                    ))}
                  </select>
                </div>

                {/* From date */}
                <div>
                  <label className="text-[10px] font-medium text-muted-foreground block mb-1">From Date</label>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[var(--background)] border border-[var(--border)] focus-within:border-accent transition-colors">
                    <Calendar size={12} className="text-muted-foreground shrink-0" />
                    <input
                      type="date"
                      value={fromDate}
                      onChange={(e) => setFromDate(e.target.value)}
                      className="bg-transparent text-xs text-foreground outline-none w-full cursor-pointer"
                    />
                  </div>
                </div>

                {/* To date + apply */}
                <div>
                  <label className="text-[10px] font-medium text-muted-foreground block mb-1">To Date</label>
                  <div className="flex gap-2">
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[var(--background)] border border-[var(--border)] focus-within:border-accent transition-colors flex-1">
                      <Calendar size={12} className="text-muted-foreground shrink-0" />
                      <input
                        type="date"
                        value={toDate}
                        onChange={(e) => setToDate(e.target.value)}
                        className="bg-transparent text-xs text-foreground outline-none w-full cursor-pointer"
                      />
                    </div>
                    <button
                      onClick={handleCustomSearch}
                      disabled={!fromDate || !toDate}
                      className="px-3 py-1.5 rounded-xl bg-accent text-accent-foreground text-xs font-medium disabled:opacity-40 hover:opacity-95 transition-all flex items-center gap-1 shrink-0 shadow-xs"
                    >
                      <Check size={12} /> Apply
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── METRIC CARDS ── */}
      {loading ? (
        <AnalyticsSkeleton />
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {METRICS.map((m, i) => (
              <motion.div
                key={m.label}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className={`p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] ${m.border} transition-all`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-medium text-[var(--muted)] truncate">{m.label}</span>
                  <div className={`w-5 h-5 rounded-md ${m.bg} ${m.color} flex items-center justify-center flex-shrink-0`}>
                    {m.icon}
                  </div>
                </div>
                <p className={`text-sm font-bold font-mono ${m.color} truncate`}>{m.value}</p>
              </motion.div>
            ))}
          </div>

          {/* ── CASH FLOW CHART ── */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border)]"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xs font-semibold text-[var(--foreground)]">Cash Flow</h3>
                <p className="text-[10px] text-[var(--muted)] mt-0.5">Credit & debit over time</p>
              </div>
              <div className="flex items-center gap-3 text-[10px] font-medium text-[var(--muted)]">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Credit</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500" /> Debit</span>
              </div>
            </div>
            <div className="h-[180px] sm:h-[220px] w-full">
              <ActivityLineChart chartData={data.chartData} loading={loading} />
            </div>
          </motion.div>

          {/* ── HOURLY HEATMAP ── */}
          <HourlyTrafficHeatmap hourlyTraffic={data.hourlyTraffic} peakHourInfo={data.peakHourInfo} />

          {/* ── SPEND BY GAME + TOP ITEMS ── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <SpendPieChart spendByGame={data.spendByGame} />

            {/* Most Sold Items */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border)] space-y-3"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-semibold text-[var(--foreground)]">Top Items</h3>
                  <p className="text-[10px] text-[var(--muted)] mt-0.5">Best selling products</p>
                </div>
                {data.topItems?.length > 0 && (
                  <span className="text-[10px] text-[var(--muted)] bg-[var(--background)] px-2 py-0.5 rounded-full border border-[var(--border)]">
                    {data.topItems.length} products
                  </span>
                )}
              </div>

              {!data.topItems?.length ? (
                <div className="h-[160px] flex flex-col items-center justify-center text-[var(--muted)] border border-dashed border-[var(--border)] rounded-xl">
                  <ShoppingBag size={20} className="opacity-30 mb-2" />
                  <p className="text-xs font-medium text-[var(--foreground)]/60">No items sold yet</p>
                  <p className="text-[10px] text-[var(--muted)] mt-0.5">Orders will appear here</p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {data.topItems.map((item, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 p-2.5 rounded-lg bg-[var(--background)] border border-[var(--border)] hover:border-[var(--accent)]/30 transition-all group"
                    >
                      {/* Rank badge */}
                      <div className={`w-6 h-6 rounded-md flex items-center justify-center text-[9px] font-bold flex-shrink-0 ${
                        i === 0 ? "bg-amber-500/15 text-amber-500" :
                        i === 1 ? "bg-slate-400/15 text-slate-400" :
                        i === 2 ? "bg-amber-700/15 text-amber-600" :
                                  "bg-[var(--accent)]/10 text-[var(--accent)]"
                      }`}>
                        #{i + 1}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-[var(--foreground)] truncate group-hover:text-[var(--accent)] transition-colors">{item.name}</p>
                        <p className="text-[10px] text-[var(--muted)] truncate">{item.game}</p>
                        {/* Progress bar */}
                        <div className="mt-1.5 w-full bg-[var(--card)] rounded-full h-0.5 overflow-hidden">
                          <div
                            className="bg-[var(--accent)] h-full rounded-full transition-all duration-500"
                            style={{ width: `${Math.max(item.sharePct || 10, 5)}%` }}
                          />
                        </div>
                      </div>

                      {/* Revenue */}
                      <div className="flex flex-col items-end flex-shrink-0">
                        <span className="text-xs font-mono font-semibold text-emerald-500">{formatPrice(item.revenue)}</span>
                        <span className="text-[10px] text-[var(--muted)]">{item.sold} sold</span>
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
    <div className="space-y-3 animate-pulse">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] h-[68px]">
            <div className="h-2 w-12 bg-[var(--border)] rounded mb-2" />
            <div className="h-4 w-16 bg-[var(--border)] rounded" />
          </div>
        ))}
      </div>
      <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border)]">
        <div className="h-3 w-24 bg-[var(--border)] rounded mb-4" />
        <div className="h-[180px] sm:h-[220px] bg-[var(--background)] rounded-lg" />
      </div>
    </div>
  );
}