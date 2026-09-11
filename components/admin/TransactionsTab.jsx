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
    }, 400);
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
      class: "bg-emerald-500/10 text-emerald-500",
      icon: <CheckCircle2 size={11} />,
    },
    failed: {
      label: "Failed",
      class: "bg-rose-500/10 text-rose-500",
      icon: <XCircle size={11} />,
    },
    pending: {
      label: "Pending",
      class: "bg-amber-500/10 text-amber-500",
      icon: <Clock size={11} />,
    },
  };

  return (
    <div className="space-y-4 pb-8">
      {/* ================= HEADER ================= */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-bold tracking-tight text-[var(--foreground)]">Transactions</h2>
          <span className="text-xs text-[var(--muted)]">({pagination.total})</span>
        </div>
        <button
          onClick={fetchTransactionsList}
          className="p-1.5 rounded-lg border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
          title="Refresh transactions"
        >
          <RefreshCcw size={13} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {/* ================= SEARCH ================= */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={13} />
        <input
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
          placeholder="Search Order ID, Email, Payment Method..."
          className="w-full pl-9 pr-3 py-2 rounded-lg bg-[var(--card)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] placeholder:text-[var(--muted)]/50"
        />
      </div>

      {/* ================= CONTENT ================= */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-2">
          <Loader2 className="animate-spin text-[var(--accent)]" size={24} />
          <p className="text-xs text-[var(--muted)]">Loading transactions...</p>
        </div>
      ) : (
        <>
          {/* DESKTOP TABLE */}
          <div className="hidden lg:block rounded-xl overflow-hidden border border-[var(--border)]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--background)] border-b border-[var(--border)]">
                <tr className="text-[var(--muted)]">
                  <th className="px-4 py-3 font-medium">Time</th>
                  <th className="px-4 py-3 font-medium">Order ID</th>
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Game</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Method</th>
                  <th className="px-4 py-3 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] bg-[var(--card)]">
                {transactions.map((t) => {
                  const meta = statusMeta[t.status] || statusMeta.pending;
                  return (
                    <tr
                      key={t._id}
                      onClick={() => setSelectedTx(t)}
                      className="hover:bg-[var(--foreground)]/[0.01] transition-colors cursor-pointer"
                    >
                      <td className="px-4 py-3">
                        <p className="text-[var(--foreground)]">{new Date(t.createdAt).toLocaleDateString("en-IN")}</p>
                        <p className="text-[10px] text-[var(--muted)]">{new Date(t.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-mono text-[10px] text-[var(--accent)] uppercase">{t.orderId}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col max-w-[160px]">
                          <span className="truncate text-[var(--foreground)] font-medium">{t.email || "Guest"}</span>
                          <span className="text-[10px] text-[var(--muted)] font-mono truncate">{t.playerId || "—"}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-1.5 font-medium uppercase text-[var(--foreground)]">
                          <Gamepad2 size={12} className="text-[var(--accent)]" />
                          {t.gameSlug}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium ${meta.class}`}>
                          {meta.icon}
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-[10px] text-[var(--muted)] bg-[var(--foreground)]/5 border border-[var(--border)] px-2 py-0.5 rounded uppercase">
                          {t.paymentMethod || "N/A"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="text-xs font-semibold text-emerald-500 font-mono">
                          {formatPrice(t.price)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* MOBILE LIST */}
          <div className="lg:hidden space-y-2">
            {transactions.map((t) => {
              const meta = statusMeta[t.status] || statusMeta.pending;
              return (
                <div
                  key={t._id}
                  onClick={() => setSelectedTx(t)}
                  className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--card)] space-y-2.5 cursor-pointer hover:border-[var(--accent)]/20 transition-all"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-medium ${meta.class}`}>
                          {meta.icon} {meta.label}
                        </span>
                        <span className="text-[10px] text-[var(--muted)] uppercase">{t.paymentMethod}</span>
                      </div>
                      <p className="text-xs font-medium text-[var(--foreground)] uppercase truncate">{t.gameSlug}</p>
                      <p className="text-[10px] text-[var(--muted)] truncate">{t.email || "Guest"}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs font-semibold text-emerald-500 font-mono block">{formatPrice(t.price)}</span>
                      <span className="text-[10px] text-[var(--muted)]">{new Date(t.createdAt).toLocaleDateString("en-IN")}</span>
                    </div>
                  </div>

                  <div className="text-[10px] font-mono text-[var(--muted)] border-t border-[var(--border)] pt-2 flex justify-between items-center">
                    <span className="uppercase">{t.orderId}</span>
                    <span className="text-[var(--accent)]">View &rarr;</span>
                  </div>
                </div>
              );
            })}
          </div>

          {!transactions.length && (
            <div className="py-16 text-center border border-dashed border-[var(--border)] rounded-xl">
              <Hash className="mx-auto text-[var(--muted)]/30 mb-2" size={32} />
              <p className="text-xs text-[var(--muted)]">No transactions found.</p>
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

      {/* ================= DETAIL DRAWER ================= */}
      {selectedTx && (
        <div className="fixed inset-0 z-[1100] flex justify-end">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSelectedTx(null)} />
          <div className="relative w-full max-w-sm bg-[var(--card)] border-l border-[var(--border)] shadow-2xl flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
              <div>
                <p className="text-[10px] font-mono text-[var(--accent)]">#{selectedTx.orderId}</p>
                <h3 className="text-sm font-semibold text-[var(--foreground)]">Transaction Summary</h3>
              </div>
              <button
                onClick={() => setSelectedTx(null)}
                className="p-1.5 rounded-lg hover:bg-[var(--foreground)]/5 text-[var(--muted)] transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div className="p-3 rounded-lg bg-[var(--background)] border border-[var(--border)] flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-[var(--muted)]">Amount</p>
                  <p className="text-base font-semibold text-emerald-500 font-mono">{formatPrice(selectedTx.price)}</p>
                </div>
                {(() => {
                  const meta = statusMeta[selectedTx.status] || statusMeta.pending;
                  return (
                    <span className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-medium ${meta.class}`}>
                      {meta.icon}
                      {meta.label}
                    </span>
                  );
                })()}
              </div>

              <div className="space-y-3 pt-1">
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
    </div>
  );
}
