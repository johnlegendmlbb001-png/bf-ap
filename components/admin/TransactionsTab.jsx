"use client";

import { useState, useEffect } from "react";
import {
  Search,
  RefreshCcw,
  Gamepad2,
  X,
  Loader2,
  Hash,
  CheckCircle2,
  XCircle,
  Clock
} from "lucide-react";
import { formatPrice } from "@/utils/currency";
import apiClient from "@/utils/apiClient";
import CopyButton from "@/components/UI/CopyButton";

export default function TransactionsTab() {
  const [transactions, setTransactions] = useState([]);
  const [selectedTx, setSelectedTx] = useState(null);
  const [loading, setLoading] = useState(true);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    totalPages: 1,
  });

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 350);
    return () => clearTimeout(handler);
  }, [search]);

  useEffect(() => {
    fetchTransactionsList();
  }, [page, debouncedSearch]);

  const fetchTransactionsList = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get(
        `/api/admin/transactions/data?page=${page}&limit=20&search=${debouncedSearch}`
      );
      const data = res.data;
      setTransactions(data?.data || []);
      setPagination(
        data?.pagination || {
          total: 0,
          page: 1,
          totalPages: 1,
        }
      );
    } catch (err) {
      console.error("Transaction fetch failed", err);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  const statusMeta = {
    success: {
      label: "Success",
      class: "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20",
      icon: <CheckCircle2 size={10} />,
    },
    failed: {
      label: "Failed",
      class: "bg-rose-500/10 text-rose-500 border border-rose-500/20",
      icon: <XCircle size={10} />,
    },
    pending: {
      label: "Pending",
      class: "bg-amber-500/10 text-amber-500 border border-amber-500/20",
      icon: <Clock size={10} />,
    },
  };

  return (
    <div className="space-y-2.5 pb-6 max-w-7xl mx-auto">
      {/* ================= HEADER ================= */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <h2 className="text-sm font-bold tracking-tight text-[var(--foreground)]">Transactions</h2>
          <span className="text-[11px] font-mono text-[var(--muted)]">({pagination.total})</span>
        </div>
        <button
          onClick={fetchTransactionsList}
          disabled={loading}
          className="p-1.5 rounded-lg border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5 transition-all disabled:opacity-50"
          title="Refresh transactions"
        >
          <RefreshCcw size={12} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {/* ================= SEARCH ================= */}
      <div className="relative max-w-sm">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={12} />
        <input
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
          placeholder="Search Order ID, Email, Method..."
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

      {/* ================= CONTENT ================= */}
      {loading ? (
        <div className="py-14 flex flex-col items-center justify-center gap-1.5">
          <Loader2 className="animate-spin text-[var(--accent)]" size={20} />
          <p className="text-[11px] text-[var(--muted)]">Loading transactions...</p>
        </div>
      ) : (
        <>
          {/* COMPACT DESKTOP TABLE */}
          <div className="hidden lg:block rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--card)] shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--background)]/80 border-b border-[var(--border)] text-[9px] uppercase font-bold tracking-wider text-[var(--muted)]">
                <tr>
                  <th className="px-3 py-2 font-semibold">Time</th>
                  <th className="px-3 py-2 font-semibold">Order ID</th>
                  <th className="px-3 py-2 font-semibold">User (Gmail)</th>
                  <th className="px-3 py-2 font-semibold">Game</th>
                  <th className="px-3 py-2 font-semibold">Status</th>
                  <th className="px-3 py-2 font-semibold">Method</th>
                  <th className="px-3 py-2 font-semibold text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {transactions.map((t) => {
                  const meta = statusMeta[t.status] || statusMeta.pending;
                  return (
                    <tr
                      key={t._id}
                      onClick={() => setSelectedTx(t)}
                      className="hover:bg-[var(--foreground)]/[0.015] transition-colors cursor-pointer"
                    >
                      {/* TIME */}
                      <td className="px-3 py-2 whitespace-nowrap">
                        <p className="text-[11px] font-mono text-[var(--foreground)]">
                          {new Date(t.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                        </p>
                        <p className="text-[9px] text-[var(--muted)] font-mono">
                          {new Date(t.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })}
                        </p>
                      </td>

                      {/* ORDER ID */}
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          <span className="font-mono text-[10px] text-[var(--accent)] font-semibold uppercase">
                            {t.orderId}
                          </span>
                          <CopyButton
                            text={t.orderId}
                            variant="icon"
                            iconSize={9}
                            className="p-0.5 text-[var(--muted)] hover:text-[var(--accent)]"
                            title="Copy Order ID"
                          />
                        </div>
                      </td>

                      {/* USER / GMAIL */}
                      <td className="px-3 py-2 max-w-[190px]">
                        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          <span className="truncate text-[11px] text-[var(--foreground)] font-medium font-mono" title={t.email || "Guest"}>
                            {t.email || "Guest"}
                          </span>
                          {t.email && (
                            <CopyButton
                              text={t.email}
                              variant="icon"
                              iconSize={9}
                              className="p-0.5 text-[var(--muted)] hover:text-[var(--accent)]"
                              title="Copy Gmail"
                              copiedLabel="Copied!"
                            />
                          )}
                        </div>
                        {t.playerId && (
                          <span className="text-[9px] text-[var(--muted)] font-mono block truncate">
                            ID: {t.playerId}
                          </span>
                        )}
                      </td>

                      {/* GAME */}
                      <td className="px-3 py-2">
                        <span className="flex items-center gap-1 text-[11px] font-medium uppercase text-[var(--foreground)]">
                          <Gamepad2 size={11} className="text-[var(--accent)] shrink-0" />
                          <span className="truncate max-w-[110px]">{t.gameSlug}</span>
                        </span>
                      </td>

                      {/* STATUS */}
                      <td className="px-3 py-2">
                        <span className={`inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[9px] font-semibold ${meta.class}`}>
                          {meta.icon}
                          <span>{meta.label}</span>
                        </span>
                      </td>

                      {/* METHOD */}
                      <td className="px-3 py-2">
                        <span className="text-[9px] text-[var(--muted)] bg-[var(--foreground)]/5 border border-[var(--border)] px-1.5 py-0.2 rounded uppercase font-mono">
                          {t.paymentMethod || "N/A"}
                        </span>
                      </td>

                      {/* AMOUNT */}
                      <td className="px-3 py-2 text-right">
                        <span className="text-xs font-bold text-emerald-500 font-mono">
                          {formatPrice(t.price)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* COMPACT MOBILE LIST */}
          <div className="lg:hidden space-y-2">
            {transactions.map((t) => {
              const meta = statusMeta[t.status] || statusMeta.pending;
              return (
                <div
                  key={t._id}
                  onClick={() => setSelectedTx(t)}
                  className="p-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] space-y-1.5 cursor-pointer hover:border-[var(--accent)]/30 transition-all shadow-xs"
                >
                  <div className="flex justify-between items-start gap-1.5">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1 mb-1 flex-wrap">
                        <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[8px] font-bold ${meta.class}`}>
                          {meta.icon} {meta.label}
                        </span>
                        <span className="text-[8px] font-bold text-[var(--muted)] bg-[var(--foreground)]/5 border border-[var(--border)] px-1 py-0.2 rounded uppercase font-mono">
                          {t.paymentMethod || "N/A"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <span className="text-[10px] font-mono text-[var(--accent)] uppercase font-semibold">
                          #{t.orderId}
                        </span>
                        <CopyButton
                          text={t.orderId}
                          variant="icon"
                          iconSize={9}
                          className="p-0.5 text-[var(--muted)] hover:text-[var(--accent)]"
                          title="Copy Order ID"
                        />
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs font-bold text-emerald-500 font-mono block">
                        {formatPrice(t.price)}
                      </span>
                    </div>
                  </div>

                  <div className="bg-[var(--background)] rounded-lg p-1.5 border border-[var(--border)]/50 space-y-0.5 text-[10px]">
                    <div className="flex items-center gap-1 font-bold uppercase text-[var(--foreground)]">
                      <Gamepad2 size={11} className="text-[var(--accent)]" />
                      <span>{t.gameSlug}</span>
                    </div>
                    <div className="flex items-center justify-between gap-1 text-[9px] text-[var(--muted)] pt-0.5 border-t border-[var(--border)]/30">
                      <div className="flex items-center gap-1 truncate" onClick={(e) => e.stopPropagation()}>
                        <span className="truncate text-[var(--foreground)]/80 font-mono">{t.email || "Guest"}</span>
                        {t.email && (
                          <CopyButton
                            text={t.email}
                            variant="icon"
                            iconSize={9}
                            className="p-0.5 text-[var(--muted)] hover:text-[var(--accent)]"
                            title="Copy Gmail"
                          />
                        )}
                      </div>
                      {t.playerId && (
                        <span className="font-mono text-[var(--foreground)] font-semibold shrink-0">
                          ID: {t.playerId}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-[9px] border-t border-[var(--border)]/40 pt-1 text-[var(--muted)]">
                    <div className="flex items-center gap-1 font-mono">
                      <Clock size={9} className="shrink-0" />
                      <span>
                        {new Date(t.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}{" "}
                        {new Date(t.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })}
                      </span>
                    </div>
                    <span className="text-[var(--accent)] font-semibold text-[9px]">Details &rarr;</span>
                  </div>
                </div>
              );
            })}
          </div>

          {!transactions.length && (
            <div className="py-12 text-center border border-dashed border-[var(--border)] rounded-xl">
              <Hash className="mx-auto text-[var(--muted)]/30 mb-1" size={24} />
              <p className="text-xs text-[var(--muted)]">No transactions found.</p>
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

      {/* ================= COMPACT DETAIL DRAWER ================= */}
      {selectedTx && (
        <div className="fixed inset-0 z-[1100] flex justify-end">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={() => setSelectedTx(null)} />
          <div className="relative w-full max-w-xs sm:max-w-sm bg-[var(--card)] border-l border-[var(--border)] shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
            <div className="flex items-center justify-between p-3.5 border-b border-[var(--border)]">
              <div>
                <p className="text-[10px] font-mono text-[var(--accent)] font-semibold">#{selectedTx.orderId}</p>
                <h3 className="text-xs font-bold text-[var(--foreground)]">Transaction Summary</h3>
              </div>
              <button
                onClick={() => setSelectedTx(null)}
                className="p-1 rounded-md hover:bg-[var(--foreground)]/5 text-[var(--muted)] transition-colors"
              >
                <X size={15} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
              <div className="p-2.5 rounded-lg bg-[var(--background)] border border-[var(--border)] flex items-center justify-between">
                <div>
                  <p className="text-[9px] text-[var(--muted)] uppercase font-semibold tracking-wider">Amount</p>
                  <p className="text-sm font-bold text-emerald-500 font-mono">{formatPrice(selectedTx.price)}</p>
                </div>
                {(() => {
                  const meta = statusMeta[selectedTx.status] || statusMeta.pending;
                  return (
                    <span className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold ${meta.class}`}>
                      {meta.icon}
                      {meta.label}
                    </span>
                  );
                })()}
              </div>

              <div className="space-y-2 pt-0.5">
                {[
                  ["Game", selectedTx.gameSlug],
                  ["Item Name", selectedTx.itemName],
                  ["Item Code", selectedTx.itemSlug],
                  ["Player ID", selectedTx.playerId],
                  ["Server/Zone", selectedTx.zoneId || "GLOBAL"],
                  ["Payment Method", selectedTx.paymentMethod],
                  ["Payment Status", selectedTx.paymentStatus],
                  ["Delivery Status", selectedTx.topupStatus],
                  ["Email", selectedTx.email || "GUEST"],
                  ["Phone", selectedTx.phone || "N/A"],
                  ["Date & Time", new Date(selectedTx.createdAt).toLocaleString("en-IN")],
                ].map(([label, val]) => (
                  <div key={label} className="flex justify-between items-baseline gap-2 pb-1.5 border-b border-[var(--border)]/60 text-xs">
                    <span className="text-[10px] text-[var(--muted)] shrink-0">{label}</span>
                    <span className="text-[11px] font-medium text-[var(--foreground)] text-right truncate">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
