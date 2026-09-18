"use client";

import { useState, useEffect, useRef } from "react";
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
  XCircle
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

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 400);
    return () => clearTimeout(handler);
  }, [search]);

  useEffect(() => {
    fetchOrdersList();
  }, [page, debouncedSearch, filters]);

  /* ================= FETCH ORDERS LIST ================= */
  const fetchOrdersList = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page,
        limit: 20,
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
  };

  /* ================= UPDATE ORDER STATUS ================= */
  const updateOrderStatus = async (orderId, status) => {
    try {
      setUpdating(true);
      const res = await apiClient.patch("/api/admin/orders", { orderId, status });
      if (res.status !== 200 && res.status !== 201) {
        alert("Failed to update order");
        return;
      }
      fetchOrdersList();
    } finally {
      setUpdating(false);
    }
  };

  const hasActiveFilters = Boolean(search || filters.status || filters.gameSlug || filters.from || filters.to);

  return (
    <div className="space-y-4 pb-8">
      {/* ================= HEADER ================= */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-bold tracking-tight text-[var(--foreground)]">Orders</h2>
          <span className="text-xs text-[var(--muted)]">({pagination.total})</span>
        </div>
        <button
          onClick={fetchOrdersList}
          className="p-1.5 rounded-lg border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
          title="Refresh orders"
        >
          <RefreshCcw size={13} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {/* ================= SEARCH & FILTER BAR ================= */}
      <div className="flex gap-2 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={13} />
          <input
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search by Order ID, Email, Method..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[var(--card)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] placeholder:text-[var(--muted)]/50"
          />
        </div>
        <div className="flex gap-1.5 shrink-0">
          <button
            onClick={() => setShowFilters(true)}
            className={`px-3 py-2 rounded-lg border text-xs flex items-center gap-1.5 transition-colors ${
              filters.status || filters.gameSlug || filters.from || filters.to
                ? "bg-[var(--accent)] text-white border-[var(--accent)]"
                : "bg-[var(--card)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)]"
            }`}
            title="Filters"
          >
            <Filter size={12} /> Filter
          </button>

          {hasActiveFilters && (
            <button
              onClick={() => {
                setSearch("");
                setFilters({ status: "", gameSlug: "", from: "", to: "" });
              }}
              className="px-3 py-2 rounded-lg border border-rose-500/20 text-rose-500 hover:bg-rose-500/10 text-xs transition-colors"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* ================= CONTENT ================= */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-2">
          <Loader2 className="animate-spin text-[var(--accent)]" size={24} />
          <p className="text-xs text-[var(--muted)]">Loading orders...</p>
        </div>
      ) : (
        <>
          {/* DESKTOP TABLE */}
          <div className="hidden lg:block rounded-xl overflow-hidden border border-[var(--border)]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--background)] border-b border-[var(--border)]">
                <tr className="text-[var(--muted)]">
                  <th className="px-4 py-3 font-medium">Game</th>
                  <th className="px-4 py-3 font-medium">Time</th>
                  <th className="px-4 py-3 font-medium">Item Details</th>
                  <th className="px-4 py-3 font-medium">Method</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] bg-[var(--card)]">
                {orders.map((o) => (
                  <tr
                    key={o._id}
                    onClick={() => setSelectedOrder(o)}
                    className="hover:bg-[var(--foreground)]/[0.01] transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center flex-shrink-0">
                          <Gamepad2 size={13} />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-[var(--foreground)] font-medium truncate max-w-[140px] uppercase">
                            {o.gameSlug}
                          </span>
                          <span className="text-[10px] text-[var(--muted)] truncate max-w-[140px]">
                            {o.email}
                          </span>
                          <span className="text-[10px] text-[var(--accent)] font-mono">
                            ID: {o.playerId}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-[var(--foreground)]">{new Date(o.createdAt).toLocaleDateString("en-IN")}</p>
                      <p className="text-[10px] text-[var(--muted)]">{new Date(o.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })}</p>
                    </td>
                    <td className="px-4 py-3 max-w-[200px]">
                      <span className="text-[var(--foreground)] font-medium truncate block">{o.itemName}</span>
                      <span className="text-[10px] text-[var(--muted)] font-mono uppercase truncate block">{o.orderId}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-[10px] text-[var(--muted)] bg-[var(--foreground)]/5 border border-[var(--border)] px-2 py-0.5 rounded">
                        {o.paymentMethod || "N/A"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-semibold text-emerald-500 font-mono">
                        {formatPrice(o.price)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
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

          {/* MOBILE LIST */}
          <div className="lg:hidden space-y-2.5">
            {orders.map((o) => (
              <div
                key={o._id}
                onClick={() => setSelectedOrder(o)}
                className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--card)] space-y-2.5 cursor-pointer hover:border-[var(--accent)]/30 transition-all shadow-sm"
              >
                {/* Top Row: Game & Price */}
                <div className="flex justify-between items-start gap-2">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <div className="w-8 h-8 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center shrink-0">
                      <Gamepad2 size={15} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-bold text-[var(--foreground)] truncate uppercase">
                          {o.gameSlug}
                        </span>
                        <span className="text-[9px] font-bold text-[var(--muted)] bg-[var(--foreground)]/5 border border-[var(--border)] px-1.5 py-0.5 rounded uppercase">
                          {o.paymentMethod || "N/A"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 mt-0.5" onClick={(e) => e.stopPropagation()}>
                        <span className="text-[10px] font-mono text-[var(--accent)] uppercase font-semibold">
                          #{o.orderId}
                        </span>
                        <CopyButton text={o.orderId} variant="icon" iconSize={10} className="p-0.5 text-[var(--muted)] hover:text-[var(--accent)]" title="Copy Order ID" />
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-sm font-bold text-emerald-500 font-mono block">
                      {formatPrice(o.price)}
                    </span>
                  </div>
                </div>

                {/* Middle Row: Item & Player Details */}
                <div className="bg-[var(--background)]/70 rounded-lg p-2.5 border border-[var(--border)]/40 space-y-1.5 text-[11px]">
                  <div className="flex justify-between items-center gap-2">
                    <span className="font-semibold text-[var(--foreground)] truncate">
                      {o.itemName}
                    </span>
                    {o.playerName && (
                      <span className="text-[10px] text-[var(--muted)] font-medium truncate">
                        {o.playerName}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between gap-2 text-[10px] text-[var(--muted)] pt-1 border-t border-[var(--border)]/30 flex-wrap">
                    <div className="flex items-center gap-1 min-w-0">
                      <span className="truncate max-w-[150px] text-[var(--foreground)]/80">{o.email}</span>
                    </div>
                    <div className="flex items-center gap-1 font-mono shrink-0" onClick={(e) => e.stopPropagation()}>
                      <span className="text-[var(--foreground)] font-semibold">ID: {o.playerId}</span>
                      {o.zoneId && <span className="text-[var(--muted)]">({o.zoneId})</span>}
                      <CopyButton text={o.playerId} variant="icon" iconSize={10} className="p-0.5 text-[var(--muted)]" title="Copy Player ID" />
                    </div>
                  </div>
                </div>

                {/* Bottom Row: Timestamp & Status Dropdown */}
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-[var(--border)]/40" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center gap-1 text-[10px] text-[var(--muted)] font-mono">
                    <Clock size={10} className="shrink-0" />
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
            <div className="py-16 text-center border border-dashed border-[var(--border)] rounded-xl">
              <ShoppingBag className="mx-auto text-[var(--muted)]/30 mb-2" size={32} />
              <p className="text-xs text-[var(--muted)]">No orders found.</p>
            </div>
          )}

          {/* ================= PAGINATION ================= */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between pt-3 border-t border-[var(--border)]">
              <p className="text-xs text-[var(--muted)]">
                Page {pagination.page} of {pagination.totalPages}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-30 transition-colors"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  disabled={page === pagination.totalPages}
                  className="px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-30 transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* ================= ORDER DETAIL DRAWER ================= */}
      {selectedOrder && (
        <div className="fixed inset-0 z-[1100] flex justify-end">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSelectedOrder(null)} />
          <div className="relative w-full max-w-sm bg-[var(--card)] border-l border-[var(--border)] shadow-2xl flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
              <div>
                <p className="text-[10px] font-mono text-[var(--accent)]">#{selectedOrder.orderId}</p>
                <h3 className="text-sm font-semibold text-[var(--foreground)]">Order Details</h3>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 rounded-lg hover:bg-[var(--foreground)]/5 text-[var(--muted)] transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div className="p-3 rounded-lg bg-[var(--background)] border border-[var(--border)] flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-[var(--muted)]">Amount</p>
                  <p className="text-base font-semibold text-emerald-500 font-mono">{formatPrice(selectedOrder.price)}</p>
                </div>
                <StatusDropdown
                  value={selectedOrder.status}
                  onChange={(v) => {
                    updateOrderStatus(selectedOrder.orderId, v);
                    setSelectedOrder(null);
                  }}
                />
              </div>

              <div className="space-y-3 pt-1">
                {[
                  ["Game", selectedOrder.gameSlug],
                  ["Item Name", selectedOrder.itemName],
                  ["Player Name", selectedOrder.playerName || "N/A"],
                  ["Player ID", selectedOrder.playerId],
                  ["Server/Zone", selectedOrder.zoneId || "GLOBAL"],
                  ["Payment Method", selectedOrder.paymentMethod],
                  ["Payment Status", selectedOrder.paymentStatus],
                  ["Email", selectedOrder.email || "GUEST"],
                  ["Phone", selectedOrder.phone || "N/A"],
                  ["Date & Time", new Date(selectedOrder.createdAt).toLocaleString("en-IN")],
                ].map(([label, val]) => (
                  <div key={label} className="flex justify-between items-baseline gap-2 pb-2 border-b border-[var(--border)]">
                    <span className="text-[10px] text-[var(--muted)] shrink-0">{label}</span>
                    <span className="text-xs font-medium text-[var(--foreground)] text-right truncate">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= FILTER PANEL ================= */}
      {showFilters && (
        <div className="fixed inset-0 z-[1200] flex justify-end">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowFilters(false)} />
          <div className="relative w-full max-w-xs bg-[var(--card)] border-l border-[var(--border)] shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[var(--foreground)]">Filter Orders</span>
              <button onClick={() => setShowFilters(false)} className="p-1.5 rounded-lg hover:bg-[var(--foreground)]/5 text-[var(--muted)]">
                <X size={15} />
              </button>
            </div>

            <div>
              <p className="text-[10px] text-[var(--muted)] mb-1">Game</p>
              <input
                placeholder="e.g. mlbb, bgmi..."
                value={filters.gameSlug}
                onChange={(e) => {
                  setPage(1);
                  setFilters({ ...filters, gameSlug: e.target.value });
                }}
                className="w-full px-3 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <p className="text-[10px] text-[var(--muted)] mb-1.5">Status</p>
              <div className="grid grid-cols-2 gap-1.5">
                {["pending", "success", "failed", "refund"].map((st) => (
                  <button
                    key={st}
                    onClick={() => {
                      setPage(1);
                      setFilters({ ...filters, status: filters.status === st ? "" : st });
                    }}
                    className={`py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                      filters.status === st
                        ? "bg-[var(--accent)] text-white"
                        : "border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="text-[10px] text-[var(--muted)] mb-1">From</p>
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
                <p className="text-[10px] text-[var(--muted)] mb-1">To</p>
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

            <div className="flex gap-2 pt-3">
              <button
                onClick={() => {
                  setFilters({ status: "", gameSlug: "", from: "", to: "" });
                  setPage(1);
                }}
                className="flex-1 py-2 rounded-lg border border-[var(--border)] text-xs text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
              >
                Clear
              </button>
              <button
                onClick={() => setShowFilters(false)}
                className="flex-1 py-2 rounded-lg bg-[var(--accent)] text-white text-xs font-medium hover:brightness-110 transition-all"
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

/* ================= CUSTOM STATUS DROPDOWN ================= */
function StatusDropdown({ value, onChange, disabled, compact }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const options = [
    { value: "pending", label: "Pending", dot: "bg-amber-500", text: "text-amber-500" },
    { value: "success", label: "Success", dot: "bg-emerald-500", text: "text-emerald-500" },
    { value: "failed", label: "Failed", dot: "bg-rose-500", text: "text-rose-500" },
    { value: "refund", label: "Refund", dot: "bg-blue-500", text: "text-blue-500" },
  ];

  const current = options.find((o) => o.value === value) || options[0];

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
        className={`flex items-center justify-between gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs font-medium transition-all ${
          compact ? "min-w-[90px]" : "min-w-[100px]"
        } ${disabled ? "opacity-40 cursor-not-allowed" : "hover:border-[var(--accent)]/30"} ${
          isOpen ? "border-[var(--accent)]" : ""
        }`}
      >
        <div className="flex items-center gap-1.5">
          <span className={`w-1.5 h-1.5 rounded-full ${current.dot}`} />
          <span className={current.text}>{current.label}</span>
        </div>
        <ChevronDown size={11} className={`text-[var(--muted)] transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div className="absolute z-[1300] right-0 mt-1 w-full min-w-[110px] rounded-lg border border-[var(--border)] bg-[var(--card)] shadow-xl p-1">
          {options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => {
                onChange(opt.value);
                setIsOpen(false);
              }}
              className={`w-full flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                opt.value === value ? "bg-[var(--accent)] text-white" : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5"
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${opt.value === value ? "bg-white" : opt.dot}`} />
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
