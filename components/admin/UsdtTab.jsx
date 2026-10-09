"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { Loader2, CheckCircle2, XCircle, RefreshCcw, ExternalLink, Network, Wallet, X, SlidersHorizontal, RotateCcw } from "lucide-react";
import { formatPrice } from "@/utils/currency";
import { motion } from "framer-motion";
import apiClient from "@/utils/apiClient";
import AdminPagination from "@/components/admin/common/AdminPagination";
import AdminSearchInput from "@/components/admin/common/AdminSearchInput";

export default function UsdtTab() {
  const [deposits, setDeposits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("submitted");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [actionLoading, setActionLoading] = useState(null); // ID of deposit being processed

  const [showFilters, setShowFilters] = useState(false);
  const filterPopoverRef = useRef(null);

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

  const fetchDeposits = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiClient.get(`/api/admin/wallet/usdt?status=${status}&page=${page}&search=${encodeURIComponent(debouncedSearch)}`);
      const data = res.data;
      if (data.success) {
        setDeposits(data.deposits || []);
        setTotalPages(data.pagination?.totalPages || 1);
        setTotal(data.pagination?.total || 0);
      }
    } catch (err) {
      console.error("Failed to fetch USDT deposits", err);
    } finally {
      setLoading(false);
    }
  }, [status, page, debouncedSearch]);

  useEffect(() => {
    fetchDeposits();
  }, [fetchDeposits]);

  const handleAction = async (depositId, action) => {
    if (!confirm(`Are you sure you want to ${action} this deposit?`)) return;

    try {
      setActionLoading(depositId);
      const res = await apiClient.post("/api/admin/wallet/usdt", { depositId, action });
      const data = res.data;
      if (data.success) {
        alert(data.message);
        fetchDeposits(); // Refresh
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error(`USDT ${action} error:`, err);
      alert("Server error");
    } finally {
      setActionLoading(null);
    }
  };

  const statusOptions = [
    { id: "waiting", label: "Waiting" },
    { id: "submitted", label: "Submitted" },
    { id: "confirmed", label: "Confirmed" },
    { id: "failed", label: "Failed" },
    { id: "expired", label: "Expired" }
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg sm:text-xl font-bold flex items-center gap-2 text-[var(--foreground)]">
           <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
             <Wallet size={16} strokeWidth={2.5} />
           </div>
           Crypto Deposits
           <span className="text-xs font-mono text-[var(--muted)] font-normal">({total})</span>
        </h2>

        {/* Quick status badge */}
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] text-[var(--muted)] uppercase font-semibold hidden sm:inline">Status:</span>
          <span className="px-2 py-0.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-[10px] font-bold uppercase tracking-wider capitalize">
            {status}
          </span>
          <button
            onClick={fetchDeposits}
            disabled={loading}
            className="p-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5 transition-colors disabled:opacity-50"
            title="Refresh"
          >
            <RefreshCcw size={12} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* Search Input with In-Input Filter */}
      <div className="relative" ref={filterPopoverRef}>
        <AdminSearchInput
          value={search}
          onChange={(val) => { setSearch(val); setPage(1); }}
          onDebounce={setDebouncedSearch}
          placeholder="Search by Deposit ID, User ID, TxHash..."
          maxWidth="max-w-md"
          onFilter={() => setShowFilters(!showFilters)}
          hasActiveFilter={Boolean(status && status !== "submitted")}
          filterTitle="Filter deposits"
        />

        {/* Status Dropdown Popover */}
        {showFilters && (
          <div className="absolute left-0 mt-2 z-30 w-72 p-3 rounded-2xl bg-[var(--card)] border border-[var(--border)] shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-top-2 duration-150 space-y-2.5">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]/60">
              <div className="flex items-center gap-1.5">
                <SlidersHorizontal size={13} className="text-emerald-500" />
                <span className="text-xs font-semibold text-[var(--foreground)]">Deposit Status</span>
              </div>
              <button
                onClick={() => setShowFilters(false)}
                className="p-1 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5 transition-colors"
                title="Close"
              >
                <X size={13} />
              </button>
            </div>

            {/* Status Option Grid */}
            <div className="grid grid-cols-2 gap-1.5">
              {statusOptions.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setStatus(s.id);
                    setPage(1);
                    setShowFilters(false);
                  }}
                  className={`py-1.5 px-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all text-center ${
                    status === s.id
                      ? "bg-emerald-500 text-black shadow-sm font-bold"
                      : "border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-between pt-1 border-t border-[var(--border)]/60">
              {status !== "submitted" ? (
                <button
                  type="button"
                  onClick={() => {
                    setStatus("submitted");
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] text-rose-500 hover:text-rose-400 font-medium py-1 px-1.5 rounded-lg hover:bg-rose-500/10 transition-colors"
                >
                  <RotateCcw size={11} />
                  Reset to Submitted
                </button>
              ) : (
                <span className="text-[10px] text-[var(--muted)]">Default: Submitted</span>
              )}
              <button
                type="button"
                onClick={() => setShowFilters(false)}
                className="text-[11px] font-semibold text-black bg-emerald-500 hover:bg-emerald-400 px-3 py-1 rounded-lg transition-colors ml-auto"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>

      {loading ? (
        <div className="space-y-2.5 animate-pulse">
          {/* Desktop Skeleton */}
          <div className="hidden md:block rounded-2xl overflow-hidden border border-[var(--border)]/60 bg-[var(--card)]">
            <div className="h-11 bg-[var(--background)] border-b border-[var(--border)]/60" />
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="px-5 py-4 flex items-center justify-between border-b border-[var(--border)]/40 gap-4">
                <div className="space-y-1">
                  <div className="h-3.5 w-32 bg-[var(--background)] rounded" />
                  <div className="h-2.5 w-24 bg-[var(--background)] rounded" />
                </div>
                <div className="space-y-1">
                  <div className="h-4 w-20 bg-[var(--background)] rounded" />
                  <div className="h-2.5 w-14 bg-[var(--background)] rounded" />
                </div>
                <div className="h-5 w-28 bg-[var(--background)] rounded" />
                <div className="h-3 w-20 bg-[var(--background)] rounded" />
                <div className="h-8 w-16 bg-[var(--background)] rounded-lg ml-auto" />
              </div>
            ))}
          </div>

          {/* Mobile Skeleton */}
          <div className="md:hidden space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-3 rounded-xl border border-[var(--border)]/40 bg-[var(--card)] space-y-2.5">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <div className="h-3.5 w-28 bg-[var(--background)] rounded" />
                    <div className="h-2.5 w-20 bg-[var(--background)] rounded" />
                  </div>
                  <div className="h-4 w-16 bg-[var(--background)] rounded" />
                </div>
                <div className="h-8 bg-[var(--background)] rounded-lg" />
                <div className="h-4 w-24 bg-[var(--background)] rounded" />
              </div>
            ))}
          </div>
        </div>
      ) : deposits.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-[var(--border)]/60 rounded-2xl bg-[var(--card)]/50">
          <p className="text-[var(--muted)] text-xs uppercase tracking-widest font-black">No {status} deposits found</p>
        </div>
      ) : (
        <>
          {/* MOBILE CARD VIEW */}
          <div className="md:hidden flex flex-col gap-3">
            {deposits.map(d => (
              <motion.div 
                key={d._id} 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="group relative bg-[var(--card)] shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] border border-[var(--border)]/40 rounded-xl p-3 overflow-hidden flex flex-col gap-3"
              >
                {/* Top Row: User & Amount */}
                <div className="flex justify-between items-start gap-2 relative z-10">
                  <div className="flex flex-col min-w-0">
                    <span className="text-[11px] font-bold text-[var(--foreground)] truncate leading-none mb-1">{d.userId}</span>
                    <span className="text-[9px] font-mono text-[var(--muted)] truncate leading-none">{d.depositId}</span>
                  </div>
                  <div className="flex flex-col items-end shrink-0">
                    <span className="text-sm font-black tabular-nums text-green-400 leading-none mb-1">{d.usdtAmount} USDT</span>
                    <span className="text-[9px] font-bold text-[var(--muted)] uppercase leading-none">≈ {formatPrice(d.coinsToCredit)}</span>
                  </div>
                </div>

                {/* Middle Row: TX Hash & Network */}
                <div className="flex justify-between items-center bg-[var(--background)]/50 rounded-lg p-2 relative z-10 border border-[var(--border)]/30">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Network size={12} className="text-green-500 shrink-0" />
                    <span className="text-[9px] font-black text-green-500 uppercase tracking-widest">{d.network}</span>
                  </div>
                  <div className="flex items-center gap-1.5 min-w-0 shrink-0">
                    {d.txHash ? (
                      <>
                        <span className="text-[10px] font-mono text-[var(--muted)] truncate w-[80px]">{d.txHash}</span>
                        <a href={`https://bscscan.com/tx/${d.txHash}`} target="_blank" rel="noopener noreferrer" className="text-green-500 hover:text-green-400 p-1 bg-green-500/10 rounded-md">
                          <ExternalLink size={10} />
                        </a>
                      </>
                    ) : (
                      <span className="text-[9px] text-amber-500 font-bold uppercase italic">Missing Hash</span>
                    )}
                  </div>
                </div>

                {/* Bottom Row: Date & Actions */}
                <div className="flex justify-between items-end relative z-10 pt-1 border-t border-[var(--border)]/30 mt-1">
                  <div className="text-[9px] font-mono text-[var(--muted)] opacity-80 leading-tight">
                    {new Date(d.createdAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </div>
                  
                  <div className="flex gap-1.5 shrink-0">
                    {d.status === "submitted" && (
                      <>
                        <button 
                          onClick={() => handleAction(d.depositId, "confirm")}
                          disabled={actionLoading === d.depositId}
                          className="flex items-center justify-center w-7 h-7 rounded-md bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-black transition-all active:scale-95"
                        >
                          {actionLoading === d.depositId ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} strokeWidth={2.5} />}
                        </button>
                        <button 
                          onClick={() => handleAction(d.depositId, "reject")}
                          disabled={actionLoading === d.depositId}
                          className="flex items-center justify-center w-7 h-7 rounded-md bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all active:scale-95"
                        >
                          <XCircle size={14} strokeWidth={2.5} />
                        </button>
                      </>
                    )}
                    {d.status === "confirmed" && <span className="px-2 py-0.5 rounded border border-green-500/20 bg-green-500/10 text-[9px] font-black text-green-500 uppercase tracking-widest">Confirmed</span>}
                    {d.status === "failed" && <span className="px-2 py-0.5 rounded border border-red-500/20 bg-red-500/10 text-[9px] font-black text-red-500 uppercase tracking-widest">Rejected</span>}
                    {d.status === "expired" && <span className="px-2 py-0.5 rounded border border-amber-500/20 bg-amber-500/10 text-[9px] font-black text-amber-500 uppercase tracking-widest">Expired</span>}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* DESKTOP TABLE VIEW */}
          <div className="hidden md:block overflow-hidden rounded-2xl border border-[var(--border)]/60 bg-[var(--card)] shadow-sm">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[var(--border)]/60 bg-[var(--background)]/30 text-[10px] uppercase tracking-widest text-[var(--muted)] font-black">
                  <th className="px-5 py-4">User / ID</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Network Details</th>
                  <th className="px-5 py-4">Created</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/40">
                {deposits.map(d => (
                  <tr key={d._id} className="group hover:bg-[var(--foreground)]/[0.02] transition-colors">
                    <td className="px-5 py-4">
                      <p className="text-[12px] font-bold text-[var(--foreground)] break-all">{d.userId}</p>
                      <p className="text-[10px] text-[var(--muted)] font-mono mt-0.5">{d.depositId}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-[14px] font-black text-green-400 tabular-nums">{d.usdtAmount} USDT</p>
                      <p className="text-[10px] text-[var(--muted)] font-bold mt-0.5">≈ {formatPrice(d.coinsToCredit)}</p>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-col gap-1.5">
                        <span className="inline-flex w-max items-center gap-1.5 px-2 py-0.5 rounded border border-green-500/20 bg-green-500/10 text-green-500 text-[9px] font-black uppercase tracking-widest">
                          <Network size={10} /> {d.network}
                        </span>
                        {d.txHash ? (
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] font-mono text-[var(--muted)] truncate max-w-[120px]" title={d.txHash}>{d.txHash}</span>
                            <a href={`https://bscscan.com/tx/${d.txHash}`} target="_blank" rel="noopener noreferrer" className="text-green-500 hover:text-green-400 hover:bg-green-500/10 p-1 rounded transition-colors">
                              <ExternalLink size={12} />
                            </a>
                          </div>
                        ) : (
                          <span className="text-[10px] text-amber-500 font-bold uppercase italic tracking-widest">Missing Hash</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-[11px] font-mono text-[var(--muted)] font-medium">
                        {new Date(d.createdAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-right">
                      {d.status === "submitted" && (
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => handleAction(d.depositId, "confirm")}
                            disabled={actionLoading === d.depositId}
                            className="flex items-center justify-center w-8 h-8 rounded-lg bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-black hover:shadow-[0_0_12px_rgba(34,197,94,0.4)] transition-all active:scale-95"
                            title="Confirm & Credit"
                          >
                            {actionLoading === d.depositId ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} strokeWidth={2.5} />}
                          </button>
                          <button 
                            onClick={() => handleAction(d.depositId, "reject")}
                            disabled={actionLoading === d.depositId}
                            className="flex items-center justify-center w-8 h-8 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white hover:shadow-[0_0_12px_rgba(239,68,68,0.4)] transition-all active:scale-95"
                            title="Reject"
                          >
                            <XCircle size={16} strokeWidth={2.5} />
                          </button>
                        </div>
                      )}
                      {d.status === "confirmed" && <span className="inline-flex items-center px-2.5 py-1 rounded-md border border-green-500/20 bg-green-500/10 text-[10px] font-black text-green-500 uppercase tracking-widest">Confirmed</span>}
                      {d.status === "failed" && <span className="inline-flex items-center px-2.5 py-1 rounded-md border border-red-500/20 bg-red-500/10 text-[10px] font-black text-red-500 uppercase tracking-widest">Rejected</span>}
                      {d.status === "expired" && <span className="inline-flex items-center px-2.5 py-1 rounded-md border border-amber-500/20 bg-amber-500/10 text-[10px] font-black text-amber-500 uppercase tracking-widest">Expired</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* ================= COMPACT PAGINATION ================= */}
      <AdminPagination
        page={page}
        totalPages={totalPages}
        total={total}
        onPageChange={setPage}
      />
    </div>
  );
}
