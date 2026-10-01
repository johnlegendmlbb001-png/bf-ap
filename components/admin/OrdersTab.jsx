"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  Search,
  RefreshCcw,
  Gamepad2,
  X,
  Filter,
  Loader2,
  ChevronDown,
  ShoppingBag,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  DollarSign,
  TrendingUp,
  User
} from "lucide-react";
import { formatPrice } from "@/utils/currency";
import apiClient from "@/utils/apiClient";
import CopyButton from "@/components/UI/CopyButton";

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
  const [feedback, setFeedback] = useState(null);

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

  const hasAdvancedFilters = Boolean(filters.gameSlug || filters.from || filters.to);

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

      {/* ================= COMPACT OVERVIEW STATS ================= */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5">
        {/* Total Orders */}
        <div className="p-2.5 sm:p-3 rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-xs flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[10px] font-medium text-[var(--muted)] block truncate">Total Orders</span>
            <span className="text-sm sm:text-base font-bold font-mono text-[var(--foreground)] tracking-tight block mt-0.5">
              {statsLoading ? "..." : (stats.total || pagination.total).toLocaleString()}
            </span>
          </div>
          <div className="p-1.5 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] shrink-0">
            <ShoppingBag size={13} />
          </div>
        </div>

        {/* Today's Orders */}
        <div className="p-2.5 sm:p-3 rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-xs flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[10px] font-medium text-[var(--muted)] block truncate">Today's Orders</span>
            <span className="text-sm sm:text-base font-bold font-mono text-[var(--foreground)] tracking-tight block mt-0.5">
              {statsLoading ? "..." : stats.dayCount.toLocaleString()}
            </span>
          </div>
          <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 shrink-0">
            <Clock size={13} />
          </div>
        </div>

        {/* Today's Revenue */}
        <div className="p-2.5 sm:p-3 rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-xs flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[10px] font-medium text-[var(--muted)] block truncate">Today's Revenue</span>
            <span className="text-sm sm:text-base font-bold font-mono text-emerald-500 tracking-tight block mt-0.5">
              {statsLoading ? "..." : formatPrice(stats.dayRevenue)}
            </span>
          </div>
          <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 shrink-0">
            <DollarSign size={13} />
          </div>
        </div>

        {/* 7D Revenue */}
        <div className="p-2.5 sm:p-3 rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-xs flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[10px] font-medium text-[var(--muted)] block truncate">7-Day Revenue</span>
            <span className="text-sm sm:text-base font-bold font-mono text-indigo-400 tracking-tight block mt-0.5">
              {statsLoading ? "..." : formatPrice(stats.weekRevenue)}
            </span>
          </div>
          <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 shrink-0">
            <TrendingUp size={13} />
          </div>
        </div>
      </div>

      {/* ================= CONTROLS & QUICK FILTERS ================= */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-0.5">
        {/* Search bar */}
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={12} />
          <input
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search Order ID, Gmail, Player ID..."
            className="w-full pl-7 pr-7 py-1.5 rounded-lg bg-[var(--card)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] placeholder:text-[var(--muted)]/60 transition-all"
          />
          {search && (
            <button
              onClick={() => {
                setSearch("");
                setPage(1);
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--foreground)] p-0.5"
            >
              <X size={11} />
            </button>
          )}
        </div>

        {/* 1-Click Quick Status Filters + Advanced Filter button */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Status Pills */}
          <div className="flex p-0.5 rounded-md border border-[var(--border)] bg-[var(--card)] text-[10px]">
            {[
              { id: "", label: "All" },
              { id: "pending", label: "Pending", dot: "bg-amber-500" },
              { id: "success", label: "Success", dot: "bg-emerald-500" },
              { id: "failed", label: "Failed", dot: "bg-rose-500" },
              { id: "refund", label: "Refund", dot: "bg-blue-500" },
            ].map((st) => (
              <button
                key={st.id}
                onClick={() => {
                  setPage(1);
                  setFilters((prev) => ({ ...prev, status: st.id }));
                }}
                className={`flex items-center gap-1 px-2 py-0.5 rounded font-medium transition-all ${
                  filters.status === st.id
                    ? "bg-[var(--accent)] text-white font-bold shadow-xs"
                    : "text-[var(--muted)] hover:text-[var(--foreground)]"
                }`}
              >
                {st.dot && filters.status !== st.id && (
                  <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                )}
                <span>{st.label}</span>
              </button>
            ))}
          </div>

          {/* Advanced Filter Drawer Trigger */}
          <button
            onClick={() => setShowFilters(true)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-all ${
              hasAdvancedFilters
                ? "bg-[var(--accent)]/15 border-[var(--accent)]/40 text-[var(--accent)]"
                : "bg-[var(--card)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)]"
            }`}
            title="Filter by game & date range"
          >
            <Filter size={11} />
            <span>Filter</span>
            {hasAdvancedFilters && <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />}
          </button>

          {/* Reset all button */}
          {(Boolean(search) || Boolean(filters.status) || hasAdvancedFilters) && (
            <button
              onClick={() => {
                setSearch("");
                setFilters({ status: "", gameSlug: "", from: "", to: "" });
                setPage(1);
              }}
              className="p-1 rounded text-rose-500 hover:bg-rose-500/10 transition-colors"
              title="Reset all filters"
            >
              <X size={13} />
            </button>
          )}

          {/* Refresh button */}
          <button
            onClick={() => {
              fetchOrdersList();
              fetchStats();
            }}
            disabled={loading}
            className="p-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5 transition-all disabled:opacity-50"
            title="Refresh orders"
          >
            <RefreshCcw size={12} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* ================= CONTENT ================= */}
      {loading ? (
        <div className="py-14 flex flex-col items-center justify-center gap-1.5">
          <Loader2 className="animate-spin text-[var(--accent)]" size={20} />
          <p className="text-[11px] text-[var(--muted)]">Loading orders...</p>
        </div>
      ) : (
        <>
          {/* COMPACT DESKTOP TABLE */}
          <div className="hidden lg:block rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--card)] shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--background)]/80 border-b border-[var(--border)] text-[9px] uppercase font-bold tracking-wider text-[var(--muted)]">
                <tr>
                  <th className="px-3 py-2 font-semibold">Game & Order</th>
                  <th className="px-3 py-2 font-semibold">Date & Time</th>
                  <th className="px-3 py-2 font-semibold">User (Gmail)</th>
                  <th className="px-3 py-2 font-semibold">Item Name</th>
                  <th className="px-3 py-2 font-semibold">Payment</th>
                  <th className="px-3 py-2 font-semibold">Price</th>
                  <th className="px-3 py-2 font-semibold text-right">Status</th>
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
                              title="Copy Order ID"
                            />
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* TIME */}
                    <td className="px-3 py-2 whitespace-nowrap">
                      <p className="text-[11px] font-mono text-[var(--foreground)]">
                        {new Date(o.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                      </p>
                      <p className="text-[9px] text-[var(--muted)] font-mono">
                        {new Date(o.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })}
                      </p>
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
                            title="Copy Gmail"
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
                            title="Copy Player ID"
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
                        title="Copy Order ID"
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
                          title="Copy Gmail"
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
                          title="Copy Player ID"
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
                      {new Date(o.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}{" "}
                      {new Date(o.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })}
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
            <div className="py-12 text-center border border-dashed border-[var(--border)] rounded-xl">
              <ShoppingBag className="mx-auto text-[var(--muted)]/30 mb-1" size={24} />
              <p className="text-xs text-[var(--muted)]">No orders found.</p>
            </div>
          )}

          {/* ================= COMPACT PAGINATION ================= */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]">
              <p className="text-[11px] text-[var(--muted)]">
                Page <strong className="text-[var(--foreground)]">{pagination.page}</strong> of{" "}
                <strong className="text-[var(--foreground)]">{pagination.totalPages}</strong>
              </p>
              <div className="flex gap-1.5">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-2.5 py-1 rounded-lg border border-[var(--border)] text-[11px] text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-30 transition-colors"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  disabled={page === pagination.totalPages}
                  className="px-2.5 py-1 rounded-lg border border-[var(--border)] text-[11px] text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-30 transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* ================= COMPACT ORDER DETAIL DRAWER ================= */}
      {selectedOrder && (
        <div className="fixed inset-0 z-[1100] flex justify-end">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={() => setSelectedOrder(null)} />
          <div className="relative w-full max-w-xs sm:max-w-sm bg-[var(--card)] border-l border-[var(--border)] shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
            <div className="flex items-center justify-between p-3.5 border-b border-[var(--border)]">
              <div>
                <div className="flex items-center gap-1 font-mono text-[10px] text-[var(--accent)] font-semibold">
                  <span>#{selectedOrder.orderId}</span>
                  <CopyButton text={selectedOrder.orderId} variant="icon" iconSize={9} title="Copy Order ID" />
                </div>
                <h3 className="text-xs font-bold text-[var(--foreground)]">Order Details</h3>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-1 rounded-md hover:bg-[var(--foreground)]/5 text-[var(--muted)] transition-colors"
              >
                <X size={15} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
              <div className="p-2.5 rounded-lg bg-[var(--background)] border border-[var(--border)] flex items-center justify-between">
                <div>
                  <p className="text-[9px] text-[var(--muted)] uppercase font-semibold tracking-wider">Amount</p>
                  <p className="text-sm font-bold text-emerald-500 font-mono">{formatPrice(selectedOrder.price)}</p>
                </div>
                <StatusDropdown
                  value={selectedOrder.status}
                  disabled={updating}
                  onChange={(v) => {
                    updateOrderStatus(selectedOrder.orderId, v);
                    setSelectedOrder((prev) => (prev ? { ...prev, status: v } : null));
                  }}
                />
              </div>

              <div className="space-y-2 pt-0.5">
                {[
                  ["Game", selectedOrder.gameSlug],
                  ["Item Name", selectedOrder.itemName],
                  ["Player Name", selectedOrder.playerName || "N/A"],
                  ["Player ID", selectedOrder.playerId],
                  ["Server/Zone", selectedOrder.zoneId || "GLOBAL"],
                  ["Payment Method", selectedOrder.paymentMethod],
                  ["Payment Status", selectedOrder.paymentStatus],
                  ["Delivery Status", selectedOrder.topupStatus],
                  ["Email", selectedOrder.email || "GUEST"],
                  ["Phone", selectedOrder.phone || "N/A"],
                  ["Date & Time", new Date(selectedOrder.createdAt).toLocaleString("en-IN")],
                ].map(([label, val]) => (
                  <div key={label} className="flex justify-between items-baseline gap-2 pb-1.5 border-b border-[var(--border)]/60 text-xs">
                    <span className="text-[10px] text-[var(--muted)] shrink-0">{label}</span>
                    <div className="flex items-center gap-1 truncate text-right">
                      <span className="text-[11px] font-medium text-[var(--foreground)] truncate">{val}</span>
                      {label === "Email" && selectedOrder.email && (
                        <CopyButton text={selectedOrder.email} variant="icon" iconSize={9} title="Copy Gmail" />
                      )}
                      {label === "Player ID" && selectedOrder.playerId && (
                        <CopyButton text={selectedOrder.playerId} variant="icon" iconSize={9} title="Copy Player ID" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= COMPACT FILTER PANEL ================= */}
      {showFilters && (
        <div className="fixed inset-0 z-[1200] flex justify-end">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowFilters(false)} />
          <div className="relative w-full max-w-xs bg-[var(--card)] border-l border-[var(--border)] shadow-2xl p-4 space-y-3.5 flex flex-col justify-between animate-in slide-in-from-right duration-200">
            <div className="space-y-3.5">
              <div className="flex items-center justify-between pb-1.5 border-b border-[var(--border)]">
                <span className="text-xs font-bold text-[var(--foreground)]">Advanced Filters</span>
                <button onClick={() => setShowFilters(false)} className="p-1 rounded-md hover:bg-[var(--foreground)]/5 text-[var(--muted)]">
                  <X size={14} />
                </button>
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)] mb-1">Game Slug</p>
                <input
                  placeholder="e.g. mlbb, bgmi..."
                  value={filters.gameSlug}
                  onChange={(e) => {
                    setPage(1);
                    setFilters({ ...filters, gameSlug: e.target.value });
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] font-mono"
                />
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)] mb-1">Date Range</p>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[9px] text-[var(--muted)] block mb-0.5">From</span>
                    <input
                      type="date"
                      value={filters.from}
                      onChange={(e) => {
                        setPage(1);
                        setFilters({ ...filters, from: e.target.value });
                      }}
                      className="w-full px-2 py-1.5 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none [color-scheme:dark]"
                    />
                  </div>
                  <div>
                    <span className="text-[9px] text-[var(--muted)] block mb-0.5">To</span>
                    <input
                      type="date"
                      value={filters.to}
                      onChange={(e) => {
                        setPage(1);
                        setFilters({ ...filters, to: e.target.value });
                      }}
                      className="w-full px-2 py-1.5 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none [color-scheme:dark]"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-3 border-t border-[var(--border)]">
              <button
                onClick={() => {
                  setFilters({ status: "", gameSlug: "", from: "", to: "" });
                  setPage(1);
                }}
                className="flex-1 py-1.5 rounded-lg border border-[var(--border)] text-xs text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
              >
                Reset
              </button>
              <button
                onClick={() => setShowFilters(false)}
                className="flex-1 py-1.5 rounded-lg bg-[var(--accent)] text-white text-xs font-semibold hover:brightness-110 transition-all"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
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
