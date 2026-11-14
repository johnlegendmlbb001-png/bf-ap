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
  SlidersHorizontal,
  Calendar,
  Activity,
  ChevronRight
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
  
  // Filter-based KPI Stats (Order Count & Order Value)
  const [orderStats, setOrderStats] = useState({
    count: 0,
    value: 0,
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

  const activeFilterCount = [
    Boolean(filters.status),
    Boolean(filters.gameSlug),
    Boolean(filters.from || filters.to),
  ].filter(Boolean).length;
  const hasActiveFilter = activeFilterCount > 0;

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
      setOrderStats({
        count: data?.summary?.count ?? data?.pagination?.total ?? 0,
        value: data?.summary?.value ?? data?.totalValue ?? 0,
      });
    } catch (err) {
      console.error("Fetch orders list failed", err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, filters]);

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

      {/* ================= 2 KPI SUMMARY CARDS (FILTER-BASED COUNT & VALUE) ================= */}
      <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
        {/* Card 1: Order Count */}
        <div className="p-2.5 sm:p-3.5 rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-xs flex items-center justify-between gap-2 sm:gap-3">
          <div className="min-w-0 flex-1">
            <span className="text-[9px] sm:text-[10px] font-medium text-[var(--muted)] block truncate">
              Order Count
            </span>
            {loading ? (
              <div className="h-5 sm:h-6 w-16 sm:w-24 bg-[var(--background)] rounded animate-pulse mt-0.5 sm:mt-1" />
            ) : (
              <span className="text-xs sm:text-lg font-bold font-mono text-[var(--foreground)] tracking-tight block mt-0.5 truncate">
                {orderStats.count.toLocaleString()}
              </span>
            )}
          </div>
          <div className="p-1.5 sm:p-2.5 rounded-lg sm:rounded-xl bg-[var(--accent)]/10 text-[var(--accent)] shrink-0 self-center">
            <ShoppingBag size={14} className="sm:w-4 sm:h-4" />
          </div>
        </div>

        {/* Card 2: Order Value */}
        <div className="p-2.5 sm:p-3.5 rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-xs flex items-center justify-between gap-2 sm:gap-3">
          <div className="min-w-0 flex-1">
            <span className="text-[9px] sm:text-[10px] font-medium text-[var(--muted)] block truncate">
              Order Value
            </span>
            {loading ? (
              <div className="h-5 sm:h-6 w-16 sm:w-24 bg-[var(--background)] rounded animate-pulse mt-0.5 sm:mt-1" />
            ) : (
              <span className="text-xs sm:text-lg font-bold font-mono text-emerald-500 tracking-tight block mt-0.5 truncate">
                {formatPrice(orderStats.value)}
              </span>
            )}
          </div>
          <div className="p-1.5 sm:p-2.5 rounded-lg sm:rounded-xl bg-emerald-500/10 text-emerald-500 shrink-0 self-center">
            <TrendingUp size={14} className="sm:w-4 sm:h-4" />
          </div>
        </div>
      </div>

      {/* ================= CONTROLS & IN-SEARCH FILTER ================= */}
      <div className="flex items-center justify-between gap-2 pt-0.5">
        <AdminSearchInput
          value={search}
          onChange={(val) => {
            setPage(1);
            setSearch(val);
          }}
          placeholder="Search Order ID, Gmail, Player ID..."
          maxWidth="max-w-md"
          onFilter={() => setShowFilters(true)}
          hasActiveFilter={hasActiveFilter}
          filterTitle="Filter orders"
        />

        {/* Refresh button */}
        <button
          type="button"
          onClick={() => {
            fetchOrdersList();
          }}
          disabled={loading}
          className="p-2 rounded-xl border border-[var(--border)] bg-[var(--card)] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5 transition-all disabled:opacity-50 shrink-0 cursor-pointer"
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
                        {o.zoneId && (
                          <CopyButton
                            text={o.zoneId}
                            variant="icon"
                            iconSize={8}
                            className="p-0.5 text-[var(--muted)] hover:text-[var(--foreground)]"
                            title="Copy Server / Zone"
                          />
                        )}
                        {o.playerId && o.zoneId && (
                          <CopyButton
                            text={`${o.playerId} ${o.zoneId}`}
                            variant="icon"
                            iconSize={8}
                            className="p-0.5 text-[var(--muted)] hover:text-[var(--accent)]"
                            title="Copy ID & Server"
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
                className="p-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] space-y-1.5 hover:border-[var(--accent)]/30 transition-all shadow-xs"
              >
                {/* Row 1: Order ID + Payment Method on Left, Price on Right */}
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1 font-mono text-[10.5px] min-w-0">
                    <span className="text-[var(--accent)] font-semibold truncate">#{o.orderId}</span>
                    <CopyButton
                      text={o.orderId}
                      variant="icon"
                      iconSize={9}
                      className="p-0.5 text-[var(--muted)] hover:text-[var(--accent)] shrink-0"
                      title={ADMIN_ACTIONS.COPY_ORDER_ID}
                      copiedLabel="Copied!"
                    />
                    {o.paymentMethod && (
                      <span className="text-[8px] font-mono text-[var(--muted)] bg-[var(--foreground)]/5 border border-[var(--border)] px-1 py-0.2 rounded uppercase shrink-0">
                        {o.paymentMethod}
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-bold text-emerald-400 font-mono shrink-0">
                    {formatPrice(o.price)}
                  </span>
                </div>

                {/* Row 2: Game Name Badge + Item Name + Player Name */}
                <div className="flex items-center justify-between gap-1.5 text-xs">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-[var(--accent)] bg-[var(--accent)]/10 px-1.5 py-0.2 rounded shrink-0 truncate max-w-[130px]">
                      {o.gameSlug}
                    </span>
                    <span className="font-semibold text-[var(--foreground)] truncate text-[11px]">
                      {o.itemName}
                    </span>
                  </div>
                  {o.playerName && (
                    <span className="text-[9px] text-[var(--muted)] truncate shrink-0 max-w-[100px]" title={o.playerName}>
                      {o.playerName}
                    </span>
                  )}
                </div>

                {/* Row 3: Target Player ID & Zone (Left) + Customer Contact (Right) */}
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-[var(--border)]/30 text-[9.5px] font-mono">
                  {/* Target Player ID & Server */}
                  <div className="flex items-center gap-1 text-[var(--foreground)] shrink-0">
                    {o.playerId && (
                      <div className="flex items-center gap-0.5">
                        <span className="text-[var(--muted)] text-[9px]">ID:</span>
                        <span className="font-semibold text-[9.5px]">{o.playerId}</span>
                        <CopyButton
                          text={o.playerId}
                          variant="icon"
                          iconSize={8.5}
                          className="p-0.5 text-[var(--muted)] hover:text-[var(--accent)]"
                          title="Copy Player ID"
                          copiedLabel="Copied!"
                        />
                      </div>
                    )}
                    {o.zoneId && (
                      <div className="flex items-center gap-0.5">
                        <span className="text-[var(--muted)] text-[9px]">({o.zoneId})</span>
                        <CopyButton
                          text={o.zoneId}
                          variant="icon"
                          iconSize={8.5}
                          className="p-0.5 text-[var(--muted)] hover:text-[var(--accent)]"
                          title="Copy Server / Zone"
                          copiedLabel="Copied!"
                        />
                      </div>
                    )}
                  </div>

                  {/* Customer Email */}
                  {o.email && (
                    <div className="flex items-center gap-0.5 text-[var(--muted)] truncate min-w-0">
                      <span className="truncate">{o.email}</span>
                      <CopyButton
                        text={o.email}
                        variant="icon"
                        iconSize={8.5}
                        className="p-0.5 text-[var(--muted)] hover:text-[var(--accent)] shrink-0"
                        title={ADMIN_ACTIONS.COPY_GMAIL}
                        copiedLabel="Copied!"
                      />
                    </div>
                  )}
                </div>

                {/* Row 4: Timestamp + Status Dropdown + Details Link */}
                <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-[var(--border)]/40">
                  <div className="flex items-center gap-1 text-[9px] text-[var(--muted)] font-mono">
                    <Clock size={9} className="shrink-0" />
                    <span>
                      {formatDate(o.createdAt)} {formatTime(o.createdAt)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <StatusDropdown
                      value={o.status}
                      compact
                      disabled={updating}
                      onChange={(v) => updateOrderStatus(o.orderId, v)}
                    />

                    {/* Details Link - ONLY this opens the bottom sheet drawer */}
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(o)}
                      className="px-2 py-0.5 rounded-lg bg-[var(--accent)]/10 hover:bg-[var(--accent)]/20 text-[var(--accent)] text-[11px] font-semibold flex items-center gap-0.5 transition-all cursor-pointer border border-[var(--accent)]/20 active:scale-95 shrink-0"
                    >
                      <span>Details</span>
                      <ChevronRight size={11} />
                    </button>
                  </div>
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
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-semibold text-[var(--muted)]/80 uppercase tracking-widest block">
                  Player Target
                </span>
                {selectedOrder.playerId && selectedOrder.zoneId && (
                  <CopyButton
                    text={`${selectedOrder.playerId} ${selectedOrder.zoneId}`}
                    label="Copy Both"
                    copiedLabel="Copied Both!"
                    variant="badge"
                    iconSize={10}
                    className="text-[10px] font-semibold text-[var(--accent)] bg-[var(--accent)]/10 hover:bg-[var(--accent)]/20 px-2 py-0.5 rounded-md border border-[var(--accent)]/20 transition-all cursor-pointer"
                    title="Copy both Player ID & Server / Zone"
                  />
                )}
              </div>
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
                  <div className="flex items-center gap-1.5 font-mono text-xs font-medium text-[var(--foreground)]">
                    <span>{selectedOrder.zoneId || "GLOBAL"}</span>
                    {selectedOrder.zoneId && (
                      <CopyButton text={selectedOrder.zoneId} variant="icon" iconSize={10} title="Copy Server / Zone" />
                    )}
                  </div>
                </div>
                {selectedOrder.playerId && selectedOrder.zoneId && (
                  <div className="flex items-center justify-between py-1 border-b border-[var(--border)]/40 text-xs bg-[var(--accent)]/5 px-1.5 -mx-1.5 rounded-lg">
                    <span className="text-[11px] font-semibold text-[var(--accent)]">ID + Server (Both)</span>
                    <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-[var(--foreground)]">
                      <span>{selectedOrder.playerId} ({selectedOrder.zoneId})</span>
                      <CopyButton
                        text={`${selectedOrder.playerId} ${selectedOrder.zoneId}`}
                        variant="icon"
                        iconSize={10}
                        title="Copy both Player ID & Server / Zone"
                      />
                    </div>
                  </div>
                )}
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

      {/* ================= FILTER ORDERS BOTTOM SHEET / DRAWER ================= */}
      <AdminDrawer
        isOpen={showFilters}
        onClose={() => setShowFilters(false)}
        title="Filter Orders"
        subtitle={
          hasActiveFilter ? (
            <span className="inline-flex items-center gap-1.5 text-[10px] text-[var(--accent)] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
              {activeFilterCount} active {activeFilterCount === 1 ? "filter" : "filters"}
            </span>
          ) : (
            <span className="text-[10px] text-[var(--muted)]">Refine orders by status, game, or date</span>
          )
        }
        footer={
          <div className="flex items-center justify-between gap-2.5">
            {hasActiveFilter ? (
              <button
                type="button"
                onClick={() => {
                  setFilters({ status: "", gameSlug: "", from: "", to: "" });
                  setPage(1);
                }}
                className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-rose-500/25 bg-rose-500/10 text-rose-400 text-xs font-semibold hover:bg-rose-500/20 active:scale-95 transition-all cursor-pointer"
              >
                <RotateCcw size={12} />
                <span>Reset</span>
              </button>
            ) : (
              <span className="text-[11px] text-[var(--muted)] italic pl-1">
                No active filters
              </span>
            )}

            <button
              type="button"
              onClick={() => setShowFilters(false)}
              className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white text-xs font-bold hover:bg-[var(--accent-hover)] active:scale-[0.98] transition-all shadow-md cursor-pointer"
            >
              <span>Apply Filters</span>
              {hasActiveFilter && (
                <span className="px-1.5 py-0.2 rounded-full bg-white/25 text-[10px] font-mono">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          {/* 1. Status Filter */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] flex items-center gap-1.5">
                <Activity size={13} className="text-[var(--accent)]" />
                <span>Order Status</span>
              </label>
              {filters.status && (
                <button
                  type="button"
                  onClick={() => {
                    setPage(1);
                    setFilters((prev) => ({ ...prev, status: "" }));
                  }}
                  className="text-[10px] font-medium text-[var(--muted)] hover:text-rose-400 transition-colors cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {[
                { id: "", label: "All Orders", dot: null, badge: "bg-[var(--foreground)]/10 text-[var(--foreground)]" },
                { id: "pending", label: "Pending", dot: "bg-amber-400", badge: "bg-amber-500/15 border-amber-500/40 text-amber-400" },
                { id: "success", label: "Success", dot: "bg-emerald-400", badge: "bg-emerald-500/15 border-emerald-500/40 text-emerald-400" },
                { id: "failed", label: "Failed", dot: "bg-rose-400", badge: "bg-rose-500/15 border-rose-500/40 text-rose-400" },
                { id: "refund", label: "Refund", dot: "bg-purple-400", badge: "bg-purple-500/15 border-purple-500/40 text-purple-400" },
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    setPage(1);
                    setFilters((prev) => ({ ...prev, status: st.id }));
                  }}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    filters.status === st.id
                      ? `${st.badge} border-current shadow-xs font-bold ring-1 ring-current/20`
                      : "border-[var(--border)] bg-[var(--background)]/70 text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5"
                  }`}
                >
                  {st.dot && <span className={`w-2 h-2 rounded-full ${st.dot} shrink-0`} />}
                  <span className="truncate">{st.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Game Slug Filter */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] flex items-center gap-1.5">
                <Gamepad2 size={13} className="text-[var(--accent)]" />
                <span>Game / Service</span>
              </label>
              {filters.gameSlug && (
                <button
                  type="button"
                  onClick={() => {
                    setPage(1);
                    setFilters((prev) => ({ ...prev, gameSlug: "" }));
                  }}
                  className="text-[10px] font-medium text-[var(--muted)] hover:text-rose-400 transition-colors cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="relative">
              <Gamepad2 size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)] pointer-events-none" />
              <input
                type="text"
                placeholder="e.g. mlbb, bgmi, freefire..."
                value={filters.gameSlug}
                onChange={(e) => {
                  setPage(1);
                  setFilters((prev) => ({ ...prev, gameSlug: e.target.value.toLowerCase() }));
                }}
                className="w-full pl-9 pr-8 py-2.5 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] font-mono transition-all placeholder:text-[var(--muted)]/50"
              />
              {filters.gameSlug && (
                <button
                  type="button"
                  onClick={() => {
                    setPage(1);
                    setFilters((prev) => ({ ...prev, gameSlug: "" }));
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--muted)] hover:text-[var(--foreground)] cursor-pointer"
                >
                  <X size={12} />
                </button>
              )}
            </div>
            <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
              <span className="text-[10px] text-[var(--muted)] mr-0.5 font-medium">Quick Select:</span>
              {["mlbb", "bgmi", "freefire", "genshin"].map((slug) => (
                <button
                  key={slug}
                  type="button"
                  onClick={() => {
                    setPage(1);
                    setFilters((prev) => ({ ...prev, gameSlug: prev.gameSlug === slug ? "" : slug }));
                  }}
                  className={`text-[10px] font-mono px-2 py-0.5 rounded-lg border transition-all cursor-pointer ${
                    filters.gameSlug === slug
                      ? "bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--accent)] font-bold shadow-xs"
                      : "border-[var(--border)] bg-[var(--background)]/40 text-[var(--muted)] hover:text-[var(--foreground)]"
                  }`}
                >
                  {slug.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Date Range Filter */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)] flex items-center gap-1.5">
                <Calendar size={13} className="text-[var(--accent)]" />
                <span>Date Range</span>
              </label>
              {(filters.from || filters.to) && (
                <button
                  type="button"
                  onClick={() => {
                    setPage(1);
                    setFilters((prev) => ({ ...prev, from: "", to: "" }));
                  }}
                  className="text-[10px] font-medium text-[var(--muted)] hover:text-rose-400 transition-colors cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Quick date shortcuts */}
            <div className="grid grid-cols-4 gap-1.5">
              {[
                {
                  label: "Today",
                  apply: () => {
                    const d = new Date().toISOString().split("T")[0];
                    setFilters((prev) => ({ ...prev, from: d, to: d }));
                  },
                },
                {
                  label: "Yesterday",
                  apply: () => {
                    const y = new Date(Date.now() - 86400000).toISOString().split("T")[0];
                    setFilters((prev) => ({ ...prev, from: y, to: y }));
                  },
                },
                {
                  label: "7 Days",
                  apply: () => {
                    const f = new Date(Date.now() - 7 * 86400000).toISOString().split("T")[0];
                    const t = new Date().toISOString().split("T")[0];
                    setFilters((prev) => ({ ...prev, from: f, to: t }));
                  },
                },
                {
                  label: "30 Days",
                  apply: () => {
                    const f = new Date(Date.now() - 30 * 86400000).toISOString().split("T")[0];
                    const t = new Date().toISOString().split("T")[0];
                    setFilters((prev) => ({ ...prev, from: f, to: t }));
                  },
                },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setPage(1);
                    p.apply();
                  }}
                  className="py-1.5 text-[10px] font-semibold rounded-lg border border-[var(--border)] bg-[var(--background)]/60 text-[var(--muted)] hover:text-[var(--foreground)] hover:border-[var(--accent)]/50 transition-all text-center cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Custom from and to date pickers */}
            <div className="grid grid-cols-2 gap-2 pt-0.5">
              <div className="space-y-1">
                <span className="text-[9px] uppercase font-bold text-[var(--muted)] block">From Date</span>
                <input
                  type="date"
                  value={filters.from}
                  onChange={(e) => {
                    setPage(1);
                    setFilters((prev) => ({ ...prev, from: e.target.value }));
                  }}
                  className="w-full px-2.5 py-2 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] [color-scheme:dark]"
                />
              </div>
              <div className="space-y-1">
                <span className="text-[9px] uppercase font-bold text-[var(--muted)] block">To Date</span>
                <input
                  type="date"
                  value={filters.to}
                  onChange={(e) => {
                    setPage(1);
                    setFilters((prev) => ({ ...prev, to: e.target.value }));
                  }}
                  className="w-full px-2.5 py-2 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] [color-scheme:dark]"
                />
              </div>
            </div>
          </div>
        </div>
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
