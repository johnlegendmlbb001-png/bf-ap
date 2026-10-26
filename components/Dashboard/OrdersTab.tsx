"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiSearch,
  FiChevronLeft,
  FiChevronRight,
  FiTerminal,
  FiActivity,
  FiLayers,
  FiFilter,
  FiXCircle,
} from "react-icons/fi";
import OrderItem, { OrderType } from "./OrderItem";
import apiClient from "@/utils/apiClient";
import { Skeleton } from "@/components/UI/Skeleton";
import EmptyState from "@/components/UI/EmptyState";

export default function OrdersTab() {
  const [orders, setOrders] = useState<OrderType[]>([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [paymentMethod, setPaymentMethod] = useState("all");
  const [dateRange, setDateRange] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [showFilters, setShowFilters] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Lock body scroll when filters bottom sheet is open
  useEffect(() => {
    if (showFilters) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [showFilters]);

  const activeFiltersCount =
    (status !== "all" ? 1 : 0) +
    (paymentMethod !== "all" ? 1 : 0) +
    (dateRange !== "all" ? 1 : 0) +
    (sortBy !== "newest" ? 1 : 0);
  const hasActiveFilters = activeFiltersCount > 0;

  const totalPages = Math.ceil(totalCount / limit);

  const resetFilters = () => {
    setStatus("all");
    setPaymentMethod("all");
    setDateRange("all");
    setSortBy("newest");
    setShowFilters(false);
  };

  /* ================= LOAD ORDERS ================= */
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);
    return () => clearTimeout(handler);
  }, [search]);

  /* ================= LOAD ORDERS ================= */
  useEffect(() => {
    setLoading(true);
    apiClient.post("/api/order/user", {
      page,
      limit,
      search: debouncedSearch,
      status,
      paymentMethod,
      dateRange,
      sortBy,
    })
      .then((res) => {
        const data = res.data;
        if (!data.success) return;

        setOrders(data.orders || []);
        setTotalCount(data.totalCount || 0);
      })
      .catch((err) => {
        console.error("Failed to load orders", err);
      })
      .finally(() => setLoading(false));
  }, [page, debouncedSearch, limit, status, paymentMethod, dateRange, sortBy]);

  /* ================= RESET PAGE ON SEARCH/FILTER ================= */
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status, paymentMethod, dateRange, sortBy]);

  /* ================= PAGE RANGE ================= */
  const getPageNumbers = () => {
    const pages: number[] = [];
    const start = Math.max(1, page - 1);
    const end = Math.min(totalPages, page + 1);
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div className="space-y-4">
      {/* SEARCH AND QUICK FILTER CONTROLS */}
      <div className="space-y-3 border-b border-[var(--border)]/70 pb-3 mb-2">
        {/* COMBINED SEARCH AND FILTER BAR */}
        <div className="relative flex items-center w-full rounded-2xl bg-[var(--card)]/70 backdrop-blur-sm border border-[var(--border)] focus-within:border-[var(--accent)] focus-within:ring-2 focus-within:ring-[var(--accent)]/20 transition-all shadow-xs group p-1 sm:p-1.5">
          {/* Visible Search Icon */}
          <div className="pl-3 pr-2 text-[var(--muted)] group-focus-within:text-[var(--accent)] transition-colors shrink-0 pointer-events-none flex items-center justify-center">
            <FiSearch size={15} />
          </div>

          {/* Input */}
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order ID, game name, or player ID..."
            className="flex-1 min-w-0 py-1.5 sm:py-2 px-1 bg-transparent text-xs font-semibold outline-none text-[var(--foreground)] placeholder:text-[var(--muted)]/50"
          />

          {/* Clear Search */}
          {search && (
            <button
              onClick={() => setSearch("")}
              className="px-2 py-1 text-[var(--muted)] hover:text-[var(--foreground)] text-xs font-bold transition-colors cursor-pointer mr-1"
              title="Clear search"
            >
              ✕
            </button>
          )}

          {/* Integrated Filter Trigger - Rounded Pill with Distinct Color */}
          <button
            onClick={() => setShowFilters(true)}
            className={`px-3 py-1.5 sm:px-3.5 sm:py-1.5 rounded-xl flex items-center gap-1.5 text-xs font-bold transition-all shrink-0 cursor-pointer ${
              hasActiveFilters
                ? "bg-[var(--accent)] text-white shadow-xs border border-[var(--accent)]"
                : "bg-[var(--accent)]/15 text-[var(--accent)] border border-[var(--accent)]/30 hover:bg-[var(--accent)] hover:text-white"
            }`}
            title="Filter Orders"
            aria-label="Filter Orders"
          >
            <FiFilter size={13} className="shrink-0" />
            <span className="text-[11px] sm:text-xs"></span>
            {hasActiveFilters && (
              <span className="w-4 h-4 rounded-full bg-white text-[var(--accent)] text-[9.5px] font-mono font-extrabold flex items-center justify-center">
                {activeFiltersCount}
              </span>
            )}
          </button>
        </div>

        {/* QUICK STATUS PILLS (Compact & Scrollable) */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 px-0.5">
          {[
            { val: "all", label: "All", count: totalCount },
            { val: "success", label: "Success" },
            { val: "pending", label: "Pending" },
            { val: "processing", label: "Processing" },
            { val: "failed", label: "Failed" },
          ].map((pill) => {
            const active = status === pill.val;
            return (
              <button
                key={pill.val}
                onClick={() => setStatus(pill.val)}
                className={`px-2.5 py-1 sm:px-3 sm:py-1 rounded-xl text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-all shrink-0 flex items-center gap-1.5 active:scale-95 cursor-pointer ${
                  active
                    ? "bg-[var(--accent)] text-white shadow-xs"
                    : "bg-[var(--card)]/70 hover:bg-[var(--card)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)]"
                }`}
              >
                <span>{pill.label}</span>
                {pill.count !== undefined && (
                  <span className={`text-[9.5px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                    active ? "bg-white/20 text-white" : "bg-[var(--foreground)]/10 text-[var(--muted)]"
                  }`}>
                    {loading ? "..." : pill.count}
                  </span>
                )}
              </button>
            );
          })}

          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="px-2.5 py-1 text-[11px] font-bold text-rose-500 hover:text-rose-600 transition-colors shrink-0"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* FILTER BOTTOM SHEET (PORTALED TO ROOT TO PREVENT ANY OVERLAPPING) */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {showFilters && (
              <div className="fixed inset-0 z-[9999] flex flex-col justify-end">
                {/* Backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/60 backdrop-blur-sm"
                  onClick={() => setShowFilters(false)}
                />

                {/* Bottom Sheet Container */}
                <motion.div
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "100%" }}
                  transition={{ type: "spring", damping: 28, stiffness: 320 }}
                  className="relative z-10 w-full max-w-lg mx-auto bg-[var(--card)] border-t border-x border-[var(--border)] rounded-t-[1.75rem] shadow-2xl flex flex-col max-h-[85vh] overflow-hidden"
                >
                  {/* Drag Pill Handle */}
                  <div
                    className="pt-3 pb-1 flex justify-center cursor-pointer select-none"
                    onClick={() => setShowFilters(false)}
                  >
                    <div className="w-10 h-1 rounded-full bg-[var(--muted)]/30 hover:bg-[var(--muted)]/50 transition-colors" />
                  </div>

                  {/* Sheet Header */}
                  <div className="px-5 py-3 flex items-center justify-between border-b border-[var(--border)]/70">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[var(--foreground)]">Filter Orders</span>
                      {hasActiveFilters && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--accent)]/15 text-[var(--accent)] border border-[var(--accent)]/30">
                          {activeFiltersCount} active
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => setShowFilters(false)}
                      className="p-1 rounded-lg hover:bg-[var(--foreground)]/5 text-[var(--muted)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
                      title="Close"
                      aria-label="Close"
                    >
                      <FiXCircle size={18} />
                    </button>
                  </div>

                  {/* Sheet Content Body */}
                  <div className="p-4 sm:p-5 space-y-4 overflow-y-auto no-scrollbar flex-1">
                    {/* 1. STATUS FILTER */}
                    <div>
                      <p className="text-[10.5px] text-[var(--muted)] font-bold uppercase tracking-wider mb-2">
                        Order Status
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { val: "all", label: "All" },
                          { val: "success", label: "Success" },
                          { val: "pending", label: "Pending" },
                          { val: "processing", label: "Processing" },
                          { val: "failed", label: "Failed" },
                          { val: "cancelled", label: "Cancelled" },
                        ].map((opt) => (
                          <button
                            key={opt.val}
                            onClick={() => setStatus(opt.val)}
                            className={`py-2 px-2 rounded-xl text-xs font-semibold text-center transition-all cursor-pointer flex items-center justify-center ${
                              status === opt.val
                                ? "bg-[var(--accent)] text-white shadow-xs font-bold border border-[var(--accent)]"
                                : "border border-[var(--border)] text-[var(--foreground)]/75 hover:text-[var(--foreground)] bg-[var(--card)] hover:border-[var(--accent)]/40 hover:bg-[var(--accent)]/5"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 2. TIMEFRAME */}
                    <div>
                      <p className="text-[10.5px] text-[var(--muted)] font-bold uppercase tracking-wider mb-2">
                        Timeframe
                      </p>
                      <div className="grid grid-cols-4 gap-2">
                        {[
                          { val: "all", label: "All" },
                          { val: "today", label: "Today" },
                          { val: "7d", label: "7 Days" },
                          { val: "30d", label: "30 Days" },
                        ].map((opt) => (
                          <button
                            key={opt.val}
                            onClick={() => setDateRange(opt.val)}
                            className={`py-2 px-1.5 rounded-xl text-xs font-semibold text-center transition-all cursor-pointer flex items-center justify-center ${
                              dateRange === opt.val
                                ? "bg-[var(--accent)] text-white shadow-xs font-bold border border-[var(--accent)]"
                                : "border border-[var(--border)] text-[var(--foreground)]/75 hover:text-[var(--foreground)] bg-[var(--card)] hover:border-[var(--accent)]/40 hover:bg-[var(--accent)]/5"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 3. PAYMENT METHOD */}
                    <div>
                      <p className="text-[10.5px] text-[var(--muted)] font-bold uppercase tracking-wider mb-2">
                        Payment Method
                      </p>
                      <div className="grid grid-cols-4 gap-2">
                        {[
                          { val: "all", label: "All" },
                          { val: "upi", label: "UPI" },
                          { val: "wallet", label: "Wallet" },
                          { val: "gateway", label: "Card/Net" },
                        ].map((opt) => (
                          <button
                            key={opt.val}
                            onClick={() => setPaymentMethod(opt.val)}
                            className={`py-2 px-1.5 rounded-xl text-xs font-semibold text-center transition-all cursor-pointer flex items-center justify-center ${
                              paymentMethod === opt.val
                                ? "bg-[var(--accent)] text-white shadow-xs font-bold border border-[var(--accent)]"
                                : "border border-[var(--border)] text-[var(--foreground)]/75 hover:text-[var(--foreground)] bg-[var(--card)] hover:border-[var(--accent)]/40 hover:bg-[var(--accent)]/5"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 4. SORT BY */}
                    <div>
                      <p className="text-[10.5px] text-[var(--muted)] font-bold uppercase tracking-wider mb-2">
                        Sort Order
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { val: "newest", label: "Newest First" },
                          { val: "oldest", label: "Oldest First" },
                          { val: "price_desc", label: "Price: High → Low" },
                          { val: "price_asc", label: "Price: Low → High" },
                        ].map((opt) => (
                          <button
                            key={opt.val}
                            onClick={() => setSortBy(opt.val)}
                            className={`py-2 px-2.5 rounded-xl text-xs font-semibold text-center transition-all cursor-pointer flex items-center justify-center ${
                              sortBy === opt.val
                                ? "bg-[var(--accent)] text-white shadow-xs font-bold border border-[var(--accent)]"
                                : "border border-[var(--border)] text-[var(--foreground)]/75 hover:text-[var(--foreground)] bg-[var(--card)] hover:border-[var(--accent)]/40 hover:bg-[var(--accent)]/5"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Sheet Action Footer with Safe Mobile Bottom Clearance */}
                  <div className="p-4 sm:p-5 pb-8 sm:pb-5 border-t border-[var(--border)]/70 flex gap-3 shrink-0 bg-[var(--card)]">
                    <button
                      onClick={resetFilters}
                      className="flex-1 py-2.5 rounded-xl border border-[var(--border)] text-xs font-bold text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5 transition-all cursor-pointer"
                    >
                      Reset All
                    </button>
                    <button
                      onClick={() => setShowFilters(false)}
                      className="flex-1 py-2.5 rounded-xl bg-[var(--accent)] text-white text-xs font-bold hover:brightness-110 active:scale-[0.98] transition-all shadow-sm cursor-pointer"
                    >
                      Apply Filters {hasActiveFilters && `(${activeFiltersCount})`}
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}

      {/* ORDERS LIST */}
      <div className="min-h-[400px] relative">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="relative overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)]/40 p-3 space-y-3">
                <div className="flex justify-between items-center border-b border-[var(--border)]/30 pb-2">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <div className="flex justify-between items-center">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                  <Skeleton className="h-5 w-16" />
                </div>
              </div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <EmptyState
            icon={<FiLayers size={22} />}
            title="No orders found"
            description="You haven't placed any orders matching the current filter."
            variant="dashed"
            size="lg"
            className="rounded-[2rem]"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <AnimatePresence mode="popLayout">
              {orders.map((order, idx) => (
                <motion.div
                  key={order.orderId}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: idx * 0.03, type: "spring", stiffness: 300, damping: 30 }}
                >
                  <OrderItem order={order} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* PAGINATION */}
      {totalPages > 1 && (
        <div className="pt-6 border-t border-[var(--border)] flex justify-center items-center gap-3">
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
            className="p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] disabled:opacity-50 text-[var(--foreground)] hover:bg-[var(--accent)]/10 hover:border-[var(--accent)] transition-all group"
          >
            <FiChevronLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
          </button>

          <div className="flex items-center gap-2">
            {getPageNumbers().map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`min-w-[40px] px-3 py-2 rounded-xl text-[11px] font-bold transition-all
                  ${p === page
                    ? "bg-[var(--accent)] text-black shadow-[0_4px_10px_-2px_rgba(var(--accent-rgb),0.3)]"
                    : "bg-[var(--background)] text-[var(--muted)] hover:text-[var(--foreground)] hover:border-[var(--accent)] border border-[var(--border)]"
                  }`}
              >
                {p < 10 ? `0${p}` : p}
              </button>
            ))}
          </div>

          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] disabled:opacity-50 text-[var(--foreground)] hover:bg-[var(--accent)]/10 hover:border-[var(--accent)] transition-all group"
          >
            <FiChevronRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      )}
    </div>
  );
}
