"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import {
  BarChart3, Calendar, ArrowUpRight, ArrowDownLeft,
  Clock, ShoppingBag, Wallet, Filter, RotateCw,
  Check, Activity, ChevronDown, AlertCircle, X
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
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Prevent background scroll and hide floating mobile controls when sheet is open
  useEffect(() => {
    if (filterOpen) {
      document.body.classList.add("filter-sheet-active");
    } else {
      document.body.classList.remove("filter-sheet-active");
    }
    return () => {
      document.body.classList.remove("filter-sheet-active");
    };
  }, [filterOpen]);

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
  const netCashFlow = (data.totalCredit || 0) - effectiveSpend;

  const formatTs = (d) => {
    if (!d) return "—";
    try {
      return new Date(d).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "—";
    }
  };

  const isFiltered = isCustom || selectedGame !== "all";

  return (
    <div className="space-y-3.5 pb-12 max-w-full overflow-hidden">

      {/* ── TOP BAR: Clean Minimal Header ── */}
      <div className="flex items-center justify-between bg-[var(--card)]/70 backdrop-blur-md p-3 sm:px-4 sm:py-2.5 rounded-2xl border border-[var(--border)] shadow-xs">
        {/* Left: Page Title + Refresh + Last Updated (Outside!) */}
        <div className="flex items-center gap-2 min-w-0">
          <BarChart3 size={18} className="text-[var(--accent)] shrink-0" />
          <div className="min-w-0">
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
            {/* Last updated timestamp OUTSIDE */}
            <p className="text-[10px] text-[var(--muted)] flex items-center gap-1 mt-0.5 font-medium">
              <Clock size={9} className="text-[var(--accent)]" /> {formatTs(data.lastUpdated)}
            </p>
          </div>
        </div>

        {/* Right: Compact Filter Button */}
        <button
          onClick={() => setFilterOpen(!filterOpen)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all shadow-xs ${
            filterOpen || isFiltered
              ? "bg-[var(--accent)] text-white border-[var(--accent)]"
              : "bg-[var(--background)] text-[var(--foreground)] border-[var(--border)] hover:border-[var(--accent)]/40"
          }`}
          title="Filter date range and game"
        >
          <Filter size={11} />
          <span className="font-mono text-xs">
            {isCustom ? "Custom" : (PRESETS.find(p => p.id === range)?.label || "Today")}
          </span>
          {selectedGame !== "all" && (
            <span className="px-1.5 py-0.5 rounded bg-black/20 text-[9px] font-mono hidden sm:inline">
              {formatGameTitle(selectedGame)}
            </span>
          )}
          {isFiltered && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />}
          <ChevronDown size={11} className={`transition-transform duration-200 shrink-0 ${filterOpen ? "rotate-180" : ""}`} />
        </button>
      </div>

      {/* ── FILTER BOTTOM SHEET (PORTALED TO BODY) ── */}
      {mounted && createPortal(
        <AnimatePresence>
          {filterOpen && (
            <div className="fixed inset-0 z-[99999] flex flex-col justify-end">
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setFilterOpen(false)}
                className="fixed inset-0 bg-black/75 backdrop-blur-sm"
              />

              {/* Bottom Sheet Modal */}
              <motion.div
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", damping: 28, stiffness: 320 }}
                className="relative w-full max-w-lg mx-auto bg-[var(--card)] border-t border-x border-[var(--border)] rounded-t-[1.75rem] shadow-2xl flex flex-col max-h-[85vh] z-10 overflow-hidden"
              >
                {/* Drag Handle */}
                <div className="pt-3 pb-1 flex justify-center shrink-0 cursor-pointer" onClick={() => setFilterOpen(false)}>
                  <div className="w-10 h-1 rounded-full bg-[var(--muted)]/30 hover:bg-[var(--muted)]/50 transition-colors" />
                </div>

                {/* Sheet Header */}
                <div className="px-5 py-3 flex items-center justify-between border-b border-[var(--border)] shrink-0">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-[var(--accent)]/10 flex items-center justify-center text-[var(--accent)]">
                      <Filter size={14} />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-[var(--foreground)]">Filter Analytics</h3>
                      <p className="text-[10px] text-[var(--muted)]">Scope performance by range & game</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setFilterOpen(false)}
                    className="w-7 h-7 rounded-full bg-[var(--background)] hover:bg-[var(--border)]/40 flex items-center justify-center text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>

                {/* Scrollable Sheet Content */}
                <div className="p-5 overflow-y-auto no-scrollbar space-y-5 flex-1">
                  {filterError && (
                    <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs flex items-center gap-2">
                      <AlertCircle size={14} className="shrink-0" />
                      <span>{filterError}</span>
                    </div>
                  )}

                  {/* Time Range Presets */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-[11px] font-semibold tracking-wider text-[var(--muted)] uppercase">
                        Time Range
                      </label>
                      <span className="text-[10px] text-[var(--accent)] font-medium">
                        {!isCustom ? PRESETS.find((p) => p.id === range)?.label : "Custom"}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-2 bg-[var(--background)] p-1.5 rounded-xl border border-[var(--border)]">
                      {PRESETS.map((p) => {
                        const active = !isCustom && range === p.id;
                        return (
                          <button
                            key={p.id}
                            onClick={() => handlePreset(p.id)}
                            className={`py-2 px-2 rounded-lg text-xs font-semibold transition-all text-center ${
                              active
                                ? "bg-[var(--accent)] text-white shadow-xs font-bold"
                                : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--card)]/50"
                            }`}
                          >
                            {p.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Game Filter */}
                  <div>
                    <label className="text-[11px] font-semibold tracking-wider text-[var(--muted)] uppercase block mb-2">
                      Game
                    </label>
                    <div className="relative">
                      <select
                        value={selectedGame}
                        onChange={(e) => setSelectedGame(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs font-medium text-foreground outline-none focus:border-accent transition-colors appearance-none cursor-pointer"
                      >
                        {GAME_OPTIONS.map((g) => (
                          <option key={g.id} value={g.id}>{g.label}</option>
                        ))}
                      </select>
                      <ChevronDown size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                    </div>
                  </div>

                  {/* Custom Date Range */}
                  <div className="pt-2 border-t border-[var(--border)]/60">
                    <label className="text-[11px] font-semibold tracking-wider text-[var(--muted)] uppercase block mb-2">
                      Custom Date Range
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <span className="text-[10px] text-muted-foreground block mb-1">From</span>
                        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--background)] border border-[var(--border)] focus-within:border-accent transition-colors">
                          <Calendar size={13} className="text-muted-foreground shrink-0" />
                          <input
                            type="date"
                            value={fromDate}
                            onChange={(e) => setFromDate(e.target.value)}
                            className="bg-transparent text-xs text-foreground outline-none w-full cursor-pointer"
                          />
                        </div>
                      </div>
                      <div>
                        <span className="text-[10px] text-muted-foreground block mb-1">To</span>
                        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--background)] border border-[var(--border)] focus-within:border-accent transition-colors">
                          <Calendar size={13} className="text-muted-foreground shrink-0" />
                          <input
                            type="date"
                            value={toDate}
                            onChange={(e) => setToDate(e.target.value)}
                            className="bg-transparent text-xs text-foreground outline-none w-full cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sheet Footer - pb-10 on mobile for generous clearance above any mobile navigation */}
                <div className="p-4 pb-10 sm:pb-4 bg-[var(--card)] border-t border-[var(--border)] flex items-center justify-between gap-3 shrink-0">
                  <button
                    onClick={handleReset}
                    className="px-3.5 py-2 rounded-xl border border-[var(--border)] text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-[var(--background)] transition-colors flex items-center gap-1.5"
                  >
                    <RotateCw size={12} /> Reset
                  </button>
                  <div className="flex items-center gap-2">
                    {fromDate && toDate && (
                      <button
                        onClick={() => {
                          handleCustomSearch();
                          setFilterOpen(false);
                        }}
                        className="px-4 py-2 rounded-xl bg-accent text-accent-foreground text-xs font-semibold shadow-xs hover:opacity-95 transition-opacity flex items-center gap-1.5"
                      >
                        <Check size={13} /> Apply Custom
                      </button>
                    )}
                    <button
                      onClick={() => setFilterOpen(false)}
                      className="px-5 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-semibold shadow-xs hover:opacity-95 transition-opacity"
                    >
                      Done
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}

      {/* ── COMBINED KPI CARDS: FINANCIAL & ORDERS ── */}
      {loading ? (
        <AnalyticsSkeleton />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {/* 1. FINANCIAL FLOW CARD (Ultra-compact & Space-efficient) */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative overflow-hidden p-2.5 sm:p-3 rounded-2xl bg-[var(--card)]/80 hover:border-[var(--accent)]/40 backdrop-blur-md border border-[var(--border)] shadow-2xs group transition-all"
            >
              {/* Distinct SVG: Cyber Hex Mesh & Orbitals */}
              <svg
                className="absolute right-0 top-0 h-full w-44 pointer-events-none transition-opacity duration-300 opacity-20 dark:opacity-30 group-hover:opacity-30 dark:group-hover:opacity-40 text-[var(--accent)]"
                viewBox="0 0 160 110"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <polygon points="120,12 150,28 150,62 120,78 90,62 90,28" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" />
                <polygon points="120,20 142,32 142,56 120,68 98,56 98,32" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="120" cy="44" r="3" fill="currentColor" />
                <circle cx="90" cy="28" r="2" fill="currentColor" />
                <circle cx="150" cy="62" r="2" fill="currentColor" />
                <line x1="90" y1="62" x2="40" y2="92" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" strokeOpacity="0.6" />
                <path d="M10 110C40 82 85 64 160 45" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.5" />
              </svg>

              {/* Header */}
              <div className="relative z-10 flex items-center justify-between pb-1.5 border-b border-[var(--border)]/50">
                <div className="flex items-center gap-1.5">
                  <Wallet size={14} className="text-purple-400 shrink-0" />
                  <h3 className="text-xs font-bold text-[var(--foreground)] tracking-tight">Financial Flow</h3>
                </div>
                <span className="text-[9px] font-mono font-bold text-[var(--accent)] bg-[var(--accent)]/10 px-2 py-0.5 rounded-full border border-[var(--accent)]/20">
                  Active
                </span>
              </div>

              {/* 4-Metric Balanced Grid for Complete Space Utilization */}
              <div className="relative z-10 pt-1.5 grid grid-cols-2 gap-x-3 gap-y-1.5">
                {/* Metric 1: Wallet Balance */}
                <div>
                  <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--muted)] block">
                    Wallet Balance
                  </span>
                  <p className="text-lg sm:text-xl font-black font-mono text-[var(--foreground)] tracking-tight leading-tight mt-0.5">
                    {formatPrice(walletBalance)}
                  </p>
                </div>

                {/* Metric 2: Net Flow */}
                <div className="text-right">
                  <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--muted)] block">
                    Net Flow
                  </span>
                  <p className={`text-sm sm:text-base font-black font-mono tracking-tight leading-tight mt-0.5 ${
                    netCashFlow > 0 ? "text-emerald-500" : netCashFlow < 0 ? "text-rose-500" : "text-[var(--muted)]"
                  }`}>
                    {netCashFlow > 0 ? `+${formatPrice(netCashFlow)}` : netCashFlow < 0 ? `-${formatPrice(Math.abs(netCashFlow))}` : formatPrice(0)}
                  </p>
                </div>

                {/* Metric 3: Credit In */}
                <div className="pt-1.5 border-t border-[var(--border)]/40">
                  <span className="text-[9px] font-bold text-[var(--muted)] flex items-center gap-1">
                    <ArrowDownLeft size={9} className="text-emerald-500" /> Total Credit
                  </span>
                  <p className="text-xs sm:text-sm font-black font-mono text-emerald-500 mt-0.5">
                    +{formatPrice(data.totalCredit)}
                  </p>
                </div>

                {/* Metric 4: Debit Out */}
                <div className="pt-1.5 border-t border-[var(--border)]/40 text-right">
                  <span className="text-[9px] font-bold text-[var(--muted)] flex items-center justify-end gap-1">
                    <ArrowUpRight size={9} className="text-rose-500" /> {selectedGame !== "all" ? "Game Spend" : "Total Debit"}
                  </span>
                  <p className="text-xs sm:text-sm font-black font-mono text-rose-500 mt-0.5">
                    -{formatPrice(effectiveSpend)}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* 2. ORDER PERFORMANCE CARD (Ultra-compact & Space-efficient) */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="relative overflow-hidden p-2.5 sm:p-3 rounded-2xl bg-[var(--card)]/80 hover:border-[var(--accent)]/40 backdrop-blur-md border border-[var(--border)] shadow-2xs group transition-all"
            >
              {/* Distinct SVG: Telemetry Pulse Waves & Radar Nodes */}
              <svg
                className="absolute right-0 top-0 h-full w-44 pointer-events-none transition-opacity duration-300 opacity-20 dark:opacity-30 group-hover:opacity-30 dark:group-hover:opacity-40 text-blue-500"
                viewBox="0 0 160 110"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Telemetry Pulse Wave */}
                <path
                  d="M10 58 L40 58 L55 30 L70 85 L85 45 L100 58 L160 58"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="55" cy="30" r="2.5" fill="currentColor" />
                <circle cx="70" cy="85" r="2.5" fill="currentColor" />
                <circle cx="85" cy="45" r="2.5" fill="currentColor" />
                {/* Concentric Radar Echoes */}
                <circle cx="120" cy="58" r="32" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" strokeOpacity="0.6" />
                <circle cx="120" cy="58" r="18" stroke="currentColor" strokeWidth="1" strokeOpacity="0.4" />
              </svg>

              {/* Header */}
              <div className="relative z-10 flex items-center justify-between pb-1.5 border-b border-[var(--border)]/50">
                <div className="flex items-center gap-1.5">
                  <ShoppingBag size={14} className="text-blue-400 shrink-0" />
                  <h3 className="text-xs font-bold text-[var(--foreground)] tracking-tight">Order Performance</h3>
                </div>
                <span className="text-[9px] font-mono font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20 flex items-center gap-1">
                  <Check size={9} /> {data.totalOrders > 0 ? "100%" : "No Orders"}
                </span>
              </div>

              {/* 4-Metric Balanced Grid for Complete Space Utilization */}
              <div className="relative z-10 pt-1.5 grid grid-cols-2 gap-x-3 gap-y-1.5">
                {/* Metric 1: Total Orders */}
                <div>
                  <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--muted)] block">
                    Total Orders
                  </span>
                  <div className="flex items-baseline gap-1 mt-0.5">
                    <p className="text-lg sm:text-xl font-black font-mono text-blue-400 tracking-tight leading-tight">
                      {data.totalOrders}
                    </p>
                    <span className="text-[9px] text-[var(--muted)] font-medium">orders</span>
                  </div>
                </div>

                {/* Metric 2: Total Spent */}
                <div className="text-right">
                  <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--muted)] block">
                    Total Spent
                  </span>
                  <p className="text-lg sm:text-xl font-black font-mono text-emerald-400 tracking-tight leading-tight mt-0.5">
                    {formatPrice(effectiveSpend)}
                  </p>
                </div>

                {/* Metric 3: Avg Order Value */}
                <div className="pt-1.5 border-t border-[var(--border)]/40">
                  <span className="text-[9px] font-bold text-[var(--muted)] flex items-center gap-1">
                    <Activity size={9} className="text-amber-500" /> Avg Order
                  </span>
                  <p className="text-xs sm:text-sm font-black font-mono text-amber-500 mt-0.5">
                    {formatPrice(aovValue)}
                  </p>
                </div>

                {/* Metric 4: Peak Hour */}
                <div className="pt-1.5 border-t border-[var(--border)]/40 text-right">
                  <span className="text-[9px] font-bold text-[var(--muted)] flex items-center justify-end gap-1">
                    <Clock size={9} className="text-purple-400" /> Peak Hour
                  </span>
                  <p className="text-xs sm:text-sm font-black font-mono text-[var(--foreground)] mt-0.5 truncate">
                    {data.peakHourInfo?.peakOrders > 0 ? `${data.peakHourInfo.peakHour}:00 IST` : "—"}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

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
                <div className="flex items-center gap-1.5">
                  <ShoppingBag size={15} className="text-amber-400 shrink-0" />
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {[...Array(2)].map((_, i) => (
          <div key={i} className="p-4 sm:p-5 rounded-2xl bg-[var(--card)]/60 border border-[var(--border)] h-[180px] flex flex-col justify-between">
            <div className="flex justify-between items-center">
              <div className="h-3 w-28 bg-[var(--border)] rounded" />
              <div className="h-4 w-20 bg-[var(--border)] rounded-full" />
            </div>
            <div className="h-14 bg-[var(--background)]/60 rounded-xl" />
            <div className="grid grid-cols-2 gap-2">
              <div className="h-10 bg-[var(--background)]/40 rounded-xl" />
              <div className="h-10 bg-[var(--background)]/40 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
      <div className="p-5 rounded-2xl bg-[var(--card)]/60 border border-[var(--border)]">
        <div className="h-3 w-28 bg-[var(--border)] rounded mb-4" />
        <div className="h-[180px] sm:h-[220px] bg-[var(--background)]/60 rounded-xl" />
      </div>
    </div>
  );
}