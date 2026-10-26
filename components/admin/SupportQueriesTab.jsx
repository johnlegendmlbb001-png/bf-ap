"use client";

import React, { useState, useEffect, useRef } from "react";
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
  ChevronDown,
  Inbox
} from "lucide-react";
import apiClient from "@/utils/apiClient";
import Spinner from "@/components/UI/Spinner";
import EmptyState from "@/components/UI/EmptyState";
import AdminPagination from "@/components/admin/common/AdminPagination";
import AdminSearchInput from "@/components/admin/common/AdminSearchInput";
import AdminDrawer from "@/components/admin/common/AdminDrawer";
import CopyButton from "@/components/UI/CopyButton";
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
                <EmptyState
                  icon={<Inbox size={22} />}
                  title="No queries found"
                  description="Customer support messages and tickets will appear here."
                  variant="dashed"
                  size="lg"
                />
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

      {/* ================= COMPACT BOTTOM SHEET / DRAWER ================= */}
      <AdminDrawer
        isOpen={Boolean(activeQuery)}
        onClose={() => setActiveQuery(null)}
        title="Query Details"
        subtitle={
          activeQuery?.orderId && activeQuery.orderId !== "N/A" ? (
            <>
              <span>#{activeQuery.orderId}</span>
              <CopyButton text={activeQuery.orderId} variant="icon" iconSize={9} title="Copy Order ID" />
            </>
          ) : null
        }
      >
        {activeQuery && (
          <div className="space-y-4">
            {/* Top Flat Hero: Category Type Badge + Status Dropdown */}
            <div className="relative pb-3 border-b border-[var(--border)]/60 z-30">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="text-[9px] text-[var(--muted)] uppercase font-semibold tracking-wider block">
                    Category Type
                  </span>
                  <span className="inline-block mt-0.5 text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20">
                    {activeQuery.type || "General"}
                  </span>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-[9px] text-[var(--muted)] uppercase font-semibold tracking-wider">
                    Query Status
                  </span>
                  <QueryStatusDropdown
                    value={activeQuery.status}
                    disabled={updating}
                    onChange={(v) => {
                      updateQueryStatus(activeQuery._id, v);
                      setActiveQuery((prev) => (prev ? { ...prev, status: v } : null));
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Flat Contact & Meta Details (No card inside card) */}
            <div className="space-y-1.5">
              <span className="text-[9px] font-semibold text-[var(--muted)]/80 uppercase tracking-widest block">
                Contact Details
              </span>
              <div className="space-y-1 text-xs">
                <div className="flex items-center justify-between py-1 border-b border-[var(--border)]/40">
                  <span className="text-[11px] text-[var(--muted)] flex items-center gap-1.5">
                    <Mail size={12} className="text-[var(--accent)]" /> Email
                  </span>
                  <div className="flex items-center gap-1.5 truncate max-w-[210px]">
                    <span className="text-xs font-medium text-[var(--foreground)] truncate">
                      {activeQuery.email || "N/A"}
                    </span>
                    {activeQuery.email && activeQuery.email !== "N/A" && (
                      <CopyButton text={activeQuery.email} variant="icon" iconSize={10} title="Copy Email" />
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between py-1 border-b border-[var(--border)]/40">
                  <span className="text-[11px] text-[var(--muted)] flex items-center gap-1.5">
                    <Phone size={12} className="text-[var(--accent)]" /> Phone
                  </span>
                  <div className="flex items-center gap-1.5 font-mono text-xs text-[var(--foreground)]">
                    <span>{activeQuery.phone || "N/A"}</span>
                    {activeQuery.phone && activeQuery.phone !== "N/A" && (
                      <CopyButton text={activeQuery.phone} variant="icon" iconSize={10} title="Copy Phone" />
                    )}
                  </div>
                </div>

                {activeQuery.orderId && activeQuery.orderId !== "N/A" && (
                  <div className="flex items-center justify-between py-1 border-b border-[var(--border)]/40">
                    <span className="text-[11px] text-[var(--muted)] flex items-center gap-1.5">
                      <MessageSquare size={12} className="text-[var(--accent)]" /> Order ID
                    </span>
                    <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-[var(--accent)]">
                      <span>{activeQuery.orderId}</span>
                      <CopyButton text={activeQuery.orderId} variant="icon" iconSize={10} title="Copy Order ID" />
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between py-1 border-b border-[var(--border)]/40">
                  <span className="text-[11px] text-[var(--muted)] flex items-center gap-1.5">
                    <Clock size={12} className="text-[var(--accent)]" /> Received
                  </span>
                  <span className="font-mono text-[11px] text-[var(--muted)]">
                    {formatDateTime(activeQuery.createdAt)}
                  </span>
                </div>
              </div>
            </div>

            {/* Message Body (No card inside card) */}
            <div className="space-y-1.5">
              <span className="text-[9px] font-semibold text-[var(--muted)]/80 uppercase tracking-widest block">
                Customer Message
              </span>
              <div className="p-3 rounded-xl bg-[var(--foreground)]/[0.03] border border-[var(--border)]/40 text-xs text-[var(--foreground)] leading-relaxed whitespace-pre-wrap font-sans">
                {activeQuery.message}
              </div>
            </div>
          </div>
        )}
      </AdminDrawer>
    </div>
  );
}

/* ================= QUERY STATUS DROPDOWN ================= */
function QueryStatusDropdown({ value, onChange, disabled }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const options = [
    { value: "open", label: "Open", dot: "bg-amber-500", text: "text-amber-500" },
    { value: "in_progress", label: "In Progress", dot: "bg-blue-500", text: "text-blue-500" },
    { value: "resolved", label: "Resolved", dot: "bg-emerald-500", text: "text-emerald-500" },
    { value: "closed", label: "Closed", dot: "bg-neutral-500", text: "text-[var(--muted)]" },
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
        className={`flex items-center justify-between gap-1.5 px-2.5 py-1 rounded-md border border-[var(--border)] bg-[var(--background)] text-xs font-semibold transition-all min-w-[110px] ${
          disabled ? "opacity-40 cursor-not-allowed" : "hover:border-[var(--accent)]/40 cursor-pointer"
        } ${isOpen ? "border-[var(--accent)]" : ""}`}
      >
        <div className="flex items-center gap-1.5">
          <span className={`w-1.5 h-1.5 rounded-full ${current.dot}`} />
          <span className={current.text}>{current.label}</span>
        </div>
        <ChevronDown size={11} className={`text-[var(--muted)] transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div className="absolute z-[1300] right-0 mt-1 w-full min-w-[120px] rounded-lg border border-[var(--border)] bg-[var(--card)] shadow-xl p-0.5">
          {options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => {
                onChange(opt.value);
                setIsOpen(false);
              }}
              className={`w-full flex items-center gap-1.5 px-2 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer ${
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
