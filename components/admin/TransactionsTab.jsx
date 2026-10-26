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
import { formatDate, formatTime, formatDateTime } from "@/utils/dateTime";
import apiClient from "@/utils/apiClient";
import CopyButton from "@/components/UI/CopyButton";
import Spinner from "@/components/UI/Spinner";
import AdminPagination from "@/components/admin/common/AdminPagination";
import AdminSearchInput from "@/components/admin/common/AdminSearchInput";
import AdminDrawer from "@/components/admin/common/AdminDrawer";
import Badge from "@/components/UI/Badge";
import EmptyState from "@/components/UI/EmptyState";
import { ADMIN_ACTIONS, ADMIN_COLUMNS } from "@/utils/strings";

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
      variant: "success",
      icon: <CheckCircle2 size={10} />,
    },
    failed: {
      label: "Failed",
      variant: "danger",
      icon: <XCircle size={10} />,
    },
    pending: {
      label: "Pending",
      variant: "warning",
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
      <AdminSearchInput
        value={search}
        onChange={(val) => {
          setPage(1);
          setSearch(val);
        }}
        placeholder="Search Order ID, Email, Method..."
      />

      {/* ================= CONTENT ================= */}
      {loading ? (
        <div className="py-14 flex flex-col items-center justify-center gap-1.5">
          <Spinner size="md" color="accent" />
          <p className="text-[11px] text-[var(--muted)]">Loading transactions...</p>
        </div>
      ) : (
        <>
          {/* COMPACT DESKTOP TABLE */}
          <div className="hidden lg:block rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--card)] shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--background)]/80 border-b border-[var(--border)] text-[9px] uppercase font-bold tracking-wider text-[var(--muted)]">
                <tr>
                  <th className="px-3 py-2 font-semibold">{ADMIN_COLUMNS.DATE_AND_TIME}</th>
                  <th className="px-3 py-2 font-semibold">{ADMIN_COLUMNS.ORDER_ID}</th>
                  <th className="px-3 py-2 font-semibold">{ADMIN_COLUMNS.USER_GMAIL}</th>
                  <th className="px-3 py-2 font-semibold">Game</th>
                  <th className="px-3 py-2 font-semibold">{ADMIN_COLUMNS.STATUS}</th>
                  <th className="px-3 py-2 font-semibold">Method</th>
                  <th className="px-3 py-2 font-semibold text-right">{ADMIN_COLUMNS.AMOUNT}</th>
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
                          {formatDate(t.createdAt)}
                        </p>
                        <p className="text-[9px] text-[var(--muted)] font-mono">
                          {formatTime(t.createdAt)}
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
                            title={ADMIN_ACTIONS.COPY_ORDER_ID}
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
                              title={ADMIN_ACTIONS.COPY_GMAIL}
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
                        <Badge variant={meta.variant} size="xs" icon={meta.icon}>
                          {meta.label}
                        </Badge>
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
                        <Badge variant={meta.variant} size="xs" icon={meta.icon}>
                          {meta.label}
                        </Badge>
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
                          title={ADMIN_ACTIONS.COPY_ORDER_ID}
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
                            title={ADMIN_ACTIONS.COPY_GMAIL}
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
                        {formatDate(t.createdAt)} {formatTime(t.createdAt)}
                      </span>
                    </div>
                    <span className="text-[var(--accent)] font-semibold text-[9px]">Details &rarr;</span>
                  </div>
                </div>
              );
            })}
          </div>

          {!transactions.length && (
            <EmptyState
              icon={<Hash size={22} />}
              title="No transactions found"
              description="No transaction records match the current filter criteria."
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

      {/* ================= COMPACT DETAIL DRAWER ================= */}
      <AdminDrawer
        isOpen={Boolean(selectedTx)}
        onClose={() => setSelectedTx(null)}
        title="Transaction Summary"
        subtitle={
          selectedTx ? (
            <>
              <span>#{selectedTx.orderId}</span>
              <CopyButton text={selectedTx.orderId} variant="icon" iconSize={9} title="Copy Order ID" />
            </>
          ) : null
        }
      >
        {selectedTx && (
          <div className="space-y-4">
            {/* Flat Hero: Amount + Status Badge */}
            <div className="relative pb-3 border-b border-[var(--border)]/60 z-20">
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
                    {formatPrice(selectedTx.price)}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-[9px] text-[var(--muted)] uppercase font-semibold tracking-wider">
                    Status
                  </span>
                  {(() => {
                    const meta = statusMeta[selectedTx.status] || statusMeta.pending;
                    return (
                      <Badge variant={meta.variant} icon={meta.icon}>
                        {meta.label}
                      </Badge>
                    );
                  })()}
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
                    {selectedTx.gameSlug?.replace(/-/g, " ")}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-[var(--border)]/40 text-xs">
                  <span className="text-[11px] text-[var(--muted)]">Item Name</span>
                  <span className="text-xs font-medium text-[var(--foreground)] truncate max-w-[210px]">
                    {selectedTx.itemName}
                  </span>
                </div>
                {selectedTx.itemSlug && (
                  <div className="flex items-center justify-between py-1 border-b border-[var(--border)]/40 text-xs">
                    <span className="text-[11px] text-[var(--muted)]">Item Code</span>
                    <span className="text-xs font-mono text-[var(--muted)] truncate max-w-[210px]">
                      {selectedTx.itemSlug}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between py-1 border-b border-[var(--border)]/40 text-xs">
                  <span className="text-[11px] text-[var(--muted)]">Date & Time</span>
                  <span className="text-[11px] font-mono text-[var(--muted)]">
                    {formatDateTime(selectedTx.createdAt)}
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
                  <span className="text-[11px] text-[var(--muted)]">Player ID</span>
                  <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-[var(--foreground)]">
                    <span>{selectedTx.playerId}</span>
                    {selectedTx.playerId && (
                      <CopyButton text={selectedTx.playerId} variant="icon" iconSize={10} title="Copy Player ID" />
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-[var(--border)]/40 text-xs">
                  <span className="text-[11px] text-[var(--muted)]">Server / Zone</span>
                  <span className="text-xs font-mono font-medium text-[var(--foreground)]">
                    {selectedTx.zoneId || "GLOBAL"}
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
                    {selectedTx.paymentMethod || "N/A"}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-[var(--border)]/40 text-xs">
                  <span className="text-[11px] text-[var(--muted)]">Payment Status</span>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                    ["success", "paid", "completed"].includes(String(selectedTx.paymentStatus).toLowerCase())
                      ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                      : ["pending", "processing"].includes(String(selectedTx.paymentStatus).toLowerCase())
                      ? "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                      : "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                  }`}>
                    {selectedTx.paymentStatus || "PENDING"}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-[var(--border)]/40 text-xs">
                  <span className="text-[11px] text-[var(--muted)]">Delivery Status</span>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                    ["success", "completed", "delivered"].includes(String(selectedTx.topupStatus).toLowerCase())
                      ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                      : ["pending", "processing", "in_progress"].includes(String(selectedTx.topupStatus).toLowerCase())
                      ? "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                      : "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                  }`}>
                    {selectedTx.topupStatus || "PENDING"}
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
                      {selectedTx.email || "GUEST"}
                    </span>
                    {selectedTx.email && (
                      <CopyButton text={selectedTx.email} variant="icon" iconSize={10} title="Copy Email" />
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-[var(--border)]/40 text-xs">
                  <span className="text-[11px] text-[var(--muted)]">Phone</span>
                  <div className="flex items-center gap-1.5 font-mono text-xs text-[var(--foreground)]">
                    <span>{selectedTx.phone || "N/A"}</span>
                    {selectedTx.phone && selectedTx.phone !== "N/A" && (
                      <CopyButton text={selectedTx.phone} variant="icon" iconSize={10} title="Copy Phone" />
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
