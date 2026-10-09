"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import {
  BarChart3, Calendar, ArrowUpRight, ArrowDownLeft,
  Clock, ShoppingBag, Wallet, Filter, RotateCw,
  Check, Activity, ChevronDown, AlertCircle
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

function formatGameTitle(slug = "") {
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
    topItems: [], totalOrders: 0, totalOrderSpend: 0, spendByGame: [],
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
          totalOrderSpend: res.data.totalOrderSpend || 0,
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

  const effectiveSpend = selectedGame !== "all" 
    ? (data.totalOrderSpend || data.totalDebit) 
    : (data.totalOrderSpend > 0 ? data.totalOrderSpend : data.totalDebit);
  const aovValue = data.totalOrders > 0 ? (effectiveSpend / data.totalOrders) : 0;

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
    { label: "Wallet Balance", value: formatPrice(walletBalance), color: "text-accent", bg: "bg-accent/10", icon: <Wallet size={12} /> },
    { label: "Credit In", value: formatPrice(data.totalCredit), color: "text-emerald-500", bg: "bg-emerald-500/10", icon: <ArrowDownLeft size={12} /> },
    { label: selectedGame !== "all" ? "Game Spend" : "Debit Out", value: formatPrice(effectiveSpend), color: "text-rose-500", bg: "bg-rose-500/10", icon: <ArrowUpRight size={12} /> },
    { label: "Total Orders", value: data.totalOrders, color: "text-blue-500", bg: "bg-blue-500/10", icon: <ShoppingBag size={12} /> },
    { label: "Avg Order", value: formatPrice(aovValue), color: "text-amber-500", bg: "bg-amber-500/10", icon: <Activity size={12} /> },
    { label: "Success Rate", value: data.totalOrders > 0 ? "100%" : "—", color: "text-cyan-500", bg: "bg-cyan-500/10", icon: <Check size={12} /> },
  ];

  return (
    <div className="space-y-3.5 pb-12 max-w-full overflow-hidden">

      {/* ── TOP BAR: Compact Controls ── */}
      <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between bg-[var(--card)]/70 backdrop-blur-md p-3 sm:px-4 sm:py-3 rounded-2xl border border-[var(--border)] shadow-xs">
        {/* Page Title + Timestamp + Refresh */}
        <div className="flex items-center justify-between w-full md:w-auto">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[var(--accent)]/20 to-[var(--accent)]/5 text-[var(--accent)] border border-[var(--accent)]/20 flex items-center justify-center shrink-0 shadow-xs">
              <BarChart3 size={15} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-sm font-bold text-[var(--foreground)] tracking-tight leading-none">Analytics</h1>
                <button
                  onClick={fetchAnalytics}
                  disabled={loading}
                  className="p-1 rounded-md hover:bg-[var(--foreground)]/5 text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
                  title="Refresh Analytics"
                >
                  <RotateCw size={11} className={loading ? "animate-spin" : ""} />
                </button>
              </div>
              <p className="text-[10px] text-[var(--muted)] flex items-center gap-1 mt-0.5 font-medium">
                <Clock size={9} className="text-[var(--accent)]" /> {formatTs(data.lastUpdated)}
              </p>
            </div>
          </div>

          {/* Mobile Filter Button (Aligned right on mobile) */}
          <button
            onClick={() => setFilterOpen(!filterOpen)}
            className={`md:hidden flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
              filterOpen || isFiltered
                ? "bg-[var(--accent)] text-white border-[var(--accent)] shadow-xs"
                : "bg-[var(--background)] text-[var(--muted)] border-[var(--border)] hover:text-[var(--foreground)] shadow-xs"
            }`}
          >
            <Filter size={11} />
            {isFiltered && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
            <ChevronDown size={11} className={`transition-transform duration-200 ${filterOpen ? "rotate-180" : ""}`} />
          </button>
        </div>

        {/* Right: Presets + Filter button (Single Row) */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-between md:justify-end">
          <div className="flex items-center gap-0.5 bg-[var(--background)] p-1 rounded-xl border border-[var(--border)] w-full md:w-auto justify-between md:justify-start">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                onClick={() => handlePreset(p.id)}
                className={`flex-1 md:flex-initial px-3 py-1 rounded-lg text-xs font-semibold transition-all text-center ${
                  !isCustom && range === p.id
                    ? "bg-[var(--accent)] text-white shadow-xs font-bold"
                    : "text-[var(--muted)] hover:text-[var(--foreground)]"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Desktop Filter Button */}
          <button
            onClick={() => setFilterOpen(!filterOpen)}
            className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
              filterOpen || isFiltered
                ? "bg-[var(--accent)] text-white border-[var(--accent)] shadow-xs"
                : "bg-[var(--background)] text-[var(--muted)] border-[var(--border)] hover:text-[var(--foreground)] hover:border-[var(--accent)]/40 shadow-xs"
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

      {/* ── UNIFIED METRIC RIBBON ── */}
      {loading ? (
        <AnalyticsSkeleton />
      ) : (
        <>
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl bg-[var(--card)]/70 backdrop-blur-md border border-[var(--border)] p-1.5 shadow-xs"
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5">
              {METRICS.map((m) => (
                <div
                  key={m.label}
                  className="p-3 sm:p-3.5 rounded-xl bg-[var(--background)]/50 hover:bg-[var(--background)]/90 transition-all flex flex-col justify-between min-w-0"
                >
                  <div className="flex items-center justify-between gap-1.5 mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)] truncate">
                      {m.label}
                    </span>
                    <div className={`w-5 h-5 rounded-md ${m.bg} ${m.color} flex items-center justify-center shrink-0`}>
                      {m.icon}
                    </div>
                  </div>
                  <p className={`text-base sm:text-lg font-black font-mono tracking-tight ${m.color} truncate`}>
                    {m.value}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* ── CASH FLOW CHART ── */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="p-5 rounded-2xl bg-[var(--card)]/60 backdrop-blur-sm border border-[var(--border)] shadow-xs"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xs font-bold text-[var(--foreground)] tracking-tight">Cash Flow Movement</h3>
                <p className="text-[10px] text-[var(--muted)] mt-0.5">Real-time credit & debit volume over time</p>
              </div>
              <div className="flex items-center gap-3 text-[10px] font-semibold text-[var(--muted)]">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500 shadow-xs shadow-emerald-500/50" /> Credit</span>
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-500 shadow-xs shadow-rose-500/50" /> Debit</span>
              </div>
            </div>
            <div className="h-[180px] sm:h-[220px] w-full">
              <ActivityLineChart chartData={data.chartData} loading={loading} />
            </div>
          </motion.div>

          {/* ── HOURLY HEATMAP ── */}
          <HourlyTrafficHeatmap hourlyTraffic={data.hourlyTraffic} peakHourInfo={data.peakHourInfo} />

          {/* ── SPEND BY GAME + TOP ITEMS ── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            <SpendPieChart spendByGame={data.spendByGame} />

            {/* Most Sold Items */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="p-4 sm:p-5 rounded-2xl bg-[var(--card)]/60 backdrop-blur-sm border border-[var(--border)] shadow-xs flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
                    <ShoppingBag size={14} />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-[var(--foreground)] tracking-tight">Top Products</h3>
                    <p className="text-[10px] text-[var(--muted)]">Highest volume items</p>
                  </div>
                </div>
                {data.topItems?.length > 0 && (
                  <span className="text-[10px] font-mono font-bold text-[var(--accent)] bg-[var(--accent)]/10 px-2.5 py-0.5 rounded-full border border-[var(--accent)]/20">
                    {data.topItems.length} {data.topItems.length === 1 ? "item" : "items"}
                  </span>
                )}
              </div>

              {!data.topItems?.length ? (
                <div className="h-[170px] flex flex-col items-center justify-center text-[var(--muted)] border border-dashed border-[var(--border)] rounded-xl bg-[var(--background)]/50 my-auto">
                  <ShoppingBag size={22} className="opacity-30 mb-2 text-[var(--accent)]" />
                  <p className="text-xs font-semibold text-[var(--foreground)]">No sales recorded yet</p>
                </div>
              ) : (
                <div className="space-y-2 my-auto">
                  {data.topItems.map((item, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 p-2.5 sm:p-3 rounded-xl bg-[var(--background)]/70 border border-[var(--border)]/70 hover:border-[var(--accent)]/40 transition-all shadow-xs group"
                    >
                      {/* Rank badge */}
                      <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-mono font-bold shrink-0 ${
                        i === 0 ? "bg-amber-500/15 text-amber-400 border border-amber-500/30" :
                        i === 1 ? "bg-slate-400/15 text-slate-300 border border-slate-400/30" :
                        i === 2 ? "bg-amber-700/15 text-amber-500 border border-amber-700/30" :
                                  "bg-[var(--foreground)]/5 text-[var(--muted)] border border-[var(--border)]"
                      }`}>
                        {i + 1}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <p className="text-xs font-bold text-[var(--foreground)] truncate group-hover:text-[var(--accent)] transition-colors">
                              {item.name}
                            </p>
                            <span className="px-1.5 py-0.5 rounded bg-[var(--card)] border border-[var(--border)] text-[9px] font-medium text-[var(--muted)] shrink-0">
                              {formatGameTitle(item.game)}
                            </span>
                          </div>
                          <span className="text-xs font-mono font-bold text-emerald-500 shrink-0">{formatPrice(item.revenue)}</span>
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-[var(--muted)] mt-1">
                          <span className="font-mono text-[9px]">{item.sold} {item.sold === 1 ? "sold" : "sold"}</span>
                          <span className="font-mono text-[9px]">{item.sharePct || 100}% share</span>
                        </div>
                        {/* Progress bar */}
                        <div className="mt-1 w-full bg-[var(--card)] rounded-full h-1 overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-[var(--accent)] to-purple-500 h-full rounded-full transition-all duration-500"
                            style={{ width: `${Math.max(item.sharePct || 10, 8)}%` }}
                          />
                        </div>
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
    <div className="space-y-3.5 animate-pulse">
      <div className="rounded-2xl bg-[var(--card)]/70 border border-[var(--border)] p-1.5 shadow-xs">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="p-3 sm:p-3.5 rounded-xl bg-[var(--background)]/50 h-[68px] flex flex-col justify-between">
              <div className="h-2 w-14 bg-[var(--border)] rounded" />
              <div className="h-4 w-20 bg-[var(--border)] rounded" />
            </div>
          ))}
        </div>
      </div>
      <div className="p-5 rounded-2xl bg-[var(--card)]/60 border border-[var(--border)]">
        <div className="h-3 w-28 bg-[var(--border)] rounded mb-4" />
        <div className="h-[180px] sm:h-[220px] bg-[var(--background)]/60 rounded-xl" />
      </div>
    </div>
  );
}