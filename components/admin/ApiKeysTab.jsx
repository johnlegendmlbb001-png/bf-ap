"use client";

import { useEffect, useState } from "react";
import { 
    RefreshCcw, 
    User, 
    Wifi, 
    WifiOff, 
    Trash2, 
    Ban, 
    CheckCircle,
    Clock,
    Phone,
    XCircle
} from "lucide-react";
import { formatPrice } from "@/utils/currency";
import apiClient from "@/utils/apiClient";
import InfoTooltip from "@/components/UI/InfoTooltip";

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

    const handleRequestStatus = async (requestId, newStatus) => {
        if (!confirm(`Mark this request as ${newStatus}?`)) return;
        try {
            const res = await apiClient.patch(`/api/owner/api-access-requests/${requestId}`, { status: newStatus });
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
                <div className="space-y-3 animate-pulse">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="p-4 rounded-xl border border-[var(--border)] bg-[var(--card)] space-y-3">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-lg bg-[var(--background)]" />
                                    <div className="space-y-1.5">
                                        <div className="h-4 w-32 bg-[var(--background)] rounded" />
                                        <div className="h-3 w-48 bg-[var(--background)] rounded" />
                                    </div>
                                </div>
                                <div className="h-4 w-14 bg-[var(--background)] rounded-full" />
                            </div>
                            <div className="h-2 w-full bg-[var(--background)] rounded-full" />
                            <div className="flex gap-2 pt-1">
                                <div className="flex-1 h-8 rounded-lg bg-[var(--background)]" />
                                <div className="flex-1 h-8 rounded-lg bg-[var(--background)]" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : activeTab === "keys" ? (
                <>
                    {/* Desktop table */}
                    <div className="hidden lg:block rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--card)]">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-[var(--background)] border-b border-[var(--border)]">
                                <tr className="text-[var(--muted)]">
                                    <th className="px-4 py-3 font-medium">Developer</th>
                                    <th className="px-4 py-3 font-medium">Key & Status</th>
                                    <th className="px-4 py-3 font-medium">
                                        <div className="flex items-center gap-1.5">
                                            <span>Daily Quota</span>
                                            <InfoTooltip
                                                title="Daily Limit & Usage"
                                                description="Resets every 24 hours at midnight IST. Tracks total transaction volume executed using this developer key."
                                            />
                                        </div>
                                    </th>
                                    <th className="px-4 py-3 font-medium">Activity</th>
                                    <th className="px-4 py-3 font-medium">Last Used</th>
                                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--border)]">
                                {keys.map(k => {
                                    const limit = k.dailyLimit || 985000;
                                    const used = k.usedToday || 0;
                                    const pct = Math.min((used / limit) * 100, 100);
                                    const isNearLimit = pct > 80;

                                    return (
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
                                                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-medium uppercase tracking-wider ${
                                                            k.status === "active"
                                                                ? "bg-emerald-500/10 text-emerald-500"
                                                                : "bg-rose-500/10 text-rose-500"
                                                        }`}>{k.status}</span>
                                                    </div>
                                                    <span className="font-mono text-[10px] text-[var(--muted)]">•••• {k.lastFour}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex flex-col gap-1.5 min-w-[140px]">
                                                    <div className="flex items-center justify-between text-[10px]">
                                                        <span className="text-[var(--foreground)] font-medium">{formatPrice(used)}</span>
                                                        <span className="text-[var(--muted)]">{formatPrice(limit)} ({pct.toFixed(0)}%)</span>
                                                    </div>
                                                    <div className="w-full h-1.5 bg-[var(--background)] rounded-full overflow-hidden border border-[var(--border)]/50">
                                                        <div
                                                            className={`h-full rounded-full transition-all duration-300 ${isNearLimit ? "bg-amber-500" : "bg-[var(--accent)]"}`}
                                                            style={{ width: `${pct}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                {k.hasRecentOrder ? (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-medium">
                                                        <Wifi size={10} /> Active
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--foreground)]/5 text-[var(--muted)] text-[10px]">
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
                                                        title={k.status === "active" ? "Revoke Key" : "Activate Key"}
                                                        className="p-1.5 rounded-lg border border-[var(--border)] text-[var(--muted)] hover:text-amber-500 hover:border-amber-500/30 hover:bg-amber-500/10 transition-all"
                                                    >
                                                        {k.status === "active" ? <Ban size={13} /> : <CheckCircle size={13} />}
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(k._id)}
                                                        title="Delete Key"
                                                        className="p-1.5 rounded-lg border border-[var(--border)] text-[var(--muted)] hover:text-rose-500 hover:border-rose-500/30 hover:bg-rose-500/10 transition-all"
                                                    >
                                                        <Trash2 size={13} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                                {!keys.length && (
                                    <tr><td colSpan={6} className="text-center py-12 text-[var(--muted)] text-xs">No API keys found.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile cards */}
                    <div className="lg:hidden space-y-2.5">
                        {keys.map(k => {
                            const limit = k.dailyLimit || 985000;
                            const used = k.usedToday || 0;
                            const pct = Math.min((used / limit) * 100, 100);
                            const isNearLimit = pct > 80;

                            return (
                                <div key={k._id} className="p-3 rounded-xl border border-[var(--border)] bg-[var(--card)] space-y-2.5">
                                    {/* Top row: Developer details & Status */}
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex items-center gap-2 min-w-0">
                                            <div className="w-7 h-7 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center flex-shrink-0">
                                                <User size={13} />
                                            </div>
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-1.5 flex-wrap">
                                                    <p className="text-xs font-semibold text-[var(--foreground)] truncate">{k.userDetails?.name || "Unknown"}</p>
                                                    <span className={`px-1.5 py-0.2 rounded text-[9px] font-medium uppercase tracking-wider ${
                                                        k.status === "active"
                                                            ? "bg-emerald-500/10 text-emerald-500"
                                                            : "bg-rose-500/10 text-rose-500"
                                                    }`}>{k.status}</span>
                                                    {k.hasRecentOrder ? (
                                                        <span className="text-[9px] text-emerald-500 flex items-center gap-0.5 px-1 py-0.2 rounded bg-emerald-500/10" title="Active connection"><Wifi size={8} /></span>
                                                    ) : (
                                                        <span className="text-[9px] text-[var(--muted)] flex items-center gap-0.5 px-1 py-0.2 rounded bg-[var(--foreground)]/5" title="Inactive connection"><WifiOff size={8} /></span>
                                                    )}
                                                </div>
                                                <p className="text-[10px] text-[var(--muted)] truncate">{k.userDetails?.email}</p>
                                            </div>
                                        </div>

                                        {/* Key Name & Masked digits */}
                                        <div className="text-right flex-shrink-0">
                                            <div className="text-xs font-medium text-[var(--foreground)]">{k.name}</div>
                                            <div className="text-[10px] font-mono text-[var(--muted)]">•••• {k.lastFour}</div>
                                        </div>
                                    </div>

                                    {/* Usage progress bar */}
                                    <div>
                                        <div className="flex justify-between items-center text-[10px] mb-1">
                                            <div className="flex items-center gap-1 text-[var(--muted)]">
                                                <span>Usage</span>
                                                <InfoTooltip
                                                    title="Daily Quota"
                                                    description={`Limit: ${formatPrice(limit)} per 24 hours. Resets at midnight IST.`}
                                                />
                                            </div>
                                            <span className="text-[var(--foreground)] font-medium">
                                                {formatPrice(used)} <span className="text-[var(--muted)] font-normal">/ {formatPrice(limit)}</span>
                                            </span>
                                        </div>
                                        <div className="w-full h-1 bg-[var(--background)] rounded-full overflow-hidden border border-[var(--border)]/40">
                                            <div
                                                className={`h-full rounded-full transition-all duration-300 ${isNearLimit ? "bg-amber-500" : "bg-[var(--accent)]"}`}
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>
                                    </div>

                                    {/* Footer: Last active timestamp & actions */}
                                    <div className="flex items-center justify-between pt-1 border-t border-[var(--border)]/40 text-[10px] text-[var(--muted)]">
                                        <div className="flex items-center gap-1">
                                            <Clock size={10} />
                                            <span>Last: <span className="text-[var(--foreground)] font-mono">{fmtDate(k.lastUsed)}</span></span>
                                        </div>

                                        <div className="flex items-center gap-1.5">
                                            <button
                                                onClick={() => handleRevoke(k._id, k.status)}
                                                className="px-2 py-1 flex items-center gap-1 rounded-md border border-[var(--border)] text-[var(--muted)] text-[10px] hover:text-amber-500 hover:border-amber-500/30 active:scale-[0.98] transition-all"
                                            >
                                                {k.status === "active" ? <><Ban size={10}/> Revoke</> : <><CheckCircle size={10}/> Activate</>}
                                            </button>
                                            <button
                                                onClick={() => handleDelete(k._id)}
                                                className="px-2 py-1 flex items-center gap-1 rounded-md border border-[var(--border)] text-[var(--muted)] text-[10px] hover:text-rose-500 hover:border-rose-500/30 active:scale-[0.98] transition-all"
                                            >
                                                <Trash2 size={10}/> Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                        {!keys.length && <div className="py-16 text-center text-xs text-[var(--muted)] border border-dashed border-[var(--border)] rounded-xl">No API keys found.</div>}
                    </div>
                </>
            ) : (
                <>
                    {/* Requests table */}
                    <div className="hidden lg:block rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--card)]">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-[var(--background)] border-b border-[var(--border)]">
                                <tr className="text-[var(--muted)]">
                                    <th className="px-4 py-3 font-medium">Developer</th>
                                    <th className="px-4 py-3 font-medium">Contact</th>
                                    <th className="px-4 py-3 font-medium">Est. Monthly Volume</th>
                                    <th className="px-4 py-3 font-medium">Games / Use Cases</th>
                                    <th className="px-4 py-3 font-medium">Requested At</th>
                                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--border)]">
                                {requests.map(r => (
                                    <tr key={r._id} className="hover:bg-[var(--foreground)]/[0.01] transition-colors">
                                        <td className="px-4 py-3">
                                            <p className="font-medium text-[var(--foreground)]">{r.name}</p>
                                            <p className="text-[10px] text-[var(--muted)]">{r.email}</p>
                                        </td>
                                        <td className="px-4 py-3 font-mono text-[var(--foreground)]">{r.number}</td>
                                        <td className="px-4 py-3 font-semibold text-[var(--accent)]">₹{Number(r.monthlySell)?.toLocaleString("en-IN") || r.monthlySell}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex flex-wrap gap-1">
                                                {r.games.split(",").map((g, i) => (
                                                    <span key={i} className="px-2 py-0.5 rounded bg-[var(--foreground)]/5 border border-[var(--border)] text-[10px] text-[var(--foreground)] whitespace-nowrap">{g.trim()}</span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-1.5 text-[11px] font-mono text-[var(--muted)]">
                                                <Clock size={12} className="text-[var(--muted)]" />
                                                <span>{fmtDate(r.createdAt)}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="flex items-center justify-end gap-1.5">
                                                {r.status === "approved" ? (
                                                    <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-500">Approved</span>
                                                ) : r.status === "rejected" ? (
                                                    <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-rose-500/10 text-rose-500">Rejected</span>
                                                ) : (
                                                    <>
                                                        <button
                                                            onClick={() => handleRequestStatus(r._id, "approved")}
                                                            title="Approve Request"
                                                            className="p-1.5 rounded-lg border border-[var(--border)] text-emerald-500 hover:bg-emerald-500/10 hover:border-emerald-500/30 transition-all"
                                                        >
                                                            <CheckCircle size={13} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleRequestStatus(r._id, "rejected")}
                                                            title="Reject Request"
                                                            className="p-1.5 rounded-lg border border-[var(--border)] text-rose-500 hover:bg-rose-500/10 hover:border-rose-500/30 transition-all"
                                                        >
                                                            <XCircle size={13} />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {!requests.length && (
                                    <tr><td colSpan={6} className="text-center py-12 text-[var(--muted)] text-xs">No requests yet.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Requests Mobile */}
                    <div className="lg:hidden space-y-2">
                        {requests.map(r => (
                            <div key={r._id} className="p-3 rounded-xl border border-[var(--border)] bg-[var(--card)] space-y-2.5">
                                {/* Top row: User info & Monthly Volume */}
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                            <p className="text-xs font-semibold text-[var(--foreground)] truncate">{r.name}</p>
                                            <span className={`px-1.5 py-0.2 rounded text-[9px] font-medium uppercase tracking-wider ${
                                                r.status === "approved"
                                                    ? "bg-emerald-500/10 text-emerald-500"
                                                    : r.status === "rejected"
                                                        ? "bg-rose-500/10 text-rose-500"
                                                        : "bg-amber-500/10 text-amber-500"
                                            }`}>
                                                {r.status || "pending"}
                                            </span>
                                        </div>
                                        <p className="text-[10px] text-[var(--muted)] truncate">{r.email}</p>
                                    </div>
                                    <div className="text-right flex-shrink-0">
                                        <div className="text-xs font-bold text-[var(--accent)]">
                                            ₹{Number(r.monthlySell)?.toLocaleString("en-IN") || r.monthlySell}
                                        </div>
                                        <div className="text-[9px] text-[var(--muted)]">est. / mo</div>
                                    </div>
                                </div>

                                {/* Meta details: Contact, Time, Games */}
                                <div className="flex items-center justify-between text-[10px] text-[var(--muted)] pt-1 border-t border-[var(--border)]/40">
                                    <div className="flex items-center gap-1 font-mono text-[var(--foreground)]">
                                        <Phone size={10} className="text-[var(--muted)]" />
                                        <span>{r.number}</span>
                                    </div>
                                    <div className="flex items-center gap-1 font-mono">
                                        <Clock size={10} />
                                        <span>{fmtDate(r.createdAt)}</span>
                                    </div>
                                </div>

                                {/* Games tags */}
                                <div className="flex items-center gap-1.5 flex-wrap">
                                    {r.games.split(",").map((g, i) => (
                                        <span key={i} className="px-1.5 py-0.5 rounded bg-[var(--foreground)]/[0.04] border border-[var(--border)] text-[9px] text-[var(--foreground)]">
                                            {g.trim()}
                                        </span>
                                    ))}
                                </div>

                                {/* Action Buttons if pending */}
                                {(!r.status || r.status === "pending") && (
                                    <div className="flex gap-2 pt-1">
                                        <button
                                            onClick={() => handleRequestStatus(r._id, "approved")}
                                            className="flex-1 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 hover:bg-emerald-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-1"
                                        >
                                            <CheckCircle size={12} /> Approve
                                        </button>
                                        <button
                                            onClick={() => handleRequestStatus(r._id, "rejected")}
                                            className="flex-1 py-1.5 rounded-lg text-xs font-medium bg-rose-500/10 text-rose-500 border border-rose-500/20 hover:bg-rose-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-1"
                                        >
                                            <XCircle size={12} /> Reject
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                        {!requests.length && <div className="py-16 text-center text-xs text-[var(--muted)] border border-dashed border-[var(--border)] rounded-xl">No requests yet.</div>}
                    </div>
                </>
            )}
        </div>
    );
}
