"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  RefreshCcw,
  Gamepad2,
  X,
  ChevronDown,
  ShoppingBag,
  Clock,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  RotateCcw,
  SlidersHorizontal
} from "lucide-react";
import { formatPrice } from "@/utils/currency";
import { formatDate, formatTime, formatDateTime } from "@/utils/dateTime";
import apiClient from "@/utils/apiClient";
import CopyButton from "@/components/UI/CopyButton";
import AdminPagination from "@/components/admin/common/AdminPagination";
import AdminSearchInput from "@/components/admin/common/AdminSearchInput";
import AdminDrawer from "@/components/admin/common/AdminDrawer";
import { ADMIN_ACTIONS, ADMIN_COLUMNS } from "@/utils/strings";
import { Skeleton, SkeletonRow } from "@/components/UI/Skeleton";
import EmptyState from "@/components/UI/EmptyState";

export default function OrdersTab() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  
  // High-level KPI Stats from /api/admin/orders
  const [statsLoading, setStatsLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    dayCount: 0,
    dayRevenue: 0,
    weekRevenue: 0,
  });

  const [filters, setFilters] = useState({
    status: "",
    gameSlug: "",
    from: "",
    to: "",
  });

  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    totalPages: 1,
  });
  const [showFilters, setShowFilters] = useState(false);
  const filterPopoverRef = useRef(null);
  const [feedback, setFeedback] = useState(null);

  // Close filter dropdown on click outside
  useEffect(() => {
    if (!showFilters) return;
    const handleClickOutside = (e) => {
      if (filterPopoverRef.current && !filterPopoverRef.current.contains(e.target)) {
        setShowFilters(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showFilters]);

  const showFeedback = (text, type = "success") => {
    setFeedback({ text, type });
    setTimeout(() => setFeedback(null), 3500);
  };

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 350);
    return () => clearTimeout(handler);
  }, [search]);

  /* ================= FETCH OVERVIEW STATS ================= */
  const fetchStats = useCallback(async () => {
    try {
      setStatsLoading(true);
      const res = await apiClient.get("/api/admin/orders");
      const d = res.data;
      if (d.success) {
        setStats({
          total: d.total || 0,
          dayCount: d.orderStats?.counts?.day || 0,
          dayRevenue: d.orderStats?.revenue?.day || 0,
          weekRevenue: d.orderStats?.revenue?.week || 0,
        });
      }
    } catch (err) {
      console.error("Fetch order stats failed", err);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  /* ================= FETCH ORDERS LIST ================= */
  const fetchOrdersList = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: String(page),
        limit: "20",
        search: debouncedSearch,
        ...(filters.status && { status: filters.status }),
        ...(filters.gameSlug && { gameSlug: filters.gameSlug }),
        ...(filters.from && { from: filters.from }),
        ...(filters.to && { to: filters.to }),
      });

      const res = await apiClient.get(`/api/admin/orders/data?${params.toString()}`);
      const data = res.data;
      setOrders(data?.data || []);
      setPagination(data?.pagination || { total: 0, page: 1, totalPages: 1 });
    } catch (err) {
      console.error("Fetch orders list failed", err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, filters]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchOrdersList();
  }, [fetchOrdersList]);

  /* ================= UPDATE ORDER STATUS ================= */
  const updateOrderStatus = async (orderId, status) => {
    try {
      setUpdating(true);
      const res = await apiClient.patch("/api/admin/orders", { orderId, status });
      if (res.status === 200 || res.status === 201 || res.data?.success) {
        showFeedback(`Order #${orderId} updated to ${status.toUpperCase()}`);
        fetchOrdersList();
        fetchStats();
      } else {
        showFeedback(res.data?.message || "Failed to update order", "error");
      }
    } catch (err) {
      console.error("Status update error", err);
      const msg = err.response?.data?.message || "Failed to update order status";
      showFeedback(msg, "error");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-2.5 pb-6 max-w-7xl mx-auto">
      {/* ================= TOAST NOTIFICATION ================= */}
      {feedback && (
        <div
          className={`fixed top-3 right-3 z-50 flex items-center gap-1.5 px-3 py-1.5 rounded-lg shadow-md border text-xs font-semibold backdrop-blur-md transition-all animate-in fade-in slide-in-from-top-2 ${
            feedback.type === "error"
              ? "bg-rose-500/15 border-rose-500/30 text-rose-400"
              : "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
          }`}
        >
          {feedback.type === "error" ? <AlertCircle size={13} /> : <CheckCircle2 size={13} />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* ================= COMBINED 2 KPI SUMMARY CARDS IN ONE ROW ================= */}
      <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
        {/* Card 1: Total Orders & Today's Volume */}
        <div className="p-2.5 sm:p-3.5 rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-xs flex items-center justify-between gap-2 sm:gap-3">
          <div className="min-w-0 flex-1">
            <span className="text-[9px] sm:text-[10px] font-medium text-[var(--muted)] block truncate">Total Orders</span>
            {statsLoading ? (
              <div className="h-5 sm:h-6 w-20 sm:w-24 bg-[var(--background)] rounded animate-pulse mt-0.5 sm:mt-1" />
            ) : (
              <span className="text-xs sm:text-lg font-bold font-mono text-[var(--foreground)] tracking-tight block mt-0.5 truncate">
                {(stats.total || pagination.total).toLocaleString()}
              </span>
            )}
            <div className="flex items-center gap-1 sm:gap-1.5 mt-0.5 sm:mt-1 text-[9px] sm:text-[11px] text-[var(--muted)] truncate">
              <Clock size={10} className="text-blue-400 shrink-0" />
              <span className="hidden xs:inline">Today:</span>
              {statsLoading ? (
                <div className="h-3 w-6 bg-[var(--background)] rounded animate-pulse" />
              ) : (
                <span className="font-semibold font-mono text-[var(--foreground)]">
                  {stats.dayCount.toLocaleString()} orders
                </span>
              )}
            </div>
          </div>
          <div className="p-1.5 sm:p-2.5 rounded-lg sm:rounded-xl bg-[var(--accent)]/10 text-[var(--accent)] shrink-0 self-start">
            <ShoppingBag size={13} className="sm:w-4 sm:h-4" />
          </div>
        </div>

        {/* Card 2: Combined Revenue (Today & 7-Day) */}
        <div className="p-2.5 sm:p-3.5 rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-xs flex items-center justify-between gap-2 sm:gap-3">
          <div className="min-w-0 flex-1">
            <span className="text-[9px] sm:text-[10px] font-medium text-[var(--muted)] block truncate">Revenue Performance</span>
            <div className="grid grid-cols-2 gap-1 sm:gap-2 mt-0.5 sm:mt-1">
              {/* Today Revenue */}
              <div className="min-w-0">
                <span className="text-[8px] sm:text-[9px] uppercase font-bold tracking-wider text-[var(--muted)] block truncate">Today</span>
                {statsLoading ? (
                  <div className="h-4 sm:h-5 w-12 sm:w-16 bg-[var(--background)] rounded animate-pulse mt-0.5" />
                ) : (
                  <span className="text-[10px] sm:text-sm font-bold font-mono text-emerald-500 tracking-tight block mt-0.5 truncate">
                    {formatPrice(stats.dayRevenue)}
                  </span>
                )}
              </div>
              {/* 7D Revenue */}
              <div className="min-w-0">
                <span className="text-[8px] sm:text-[9px] uppercase font-bold tracking-wider text-[var(--muted)] block truncate">7-Day</span>
                {statsLoading ? (
                  <div className="h-4 sm:h-5 w-12 sm:w-16 bg-[var(--background)] rounded animate-pulse mt-0.5" />
                ) : (
                  <span className="text-[10px] sm:text-sm font-bold font-mono text-indigo-400 tracking-tight block mt-0.5 truncate">
                    {formatPrice(stats.weekRevenue)}
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="p-1.5 sm:p-2.5 rounded-lg sm:rounded-xl bg-emerald-500/10 text-emerald-500 shrink-0 self-start">
            <TrendingUp size={13} className="sm:w-4 sm:h-4" />
          </div>
        </div>
      </div>

      {/* ================= CONTROLS & IN-SEARCH FILTER ================= */}
      <div className="flex items-center justify-between gap-2 pt-0.5">
        {/* Search bar with integrated Filter button & popover */}
        <div className="relative flex-1 max-w-md" ref={filterPopoverRef}>
          <AdminSearchInput
            value={search}
            onChange={(val) => {
              setPage(1);
              setSearch(val);
            }}
            placeholder="Search Order ID, Gmail, Player ID..."
            maxWidth="max-w-none"
            onFilter={() => setShowFilters(!showFilters)}
            hasActiveFilter={Boolean(filters.status || filters.gameSlug || filters.from || filters.to)}
            filterTitle="Filter orders"
          />

          {/* Filter Dropdown Popover */}
          {showFilters && (
            <div className="absolute left-0 mt-2 z-30 w-72 sm:w-80 p-3.5 rounded-2xl bg-[var(--card)] border border-[var(--border)] shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-top-2 duration-150 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]/60">
                <div className="flex items-center gap-1.5">
                  <SlidersHorizontal size={13} className="text-[var(--accent)]" />
                  <span className="text-xs font-semibold text-[var(--foreground)]">Filter Orders</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowFilters(false)}
                  className="p-1 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5 transition-colors"
                >
                  <X size={13} />
                </button>
              </div>

              {/* Status Pills */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-semibold text-[var(--muted)] uppercase tracking-wider block">
                  Status
                </label>
                <div className="grid grid-cols-5 gap-1 p-0.5 rounded-lg border border-[var(--border)] bg-[var(--background)]">
                  {[
                    { id: "", label: "All" },
                    { id: "pending", label: "Pending" },
                    { id: "success", label: "Success" },
                    { id: "failed", label: "Failed" },
                    { id: "refund", label: "Refund" },
                  ].map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        setPage(1);
                        setFilters((prev) => ({ ...prev, status: st.id }));
                      }}
                      className={`py-1 rounded-md text-[10px] font-medium transition-all text-center truncate ${
                        filters.status === st.id
                          ? "bg-[var(--accent)] text-white font-bold shadow-xs"
                          : "text-[var(--muted)] hover:text-[var(--foreground)]"
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Game Slug Input */}
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-[var(--muted)] uppercase tracking-wider block">
                  Game Slug
                </label>
                <input
                  type="text"
                  placeholder="e.g. mlbb, bgmi..."
                  value={filters.gameSlug}
                  onChange={(e) => {
                    setPage(1);
                    setFilters((prev) => ({ ...prev, gameSlug: e.target.value }));
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] font-mono"
                />
              </div>

              {/* Date Range Inputs */}
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-[var(--muted)] uppercase tracking-wider block">
                  Date Range
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  <div>
                    <span className="text-[8px] uppercase font-bold text-[var(--muted)] block mb-0.5">From</span>
                    <input
                      type="date"
                      value={filters.from}
                      onChange={(e) => {
                        setPage(1);
                        setFilters((prev) => ({ ...prev, from: e.target.value }));
                      }}
                      className="w-full px-2 py-1 rounded-md bg-[var(--background)] border border-[var(--border)] text-[11px] text-[var(--foreground)] focus:outline-none [color-scheme:dark]"
                    />
                  </div>
                  <div>
                    <span className="text-[8px] uppercase font-bold text-[var(--muted)] block mb-0.5">To</span>
                    <input
                      type="date"
                      value={filters.to}
                      onChange={(e) => {
                        setPage(1);
                        setFilters((prev) => ({ ...prev, to: e.target.value }));
                      }}
                      className="w-full px-2 py-1 rounded-md bg-[var(--background)] border border-[var(--border)] text-[11px] text-[var(--foreground)] focus:outline-none [color-scheme:dark]"
                    />
                  </div>
                </div>
              </div>

              {/* Popover Footer Actions */}
              <div className="flex items-center justify-between pt-1 border-t border-[var(--border)]/60">
                {Boolean(filters.status || filters.gameSlug || filters.from || filters.to) ? (
                  <button
                    type="button"
                    onClick={() => {
                      setFilters({ status: "", gameSlug: "", from: "", to: "" });
                      setPage(1);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] text-rose-500 hover:text-rose-400 font-medium py-1 px-1.5 rounded-lg hover:bg-rose-500/10 transition-colors"
                  >
                    <RotateCcw size={11} />
                    Reset filters
                  </button>
                ) : (
                  <span className="text-[10px] text-[var(--muted)]">No active filters</span>
                )}
                <button
                  type="button"
                  onClick={() => setShowFilters(false)}
                  className="text-[11px] font-semibold text-white bg-[var(--accent)] hover:opacity-90 px-3 py-1 rounded-lg transition-opacity ml-auto"
                >
                  Apply
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Refresh button */}
        <button
          type="button"
          onClick={() => {
            fetchOrdersList();
            fetchStats();
          }}
          disabled={loading}
          className="p-2 rounded-xl border border-[var(--border)] bg-[var(--card)] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5 transition-all disabled:opacity-50 shrink-0"
          title="Refresh orders"
        >
          <RefreshCcw size={12} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {/* ================= CONTENT ================= */}
      {loading ? (
        <div className="space-y-2 animate-pulse">
          {/* Desktop skeleton */}
          <div className="hidden lg:block rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--card)] shadow-xs">
            <div className="h-9 bg-[var(--background)] border-b border-[var(--border)]" />
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="px-3 py-2.5 flex items-center justify-between border-b border-[var(--border)]/40 gap-4">
                <div className="flex items-center gap-2">
                  <Skeleton className="w-6 h-6" rounded="rounded-md" />
                  <div className="space-y-1">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-2 w-12" />
                  </div>
                </div>
                <SkeletonRow widths={["w-16", "w-28", "w-24", "w-16", "w-12"]} />
                <Skeleton className="h-5 w-16 ml-auto" rounded="rounded-full" />
              </div>
            ))}
          </div>

          {/* Mobile skeleton */}
          <div className="lg:hidden space-y-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] space-y-2">
                <div className="flex justify-between items-start">
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-4 w-14" />
                </div>
                <Skeleton className="h-9 w-full" rounded="rounded-lg" />
                <div className="flex justify-between items-center pt-1 border-t border-[var(--border)]/30">
                  <Skeleton className="h-2.5 w-20" />
                  <Skeleton className="h-4 w-14" rounded="rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* COMPACT DESKTOP TABLE */}
          <div className="hidden lg:block rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--card)] shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--background)]/80 border-b border-[var(--border)] text-[9px] uppercase font-bold tracking-wider text-[var(--muted)]">
                <tr>
                  <th className="px-3 py-2 font-semibold">{ADMIN_COLUMNS.GAME_AND_ORDER}</th>
                  <th className="px-3 py-2 font-semibold">{ADMIN_COLUMNS.DATE_AND_TIME}</th>
                  <th className="px-3 py-2 font-semibold">{ADMIN_COLUMNS.USER_GMAIL}</th>
                  <th className="px-3 py-2 font-semibold">{ADMIN_COLUMNS.ITEM_NAME}</th>
                  <th className="px-3 py-2 font-semibold">{ADMIN_COLUMNS.PAYMENT}</th>
                  <th className="px-3 py-2 font-semibold">{ADMIN_COLUMNS.PRICE}</th>
                  <th className="px-3 py-2 font-semibold text-right">{ADMIN_COLUMNS.STATUS}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {orders.map((o) => (
                  <tr
                    key={o._id}
                    onClick={() => setSelectedOrder(o)}
                    className="hover:bg-[var(--foreground)]/[0.015] transition-colors cursor-pointer"
                  >
                    {/* GAME & ORDER ID */}
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-md bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center shrink-0">
                          <Gamepad2 size={12} />
                        </div>
                        <div className="min-w-0">
                          <span className="text-[11px] font-bold text-[var(--foreground)] uppercase block leading-tight">
                            {o.gameSlug}
                          </span>
                          <div className="flex items-center gap-1 mt-0.5" onClick={(e) => e.stopPropagation()}>
                            <span className="font-mono text-[9px] text-[var(--accent)] uppercase font-semibold">
                              #{o.orderId}
                            </span>
                            <CopyButton
                              text={o.orderId}
                              variant="icon"
                              iconSize={9}
                              className="p-0.5 text-[var(--muted)] hover:text-[var(--accent)]"
                              title={ADMIN_ACTIONS.COPY_ORDER_ID}
                            />
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* TIME */}
                    <td className="px-3 py-2 whitespace-nowrap">
                      <p className="text-[11px] font-mono text-[var(--foreground)]">{formatDate(o.createdAt)}</p>
                      <p className="text-[9px] text-[var(--muted)] font-mono">{formatTime(o.createdAt)}</p>
                    </td>

                    {/* USER (GMAIL) + PLAYER ID */}
                    <td className="px-3 py-2 max-w-[200px]">
                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <span className="text-[11px] font-mono text-[var(--foreground)] truncate font-medium" title={o.email || "Guest"}>
                          {o.email || "Guest"}
                        </span>
                        {o.email && (
                          <CopyButton
                            text={o.email}
                            variant="icon"
                            iconSize={9}
                            className="p-0.5 text-[var(--muted)] hover:text-[var(--accent)]"
                            title={ADMIN_ACTIONS.COPY_GMAIL}
                            copiedLabel="Copied!"
                          />
                        )}
                      </div>
                      <div className="flex items-center gap-1 mt-0.5" onClick={(e) => e.stopPropagation()}>
                        <span className="text-[9px] text-[var(--muted)] font-mono truncate">
                          ID: {o.playerId} {o.zoneId ? `(${o.zoneId})` : ""}
                        </span>
                        {o.playerId && (
                          <CopyButton
                            text={o.playerId}
                            variant="icon"
                            iconSize={8}
                            className="p-0.5 text-[var(--muted)] hover:text-[var(--foreground)]"
                            title={ADMIN_ACTIONS.COPY_PLAYER_ID}
                          />
                        )}
                      </div>
                    </td>

                    {/* ITEM NAME */}
                    <td className="px-3 py-2 max-w-[190px]">
                      <span className="text-[11px] font-medium text-[var(--foreground)] truncate block" title={o.itemName}>
                        {o.itemName}
                      </span>
                      {o.playerName && (
                        <span className="text-[9px] text-[var(--muted)] truncate block mt-0.5">
                          {o.playerName}
                        </span>
                      )}
                    </td>

                    {/* PAYMENT METHOD */}
                    <td className="px-3 py-2">
                      <span className="text-[9px] text-[var(--muted)] bg-[var(--foreground)]/5 border border-[var(--border)] px-1.5 py-0.2 rounded uppercase font-mono">
                        {o.paymentMethod || "N/A"}
                      </span>
                    </td>

                    {/* PRICE */}
                    <td className="px-3 py-2">
                      <span className="text-xs font-bold text-emerald-500 font-mono">
                        {formatPrice(o.price)}
                      </span>
                    </td>

                    {/* STATUS DROPDOWN */}
                    <td className="px-3 py-2 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="inline-block text-left">
                        <StatusDropdown
                          value={o.status}
                          disabled={updating}
                          onChange={(v) => updateOrderStatus(o.orderId, v)}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* COMPACT MOBILE LIST */}
          <div className="lg:hidden space-y-2">
            {orders.map((o) => (
              <div
                key={o._id}
                onClick={() => setSelectedOrder(o)}
                className="p-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] space-y-1.5 cursor-pointer hover:border-[var(--accent)]/30 transition-all shadow-xs"
              >
                {/* Top Row: Game Badge, Order ID, Price */}
                <div className="flex justify-between items-start gap-1.5">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1 mb-1 flex-wrap">
                      <span className="text-[10px] font-bold text-[var(--foreground)] uppercase bg-[var(--accent)]/10 text-[var(--accent)] px-1.5 py-0.2 rounded">
                        {o.gameSlug}
                      </span>
                      <span className="text-[8px] font-bold text-[var(--muted)] bg-[var(--foreground)]/5 border border-[var(--border)] px-1 py-0.2 rounded uppercase font-mono">
                        {o.paymentMethod || "N/A"}
                      </span>
                    </div>
                    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      <span className="text-[10px] font-mono text-[var(--accent)] uppercase font-semibold">
                        #{o.orderId}
                      </span>
                      <CopyButton
                        text={o.orderId}
                        variant="icon"
                        iconSize={9}
                        className="p-0.5 text-[var(--muted)] hover:text-[var(--accent)]"
                        title={ADMIN_ACTIONS.COPY_ORDER_ID}
                      />
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs font-bold text-emerald-500 font-mono block">
                      {formatPrice(o.price)}
                    </span>
                  </div>
                </div>

                {/* Middle Row: Item & Player Details */}
                <div className="bg-[var(--background)] rounded-lg p-1.5 border border-[var(--border)]/50 space-y-0.5 text-[10px]">
                  <div className="flex justify-between items-center gap-1">
                    <span className="font-semibold text-[var(--foreground)] truncate">
                      {o.itemName}
                    </span>
                    {o.playerName && (
                      <span className="text-[9px] text-[var(--muted)] truncate">
                        {o.playerName}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-1 text-[9px] text-[var(--muted)] pt-0.5 border-t border-[var(--border)]/30">
                    <div className="flex items-center gap-1 truncate" onClick={(e) => e.stopPropagation()}>
                      <span className="truncate text-[var(--foreground)]/80 font-mono">{o.email || "Guest"}</span>
                      {o.email && (
                        <CopyButton
                          text={o.email}
                          variant="icon"
                          iconSize={9}
                          className="p-0.5 text-[var(--muted)] hover:text-[var(--accent)]"
                          title={ADMIN_ACTIONS.COPY_GMAIL}
                          copiedLabel="Copied!"
                        />
                      )}
                    </div>
                    <div className="flex items-center gap-0.5 font-mono shrink-0" onClick={(e) => e.stopPropagation()}>
                      <span className="text-[var(--foreground)] font-semibold">ID: {o.playerId}</span>
                      {o.zoneId && <span className="text-[var(--muted)]">({o.zoneId})</span>}
                      {o.playerId && (
                        <CopyButton
                          text={o.playerId}
                          variant="icon"
                          iconSize={8}
                          className="p-0.5 text-[var(--muted)]"
                          title={ADMIN_ACTIONS.COPY_PLAYER_ID}
                        />
                      )}
                    </div>
                  </div>
                </div>

                {/* Bottom Row: Timestamp & Status Dropdown */}
                <div className="flex items-center justify-between gap-2 pt-0.5 border-t border-[var(--border)]/40" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center gap-1 text-[9px] text-[var(--muted)] font-mono">
                    <Clock size={9} className="shrink-0" />
                    <span>
                      {formatDate(o.createdAt)} {formatTime(o.createdAt)}
                    </span>
                  </div>
                  <StatusDropdown
                    value={o.status}
                    compact
                    disabled={updating}
                    onChange={(v) => updateOrderStatus(o.orderId, v)}
                  />
                </div>
              </div>
            ))}
          </div>

          {!orders.length && (
            <EmptyState
              icon={<ShoppingBag size={22} />}
              title="No orders found"
              description="No customer orders match the selected filters or search terms."
              variant="dashed"
              size="md"
            />
          )}

          {/* ================= COMPACT PAGINATION ================= */}
          <AdminPagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            onPageChange={setPage}
          />
        </>
      )}

      {/* ================= COMPACT ORDER DETAIL DRAWER ================= */}
      <AdminDrawer
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={`${ADMIN_COLUMNS.ORDER_ID} ${ADMIN_COLUMNS.DETAILS}`}
        subtitle={
          selectedOrder ? (
            <>
              <span>#{selectedOrder.orderId}</span>
              <CopyButton text={selectedOrder.orderId} variant="icon" iconSize={9} title={ADMIN_ACTIONS.COPY_ORDER_ID} />
            </>
          ) : null
        }
      >
        {selectedOrder && (
          <div className="space-y-4">
            {/* Flat Hero: Amount + Status Dropdown */}
            <div className="relative pb-3 border-b border-[var(--border)]/60 z-20">
              {/* Subtle background SVG telemetry curve */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <svg className="absolute -right-2 -bottom-1 w-32 h-14 opacity-10 text-emerald-500" viewBox="0 0 144 64" fill="none">
                  <path d="M0 32h30l10-20 15 40 12-30 8 18 10-8h59" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              
              <div className="relative flex items-center justify-between gap-3">
                <div>
                  <span className="text-[9px] text-[var(--muted)] uppercase font-semibold tracking-wider block">
                    {ADMIN_COLUMNS.AMOUNT}
                  </span>
                  <p className="text-2xl font-bold text-emerald-500 font-mono tracking-tight mt-0.5">
                    {formatPrice(selectedOrder.price)}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-[9px] text-[var(--muted)] uppercase font-semibold tracking-wider">
                    Order Status
                  </span>
                  <StatusDropdown
                    value={selectedOrder.status}
                    disabled={updating}
                    onChange={(v) => {
                      updateOrderStatus(selectedOrder.orderId, v);
                      setSelectedOrder((prev) => (prev ? { ...prev, status: v } : null));
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Section 1: Item & Game */}
            <div className="space-y-1.5">
              <span className="text-[9px] font-semibold text-[var(--muted)]/80 uppercase tracking-widest block">
                Product Details
              </span>
              <div className="space-y-1">
                <div className="flex items-center justify-between py-1 border-b border-[var(--border)]/40 text-xs">
                  <span className="text-[11px] text-[var(--muted)]">Game</span>
                  <span className="text-xs font-semibold text-[var(--foreground)] truncate max-w-[210px] uppercase tracking-wide">
                    {selectedOrder.gameSlug?.replace(/-/g, " ")}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-[var(--border)]/40 text-xs">
                  <span className="text-[11px] text-[var(--muted)]">{ADMIN_COLUMNS.ITEM_NAME}</span>
                  <span className="text-xs font-medium text-[var(--foreground)] truncate max-w-[210px]">
                    {selectedOrder.itemName}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-[var(--border)]/40 text-xs">
                  <span className="text-[11px] text-[var(--muted)]">{ADMIN_COLUMNS.DATE_AND_TIME}</span>
                  <span className="text-[11px] font-mono text-[var(--muted)]">
                    {formatDateTime(selectedOrder.createdAt)}
                  </span>
                </div>
              </div>
            </div>

            {/* Section 2: Player Information */}
            <div className="space-y-1.5">
              <span className="text-[9px] font-semibold text-[var(--muted)]/80 uppercase tracking-widest block">
                Player Target
              </span>
              <div className="space-y-1">
                <div className="flex items-center justify-between py-1 border-b border-[var(--border)]/40 text-xs">
                  <span className="text-[11px] text-[var(--muted)]">{ADMIN_COLUMNS.PLAYER_ID}</span>
                  <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-[var(--foreground)]">
                    <span>{selectedOrder.playerId}</span>
                    {selectedOrder.playerId && (
                      <CopyButton text={selectedOrder.playerId} variant="icon" iconSize={10} title={ADMIN_ACTIONS.COPY_PLAYER_ID} />
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-[var(--border)]/40 text-xs">
                  <span className="text-[11px] text-[var(--muted)]">Player Name</span>
                  <span className="text-xs font-medium text-[var(--foreground)] truncate max-w-[210px]">
                    {selectedOrder.playerName || "N/A"}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-[var(--border)]/40 text-xs">
                  <span className="text-[11px] text-[var(--muted)]">Server / Zone</span>
                  <span className="text-xs font-mono font-medium text-[var(--foreground)]">
                    {selectedOrder.zoneId || "GLOBAL"}
                  </span>
                </div>
              </div>
            </div>

            {/* Section 3: Fulfillment & Payment */}
            <div className="space-y-1.5">
              <span className="text-[9px] font-semibold text-[var(--muted)]/80 uppercase tracking-widest block">
                Payment & Fulfillment
              </span>
              <div className="space-y-1">
                <div className="flex items-center justify-between py-1 border-b border-[var(--border)]/40 text-xs">
                  <span className="text-[11px] text-[var(--muted)]">Payment Method</span>
                  <span className="text-xs font-medium text-[var(--foreground)] uppercase font-mono">
                    {selectedOrder.paymentMethod || "N/A"}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-[var(--border)]/40 text-xs">
                  <span className="text-[11px] text-[var(--muted)]">Payment Status</span>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                    ["success", "paid", "completed"].includes(String(selectedOrder.paymentStatus).toLowerCase())
                      ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                      : ["pending", "processing"].includes(String(selectedOrder.paymentStatus).toLowerCase())
                      ? "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                      : "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                  }`}>
                    {selectedOrder.paymentStatus || "PENDING"}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-[var(--border)]/40 text-xs">
                  <span className="text-[11px] text-[var(--muted)]">Delivery Status</span>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                    ["success", "completed", "delivered"].includes(String(selectedOrder.topupStatus).toLowerCase())
                      ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                      : ["pending", "processing", "in_progress"].includes(String(selectedOrder.topupStatus).toLowerCase())
                      ? "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                      : "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                  }`}>
                    {selectedOrder.topupStatus || "PENDING"}
                  </span>
                </div>
              </div>
            </div>

            {/* Section 4: Customer Details */}
            <div className="space-y-1.5">
              <span className="text-[9px] font-semibold text-[var(--muted)]/80 uppercase tracking-widest block">
                Customer Contact
              </span>
              <div className="space-y-1">
                <div className="flex items-center justify-between py-1 border-b border-[var(--border)]/40 text-xs">
                  <span className="text-[11px] text-[var(--muted)]">Email</span>
                  <div className="flex items-center gap-1.5 truncate max-w-[210px]">
                    <span className="text-xs font-medium text-[var(--foreground)] truncate">
                      {selectedOrder.email || "GUEST"}
                    </span>
                    {selectedOrder.email && (
                      <CopyButton text={selectedOrder.email} variant="icon" iconSize={10} title={ADMIN_ACTIONS.COPY_GMAIL} />
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-[var(--border)]/40 text-xs">
                  <span className="text-[11px] text-[var(--muted)]">Phone</span>
                  <div className="flex items-center gap-1.5 font-mono text-xs text-[var(--foreground)]">
                    <span>{selectedOrder.phone || "N/A"}</span>
                    {selectedOrder.phone && selectedOrder.phone !== "N/A" && (
                      <CopyButton text={selectedOrder.phone} variant="icon" iconSize={10} title="Copy Phone" />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </AdminDrawer>
    </div>
  );
}

/* ================= COMPACT STATUS DROPDOWN ================= */
function StatusDropdown({ value, onChange, disabled, compact }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const options = [
    { value: "pending", label: "Pending", dot: "bg-amber-500", text: "text-amber-500" },
    { value: "success", label: "Success", dot: "bg-emerald-500", text: "text-emerald-500" },
    { value: "failed", label: "Failed", dot: "bg-rose-500", text: "text-rose-500" },
    { value: "refund", label: "Refund", dot: "bg-blue-500", text: "text-blue-500" },
  ];

  const current = options.find((o) => o.value === value?.toLowerCase()) || options[0];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`flex items-center justify-between gap-1 px-2 py-0.5 rounded-md border border-[var(--border)] bg-[var(--background)] text-[10px] font-semibold transition-all ${
          compact ? "min-w-[80px]" : "min-w-[90px]"
        } ${disabled ? "opacity-40 cursor-not-allowed" : "hover:border-[var(--accent)]/40"} ${
          isOpen ? "border-[var(--accent)]" : ""
        }`}
      >
        <div className="flex items-center gap-1">
          <span className={`w-1.5 h-1.5 rounded-full ${current.dot}`} />
          <span className={current.text}>{current.label}</span>
        </div>
        <ChevronDown size={10} className={`text-[var(--muted)] transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div className="absolute z-[1300] right-0 mt-1 w-full min-w-[100px] rounded-lg border border-[var(--border)] bg-[var(--card)] shadow-xl p-0.5">
          {options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => {
                onChange(opt.value);
                setIsOpen(false);
              }}
              className={`w-full flex items-center gap-1.5 px-2 py-1 rounded text-[10px] font-semibold transition-colors ${
                opt.value === value?.toLowerCase()
                  ? "bg-[var(--accent)] text-white"
                  : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5"
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${opt.value === value?.toLowerCase() ? "bg-white" : opt.dot}`} />
              <span>{opt.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
