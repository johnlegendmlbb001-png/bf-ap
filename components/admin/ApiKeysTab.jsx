"use client";

import { useEffect, useState } from "react";
import { RefreshCcw, Loader2, User, Shield, Wifi, WifiOff, Clock, Trash2, Ban, CheckCircle, Key } from "lucide-react";
import { formatPrice } from "@/utils/currency";
import apiClient from "@/utils/apiClient";

export default function ApiKeysTab() {
    const [keys, setKeys]         = useState([]);
    const [requests, setRequests] = useState([]);
    const [loading, setLoading]   = useState(true);
    const [activeTab, setActiveTab] = useState("keys");

    const fetchAll = async () => {
        try {
            setLoading(true);
            const [keysRes, reqsRes] = await Promise.all([
                apiClient.get("/api/admin/api-keys"),
                apiClient.get("/api/owner/api-access-requests"),
            ]);
            if (keysRes.data.success)  setKeys(keysRes.data.data || []);
            if (reqsRes.data.success)  setRequests(reqsRes.data.data || []);
        } catch (err) {
            console.error("Fetch API data failed", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchAll(); }, []);

    const handleRevoke = async (keyId, currentStatus) => {
        if (!confirm(`${currentStatus === "active" ? "Revoke" : "Activate"} this key?`)) return;
        try {
            const res = await apiClient.patch("/api/admin/api-keys", {
                keyId, status: currentStatus === "active" ? "revoked" : "active"
            });
            if (res.data.success) fetchAll();
            else alert(res.data.message || "Failed");
        } catch { alert("An error occurred."); }
    };

    const handleDelete = async (keyId) => {
        if (!confirm("Delete this API key permanently?")) return;
        try {
            const res = await apiClient.delete(`/api/admin/api-keys?keyId=${keyId}`);
            if (res.data.success) fetchAll();
            else alert(res.data.message || "Failed");
        } catch { alert("An error occurred."); }
    };

    const fmtDate = (d) => d ? new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: true }) : "Never";

    return (
        <div className="space-y-4 pb-8">

            {/* Header */}
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--background)] border border-[var(--border)]">
                    {["keys", "requests"].map(t => (
                        <button
                            key={t}
                            onClick={() => setActiveTab(t)}
                            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all capitalize ${
                                activeTab === t
                                    ? "bg-[var(--accent)] text-white"
                                    : "text-[var(--muted)] hover:text-[var(--foreground)]"
                            }`}
                        >
                            {t === "keys" ? "Active Keys" : "Requests"}
                            {t === "requests" && requests.length > 0 && (
                                <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-[var(--accent)]/20 text-[var(--accent)] text-[10px]">
                                    {requests.length}
                                </span>
                            )}
                        </button>
                    ))}
                </div>
                <button
                    onClick={fetchAll}
                    className="p-2 rounded-lg border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
                >
                    <RefreshCcw size={13} className={loading ? "animate-spin" : ""} />
                </button>
            </div>

            {/* Content */}
            {loading ? (
                <div className="py-24 flex flex-col items-center gap-3">
                    <Loader2 size={24} className="animate-spin text-[var(--accent)]" />
                    <p className="text-xs text-[var(--muted)]">Loading...</p>
                </div>
            ) : activeTab === "keys" ? (
                <>
                    {/* Desktop table */}
                    <div className="hidden lg:block rounded-xl overflow-hidden border border-[var(--border)]">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-[var(--background)] border-b border-[var(--border)]">
                                <tr className="text-[var(--muted)]">
                                    <th className="px-4 py-3 font-medium">Developer</th>
                                    <th className="px-4 py-3 font-medium">Key</th>
                                    <th className="px-4 py-3 font-medium">Daily Usage</th>
                                    <th className="px-4 py-3 font-medium">Activity</th>
                                    <th className="px-4 py-3 font-medium">Last Used</th>
                                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--border)] bg-[var(--card)]">
                                {keys.map(k => (
                                    <tr key={k._id} className="hover:bg-[var(--foreground)]/[0.01] transition-colors">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2.5">
                                                <div className="w-7 h-7 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center flex-shrink-0">
                                                    <User size={13} />
                                                </div>
                                                <div>
                                                    <p className="font-medium text-[var(--foreground)]">{k.userDetails?.name || "Unknown"}</p>
                                                    <p className="text-[10px] text-[var(--muted)]">{k.userDetails?.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="font-medium text-[var(--foreground)]">{k.name}</span>
                                                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-medium ${
                                                        k.status === "active"
                                                            ? "bg-emerald-500/10 text-emerald-500"
                                                            : "bg-rose-500/10 text-rose-500"
                                                    }`}>{k.status}</span>
                                                </div>
                                                <span className="font-mono text-[10px] text-[var(--muted)]">•••• {k.lastFour}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex flex-col gap-1.5">
                                                <div className="flex items-center justify-between text-[10px]">
                                                    <span className="text-[var(--foreground)] font-medium">{formatPrice(k.usedToday || 0)}</span>
                                                    <span className="text-[var(--muted)]">{formatPrice(k.dailyLimit || 985000)}</span>
                                                </div>
                                                <div className="w-full h-1 bg-[var(--border)] rounded-full overflow-hidden">
                                                    <div
                                                        className={`h-full rounded-full ${(k.usedToday || 0) > (k.dailyLimit || 985000) * 0.8 ? "bg-amber-500" : "bg-[var(--accent)]"}`}
                                                        style={{ width: `${Math.min(((k.usedToday || 0) / (k.dailyLimit || 985000)) * 100, 100)}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            {k.hasRecentOrder ? (
                                                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-medium">
                                                    <Wifi size={10} /> Active
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[var(--foreground)]/5 text-[var(--muted)] text-[10px]">
                                                    <WifiOff size={10} /> Inactive
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="text-[11px] text-[var(--foreground)] font-mono">{fmtDate(k.lastUsed)}</span>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <button
                                                    onClick={() => handleRevoke(k._id, k.status)}
                                                    title={k.status === "active" ? "Revoke" : "Activate"}
                                                    className="p-1.5 rounded-lg border border-[var(--border)] text-[var(--muted)] hover:text-amber-500 hover:border-amber-500/30 hover:bg-amber-500/10 transition-all"
                                                >
                                                    {k.status === "active" ? <Ban size={13} /> : <CheckCircle size={13} />}
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(k._id)}
                                                    title="Delete"
                                                    className="p-1.5 rounded-lg border border-[var(--border)] text-[var(--muted)] hover:text-rose-500 hover:border-rose-500/30 hover:bg-rose-500/10 transition-all"
                                                >
                                                    <Trash2 size={13} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {!keys.length && (
                                    <tr><td colSpan={6} className="text-center py-12 text-[var(--muted)] text-xs">No API keys found.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile cards */}
                    <div className="lg:hidden space-y-2">
                        {keys.map(k => (
                            <div key={k._id} className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--card)] space-y-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-7 h-7 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center">
                                            <User size={13} />
                                        </div>
                                        <div>
                                            <p className="text-xs font-medium text-[var(--foreground)]">{k.userDetails?.name || "Unknown"}</p>
                                            <p className="text-[10px] text-[var(--muted)]">{k.userDetails?.email}</p>
                                        </div>
                                    </div>
                                    {k.hasRecentOrder
                                        ? <span className="text-[10px] text-emerald-500 flex items-center gap-1"><Wifi size={9} /> Active</span>
                                        : <span className="text-[10px] text-[var(--muted)] flex items-center gap-1"><WifiOff size={9} /> Inactive</span>}
                                </div>
                                <div className="flex items-center justify-between text-[10px]">
                                    <span className="font-medium text-[var(--foreground)]">{k.name}</span>
                                    <span className="font-mono text-[var(--muted)]">•••• {k.lastFour}</span>
                                </div>
                                <div>
                                    <div className="flex justify-between text-[10px] mb-1">
                                        <span className="text-[var(--muted)]">Usage</span>
                                        <span className="text-[var(--foreground)]">{formatPrice(k.usedToday || 0)} / {formatPrice(k.dailyLimit || 985000)}</span>
                                    </div>
                                    <div className="w-full h-1 bg-[var(--border)] rounded-full overflow-hidden">
                                        <div className="bg-[var(--accent)] h-full rounded-full" style={{ width: `${Math.min(((k.usedToday || 0) / (k.dailyLimit || 985000)) * 100, 100)}%` }} />
                                    </div>
                                </div>
                                <div className="flex gap-2 pt-1">
                                    <button onClick={() => handleRevoke(k._id, k.status)} className="flex-1 py-1.5 flex items-center justify-center gap-1 rounded-lg border border-[var(--border)] text-[var(--muted)] text-xs hover:text-amber-500 hover:border-amber-500/30 transition-all">
                                        {k.status === "active" ? <><Ban size={11}/> Revoke</> : <><CheckCircle size={11}/> Activate</>}
                                    </button>
                                    <button onClick={() => handleDelete(k._id)} className="flex-1 py-1.5 flex items-center justify-center gap-1 rounded-lg border border-[var(--border)] text-[var(--muted)] text-xs hover:text-rose-500 hover:border-rose-500/30 transition-all">
                                        <Trash2 size={11}/> Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                        {!keys.length && <div className="py-16 text-center text-xs text-[var(--muted)] border border-dashed border-[var(--border)] rounded-xl">No API keys found.</div>}
                    </div>
                </>
            ) : (
                <>
                    {/* Requests table */}
                    <div className="hidden lg:block rounded-xl overflow-hidden border border-[var(--border)]">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-[var(--background)] border-b border-[var(--border)]">
                                <tr className="text-[var(--muted)]">
                                    <th className="px-4 py-3 font-medium">User</th>
                                    <th className="px-4 py-3 font-medium">Contact</th>
                                    <th className="px-4 py-3 font-medium">Est. Sales</th>
                                    <th className="px-4 py-3 font-medium">Games</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--border)] bg-[var(--card)]">
                                {requests.map(r => (
                                    <tr key={r._id} className="hover:bg-[var(--foreground)]/[0.01]">
                                        <td className="px-4 py-3">
                                            <p className="font-medium text-[var(--foreground)]">{r.name}</p>
                                            <p className="text-[10px] text-[var(--muted)]">{r.email}</p>
                                        </td>
                                        <td className="px-4 py-3 font-mono text-[var(--foreground)]">{r.number}</td>
                                        <td className="px-4 py-3 font-medium text-[var(--accent)]">₹{r.monthlySell}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex flex-wrap gap-1">
                                                {r.games.split(",").map((g, i) => (
                                                    <span key={i} className="px-1.5 py-0.5 rounded bg-[var(--foreground)]/5 border border-[var(--border)] text-[10px] text-[var(--muted)] whitespace-nowrap">{g.trim()}</span>
                                                ))}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {!requests.length && (
                                    <tr><td colSpan={4} className="text-center py-12 text-[var(--muted)] text-xs">No requests yet.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile */}
                    <div className="lg:hidden space-y-2">
                        {requests.map(r => (
                            <div key={r._id} className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--card)] space-y-2">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-xs font-medium text-[var(--foreground)]">{r.name}</p>
                                        <p className="text-[10px] text-[var(--muted)]">{r.email}</p>
                                    </div>
                                    <span className="text-xs font-medium text-[var(--accent)]">₹{r.monthlySell}</span>
                                </div>
                                <p className="text-[10px] font-mono text-[var(--muted)]">{r.number}</p>
                                <div className="flex flex-wrap gap-1">
                                    {r.games.split(",").map((g, i) => (
                                        <span key={i} className="px-1.5 py-0.5 rounded bg-[var(--foreground)]/5 border border-[var(--border)] text-[10px] text-[var(--muted)]">{g.trim()}</span>
                                    ))}
                                </div>
                            </div>
                        ))}
                        {!requests.length && <div className="py-16 text-center text-xs text-[var(--muted)] border border-dashed border-[var(--border)] rounded-xl">No requests yet.</div>}
                    </div>
                </>
            )}
        </div>
    );
}
