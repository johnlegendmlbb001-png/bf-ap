"use client";

import { useState, useEffect } from "react";
import { FiGift, FiPlus, FiCopy, FiCheck, FiClock, FiUser, FiTrash2 } from "react-icons/fi";
import { Loader2 } from "lucide-react";
import { formatPrice } from "@/utils/currency";
import apiClient from "@/utils/apiClient";

const INPUT = "w-full px-3 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]";

export default function RedeemCodesTab() {
    const [amount,      setAmount]      = useState("");
    const [quantity,    setQuantity]    = useState("");
    const [isSeries,    setIsSeries]    = useState(false);
    const [customCode,  setCustomCode]  = useState("");
    const [maxUses,     setMaxUses]     = useState("");
    const [generating,  setGenerating]  = useState(false);
    const [codes,       setCodes]       = useState([]);
    const [copiedCode,  setCopiedCode]  = useState(null);
    const [loading,     setLoading]     = useState(true);
    const [page,        setPage]        = useState(1);
    const [pagination,  setPagination]  = useState({ total: 0, pages: 1 });
    const [summary,     setSummary]     = useState({ total: 0, totalUsed: 0 });

    const fetchCodes = async (p = page) => {
        try {
            setLoading(true);
            const res = await apiClient.get(`/api/admin/redeem-codes?page=${p}&limit=10`);
            if (res.data.success) {
                setCodes(res.data.codes);
                setSummary(res.data.summary);
                setPagination(res.data.pagination);
            }
        } catch { } finally { setLoading(false); }
    };

    useEffect(() => { fetchCodes(page); }, [page]);

    const handleGenerate = async (e) => {
        e.preventDefault();
        setGenerating(true);
        try {
            const rate = Number(process.env.NEXT_PUBLIC_USD_RATE) || 98;
            const res = await apiClient.post("/api/admin/redeem-codes", {
                amount: Math.round(Number(amount) * rate),
                quantity: isSeries ? 1 : Number(quantity),
                isSeries,
                customCode: isSeries ? customCode : "",
                maxUses: isSeries ? Number(maxUses) : 1,
            });
            if (res.data.success) {
                alert(res.data.message + (isSeries ? "" : "\n\nGenerated Codes:\n" + res.data.codes.join("\n")));
                setAmount(""); setQuantity(""); setCustomCode(""); setMaxUses("");
                fetchCodes();
            } else { alert(res.data.message); }
        } catch { alert("Failed to generate codes"); }
        finally { setGenerating(false); }
    };

    const handleExpire = async (id) => {
        if (!confirm("Expire / delete this code?")) return;
        try {
            const res = await apiClient.delete(`/api/admin/redeem-codes?id=${id}`);
            if (res.data.success) fetchCodes();
            else alert(res.data.message);
        } catch { alert("Failed"); }
    };

    const copy = (code) => {
        navigator.clipboard.writeText(code);
        setCopiedCode(code);
        setTimeout(() => setCopiedCode(null), 2000);
    };

    return (
        <div className="space-y-4 pb-8">

            {/* ── SUMMARY ── */}
            <div className="grid grid-cols-3 gap-2">
                {[
                    { label: "Total Codes", value: summary.total,                      cls: "text-[var(--foreground)]" },
                    { label: "Claimed",     value: summary.totalUsed,                  cls: "text-emerald-500" },
                    { label: "Available",   value: summary.total - summary.totalUsed,  cls: "text-amber-500"  },
                ].map(s => (
                    <div key={s.label} className="p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] text-center">
                        <p className="text-[10px] text-[var(--muted)]">{s.label}</p>
                        <p className={`text-base font-bold font-mono ${s.cls}`}>{s.value}</p>
                    </div>
                ))}
            </div>

            {/* ── GENERATOR ── */}
            <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border)]">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                        <FiGift size={13} className="text-[var(--accent)]" />
                        <span className="text-xs font-medium text-[var(--foreground)]">Generator</span>
                    </div>
                    <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--background)] border border-[var(--border)]">
                        {["Unique", "Series"].map((label, i) => (
                            <button
                                key={label}
                                onClick={() => setIsSeries(i === 1)}
                                className={`px-3 py-1 rounded-md text-[11px] font-medium transition-all ${(i === 1) === isSeries ? "bg-[var(--accent)] text-white" : "text-[var(--muted)] hover:text-[var(--foreground)]"}`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </div>

                <form onSubmit={handleGenerate} className="flex flex-wrap gap-2 items-end">
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] text-[var(--muted)]">Value ($)</label>
                        <input type="number" required value={amount} onChange={e => setAmount(e.target.value)} placeholder="500" className={INPUT + " w-28"} />
                    </div>

                    {isSeries ? (
                        <>
                            <div className="flex flex-col gap-1 flex-1 min-w-[120px]">
                                <label className="text-[10px] text-[var(--muted)]">Code String</label>
                                <input type="text" required={isSeries} value={customCode} onChange={e => setCustomCode(e.target.value)} placeholder="BONUS500" className={INPUT + " uppercase"} />
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-[10px] text-[var(--muted)]">Max Uses</label>
                                <input type="number" required={isSeries} value={maxUses} onChange={e => setMaxUses(e.target.value)} placeholder="100" className={INPUT + " w-24"} />
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col gap-1 flex-1 min-w-[100px]">
                            <label className="text-[10px] text-[var(--muted)]">Code Count</label>
                            <input type="number" required={!isSeries} value={quantity} onChange={e => setQuantity(e.target.value)} placeholder="10" className={INPUT} />
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={generating}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent)] text-white text-xs font-medium hover:brightness-110 disabled:opacity-50 transition-all"
                    >
                        {generating ? <Loader2 size={12} className="animate-spin" /> : <FiPlus size={12} />}
                        {isSeries ? "Create Series" : "Generate"}
                    </button>
                </form>
            </div>

            {/* ── CODES TABLE ── */}
            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[var(--foreground)] flex items-center gap-1.5">
                        <FiClock size={12} className="text-[var(--muted)]" /> Recent Codes
                    </span>
                    <span className="text-[10px] text-[var(--muted)]">{pagination.total || codes.length} records</span>
                </div>

                {/* Desktop */}
                <div className="hidden lg:block rounded-xl border border-[var(--border)] overflow-hidden">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-[var(--background)] border-b border-[var(--border)]">
                            <tr className="text-[var(--muted)]">
                                <th className="px-4 py-2.5 font-medium">Code</th>
                                <th className="px-4 py-2.5 font-medium">Type</th>
                                <th className="px-4 py-2.5 font-medium">Value</th>
                                <th className="px-4 py-2.5 font-medium">Activity</th>
                                <th className="px-4 py-2.5 font-medium">Owner</th>
                                <th className="px-4 py-2.5 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border)] bg-[var(--card)]">
                            {loading ? (
                                <tr><td colSpan={6} className="py-10 text-center text-[var(--muted)]"><Loader2 size={16} className="animate-spin mx-auto" /></td></tr>
                            ) : codes.length === 0 ? (
                                <tr><td colSpan={6} className="py-10 text-center text-[var(--muted)]">No records</td></tr>
                            ) : codes.map(code => (
                                <tr key={code._id} className="group hover:bg-[var(--foreground)]/[0.01] transition-colors">
                                    <td className="px-4 py-2.5">
                                        <div className="flex items-center gap-1.5">
                                            <span className="font-mono font-semibold text-[var(--accent)] tracking-tight">{code.code}</span>
                                            <button onClick={() => copy(code.code)} className="opacity-0 group-hover:opacity-60 hover:!opacity-100 text-[var(--muted)] transition-all">
                                                {copiedCode === code.code ? <FiCheck size={11} /> : <FiCopy size={11} />}
                                            </button>
                                        </div>
                                    </td>
                                    <td className="px-4 py-2.5">
                                        <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${code.isSeries ? "bg-purple-500/10 text-purple-500" : "bg-blue-500/10 text-blue-500"}`}>
                                            {code.isSeries ? "Series" : "Unique"}
                                        </span>
                                    </td>
                                    <td className="px-4 py-2.5 font-medium text-[var(--foreground)]">{formatPrice(code.value)}</td>
                                    <td className="px-4 py-2.5">
                                        {code.isSeries ? (
                                            <div className="flex items-center gap-2">
                                                <div className="w-20 h-1 bg-[var(--border)] rounded-full overflow-hidden">
                                                    <div className="h-full bg-[var(--accent)] rounded-full" style={{ width: `${Math.min(100, ((code.claimedBy?.length || 0) / code.maxUses) * 100)}%` }} />
                                                </div>
                                                <span className="text-[10px] text-[var(--muted)]">{code.claimedBy?.length || 0}/{code.maxUses}</span>
                                            </div>
                                        ) : (
                                            <span className={`flex items-center gap-1.5 text-[10px] font-medium ${code.status === "active" ? "text-emerald-500" : "text-rose-500"}`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${code.status === "active" ? "bg-emerald-500 animate-pulse" : "bg-rose-500"}`} />
                                                {code.status}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-2.5">
                                        {code.isSeries ? (
                                            <span className="text-[10px] text-[var(--muted)]">Multi-user</span>
                                        ) : code.status === "used" && code.usedBy ? (
                                            <div>
                                                <p className="font-medium text-[var(--foreground)] truncate max-w-[100px]">{code.usedBy.name}</p>
                                                <p className="text-[10px] text-[var(--muted)]">{new Date(code.usedAt).toLocaleDateString("en-IN")}</p>
                                            </div>
                                        ) : (
                                            <span className="text-[var(--muted)]">—</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-2.5 text-right">
                                        {(code.status === "active" || code.isSeries) && (
                                            <button onClick={() => handleExpire(code._id)} className="p-1.5 rounded-lg text-[var(--muted)] hover:text-rose-500 hover:bg-rose-500/10 transition-all">
                                                <FiTrash2 size={12} />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobile */}
                <div className="lg:hidden space-y-2">
                    {codes.map(code => (
                        <div key={code._id} className="p-3.5 rounded-xl bg-[var(--card)] border border-[var(--border)] space-y-2.5">
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-2">
                                    <span className="font-mono font-semibold text-[var(--accent)]">{code.code}</span>
                                    <button onClick={() => copy(code.code)} className="text-[var(--muted)]">
                                        {copiedCode === code.code ? <FiCheck size={12} /> : <FiCopy size={12} />}
                                    </button>
                                </div>
                                <span className="font-medium text-[var(--foreground)]">{formatPrice(code.value)}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${code.isSeries ? "bg-purple-500/10 text-purple-500" : "bg-blue-500/10 text-blue-500"}`}>
                                    {code.isSeries ? "Series" : "Unique"}
                                </span>
                                {code.isSeries ? (
                                    <span className="text-[10px] text-[var(--muted)]">{code.claimedBy?.length || 0}/{code.maxUses} uses</span>
                                ) : (
                                    <span className={`text-[10px] font-medium ${code.status === "active" ? "text-emerald-500" : "text-rose-500"}`}>{code.status}</span>
                                )}
                                {(code.status === "active" || code.isSeries) && (
                                    <button onClick={() => handleExpire(code._id)} className="text-[var(--muted)] hover:text-rose-500 transition-colors">
                                        <FiTrash2 size={13} />
                                    </button>
                                )}
                            </div>
                            {!code.isSeries && code.status === "used" && code.usedBy && (
                                <p className="text-[10px] text-[var(--muted)] pt-1 border-t border-[var(--border)]">
                                    Used by <span className="font-medium text-[var(--foreground)]">{code.usedBy.name}</span> · {new Date(code.usedAt).toLocaleDateString("en-IN")}
                                </p>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* ── PAGINATION ── */}
            {pagination.pages > 1 && (
                <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]">
                    <span className="text-xs text-[var(--muted)]">Page {pagination.currentPage} of {pagination.pages}</span>
                    <div className="flex gap-2">
                        <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1||loading}
                            className="px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-30 transition-colors">
                            Previous
                        </button>
                        <button onClick={() => setPage(p => Math.min(pagination.pages, p+1))} disabled={page===pagination.pages||loading}
                            className="px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-30 transition-colors">
                            Next
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
