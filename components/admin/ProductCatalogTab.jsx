"use client";

import { useState, useEffect } from "react";
import { 
    Package, 
    CheckCircle2, 
    AlertCircle, 
    Loader2, 
    Gamepad2,
    Check,
    Sparkles,
    Gift,
    Layers
} from "lucide-react";
import apiClient from "@/utils/apiClient";
import InfoTooltip from "@/components/UI/InfoTooltip";
import { Skeleton } from "@/components/UI/Skeleton";
import { 
    MLBB_DOUBLE_BONUS_CONFIG, 
    MLBB_DOUBLE_BONUS_SLUGS,
    MLBB_BUNDLE_CONFIG,
    MLBB_BUNDLE_SLUGS,
} from "@/config/games";

const PROVIDER_OPTIONS = [
    {
        value: "1game",
        label: "1Game",
        description: "Fulfillment provider for MLBB Weekly Pass orders via 1Game API.",
        accentColor: "text-blue-400 bg-blue-500/10 border-blue-500/20",
        dotColor: "bg-blue-400",
    },
    {
        value: "smileone",
        label: "Smile One",
        description: "Fulfillment provider for MLBB Weekly Pass orders via Smile One API.",
        accentColor: "text-purple-400 bg-purple-500/10 border-purple-500/20",
        dotColor: "bg-purple-400",
    },
    {
        value: "topzy",
        label: "Topzy",
        description: "Fulfillment provider for MLBB Weekly Pass orders via Topzy API.",
        accentColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
        dotColor: "bg-emerald-400",
    },
];

const BONUS_PACK_OPTIONS = MLBB_DOUBLE_BONUS_CONFIG;
const ALL_BONUS_SLUGS = Array.from(MLBB_DOUBLE_BONUS_SLUGS);

const BUNDLE_PACK_OPTIONS = MLBB_BUNDLE_CONFIG;
const ALL_BUNDLE_SLUGS = Array.from(MLBB_BUNDLE_SLUGS);

const ProductCatalogTab = () => {
    const [settings, setSettings] = useState({
        mlbbWeeklyProvider: "1game",
        smileDoubleBonusEnabled: true,
        smileDoubleBonusItems: ALL_BONUS_SLUGS,
        smileBundlesEnabled: true,
        smileBundlesItems: ALL_BUNDLE_SLUGS,
    });
    const [loading, setLoading] = useState(true);
    const [providerSaving, setProviderSaving] = useState(false);
    const [bonusSaving, setBonusSaving] = useState(false);
    const [bundlesSaving, setBundlesSaving] = useState(false);
    const [message, setMessage] = useState({ type: "", text: "" });

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            setLoading(true);
            const res = await apiClient.get("/api/admin/settings");
            const data = res.data;
            if (data.success) {
                setSettings({
                    ...data.data,
                    smileDoubleBonusEnabled: data.data.smileDoubleBonusEnabled ?? true,
                    smileDoubleBonusItems: data.data.smileDoubleBonusItems ?? ALL_BONUS_SLUGS,
                    smileBundlesEnabled: data.data.smileBundlesEnabled ?? true,
                    smileBundlesItems: data.data.smileBundlesItems ?? ALL_BUNDLE_SLUGS,
                });
            }
        } catch (err) {
            console.error("Failed to fetch product catalog settings", err);
        } finally {
            setLoading(false);
        }
    };

    const switchProvider = async (provider) => {
        if (provider === settings.mlbbWeeklyProvider) return;
        try {
            setProviderSaving(true);
            setMessage({ type: "", text: "" });
            const res = await apiClient.patch("/api/admin/settings", { mlbbWeeklyProvider: provider });
            const data = res.data;
            if (data.success) {
                setSettings(data.data);
                const label = PROVIDER_OPTIONS.find(p => p.value === provider)?.label || provider;
                setMessage({ type: "success", text: `MLBB Weekly Pass provider switched to ${label} successfully!` });
            } else {
                setMessage({ type: "error", text: data.message || "Failed to update provider" });
            }
        } catch (err) {
            console.error("Failed to switch provider", err);
            setMessage({ type: "error", text: "Something went wrong switching provider" });
        } finally {
            setProviderSaving(false);
        }
    };

    /* ── SMILE.ONE DOUBLE / BONUS DIAMONDS ROUTING HANDLERS ── */
    const toggleSmileBonusMaster = async () => {
        try {
            setBonusSaving(true);
            setMessage({ type: "", text: "" });
            const newValue = !settings.smileDoubleBonusEnabled;

            const res = await apiClient.patch("/api/admin/settings", { smileDoubleBonusEnabled: newValue });
            const data = res.data;
            if (data.success) {
                setSettings(data.data);
                setMessage({ 
                    type: "success", 
                    text: `Smile.One Bonus Diamonds routing ${newValue ? "enabled" : "disabled (falling back to 1Game)"}!` 
                });
            } else {
                setMessage({ type: "error", text: data.message || "Failed to update bonus diamond routing" });
            }
        } catch (err) {
            console.error("Failed to update bonus master toggle", err);
            setMessage({ type: "error", text: "Something went wrong updating settings" });
        } finally {
            setBonusSaving(false);
        }
    };

    const toggleBonusPack = async (itemSlug) => {
        try {
            setBonusSaving(true);
            setMessage({ type: "", text: "" });

            const currentSet = new Set(settings.smileDoubleBonusItems || []);
            if (currentSet.has(itemSlug)) {
                currentSet.delete(itemSlug);
            } else {
                currentSet.add(itemSlug);
            }

            const updatedList = Array.from(currentSet);
            const res = await apiClient.patch("/api/admin/settings", { smileDoubleBonusItems: updatedList });
            const data = res.data;
            if (data.success) {
                setSettings(data.data);
                const pack = BONUS_PACK_OPTIONS.find(p => p.itemSlug === itemSlug);
                const isNowActive = currentSet.has(itemSlug);
                setMessage({ 
                    type: "success", 
                    text: `${pack?.label || "Pack"} ${isNowActive ? "routed to Smile.One" : "routed to 1Game"} successfully!` 
                });
            } else {
                setMessage({ type: "error", text: data.message || "Failed to update pack" });
            }
        } catch (err) {
            console.error("Failed to toggle bonus pack", err);
            setMessage({ type: "error", text: "Something went wrong" });
        } finally {
            setBonusSaving(false);
        }
    };

    const setAllBonusPacks = async (enableAll) => {
        try {
            setBonusSaving(true);
            setMessage({ type: "", text: "" });

            const updatedList = enableAll ? ALL_BONUS_SLUGS : [];
            const res = await apiClient.patch("/api/admin/settings", { 
                smileDoubleBonusEnabled: enableAll ? true : settings.smileDoubleBonusEnabled,
                smileDoubleBonusItems: updatedList 
            });
            const data = res.data;
            if (data.success) {
                setSettings(data.data);
                setMessage({ 
                    type: "success", 
                    text: enableAll ? "All 4 bonus diamond packs enabled on Smile.One!" : "All bonus diamond packs set to 1Game!" 
                });
            } else {
                setMessage({ type: "error", text: data.message || "Failed to update packs" });
            }
        } catch (err) {
            console.error("Failed to bulk update packs", err);
            setMessage({ type: "error", text: "Something went wrong" });
        } finally {
            setBonusSaving(false);
        }
    };

    /* ── SMILE.ONE WEEKLY & MONTHLY BUNDLES ROUTING HANDLERS ── */
    const toggleSmileBundlesMaster = async () => {
        try {
            setBundlesSaving(true);
            setMessage({ type: "", text: "" });
            const newValue = !settings.smileBundlesEnabled;

            const res = await apiClient.patch("/api/admin/settings", { smileBundlesEnabled: newValue });
            const data = res.data;
            if (data.success) {
                setSettings(data.data);
                setMessage({ 
                    type: "success", 
                    text: `Smile.One Bundles routing ${newValue ? "enabled" : "disabled (falling back to 1Game)"}!` 
                });
            } else {
                setMessage({ type: "error", text: data.message || "Failed to update bundle routing" });
            }
        } catch (err) {
            console.error("Failed to update bundles master toggle", err);
            setMessage({ type: "error", text: "Something went wrong updating settings" });
        } finally {
            setBundlesSaving(false);
        }
    };

    const toggleBundlePack = async (itemSlug) => {
        try {
            setBundlesSaving(true);
            setMessage({ type: "", text: "" });

            const currentSet = new Set(settings.smileBundlesItems || []);
            if (currentSet.has(itemSlug)) {
                currentSet.delete(itemSlug);
            } else {
                currentSet.add(itemSlug);
            }

            const updatedList = Array.from(currentSet);
            const res = await apiClient.patch("/api/admin/settings", { smileBundlesItems: updatedList });
            const data = res.data;
            if (data.success) {
                setSettings(data.data);
                const pack = BUNDLE_PACK_OPTIONS.find(p => p.itemSlug === itemSlug);
                const isNowActive = currentSet.has(itemSlug);
                setMessage({ 
                    type: "success", 
                    text: `${pack?.label || "Bundle"} ${isNowActive ? "routed to Smile.One" : "routed to 1Game"} successfully!` 
                });
            } else {
                setMessage({ type: "error", text: data.message || "Failed to update bundle" });
            }
        } catch (err) {
            console.error("Failed to toggle bundle pack", err);
            setMessage({ type: "error", text: "Something went wrong" });
        } finally {
            setBundlesSaving(false);
        }
    };

    const setAllBundlePacks = async (enableAll) => {
        try {
            setBundlesSaving(true);
            setMessage({ type: "", text: "" });

            const updatedList = enableAll ? ALL_BUNDLE_SLUGS : [];
            const res = await apiClient.patch("/api/admin/settings", { 
                smileBundlesEnabled: enableAll ? true : settings.smileBundlesEnabled,
                smileBundlesItems: updatedList 
            });
            const data = res.data;
            if (data.success) {
                setSettings(data.data);
                setMessage({ 
                    type: "success", 
                    text: enableAll ? "All bundles enabled on Smile.One!" : "All bundles set to 1Game!" 
                });
            } else {
                setMessage({ type: "error", text: data.message || "Failed to update bundles" });
            }
        } catch (err) {
            console.error("Failed to bulk update bundles", err);
            setMessage({ type: "error", text: "Something went wrong" });
        } finally {
            setBundlesSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="space-y-6 max-w-2xl">
                {/* Header Skeleton */}
                <div className="space-y-2">
                    <Skeleton className="h-5 w-48" rounded="rounded-md" />
                    <Skeleton className="h-3 w-64" rounded="rounded-md" />
                </div>

                {/* Skeletons */}
                <div className="space-y-3 pt-2">
                    <Skeleton className="h-4 w-48" rounded="rounded-md" />
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--card)] h-16" />
                        ))}
                    </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-[var(--border)]">
                    <Skeleton className="h-4 w-56" rounded="rounded-md" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--card)] h-20" />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-2xl">
            {/* Header */}
            <div>
                <h2 className="text-base sm:text-lg font-bold text-[var(--foreground)] flex items-center gap-2">
                    <Package size={17} className="text-[var(--accent)]" />
                    Product Catalog & Routing
                </h2>
                <p className="text-[11px] text-[var(--muted)] mt-0.5">
                    Configure upstream fulfillment API providers and game item routing
                </p>
            </div>

            {/* Notification alert */}
            {message.text && (
                <div className={`p-3 rounded-xl flex items-center gap-2 text-xs font-medium border ${
                    message.type === "success" 
                        ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" 
                        : "text-rose-400 bg-rose-500/10 border-rose-500/20"
                }`}>
                    {message.type === "success" ? <CheckCircle2 size={14} className="shrink-0" /> : <AlertCircle size={14} className="shrink-0" />}
                    <span>{message.text}</span>
                </div>
            )}

            {/* ── 1. MLBB WEEKLY PASS PROVIDER ROUTING ── */}
            <div className="space-y-3 pt-1">
                <div className="flex items-center gap-2">
                    <Gamepad2 size={16} className="text-[var(--accent)] shrink-0" />
                    <h3 className="font-bold text-xs sm:text-sm text-[var(--foreground)]">
                        MLBB Weekly Pass Routing
                    </h3>
                    <InfoTooltip
                        title="Fulfillment Routing"
                        content="Select the automated upstream API provider used to fulfill Mobile Legends Weekly Diamond Pass orders."
                    />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {PROVIDER_OPTIONS.map((option) => {
                        const isActive = settings.mlbbWeeklyProvider === option.value;
                        return (
                            <button
                                key={option.value}
                                onClick={() => switchProvider(option.value)}
                                disabled={providerSaving || isActive}
                                className={`
                                    flex items-center justify-between p-3.5 rounded-xl border transition-all text-left
                                    ${isActive
                                        ? "border-[var(--accent)] bg-[var(--accent)]/10 shadow-xs"
                                        : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--accent)]/40 hover:bg-[var(--foreground)]/[0.02]"
                                    }
                                    ${providerSaving ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}
                                `}
                            >
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <span className={`w-2 h-2 rounded-full shrink-0 ${isActive ? option.dotColor : "bg-neutral-600"}`} />
                                    <div className="min-w-0">
                                        <p className="font-semibold text-xs text-[var(--foreground)] truncate flex items-center gap-1.5">
                                            {option.label}
                                            <InfoTooltip title={option.label} content={option.description} />
                                        </p>
                                    </div>
                                </div>
                                {isActive ? (
                                    <span className="text-[9px] font-bold uppercase tracking-wider text-[var(--accent)] px-2 py-0.5 rounded-full bg-[var(--accent)]/15 border border-[var(--accent)]/30 shrink-0 flex items-center gap-1">
                                        <Check size={10} /> Active
                                    </span>
                                ) : (
                                    providerSaving && <Loader2 className="animate-spin text-[var(--muted)] shrink-0" size={12} />
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* ── 2. MLBB DOUBLE / BONUS DIAMONDS ROUTING (SMILE.ONE) ── */}
            <div className="space-y-3 pt-3 border-t border-[var(--border)]">
                <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <Sparkles size={16} className="text-purple-400 shrink-0" />
                        <div>
                            <h3 className="font-bold text-xs sm:text-sm text-[var(--foreground)] flex items-center gap-1.5">
                                MLBB Bonus Diamonds (Smile.One)
                                <InfoTooltip
                                    title="Smile.One Bonus Diamonds"
                                    content="Route MLBB 50, 150, 250, and 500 First-Time/Bonus Diamond packs to Smile.One API instead of 1Game. Master toggle controls all 4 packs, or toggle individual packs below."
                                />
                            </h3>
                            <p className="text-[11px] text-[var(--muted)]">
                                Master toggle for all 4 packs, plus individual pack controls
                            </p>
                        </div>
                    </div>

                    {/* Master Switch for all 4 */}
                    <div className="flex items-center gap-2 shrink-0">
                        <span className={`text-[10px] font-mono font-medium hidden sm:inline ${settings.smileDoubleBonusEnabled ? "text-purple-400" : "text-[var(--muted)]"}`}>
                            {settings.smileDoubleBonusEnabled ? "Active" : "Disabled (1Game)"}
                        </span>
                        <button
                            onClick={toggleSmileBonusMaster}
                            disabled={bonusSaving}
                            className={`
                                relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none 
                                ${settings.smileDoubleBonusEnabled ? "bg-purple-500" : "bg-neutral-700"}
                                ${bonusSaving ? "opacity-50 cursor-not-allowed" : ""}
                            `}
                        >
                            <span
                                className={`
                                    pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out
                                    ${settings.smileDoubleBonusEnabled ? "translate-x-4" : "translate-x-0"}
                                `}
                            />
                        </button>
                    </div>
                </div>

                {/* Quick actions for all 4 */}
                <div className="flex items-center justify-between text-[11px] text-[var(--muted)] px-1">
                    <span>Individual Pack Routing:</span>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setAllBonusPacks(true)}
                            disabled={bonusSaving}
                            className="text-purple-400 hover:underline hover:text-purple-300 disabled:opacity-50 cursor-pointer"
                        >
                            Enable All
                        </button>
                        <span>•</span>
                        <button
                            onClick={() => setAllBonusPacks(false)}
                            disabled={bonusSaving}
                            className="text-[var(--muted)] hover:underline hover:text-[var(--foreground)] disabled:opacity-50 cursor-pointer"
                        >
                            Disable All
                        </button>
                    </div>
                </div>

                {/* 4 Individual Pack Switches */}
                <div className={`grid grid-cols-1 sm:grid-cols-2 gap-2.5 transition-opacity duration-200 ${!settings.smileDoubleBonusEnabled ? "opacity-40" : ""}`}>
                    {BONUS_PACK_OPTIONS.map((pack) => {
                        const isPackActive = (settings.smileDoubleBonusItems || []).includes(pack.itemSlug);
                        const isEffective = settings.smileDoubleBonusEnabled && isPackActive;

                        return (
                            <div
                                key={pack.itemSlug}
                                className={`p-3 rounded-xl border transition-all flex items-center justify-between ${
                                    isEffective
                                        ? "border-purple-500/30 bg-purple-500/10 shadow-xs"
                                        : "border-[var(--border)] bg-[var(--card)]"
                                }`}
                            >
                                <div className="min-w-0 pr-2">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="font-semibold text-xs text-[var(--foreground)]">
                                            {pack.label}
                                        </span>
                                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-400 border border-purple-500/20">
                                            ID: {pack.smileId}
                                        </span>
                                    </div>
                                    <p className="text-[10px] text-[var(--muted)] mt-0.5 truncate">
                                        {pack.detail}
                                    </p>
                                </div>

                                <button
                                    onClick={() => toggleBonusPack(pack.itemSlug)}
                                    disabled={bonusSaving || !settings.smileDoubleBonusEnabled}
                                    className={`
                                        relative inline-flex h-4 w-8 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none 
                                        ${isEffective ? "bg-purple-500" : "bg-neutral-700"}
                                        ${bonusSaving || !settings.smileDoubleBonusEnabled ? "opacity-50 cursor-not-allowed" : ""}
                                    `}
                                >
                                    <span
                                        className={`
                                            pointer-events-none inline-block h-3 w-3 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out
                                            ${isEffective ? "translate-x-4" : "translate-x-0"}
                                        `}
                                    />
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* ── 3. MLBB WEEKLY & MONTHLY BUNDLES ROUTING (SMILE.ONE) ── */}
            <div className="space-y-3 pt-3 border-t border-[var(--border)]">
                <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <Gift size={16} className="text-pink-400 shrink-0" />
                        <div>
                            <h3 className="font-bold text-xs sm:text-sm text-[var(--foreground)] flex items-center gap-1.5">
                                MLBB Bundles (Smile.One)
                                <InfoTooltip
                                    title="Smile.One Bundles"
                                    content="Route MLBB Weekly Elite Bundle and Monthly Epic Bundle to Smile.One API instead of 1Game. Master toggle controls both bundles, or toggle individual bundles below."
                                />
                            </h3>
                            <p className="text-[11px] text-[var(--muted)]">
                                Weekly Elite Bundle and Monthly Epic Bundle routing
                            </p>
                        </div>
                    </div>

                    {/* Master Switch for Bundles */}
                    <div className="flex items-center gap-2 shrink-0">
                        <span className={`text-[10px] font-mono font-medium hidden sm:inline ${settings.smileBundlesEnabled ? "text-pink-400" : "text-[var(--muted)]"}`}>
                            {settings.smileBundlesEnabled ? "Active" : "Disabled (1Game)"}
                        </span>
                        <button
                            onClick={toggleSmileBundlesMaster}
                            disabled={bundlesSaving}
                            className={`
                                relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none 
                                ${settings.smileBundlesEnabled ? "bg-pink-500" : "bg-neutral-700"}
                                ${bundlesSaving ? "opacity-50 cursor-not-allowed" : ""}
                            `}
                        >
                            <span
                                className={`
                                    pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out
                                    ${settings.smileBundlesEnabled ? "translate-x-4" : "translate-x-0"}
                                `}
                            />
                        </button>
                    </div>
                </div>

                {/* Quick actions for bundles */}
                <div className="flex items-center justify-between text-[11px] text-[var(--muted)] px-1">
                    <span>Individual Bundle Routing:</span>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setAllBundlePacks(true)}
                            disabled={bundlesSaving}
                            className="text-pink-400 hover:underline hover:text-pink-300 disabled:opacity-50 cursor-pointer"
                        >
                            Enable All
                        </button>
                        <span>•</span>
                        <button
                            onClick={() => setAllBundlePacks(false)}
                            disabled={bundlesSaving}
                            className="text-[var(--muted)] hover:underline hover:text-[var(--foreground)] disabled:opacity-50 cursor-pointer"
                        >
                            Disable All
                        </button>
                    </div>
                </div>

                {/* Individual Bundle Switches */}
                <div className={`grid grid-cols-1 sm:grid-cols-2 gap-2.5 transition-opacity duration-200 ${!settings.smileBundlesEnabled ? "opacity-40" : ""}`}>
                    {BUNDLE_PACK_OPTIONS.map((pack) => {
                        const isPackActive = (settings.smileBundlesItems || []).includes(pack.itemSlug);
                        const isEffective = settings.smileBundlesEnabled && isPackActive;

                        return (
                            <div
                                key={pack.itemSlug}
                                className={`p-3 rounded-xl border transition-all flex items-center justify-between ${
                                    isEffective
                                        ? "border-pink-500/30 bg-pink-500/10 shadow-xs"
                                        : "border-[var(--border)] bg-[var(--card)]"
                                }`}
                            >
                                <div className="min-w-0 pr-2">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="font-semibold text-xs text-[var(--foreground)]">
                                            {pack.label}
                                        </span>
                                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-pink-500/15 text-pink-400 border border-pink-500/20">
                                            ID: {pack.smileId}
                                        </span>
                                    </div>
                                    <p className="text-[10px] text-[var(--muted)] mt-0.5 truncate">
                                        {pack.detail}
                                    </p>
                                </div>

                                <button
                                    onClick={() => toggleBundlePack(pack.itemSlug)}
                                    disabled={bundlesSaving || !settings.smileBundlesEnabled}
                                    className={`
                                        relative inline-flex h-4 w-8 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none 
                                        ${isEffective ? "bg-pink-500" : "bg-neutral-700"}
                                        ${bundlesSaving || !settings.smileBundlesEnabled ? "opacity-50 cursor-not-allowed" : ""}
                                    `}
                                >
                                    <span
                                        className={`
                                            pointer-events-none inline-block h-3 w-3 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out
                                            ${isEffective ? "translate-x-4" : "translate-x-0"}
                                        `}
                                    />
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default ProductCatalogTab;
