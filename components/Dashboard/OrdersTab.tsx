"use client";

import { useEffect, useState } from "react";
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

export default function OrdersTab() {
  const [orders, setOrders] = useState<OrderType[]>([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const hasActiveFilters = status !== "all";
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const totalPages = Math.ceil(totalCount / limit);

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
    apiClient.post("/api/order/user", { page, limit, search: debouncedSearch, status })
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
  }, [page, debouncedSearch, limit, status]);

  /* ================= RESET PAGE ON SEARCH/FILTER ================= */
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status]);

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
      {/* MINIMAL STATS & SEARCH */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-[var(--border)]/50 pb-3 mb-2">
        <div className="flex items-center gap-2 flex-1 w-full sm:w-auto">
          <div className="relative flex-1 group">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]/50 group-focus-within:text-[var(--accent)] transition-all duration-300" size={13} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search orders..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-[var(--card)] border border-[var(--border)] focus:border-[var(--accent)] text-xs font-semibold outline-none transition-all placeholder:text-[var(--muted)]/40 text-[var(--foreground)]"
            />
          </div>
          
          <div className="flex gap-1.5 shrink-0">
            <button
              onClick={() => setShowFilters(true)}
              className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
                hasActiveFilters
                  ? "bg-[var(--accent)] text-white border-[var(--accent)] shadow-sm"
                  : "bg-[var(--card)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)]"
              }`}
              title="Filters"
            >
              <FiFilter size={12} />
              <span>Filter</span>
              {hasActiveFilters && (
                <span className="w-1.5 h-1.5 rounded-full bg-white ml-0.5" />
              )}
            </button>

            {hasActiveFilters && (
              <button
                onClick={() => setStatus("all")}
                className="px-3 py-2 rounded-xl border border-rose-500/20 text-rose-500 hover:bg-rose-500/10 text-xs font-semibold transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto px-3 py-1.5 rounded-xl bg-[var(--card)] border border-[var(--border)] shrink-0">
          <span className="text-[9px] font-black uppercase tracking-wider text-[var(--muted)]">Total Orders:</span>
          <span className="text-xs font-mono font-black text-[var(--foreground)]">{loading ? "..." : totalCount}</span>
        </div>
      </div>

      {/* FILTER DRAWER */}
      {showFilters && (
        <div className="fixed inset-0 z-[1200] flex justify-end">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowFilters(false)} />
          <div className="relative w-full max-w-xs bg-[var(--card)] border-l border-[var(--border)] shadow-2xl p-5 space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
                <span className="text-sm font-semibold text-[var(--foreground)]">Filter Orders</span>
                <button onClick={() => setShowFilters(false)} className="p-1.5 rounded-lg hover:bg-[var(--foreground)]/5 text-[var(--muted)]">
                  <FiXCircle size={15} />
                </button>
              </div>

              <div>
                <p className="text-[10px] text-[var(--muted)] font-semibold uppercase tracking-wider mb-2">Status</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { val: "all", label: "All Statuses" },
                    { val: "success", label: "Success" },
                    { val: "pending", label: "Pending" },
                    { val: "processing", label: "Processing" },
                    { val: "failed", label: "Failed" },
                    { val: "cancelled", label: "Cancelled" },
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      onClick={() => setStatus(opt.val)}
                      className={`py-2 px-2 rounded-xl text-xs font-medium text-center capitalize transition-all ${
                        status === opt.val
                          ? "bg-[var(--accent)] text-white font-semibold shadow-sm"
                          : "border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] bg-[var(--background)]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-4 border-t border-[var(--border)]">
              <button
                onClick={() => setStatus("all")}
                className="flex-1 py-2 rounded-xl border border-[var(--border)] text-xs font-medium text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
              >
                Reset
              </button>
              <button
                onClick={() => setShowFilters(false)}
                className="flex-1 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-semibold hover:brightness-110 transition-colors"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ORDERS LIST */}
      <div className="min-h-[400px] relative">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="relative overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)]/40 p-3 space-y-3">
                <div className="flex justify-between items-center border-b border-[var(--border)]/30 pb-2">
                  <div className="h-3 w-16 bg-[var(--border)] rounded animate-pulse"></div>
                  <div className="h-3 w-24 bg-[var(--border)] rounded animate-pulse"></div>
                </div>
                <div className="flex justify-between items-center">
                  <div className="space-y-2">
                    <div className="h-4 w-32 bg-[var(--border)] rounded animate-pulse"></div>
                    <div className="h-3 w-20 bg-[var(--border)] rounded animate-pulse"></div>
                  </div>
                  <div className="h-5 w-16 bg-[var(--border)] rounded animate-pulse"></div>
                </div>
              </div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-16 border border-dashed border-[var(--border)] rounded-[2rem]"
          >
            <FiLayers size={32} className="text-[var(--muted)]/20 mb-4" />
            <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--muted)]">No orders found</p>
          </motion.div>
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
