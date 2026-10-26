"use client";

import { useState, useEffect } from "react";
import { FiShieldOff, FiTrash2, FiPlus, FiFilter } from "react-icons/fi";
import apiClient from "@/utils/apiClient";
import { formatDate } from "@/utils/dateTime";
import Badge from "@/components/UI/Badge";

const TYPE_VARIANTS = {
  ip:     "warning",
  email:  "info",
  gameId: "accent",
};

export default function BlocklistTab() {
  const [entries,    setEntries]    = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [type,       setType]       = useState("email");
  const [value,      setValue]      = useState("");
  const [reason,     setReason]     = useState("");
  const [msg,        setMsg]        = useState({ text: "", ok: true });
  const [filterType, setFilterType] = useState("all");

  useEffect(() => { fetchBlocklist(); }, []);

  const fetchBlocklist = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get("/api/admin/blocklist");
      if (res.data.success) setEntries(res.data.data);
    } catch (err) {
      console.error("Failed to fetch blocklist", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!value.trim()) return;
    setMsg({ text: "", ok: true });
    setSubmitting(true);
    try {
      const res = await apiClient.post("/api/admin/blocklist", { type, value: value.trim(), reason: reason.trim() });
      if (res.data.success) {
        setMsg({ text: "Added to blocklist", ok: true });
        setValue(""); 
        setReason("");
        fetchBlocklist();
      } else {
        setMsg({ text: res.data.message || "Failed.", ok: false });
      }
    } catch (err) {
      setMsg({ text: err.response?.data?.message || "Something went wrong.", ok: false });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove from blocklist?")) return;
    try {
      const res = await apiClient.delete(`/api/admin/blocklist?id=${id}`);
      if (res.data.success) fetchBlocklist();
      else alert(res.data.message || "Failed.");
    } catch { alert("Something went wrong."); }
  };

  const filtered = filterType === "all" ? entries : entries.filter(e => e.type === filterType);

  return (
    <div className="space-y-4 max-w-4xl pb-8">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <FiShieldOff size={16} className="text-rose-500 shrink-0" />
          <h2 className="text-sm sm:text-base font-bold text-[var(--foreground)]">Blocklist</h2>
          <span className="text-[11px] text-[var(--muted)] hidden sm:inline">
            — Blocks are silent; users see generic error messages
          </span>
        </div>
        {msg.text && (
          <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${msg.ok ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500"}`}>
            {msg.text}
          </span>
        )}
      </div>

      {/* Unified Single Container: Add Bar + Blocked Entries Table */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl overflow-hidden shadow-xs">
        {/* Inline Add Bar */}
        <form onSubmit={handleAdd} className="p-3 sm:p-3.5 bg-[var(--background)]/30 border-b border-[var(--border)]">
          <div className="grid grid-cols-1 sm:grid-cols-[120px_1fr_1fr_auto] gap-2 items-center">
            <select
              value={type}
              onChange={e => setType(e.target.value)}
              className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] cursor-pointer"
            >
              <option value="email">Email</option>
              <option value="ip">IP Address</option>
              <option value="gameId">Game ID</option>
            </select>

            <input
              type="text"
              required
              value={value}
              onChange={e => setValue(e.target.value)}
              placeholder={type === "email" ? "e.g. user@gmail.com" : type === "ip" ? "e.g. 192.168.1.1" : "e.g. 12345678"}
              className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--foreground)] placeholder:text-[var(--muted)]/60 focus:outline-none focus:border-[var(--accent)] font-mono"
            />

            <input
              type="text"
              value={reason}
              onChange={e => setReason(e.target.value)}
              placeholder="Reason (optional)"
              className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--foreground)] placeholder:text-[var(--muted)]/60 focus:outline-none focus:border-[var(--accent)]"
            />

            <button
              type="submit"
              disabled={submitting}
              className="flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-600 active:scale-95 text-white text-xs font-semibold transition-all disabled:opacity-50 cursor-pointer shrink-0"
            >
              <FiPlus size={13} /> Block
            </button>
          </div>
        </form>

        {/* Entries Table Toolbar */}
        <div className="px-3.5 py-2.5 bg-[var(--card)] border-b border-[var(--border)]/60 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[var(--foreground)]">
              Blocked Entries
            </span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-[var(--foreground)]/5 text-[var(--muted)] font-medium">
              {filtered.length}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <FiFilter size={12} className="text-[var(--muted)]" />
            <select
              value={filterType}
              onChange={e => setFilterType(e.target.value)}
              className="bg-[var(--background)] border border-[var(--border)] rounded-md px-2 py-1 text-[11px] font-medium text-[var(--foreground)] focus:outline-none cursor-pointer"
            >
              <option value="all">All Types</option>
              <option value="email">Email</option>
              <option value="ip">IP</option>
              <option value="gameId">Game ID</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--border)]/60 bg-[var(--background)]/40">
              <tr className="text-[10px] uppercase tracking-wider text-[var(--muted)] font-semibold">
                <th className="px-3.5 py-2">Type</th>
                <th className="px-3.5 py-2">Value</th>
                <th className="px-3.5 py-2">Reason</th>
                <th className="px-3.5 py-2">Date</th>
                <th className="px-3.5 py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/50">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-xs text-[var(--muted)]">
                    Loading entries...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-xs text-[var(--muted)]">
                    No blocked entries found.
                  </td>
                </tr>
              ) : (
                filtered.map(entry => (
                  <tr key={entry._id} className="hover:bg-[var(--foreground)]/[0.02] transition-colors">
                    <td className="px-3.5 py-2">
                      <Badge variant={TYPE_VARIANTS[entry.type] || "neutral"}>
                        {entry.type}
                      </Badge>
                    </td>
                    <td className="px-3.5 py-2 font-mono font-medium text-[var(--foreground)]">
                      {entry.value}
                    </td>
                    <td className="px-3.5 py-2 text-[var(--muted)] text-[11px]">
                      {entry.reason || "—"}
                    </td>
                    <td className="px-3.5 py-2 text-[var(--muted)] text-[11px] font-mono">
                      {formatDate(entry.createdAt)}
                    </td>
                    <td className="px-3.5 py-2 text-right">
                      <button
                        onClick={() => handleDelete(entry._id)}
                        className="p-1 rounded-md text-[var(--muted)] hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        title="Remove"
                      >
                        <FiTrash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
