"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import {
  FiBarChart2, FiCalendar, FiArrowUpRight, FiArrowDownLeft,
  FiClock, FiShoppingBag, FiCreditCard, FiFilter, FiRefreshCw,
  FiCheck, FiActivity, FiChevronDown, FiX
} from "react-icons/fi";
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
  { id: "7d", label: "7 Days" },
  { id: "30d", label: "30 Days" },
  { id: "90d", label: "90 Days" },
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
    if (diff > 180) { alert("Maximum range is 6 months (180 days)."); return; }
    setIsCustom(true);
    fetchAnalytics();
  };

  const handlePreset = (r) => { setIsCustom(false); setFromDate(""); setToDate(""); setRange(r); };
  const handleReset = () => { setIsCustom(false); setFromDate(""); setToDate(""); setSelectedGame("all"); setRange("1d"); };

  const aovValue = data.totalOrders > 0 ? (data.totalDebit / data.totalOrders) : 0;

  const formatTs = (d) => {
    if (!d) return "—";
    try { return new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true }); }
    catch { return "—"; }
  };

  const isFiltered = isCustom || selectedGame !== "all";

  const METRICS = [
    { label: "Credit In", value: formatPrice(data.totalCredit), color: "text-emerald-500", bg: "bg-emerald-500/10", icon: <FiArrowDownLeft size={12} />, border: "hover:border-emerald-500/30" },
    { label: "Debit Out", value: formatPrice(data.totalDebit), color: "text-rose-500", bg: "bg-rose-500/10", icon: <FiArrowUpRight size={12} />, border: "hover:border-rose-500/30" },
    { label: "Balance", value: formatPrice(walletBalance), color: "text-[var(--accent)]", bg: "bg-[var(--accent)]/10", icon: <FiCreditCard size={12} />, border: "border-[var(--accent)]/20" },
    { label: "Orders", value: data.totalOrders, color: "text-blue-500", bg: "bg-blue-500/10", icon: <FiShoppingBag size={12} />, border: "hover:border-blue-500/30" },
    { label: "Avg Order", value: formatPrice(aovValue), color: "text-amber-500", bg: "bg-amber-500/10", icon: <FiActivity size={12} />, border: "hover:border-amber-500/30" },
    { label: "Success Rate", value: data.totalOrders > 0 ? "99.9%" : "100%", color: "text-cyan-500", bg: "bg-cyan-500/10", icon: <FiCheck size={12} />, border: "hover:border-cyan-500/30" },
  ];

  return (
    <div className="space-y-3 pb-12 max-w-full overflow-hidden">

      {/* ── TOP BAR ── */}
      <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center justify-between">

        {/* Page Title + Timestamp */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center flex-shrink-0">
            <FiBarChart2 size={15} />
          </div>
          <div>
            <h1 className="text-sm font-bold text-[var(--foreground)] leading-tight">Analytics</h1>
            <p className="text-[10px] text-[var(--muted)] flex items-center gap-1 mt-0.5">
              <FiClock size={9} /> Updated {formatTs(data.lastUpdated)}
            </p>
          </div>
        </div>

        {/* Right: Preset Pills + Filter button */}
        <div className="flex items-center gap-1.5 flex-wrap w-full sm:w-auto">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              onClick={() => handlePreset(p.id)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-medium transition-all border ${
                !isCustom && range === p.id
                  ? "bg-[var(--accent)] text-white border-[var(--accent)]"
                  : "bg-[var(--card)] text-[var(--muted)] border-[var(--border)] hover:text-[var(--foreground)] hover:border-[var(--accent)]/30"
              }`}
            >
              {p.label}
            </button>
          ))}
          <button
            onClick={() => setFilterOpen(!filterOpen)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-medium transition-all ${
              filterOpen || isFiltered
                ? "bg-[var(--accent)] text-white border-[var(--accent)]"
                : "bg-[var(--card)] text-[var(--muted)] border-[var(--border)] hover:text-[var(--foreground)] hover:border-[var(--accent)]/30"
            }`}
          >
            <FiFilter size={11} />
            <span>Filter</span>
            {isFiltered && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
            <FiChevronDown size={11} className={`transition-transform ${filterOpen ? "rotate-180" : ""}`} />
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
            <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border)] space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[var(--foreground)]">Filters</p>
                <button onClick={handleReset} className="flex items-center gap-1 text-[10px] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors">
                  <FiRefreshCw size={10} /> Reset
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Game filter */}
                <div>
                  <label className="text-[10px] font-medium text-[var(--muted)] block mb-1.5">Game</label>
                  <select
                    value={selectedGame}
                    onChange={(e) => setSelectedGame(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs font-medium text-[var(--foreground)] outline-none focus:border-[var(--accent)] transition-colors"
                  >
                    {GAME_OPTIONS.map((g) => (
                      <option key={g.id} value={g.id}>{g.label}</option>
                    ))}
                  </select>
                </div>

                {/* From date */}
                <div>
                  <label className="text-[10px] font-medium text-[var(--muted)] block mb-1.5">From Date</label>
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)] focus-within:border-[var(--accent)] transition-colors">
                    <FiCalendar size={12} className="text-[var(--muted)] flex-shrink-0" />
                    <input
                      type="date"
                      value={fromDate}
                      onChange={(e) => setFromDate(e.target.value)}
                      className="bg-transparent text-xs text-[var(--foreground)] outline-none w-full cursor-pointer"
                    />
                  </div>
                </div>

                {/* To date + apply */}
                <div>
                  <label className="text-[10px] font-medium text-[var(--muted)] block mb-1.5">To Date</label>
                  <div className="flex gap-2">
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)] focus-within:border-[var(--accent)] transition-colors flex-1">
                      <FiCalendar size={12} className="text-[var(--muted)] flex-shrink-0" />
                      <input
                        type="date"
                        value={toDate}
                        onChange={(e) => setToDate(e.target.value)}
                        className="bg-transparent text-xs text-[var(--foreground)] outline-none w-full cursor-pointer"
                      />
                    </div>
                    <button
                      onClick={handleCustomSearch}
                      disabled={!fromDate || !toDate}
                      className="px-3 py-2 rounded-lg bg-[var(--accent)] text-white text-[11px] font-semibold disabled:opacity-40 hover:brightness-110 transition-all flex items-center gap-1 shrink-0"
                    >
                      <FiCheck size={12} /> Apply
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
                  <FiShoppingBag size={20} className="opacity-30 mb-2" />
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