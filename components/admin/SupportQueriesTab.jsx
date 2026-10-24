"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  RefreshCcw,
  Mail,
  Phone,
  Clock,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  ChevronRight,
  Inbox
} from "lucide-react";
import apiClient from "@/utils/apiClient";
import Spinner from "@/components/UI/Spinner";
import AdminPagination from "@/components/admin/common/AdminPagination";
import AdminSearchInput from "@/components/admin/common/AdminSearchInput";
import { formatDate, formatTime, formatDateTime } from "@/utils/dateTime";

export default function SupportQueriesTab() {
  const [queries, setQueries] = useState([]);
  const [activeQuery, setActiveQuery] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    totalPages: 1,
  });

  const [stats, setStats] = useState({
    total: 0,
    open: 0,
    today: 0,
  });

  useEffect(() => {
    fetchQueriesStats();
  }, []);

  useEffect(() => {
    fetchQueriesList();
  }, [page, limit, debouncedSearch]);

  /* ================= FETCH QUERIES STATS ================= */
  const fetchQueriesStats = async () => {
    try {
      const res = await apiClient.get(`/api/admin/support-queries`);
      const data = res.data;
      if (data.success) {
        setStats(data.stats || { total: 0, open: 0, today: 0 });
        setPagination(prev => ({ ...prev, total: data.stats?.total || 0 }));
      }
    } catch (err) {
      console.error("Fetch queries stats failed", err);
    }
  };

  /* ================= FETCH QUERIES LIST ================= */
  const fetchQueriesList = async () => {
    try {
      setLoading(true);

      const res = await apiClient.get(
        `/api/admin/support-queries/data?page=${page}&limit=${limit}&search=${encodeURIComponent(debouncedSearch)}`
      );

      const data = res.data;
      setQueries(data?.data || []);
      setPagination(
        data?.pagination || { total: 0, page: 1, totalPages: 1 }
      );
    } catch (err) {
      console.error("Fetch support queries data failed", err);
      setQueries([]);
    } finally {
      setLoading(false);
    }
  };

  /* ================= UPDATE QUERY STATUS ================= */
  const updateQueryStatus = async (id, status) => {
    try {
      setUpdating(true);

      const res = await apiClient.patch("/api/admin/support-queries/status", { id, status });

      if (res.status !== 200 && res.status !== 201) {
        const data = res.data;
        alert(data.message || "Failed to update status");
        return;
      }

      fetchQueriesList();
      fetchQueriesStats();
    } finally {
      setUpdating(false);
    }
  };

  const statusMeta = {
    open: {
      label: "Open",
      class: "bg-amber-500/10 text-amber-500 border-amber-500/20",
      icon: <AlertCircle size={12} />
    },
    in_progress: {
      label: "In Progress",
      class: "bg-blue-500/10 text-blue-500 border-blue-500/20",
      icon: <RefreshCcw size={12} className="animate-spin-slow" />
    },
    resolved: {
      label: "Resolved",
      class: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
      icon: <CheckCircle2 size={12} />
    },
    closed: {
      label: "Closed",
      class: "bg-[var(--foreground)]/[0.05] text-[var(--muted)] border-[var(--border)]",
      icon: <X size={12} />
    },
  };

  const getStatus = (status) => status || "open";

  return (
    <div className="space-y-4 pb-6 px-4 md:px-0 max-w-full overflow-x-hidden">
      {/* ================= HEADER ================= */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--foreground)] flex items-center gap-2">
           <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] hidden sm:block" />
           Support
        </h2>
          <button
            onClick={() => { fetchQueriesStats(); fetchQueriesList(); }}
            className="w-8 h-8 rounded-full bg-[var(--card)] border border-[var(--border)]/60 text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white hover:border-[var(--accent)] flex items-center justify-center transition-all shadow-sm active:scale-95 outline-none"
          >
            <RefreshCcw size={12} className={loading ? "animate-spin" : ""} strokeWidth={2.5} />
          </button>
      </div>



      {/* ================= SEARCH & FILTER ================= */}
      <AdminSearchInput
        value={search}
        onChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        onDebounce={setDebouncedSearch}
        placeholder="Search queries..."
      />

      {/* ================= CONTENT ================= */}
      <div className="relative">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-20 flex flex-col items-center justify-center space-y-3"
            >
              <Spinner size="lg" color="accent" />
              <p className="text-xs font-bold text-[var(--muted)]/40 uppercase tracking-widest">Loading...</p>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-3"
            >
              {queries.map((q, idx) => {
                const status = getStatus(q.status);
                const meta = statusMeta[status];

                return (
                  <motion.div
                    key={q._id}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.03 }}
                    onClick={() => setActiveQuery(q)}
                    className="group relative rounded-xl border border-[var(--border)]/40 shadow-sm bg-[var(--card)] active:scale-[0.98] transition-all cursor-pointer p-3 flex items-center gap-3 overflow-hidden"
                  >
                    <div
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 rounded-r-md"
                      style={{ backgroundColor: meta.label === 'Open' ? '#f59e0b' : meta.label === 'Resolved' ? '#10b981' : '#3b82f6' }}
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <span className={`flex items-center gap-1 px-1.5 py-0.5 rounded border text-[7px] font-black uppercase tracking-widest leading-none ${meta.class}`}>
                          {React.cloneElement(meta.icon, { size: 8, strokeWidth: 3 })}
                          {meta.label}
                        </span>
                        <span className="text-[8px] font-bold text-[var(--muted)]/50 truncate tracking-widest uppercase leading-none">
                          {formatDate(q.createdAt)} {formatTime(q.createdAt)}
                        </span>
                      </div>

                      <h4 className="text-[11px] font-bold text-[var(--foreground)] truncate group-hover:text-[var(--accent)] leading-tight">
                        {q.email || "Unknown User"}
                      </h4>

                      <p className="text-[10px] text-[var(--muted)]/70 truncate mt-0.5 leading-tight font-medium">
                        {q.message}
                      </p>
                    </div>

                    <div className="w-6 h-6 rounded-full bg-[var(--foreground)]/[0.03] border border-[var(--border)]/40 flex items-center justify-center text-[var(--muted)]/60 shrink-0 shadow-sm">
                      <ChevronRight size={12} strokeWidth={2.5} />
                    </div>
                  </motion.div>
                );
              })}

              {!queries.length && (
                <div className="py-16 text-center border border-dashed border-[var(--border)] rounded-2xl">
                  <Inbox className="mx-auto text-[var(--muted)]/20 mb-2" size={32} />
                  <p className="text-[10px] font-bold text-[var(--muted)]/40 uppercase tracking-widest">No queries found</p>
                </div>
              )}

              {/* ================= PAGINATION ================= */}
              <AdminPagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                total={pagination.total}
                onPageChange={setPage}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ================= MODAL ================= */}
      <AnimatePresence>
        {activeQuery && (
          <div className="fixed inset-0 z-[1100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveQuery(null)}
              className="absolute inset-0 bg-black/90 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-md bg-[var(--card)] border border-[var(--border)] rounded-2xl shadow-2xl overflow-hidden"
            >
              {/* Header */}
              <div className="px-5 py-3.5 border-b border-[var(--border)] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-[var(--foreground)]">Query Details</h3>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--accent)]/10 text-[var(--accent)] font-medium capitalize">
                    {activeQuery.type || "General"}
                  </span>
                </div>
                <button
                  onClick={() => setActiveQuery(null)}
                  className="w-7 h-7 rounded-lg bg-[var(--foreground)]/[0.04] flex items-center justify-center text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/10 transition-all"
                >
                  <X size={14} />
                </button>
              </div>

              <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
                {/* Contact & Meta rows */}
                <div className="space-y-2 rounded-xl bg-[var(--background)] p-3 border border-[var(--border)]/60 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] text-[var(--muted)] flex items-center gap-1.5">
                      <Mail size={11} className="text-[var(--accent)]" /> Email
                    </span>
                    <span className="font-medium text-[var(--foreground)] truncate max-w-[220px]">
                      {activeQuery.email || "N/A"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[var(--border)]/40">
                    <span className="text-[10px] text-[var(--muted)] flex items-center gap-1.5">
                      <Phone size={11} className="text-[var(--accent)]" /> Phone
                    </span>
                    <span className="font-mono text-[var(--foreground)]">
                      {activeQuery.phone || "N/A"}
                    </span>
                  </div>

                  {activeQuery.orderId && activeQuery.orderId !== "N/A" && (
                    <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[var(--border)]/40">
                      <span className="text-[10px] text-[var(--muted)] flex items-center gap-1.5">
                        <MessageSquare size={11} className="text-[var(--accent)]" /> Order ID
                      </span>
                      <span className="font-mono text-[var(--accent)] font-semibold">
                        {activeQuery.orderId}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[var(--border)]/40">
                    <span className="text-[10px] text-[var(--muted)] flex items-center gap-1.5">
                      <Clock size={11} className="text-[var(--accent)]" /> Date & Time
                    </span>
                    <span className="font-mono text-[11px] text-[var(--muted)]">
                      {formatDateTime(activeQuery.createdAt)}
                    </span>
                  </div>
                </div>

                {/* Message */}
                <div className="space-y-1.5">
                  <p className="text-[10px] font-semibold text-[var(--muted)] uppercase tracking-wider">Message</p>
                  <div className="p-3 rounded-xl bg-[var(--background)] border border-[var(--border)]/60 text-xs text-[var(--foreground)] leading-relaxed whitespace-pre-wrap">
                    {activeQuery.message}
                  </div>
                </div>

                {/* Status selector */}
                <div className="space-y-1.5 pt-2 border-t border-[var(--border)]">
                  <p className="text-[10px] font-semibold text-[var(--muted)] uppercase tracking-wider">Status</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {[
                      { value: "open", label: "Open", color: "hover:border-amber-500/50 hover:bg-amber-500/10 text-amber-500" },
                      { value: "in_progress", label: "In Progress", color: "hover:border-blue-500/50 hover:bg-blue-500/10 text-blue-500" },
                      { value: "resolved", label: "Resolved", color: "hover:border-emerald-500/50 hover:bg-emerald-500/10 text-emerald-500" },
                      { value: "closed", label: "Closed", color: "hover:border-[var(--muted)] hover:bg-[var(--foreground)]/5 text-[var(--muted)]" },
                    ].map((opt) => {
                      const isCurrent = getStatus(activeQuery.status) === opt.value;
                      return (
                        <button
                          key={opt.value}
                          disabled={updating}
                          onClick={() => {
                            updateQueryStatus(activeQuery._id, opt.value);
                            setActiveQuery(null);
                          }}
                          className={`py-2 px-2.5 rounded-lg text-xs font-semibold border transition-all text-center ${
                            isCurrent
                              ? "bg-[var(--foreground)]/10 border-[var(--foreground)]/40 shadow-sm"
                              : `border-[var(--border)] bg-[var(--background)] ${opt.color}`
                          }`}
                        >
                          <span className={opt.color.split(" ").pop()}>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
