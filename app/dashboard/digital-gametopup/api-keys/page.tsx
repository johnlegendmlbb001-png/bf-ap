"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    KeyRound, Plus, ShieldCheck, Globe, Activity,
    Settings2, RotateCw, Trash2, Copy, Check, X,
    AlertCircle, FileCode, Lock, Save, ExternalLink, Info,
    Sparkles
} from "lucide-react";
import Link from "next/link";
import { useAuthStore } from "../../../../store/useAuthStore";
import { formatPrice } from "@/utils/currency";
import apiClient from "@/utils/apiClient";
import CopyButton from "@/components/UI/CopyButton";
import { useClipboard } from "@/hooks/useClipboard";

interface ApiKey {
    _id: string;
    name: string;
    lastFour: string;
    status: string;
    createdAt: string;
    lastUsed: string | null;
    lastUsedIp: string | null;
    allowedIps: string[];
    dailyLimit: number;
    usedToday: number;
    rawKey?: string;
}

export default function ApiKeysPage() {
    const { userDetails } = useAuthStore();
    const [keys, setKeys] = useState<ApiKey[]>([]);
    const [loading, setLoading] = useState(true);
    const [newKeyName, setNewKeyName] = useState("");
    const [isCreating, setIsCreating] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [newlyCreatedKey, setNewlyCreatedKey] = useState<string | null>(null);
    const [toastMsg, setToastMsg] = useState<string | null>(null);

    // Interactive confirmation & info states
    const [confirmAction, setConfirmAction] = useState<{ id: string; type: 'revoke' | 'regenerate' } | null>(null);
    const [revealedInfoId, setRevealedInfoId] = useState<string | null>(null);
    const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);
    const { copy: copyText } = useClipboard();

    const showToast = (msg: string) => {
        setToastMsg(msg);
        setTimeout(() => setToastMsg(null), 3500);
    };

    // Security Edit States
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editValues, setEditValues] = useState<{ name: string; dailyLimit: number; allowedIpString: string }>({
        name: "",
        dailyLimit: 0,
        allowedIpString: ""
    });
    const [isUpdating, setIsUpdating] = useState(false);
    const hasFetched = useRef(false);

    // Request Access States
    const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
    const [requestForm, setRequestForm] = useState({ name: "", number: "", monthlySell: "", games: "" });
    const [isRequesting, setIsRequesting] = useState(false);
    const [requestMsg, setRequestMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const fetchKeys = async () => {
        try {
            const res = await apiClient.get("/api/user/keys");
            const data = res.data;
            if (data.success) {
                setKeys(data.keys);
            }
        } catch (err) {
            console.error("Failed to fetch keys", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!hasFetched.current) {
            hasFetched.current = true;
            fetchKeys();
        }
    }, []);

    const handleCreateKey = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newKeyName.trim()) return;

        if (userDetails.userType !== "member" && userDetails.userType !== "owner") {
            setError("Only members can generate API keys.");
            setIsCreating(false);
            return;
        }

        setIsCreating(true);
        setError(null);

        try {
            const res = await apiClient.post("/api/user/keys", { name: newKeyName.trim() });
            const data = res.data;
            if (data.success) {
                setKeys([data.key, ...keys]);
                setNewlyCreatedKey(data.key.rawKey);
                setNewKeyName("");
                showToast("New API key created successfully!");
            } else {
                setError(data.message || "Failed to create key");
            }
        } catch (err) {
            setError("Server error. Please try again.");
        } finally {
            setIsCreating(false);
        }
    };

    const handleUpdateKey = async (id: string) => {
        setIsUpdating(true);
        setError(null);
        try {
            const res = await apiClient.put(`/api/user/keys/${id}`, {
                name: editValues.name,
                dailyLimit: editValues.dailyLimit,
                allowedIps: editValues.allowedIpString.split(',').map(ip => ip.trim()).filter(ip => ip !== '')
            });
            const data = res.data;
            if (data.success) {
                setKeys(keys.map(k => k._id === id ? data.key : k));
                setEditingId(null);
                showToast("Security settings saved.");
            } else {
                setError(data.message || "Failed to update key");
            }
        } catch (err) {
            setError("Failed to update security settings.");
        } finally {
            setIsUpdating(false);
        }
    };

    const handleRevokeKey = async (id: string) => {
        try {
            const res = await apiClient.delete(`/api/user/keys/${id}`);
            const data = res.data;
            if (data.success) {
                setKeys(keys.filter((k: any) => k._id !== id));
                showToast("API key revoked permanently.");
            } else {
                setError(data.message || "Failed to revoke key");
            }
        } catch (err) {
            console.error("Failed to revoke key", err);
            setError("Failed to revoke key. Please try again.");
        } finally {
            setConfirmAction(null);
        }
    };

    const handleRegenerateKey = async (id: string) => {
        setError(null);
        try {
            const res = await apiClient.patch(`/api/user/keys/${id}`);
            const data = res.data;
            if (data.success) {
                setKeys(keys.map(k => k._id === id ? data.key : k));
                setNewlyCreatedKey(data.key.rawKey);
                showToast("Key regenerated! Copy the new secret.");
            } else {
                setError(data.message || "Failed to regenerate key");
            }
        } catch (err) {
            setError("Failed to regenerate key. Please try again.");
        } finally {
            setConfirmAction(null);
        }
    };

    const startEditing = (key: ApiKey) => {
        setEditingId(key._id);
        setEditValues({
            name: key.name,
            dailyLimit: key.dailyLimit || 1000,
            allowedIpString: (key.allowedIps || []).join(', ')
        });
    };

    const handleRequestAccess = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsRequesting(true);
        setRequestMsg(null);
        try {
            const res = await apiClient.post("/api/api-access-requests", {
                ...requestForm,
                email: userDetails.email
            });
            if (res.data.success) {
                setRequestMsg({ type: 'success', text: "Request submitted! We'll contact you soon." });
                setRequestForm({ name: "", number: "", monthlySell: "", games: "" });
                setTimeout(() => {
                    setIsRequestModalOpen(false);
                    setRequestMsg(null);
                }, 3000);
            } else {
                setRequestMsg({ type: 'error', text: res.data.message || "Failed to submit request." });
            }
        } catch (err: any) {
            setRequestMsg({ type: 'error', text: err.response?.data?.message || "Server error. Please try again." });
        } finally {
            setIsRequesting(false);
        }
    };

    return (
        <div className="space-y-4 relative">
            {/* Interactive Feedback Toast */}
            <AnimatePresence>
                {toastMsg && (
                    <motion.div
                        initial={{ opacity: 0, y: -20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.95 }}
                        className="fixed top-5 right-5 z-[110] flex items-center gap-2 bg-foreground text-background px-3.5 py-2 rounded-xl shadow-xl text-xs font-medium"
                    >
                        <Check size={14} className="text-emerald-500" />
                        <span>{toastMsg}</span>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Top Bar: Compact Action Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--card)]/70 backdrop-blur-md p-3.5 sm:px-4 sm:py-3.5 rounded-2xl border border-[var(--border)] shadow-xs">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--accent)]/20 to-[var(--accent)]/5 text-[var(--accent)] border border-[var(--accent)]/20 flex items-center justify-center shrink-0 shadow-xs">
                        <KeyRound size={17} />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-sm font-bold text-[var(--foreground)] tracking-tight">API Credentials</h2>
                            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[var(--background)] border border-[var(--border)] text-[var(--muted)]">
                                {keys.length}/2
                            </span>
                        </div>
                        <p className="text-[11px] text-[var(--muted)]">Automated REST keys for programmatic top-up orders &amp; webhooks.</p>
                    </div>
                </div>

                <div className="w-full sm:w-auto">
                    {keys.length < 2 ? (
                        (userDetails.userType === "member" || userDetails.userType === "owner") ? (
                            <form onSubmit={handleCreateKey} className="flex items-center gap-2 w-full sm:w-auto">
                                <input
                                    type="text"
                                    placeholder="Label (e.g. Website)"
                                    value={newKeyName}
                                    onChange={(e) => setNewKeyName(e.target.value)}
                                    className="px-3.5 py-2 rounded-xl bg-[var(--background)] border border-[var(--border)] focus:border-[var(--accent)] outline-none transition-all text-xs font-semibold flex-1 sm:w-48 placeholder:text-[var(--muted)]/50 text-[var(--foreground)]"
                                    disabled={isCreating}
                                />
                                <button
                                    type="submit"
                                    disabled={isCreating || !newKeyName.trim()}
                                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-[var(--accent)] to-purple-600 hover:brightness-110 active:scale-95 text-white font-bold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 shadow-md shadow-[var(--accent)]/20 transition-all disabled:opacity-50"
                                >
                                    {isCreating ? <div className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <Plus size={14} />}
                                    <span>New Key</span>
                                </button>
                            </form>
                        ) : (
                            <button
                                onClick={() => setIsRequestModalOpen(true)}
                                className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[var(--accent)] to-purple-600 hover:brightness-110 active:scale-95 text-white text-xs font-bold shadow-md shadow-[var(--accent)]/20 transition-all"
                            >
                                <Lock size={13} /> <span>Request API Access</span>
                            </button>
                        )
                    ) : (
                        <span className="text-[11px] font-mono font-semibold text-[var(--muted)] px-3 py-1.5 rounded-xl bg-[var(--background)] border border-[var(--border)] inline-block">
                            Quota full (2/2 keys)
                        </span>
                    )}
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-between gap-2 text-red-500 text-xs font-medium"
                >
                    <div className="flex items-center gap-2">
                        <AlertCircle size={14} className="shrink-0" />
                        <span>{error}</span>
                    </div>
                    <button onClick={() => setError(null)} className="text-red-500/70 hover:text-red-500">
                        <X size={14} />
                    </button>
                </motion.div>
            )}

            {/* Newly Created Secret Banner */}
            {newlyCreatedKey && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-3.5 rounded-2xl bg-accent/10 border border-accent/30 space-y-2 shadow-sm"
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Sparkles size={14} className="text-accent" />
                            <h3 className="text-accent font-semibold text-xs">Secret API Key Generated</h3>
                            <span className="text-[10px] text-muted-foreground hidden sm:inline">• Save now, never displayed again</span>
                        </div>
                        <button
                            onClick={() => setNewlyCreatedKey(null)}
                            className="text-muted-foreground hover:text-foreground p-0.5 rounded transition-colors"
                        >
                            <X size={14} />
                        </button>
                    </div>
                    <div className="flex items-center gap-2 p-2 rounded-xl bg-background/80 border border-foreground/10 font-mono text-xs">
                        <span className="flex-1 truncate text-accent font-medium select-all">{newlyCreatedKey}</span>
                        <CopyButton
                            text={newlyCreatedKey}
                            variant="icon"
                            iconSize={13}
                            className="bg-accent/15 text-accent hover:bg-accent/25 p-1.5 rounded-lg shrink-0 transition-colors"
                        />
                    </div>
                </motion.div>
            )}

            {/* Keys List */}
            <div className="grid gap-2.5">
                {loading ? (
                    <ApiKeysSkeleton />
                ) : keys.length === 0 ? (
                    <div className="p-8 text-center rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)]/40">
                        <KeyRound className="mx-auto mb-2 text-muted-foreground/40" size={24} />
                        <p className="text-xs font-semibold text-muted-foreground">No active API keys</p>
                        <p className="text-[11px] text-muted-foreground/60 mt-0.5">Generate a key above to start integrating.</p>
                    </div>
                ) : (
                    <AnimatePresence>
                        {keys.map((key: ApiKey) => {
                            const used = key.usedToday || 0;
                            const limit = key.dailyLimit || 1000;
                            const budgetPct = Math.min(Math.round((used / limit) * 100), 100);

                            return (
                                <motion.div
                                    key={key._id}
                                    layout
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="group rounded-2xl border border-[var(--border)] hover:border-[var(--accent)]/40 transition-all bg-[var(--card)]/60 hover:bg-[var(--card)] backdrop-blur-sm p-4 space-y-3 shadow-xs"
                                >
                                    {/* Top Line: Key Name + Status Pill + Compact Action Icons */}
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2 min-w-0">
                                            <h3 className="font-bold text-sm text-[var(--foreground)] truncate">{key.name}</h3>
                                            {key.allowedIps?.length > 0 ? (
                                                <span className="text-[10px] font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0">
                                                    <ShieldCheck size={11} /> IP Locked
                                                </span>
                                            ) : (
                                                <span className="text-[10px] font-mono font-medium bg-[var(--foreground)]/5 text-[var(--muted)] px-2 py-0.5 rounded-full border border-[var(--border)] shrink-0">
                                                    All IPs
                                                </span>
                                            )}
                                        </div>

                                        {/* Top-Right Icon Controls */}
                                        <div className="flex items-center gap-1 shrink-0">
                                            <button
                                                onClick={() => editingId === key._id ? setEditingId(null) : startEditing(key)}
                                                className={`p-1.5 rounded-lg text-xs transition-colors ${
                                                    editingId === key._id
                                                        ? 'bg-[var(--accent)]/15 text-[var(--accent)]'
                                                        : 'text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5'
                                                }`}
                                                title="Edit limits and allowed IPs"
                                            >
                                                {editingId === key._id ? <X size={14} /> : <Settings2 size={14} />}
                                            </button>
                                            <button
                                                onClick={() => setConfirmAction({ id: key._id, type: 'regenerate' })}
                                                className="p-1.5 rounded-lg text-xs text-amber-500 hover:bg-amber-500/10 transition-colors"
                                                title="Regenerate key"
                                            >
                                                <RotateCw size={14} />
                                            </button>
                                            <button
                                                onClick={() => setConfirmAction({ id: key._id, type: 'revoke' })}
                                                className="p-1.5 rounded-lg text-xs text-rose-500 hover:bg-rose-500/10 transition-colors"
                                                title="Revoke key"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Middle Unified Stats Strip */}
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs">
                                        {/* Left: Masked Key Identifier with instant copy + Last IP */}
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <button
                                                onClick={() => {
                                                    copyText(`TK_${key.lastFour}`);
                                                    setCopiedKeyId(key._id);
                                                    setTimeout(() => setCopiedKeyId(null), 2000);
                                                }}
                                                className="font-mono text-[11px] bg-[var(--card)] hover:bg-[var(--foreground)]/5 border border-[var(--border)] px-2.5 py-1 rounded-lg text-[var(--foreground)] font-semibold flex items-center gap-1.5 transition-colors shadow-xs active:scale-95"
                                                title="Click to copy key identifier"
                                            >
                                                <span>TK_••••{key.lastFour}</span>
                                                {copiedKeyId === key._id ? (
                                                    <Check size={11} className="text-emerald-500" />
                                                ) : (
                                                    <Copy size={11} className="text-[var(--muted)]" />
                                                )}
                                            </button>

                                            <button
                                                onClick={() => setRevealedInfoId(revealedInfoId === key._id ? null : key._id)}
                                                className="text-[10px] text-[var(--muted)] hover:text-[var(--accent)] transition-colors flex items-center gap-1 font-medium"
                                                title="Why is the full key masked?"
                                            >
                                                <Info size={11} />
                                                <span>{revealedInfoId === key._id ? "Hide" : "Why hidden?"}</span>
                                            </button>

                                            <span className="text-[var(--border)] hidden sm:inline">•</span>

                                            <span className="text-[11px] text-[var(--muted)] flex items-center gap-1 font-mono">
                                                <Globe size={11} className="text-[var(--accent)]" />
                                                {key.lastUsedIp || "Never used"}
                                            </span>
                                        </div>

                                        {/* Right: Daily Budget Progress */}
                                        <div className="flex items-center gap-2.5 shrink-0">
                                            <div className="flex items-center gap-1 text-[11px]">
                                                <Activity size={12} className="text-[var(--accent)]" />
                                                <span className="font-bold text-[var(--foreground)]">{formatPrice(used)}</span>
                                                <span className="text-[var(--muted)]/70">/ {formatPrice(limit)}</span>
                                            </div>
                                            <div className="w-20 h-1.5 bg-[var(--foreground)]/10 rounded-full overflow-hidden shrink-0">
                                                <div
                                                    style={{ width: `${budgetPct}%` }}
                                                    className={`h-full rounded-full transition-all ${
                                                        budgetPct > 80 ? 'bg-rose-500' : 'bg-[var(--accent)]'
                                                    }`}
                                                />
                                            </div>
                                            <span className={`text-[10px] font-mono font-bold ${budgetPct > 80 ? 'text-rose-500' : 'text-[var(--muted)]'}`}>
                                                {budgetPct}%
                                            </span>
                                        </div>
                                    </div>

                                    {/* Inline Security Notice Popover */}
                                    <AnimatePresence>
                                        {revealedInfoId === key._id && (
                                            <motion.div
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                exit={{ opacity: 0, height: 0 }}
                                                className="p-2.5 rounded-xl bg-accent/5 border border-accent/20 text-xs text-muted-foreground space-y-1 overflow-hidden"
                                            >
                                                <div className="flex items-center justify-between font-semibold text-accent text-xs">
                                                    <span className="flex items-center gap-1.5"><Lock size={12} /> Cryptographic Security Notice</span>
                                                    <button onClick={() => setRevealedInfoId(null)} className="text-muted-foreground hover:text-foreground">
                                                        <X size={12} />
                                                    </button>
                                                </div>
                                                <p className="text-[11px] leading-relaxed">
                                                    Raw API keys are displayed only once upon generation and are strictly hashed on our servers. If you lost your secret, use <strong>Regenerate</strong> above to issue a replacement.
                                                </p>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    {/* Inline Settings Drawer */}
                                    {editingId === key._id && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className="p-3 rounded-xl bg-foreground/5 border border-foreground/10 space-y-2.5 overflow-hidden"
                                        >
                                            <div className="grid sm:grid-cols-2 gap-2">
                                                <div className="space-y-1">
                                                    <label className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Daily Limit (₹ / $)</label>
                                                    <input
                                                        type="number" min={1} max={100000}
                                                        value={editValues.dailyLimit}
                                                        onChange={(e) => setEditValues({ ...editValues, dailyLimit: Math.min(parseInt(e.target.value) || 1, 100000) })}
                                                        className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-2.5 py-1.5 text-xs outline-none focus:border-accent transition-all"
                                                    />
                                                </div>
                                                <div className="space-y-1">
                                                    <div className="flex items-center justify-between">
                                                        <label className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Allowed IPs</label>
                                                        {key.lastUsedIp && !editValues.allowedIpString.includes(key.lastUsedIp) && (
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    const trimmed = editValues.allowedIpString.trim();
                                                                    const updated = trimmed ? `${trimmed}, ${key.lastUsedIp}` : key.lastUsedIp!;
                                                                    setEditValues({ ...editValues, allowedIpString: updated });
                                                                }}
                                                                className="text-[10px] text-accent hover:underline flex items-center gap-0.5 font-mono"
                                                            >
                                                                + Add {key.lastUsedIp}
                                                            </button>
                                                        )}
                                                    </div>
                                                    <input
                                                        type="text" placeholder="e.g. 192.168.1.1 (blank for all)"
                                                        value={editValues.allowedIpString}
                                                        onChange={(e) => setEditValues({ ...editValues, allowedIpString: e.target.value })}
                                                        className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-2.5 py-1.5 text-xs outline-none focus:border-accent transition-all font-mono"
                                                    />
                                                </div>
                                            </div>
                                            <div className="flex gap-2 justify-end pt-1">
                                                <button
                                                    onClick={() => setEditingId(null)}
                                                    className="px-3 py-1 rounded-xl border border-foreground/10 hover:bg-foreground/5 text-muted-foreground text-xs transition-colors"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    onClick={() => handleUpdateKey(key._id)}
                                                    disabled={isUpdating}
                                                    className="px-3.5 py-1 rounded-xl bg-accent text-accent-foreground text-xs font-medium flex items-center gap-1.5 hover:opacity-90 transition-all disabled:opacity-50"
                                                >
                                                    {isUpdating ? "Saving..." : <><Save size={13} /> Save</>}
                                                </button>
                                            </div>
                                        </motion.div>
                                    )}

                                    {/* Inline Interactive Confirmation Drawer */}
                                    {confirmAction?.id === key._id && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className={`p-2.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 overflow-hidden ${
                                                confirmAction.type === 'revoke'
                                                    ? 'bg-red-500/10 border-red-500/25 text-red-500'
                                                    : 'bg-amber-500/10 border-amber-500/25 text-amber-500'
                                            }`}
                                        >
                                            <div className="flex items-center gap-2 text-xs">
                                                <AlertCircle size={14} className="shrink-0" />
                                                <span>
                                                    {confirmAction.type === 'revoke'
                                                        ? 'Revoke key permanently? Active integrations will immediately fail.'
                                                        : 'Regenerate key? Your current key will be invalidated instantly.'}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 shrink-0">
                                                <button
                                                    type="button"
                                                    onClick={() => setConfirmAction(null)}
                                                    className="px-2.5 py-1 text-xs rounded-lg border border-foreground/15 hover:bg-foreground/5 text-foreground transition-colors"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => confirmAction.type === 'revoke' ? handleRevokeKey(key._id) : handleRegenerateKey(key._id)}
                                                    className={`px-3 py-1 text-xs rounded-lg font-medium transition-colors ${
                                                        confirmAction.type === 'revoke'
                                                            ? 'bg-red-500 hover:bg-red-600 text-white'
                                                            : 'bg-amber-500 hover:bg-amber-400 text-black'
                                                    }`}
                                                >
                                                    {confirmAction.type === 'revoke' ? 'Confirm Revoke' : 'Confirm Regenerate'}
                                                </button>
                                            </div>
                                        </motion.div>
                                    )}
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                )}
            </div>

            {/* Bottom Helper Micro-Cards */}
            <div className="grid sm:grid-cols-2 gap-2.5 pt-1">
                {/* Security Card */}
                <div className="p-3.5 rounded-2xl bg-amber-500/5 border border-amber-500/15 space-y-1.5">
                    <h4 className="text-amber-500 text-xs font-semibold flex items-center gap-1.5">
                        <ShieldCheck size={14} /> Security Guard Active
                    </h4>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                        • <strong>IP Whitelisting:</strong> Limit calls strictly to your servers.<br />
                        • <strong>Budget Guard:</strong> Halts processing once daily limit is reached.
                    </p>
                </div>

                {/* Developer Resources Card */}
                <div className="p-3.5 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-2">
                    <h4 className="text-foreground text-xs font-semibold flex items-center gap-1.5">
                        <FileCode size={14} className="text-accent" /> Developer Resources
                    </h4>
                    <div className="flex items-center gap-2 text-xs">
                        <button
                            onClick={() => setIsRequestModalOpen(true)}
                            className="flex-1 px-2.5 py-1.5 rounded-xl bg-foreground/5 hover:bg-foreground/10 text-muted-foreground hover:text-foreground text-[11px] font-medium transition-colors flex items-center justify-between"
                        >
                            <span>Production API</span>
                            <Lock size={11} className="text-amber-500" />
                        </button>
                        <a
                            href="/api-docs.html"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 px-2.5 py-1.5 rounded-xl bg-foreground/5 hover:bg-foreground/10 text-accent text-[11px] font-medium transition-colors flex items-center justify-between"
                        >
                            <span>Docs (v1.0)</span>
                            <ExternalLink size={11} />
                        </a>
                    </div>
                </div>
            </div>

            {/* Request Access Modal */}
            <AnimatePresence>
                {isRequestModalOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
                        onClick={() => setIsRequestModalOpen(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-[var(--card)] border border-[var(--border)] rounded-2xl w-full max-w-md overflow-hidden relative shadow-2xl"
                        >
                            <div className="p-4 border-b border-[var(--border)] flex items-center justify-between">
                                <h2 className="font-semibold text-sm text-foreground flex items-center gap-2">
                                    <Lock className="text-amber-500" size={15} /> Request API Access
                                </h2>
                                <button onClick={() => setIsRequestModalOpen(false)} className="text-muted-foreground hover:text-foreground p-1 rounded-lg">
                                    <X size={15} />
                                </button>
                            </div>

                            <form onSubmit={handleRequestAccess} className="p-4 space-y-3">
                                {requestMsg && (
                                    <div className={`p-2.5 rounded-xl text-xs font-medium border ${requestMsg.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-500' : 'bg-red-500/10 border-red-500/20 text-red-500'}`}>
                                        {requestMsg.text}
                                    </div>
                                )}
                                <div className="space-y-1">
                                    <label className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Full Name</label>
                                    <input 
                                        type="text" required
                                        value={requestForm.name} onChange={e => setRequestForm({...requestForm, name: e.target.value})}
                                        className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3 py-1.5 text-xs focus:border-accent outline-none" 
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Phone Number</label>
                                    <input 
                                        type="text" required
                                        value={requestForm.number} onChange={e => setRequestForm({...requestForm, number: e.target.value})}
                                        className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3 py-1.5 text-xs focus:border-accent outline-none" 
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Est. Monthly Sell (in ₹)</label>
                                    <input 
                                        type="text" required placeholder="e.g. 50,000"
                                        value={requestForm.monthlySell} onChange={e => setRequestForm({...requestForm, monthlySell: e.target.value})}
                                        className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3 py-1.5 text-xs focus:border-accent outline-none" 
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Games You Want to Sell</label>
                                    <input 
                                        type="text" required placeholder="e.g. Free Fire, BGMI"
                                        value={requestForm.games} onChange={e => setRequestForm({...requestForm, games: e.target.value})}
                                        className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3 py-1.5 text-xs focus:border-accent outline-none" 
                                    />
                                </div>

                                <button 
                                    type="submit" disabled={isRequesting}
                                    className="w-full py-2.5 rounded-xl bg-amber-500 text-black font-semibold text-xs hover:bg-amber-400 transition-colors disabled:opacity-50 mt-1"
                                >
                                    {isRequesting ? 'Submitting...' : 'Submit Request'}
                                </button>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

        </div>
    );
}

function ApiKeysSkeleton() {
    return (
        <div className="grid gap-2.5">
            {[1, 2].map((i) => (
                <div key={i} className="p-3.5 rounded-2xl border border-[var(--border)] bg-[var(--card)] animate-pulse space-y-2.5">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="h-4 w-28 bg-foreground/10 rounded" />
                            <div className="h-3 w-16 bg-foreground/10 rounded-md" />
                        </div>
                        <div className="flex gap-1">
                            <div className="w-6 h-6 rounded-lg bg-foreground/10" />
                            <div className="w-6 h-6 rounded-lg bg-foreground/10" />
                            <div className="w-6 h-6 rounded-lg bg-foreground/10" />
                        </div>
                    </div>

                    <div className="h-8 bg-foreground/5 rounded-xl" />
                </div>
            ))}
        </div>
    );
}
