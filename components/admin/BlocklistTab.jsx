"use client";

import { useState, useEffect } from "react";
import { FiShieldOff, FiTrash2, FiPlus } from "react-icons/fi";
import apiClient from "@/utils/apiClient";
import { formatDate } from "@/utils/dateTime";

const TYPE_COLORS = {
  ip:     "bg-orange-500/10 text-orange-500",
  email:  "bg-blue-500/10 text-blue-500",
  gameId: "bg-purple-500/10 text-purple-500",
};

export default function BlocklistTab() {
  const [entries,    setEntries]    = useState([]);
  const [loading,    setLoading]    = useState(true);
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
    setMsg({ text: "", ok: true });
    try {
      const res = await apiClient.post("/api/admin/blocklist", { type, value, reason });
      if (res.data.success) {
        setMsg({ text: "Added to blocklist.", ok: true });
        setValue(""); setReason("");
        fetchBlocklist();
      } else {
        setMsg({ text: res.data.message || "Failed.", ok: false });
      }
    } catch (err) {
      setMsg({ text: err.response?.data?.message || "Something went wrong.", ok: false });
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

      {/* Title */}
      <div className="flex items-center gap-2">
        <FiShieldOff size={15} className="text-rose-500" />
        <h2 className="text-sm font-semibold text-[var(--foreground)]">Blocklist</h2>
        <span className="text-[10px] text-[var(--muted)] ml-1">
          Blocks are silent — users see generic error messages.
        </span>
      </div>

      {/* Add form */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4">
        <form onSubmit={handleAdd} className="flex flex-wrap gap-2 items-end">
          <div className="flex flex-col gap-1 min-w-[130px]">
            <label className="text-[10px] text-[var(--muted)]">Type</label>
            <select
              value={type}
              onChange={e => setType(e.target.value)}
              className="bg-[var(--background)] border border-[var(--border)] rounded-lg px-2.5 py-2 text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
            >
              <option value="email">Email</option>
              <option value="ip">IP Address</option>
              <option value="gameId">Game ID</option>
            </select>
          </div>

          <div className="flex flex-col gap-1 flex-1 min-w-[160px]">
            <label className="text-[10px] text-[var(--muted)]">Value</label>
            <input
              type="text" required value={value}
              onChange={e => setValue(e.target.value)}
              placeholder={type === "email" ? "user@gmail.com" : type === "ip" ? "192.168.1.1" : "12345678"}
              className="bg-[var(--background)] border border-[var(--border)] rounded-lg px-2.5 py-2 text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div className="flex flex-col gap-1 flex-1 min-w-[130px]">
            <label className="text-[10px] text-[var(--muted)]">Reason (optional)</label>
            <input
              type="text" value={reason}
              onChange={e => setReason(e.target.value)}
              placeholder="e.g. Botting"
              className="bg-[var(--background)] border border-[var(--border)] rounded-lg px-2.5 py-2 text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <button
            type="submit"
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-500 hover:bg-rose-600 text-white text-xs font-medium transition-colors"
          >
            <FiPlus size={13} /> Block
          </button>
        </form>

        {msg.text && (
          <p className={`text-[11px] mt-2 ${msg.ok ? "text-emerald-500" : "text-rose-500"}`}>{msg.text}</p>
        )}
      </div>

      {/* Entries table */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] flex items-center justify-between">
          <span className="text-xs font-medium text-[var(--foreground)]">
            Blocked Entries
            {entries.length > 0 && <span className="ml-1.5 text-[var(--muted)]">({filtered.length})</span>}
          </span>
          <select
            value={filterType}
            onChange={e => setFilterType(e.target.value)}
            className="bg-[var(--background)] border border-[var(--border)] rounded-lg px-2.5 py-1 text-xs text-[var(--foreground)] focus:outline-none"
          >
            <option value="all">All Types</option>
            <option value="email">Email</option>
            <option value="ip">IP</option>
            <option value="gameId">Game ID</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--border)]">
              <tr className="text-[var(--muted)]">
                <th className="px-4 py-2.5 font-medium">Type</th>
                <th className="px-4 py-2.5 font-medium">Value</th>
                <th className="px-4 py-2.5 font-medium">Reason</th>
                <th className="px-4 py-2.5 font-medium">Date</th>
                <th className="px-4 py-2.5 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {loading ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-[var(--muted)]">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-[var(--muted)] italic">No blocked entries found.</td></tr>
              ) : (
                filtered.map(entry => (
                  <tr key={entry._id} className="hover:bg-[var(--background)]/40 transition-colors">
                    <td className="px-4 py-2.5">
                      <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-medium ${TYPE_COLORS[entry.type] || "bg-[var(--foreground)]/5 text-[var(--muted)]"}`}>
                        {entry.type}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 font-medium text-[var(--foreground)]">{entry.value}</td>
                    <td className="px-4 py-2.5 text-[var(--muted)]">{entry.reason || "—"}</td>
                    <td className="px-4 py-2.5 text-[var(--muted)]">{formatDate(entry.createdAt)}</td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        onClick={() => handleDelete(entry._id)}
                        className="p-1.5 rounded-lg text-[var(--muted)] hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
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
