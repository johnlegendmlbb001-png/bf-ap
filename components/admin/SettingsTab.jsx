"use client";

import { useState, useEffect } from "react";
import { 
    Settings, 
    CheckCircle2, 
    AlertCircle, 
    Loader2, 
    ShieldAlert, 
    KeyRound, 
    Globe, 
    Users, 
    Gamepad2,
    Check,
    Sparkles
} from "lucide-react";
import apiClient from "@/utils/apiClient";
import InfoTooltip from "@/components/UI/InfoTooltip";
import { Skeleton } from "@/components/UI/Skeleton";
import { MLBB_DOUBLE_BONUS_CONFIG, MLBB_DOUBLE_BONUS_SLUGS } from "@/config/games";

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

const SettingsTab = () => {
    const [settings, setSettings] = useState({ 
        maintenanceMode: false, 
        apiServiceEnabled: true, 
        websiteOrdersEnabled: true, 
        memberOnlyOrdersEnabled: false, 
        mlbbWeeklyProvider: "1game",
        smileDoubleBonusEnabled: true,
        smileDoubleBonusItems: ALL_BONUS_SLUGS,
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [providerSaving, setProviderSaving] = useState(false);
    const [bonusSaving, setBonusSaving] = useState(false);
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
                });
            }
        } catch (err) {
            console.error("Failed to fetch settings", err);
        } finally {
            setLoading(false);
        }
    };

    const toggleMaintenance = async () => {
        try {
            setSaving(true);
            setMessage({ type: "", text: "" });
            const newValue = !settings.maintenanceMode;

            const res = await apiClient.patch("/api/admin/settings", { maintenanceMode: newValue });
            const data = res.data;
            if (data.success) {
                setSettings(data.data);
                setMessage({ type: "success", text: `Maintenance mode ${newValue ? "enabled" : "disabled"} successfully!` });
            } else {
                setMessage({ type: "error", text: data.message || "Failed to update settings" });
            }
        } catch (err) {
            console.error("Failed to update settings", err);
            setMessage({ type: "error", text: "Something went wrong" });
        } finally {
            setSaving(false);
        }
    };

    const toggleApiService = async () => {
        try {
            setSaving(true);
            setMessage({ type: "", text: "" });
            const newValue = !settings.apiServiceEnabled;

            const res = await apiClient.patch("/api/admin/settings", { apiServiceEnabled: newValue });
            const data = res.data;
            if (data.success) {
                setSettings(data.data);
                setMessage({ type: "success", text: `API Service ${newValue ? "enabled" : "disabled"} successfully!` });
            } else {
                setMessage({ type: "error", text: data.message || "Failed to update settings" });
            }
        } catch (err) {
            console.error("Failed to update settings", err);
            setMessage({ type: "error", text: "Something went wrong" });
        } finally {
            setSaving(false);
        }
    };

    const toggleWebsiteOrders = async () => {
        try {
            setSaving(true);
            setMessage({ type: "", text: "" });
            const newValue = !settings.websiteOrdersEnabled;

            const res = await apiClient.patch("/api/admin/settings", { websiteOrdersEnabled: newValue });
            const data = res.data;
            if (data.success) {
                setSettings(data.data);
                setMessage({ type: "success", text: `Website Orders ${newValue ? "enabled" : "disabled"} successfully!` });
            } else {
                setMessage({ type: "error", text: data.message || "Failed to update settings" });
            }
        } catch (err) {
            console.error("Failed to update settings", err);
            setMessage({ type: "error", text: "Something went wrong" });
        } finally {
            setSaving(false);
        }
    };

    const toggleMemberOnlyOrders = async () => {
        try {
            setSaving(true);
            setMessage({ type: "", text: "" });
            const newValue = !settings.memberOnlyOrdersEnabled;

            const res = await apiClient.patch("/api/admin/settings", { memberOnlyOrdersEnabled: newValue });
            const data = res.data;
            if (data.success) {
                setSettings(data.data);
                setMessage({ type: "success", text: `Member Only Orders ${newValue ? "enabled" : "disabled"} successfully!` });
            } else {
                setMessage({ type: "error", text: data.message || "Failed to update settings" });
            }
        } catch (err) {
            console.error("Failed to update settings", err);
            setMessage({ type: "error", text: "Something went wrong" });
        } finally {
            setSaving(false);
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
            setMessage({ type: "error", text: "Something went wrong" });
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

    if (loading) {
        return (
            <div className="space-y-6 max-w-2xl">
                {/* Header Skeleton */}
                <div className="space-y-2">
                    <Skeleton className="h-5 w-40" rounded="rounded-md" />
                    <Skeleton className="h-3 w-64" rounded="rounded-md" />
                </div>

                {/* Toggles Card Skeleton */}
                <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl divide-y divide-[var(--border)] overflow-hidden">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="p-3.5 sm:p-4 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-2">
                                <Skeleton className="h-4 w-32 sm:w-44" rounded="rounded-md" />
                                <Skeleton className="w-4 h-4" rounded="rounded-full" />
                            </div>
                            <Skeleton className="h-5 w-9 shrink-0" rounded="rounded-full" />
                        </div>
                    ))}
                </div>

                {/* Providers Skeleton */}
                <div className="space-y-3 pt-2">
                    <div className="flex items-center gap-2">
                        <Skeleton className="h-4 w-48" rounded="rounded-md" />
                        <Skeleton className="w-4 h-4" rounded="rounded-full" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="p-3 rounded-xl border border-[var(--border)] bg-[var(--card)] flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Skeleton className="w-2.5 h-2.5 shrink-0" rounded="rounded-full" />
                                    <Skeleton className="h-3.5 w-20" rounded="rounded-md" />
                                </div>
                                <Skeleton className="h-4 w-10" rounded="rounded-md" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    const SETTING_ITEMS = [
        {
            id: "maintenance",
            title: "Maintenance Mode",
            info: "When enabled, users will see a maintenance message and won't be able to access the site. Admin and owner panels remain accessible for you.",
            icon: ShieldAlert,
            iconColor: "text-rose-400",
            active: settings.maintenanceMode,
            onToggle: toggleMaintenance,
            activeColor: "bg-rose-500",
            statusText: settings.maintenanceMode ? "Enabled" : "Disabled",
            statusColor: settings.maintenanceMode ? "text-rose-400" : "text-[var(--muted)]",
        },
        {
            id: "api",
            title: "B2B API Service",
            info: "When disabled, new external API orders will be instantly rejected without deducting wallet balances. Frontend website orders will still work normally.",
            icon: KeyRound,
            iconColor: "text-emerald-400",
            active: settings.apiServiceEnabled,
            onToggle: toggleApiService,
            activeColor: "bg-emerald-500",
            statusText: settings.apiServiceEnabled ? "Active" : "Disabled",
            statusColor: settings.apiServiceEnabled ? "text-emerald-400" : "text-[var(--muted)]",
        },
        {
            id: "website",
            title: "Website Direct Checkout",
            info: "When disabled, new orders from your direct website checkout will be instantly rejected without deducting wallet balances.",
            icon: Globe,
            iconColor: "text-blue-400",
            active: settings.websiteOrdersEnabled,
            onToggle: toggleWebsiteOrders,
            activeColor: "bg-blue-500",
            statusText: settings.websiteOrdersEnabled ? "Active" : "Disabled",
            statusColor: settings.websiteOrdersEnabled ? "text-blue-400" : "text-[var(--muted)]",
        },
        {
            id: "members",
            title: "Members Only Orders",
            info: "When enabled, only logged in users with member/reseller access can place orders. Normal users will be rejected.",
            icon: Users,
            iconColor: "text-purple-400",
            active: settings.memberOnlyOrdersEnabled,
            onToggle: toggleMemberOnlyOrders,
            activeColor: "bg-purple-500",
            statusText: settings.memberOnlyOrdersEnabled ? "Members Only" : "Public",
            statusColor: settings.memberOnlyOrdersEnabled ? "text-purple-400" : "text-[var(--muted)]",
        },
    ];

    return (
        <div className="space-y-6 max-w-2xl">
            {/* Header */}
            <div>
                <h2 className="text-base sm:text-lg font-bold text-[var(--foreground)] flex items-center gap-2">
                    <Settings size={16} className="text-[var(--accent)]" />
                    System Settings
                </h2>
                <p className="text-[11px] text-[var(--muted)] mt-0.5">
                    Toggle platform availability and fulfillment routing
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

            {/* ── CORE TOGGLES (HIGH-DENSITY CARD UX) ── */}
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl divide-y divide-[var(--border)] shadow-xs">
                {SETTING_ITEMS.map((item) => {
                    const IconComponent = item.icon;
                    return (
                        <div
                            key={item.id}
                            className="p-3.5 sm:p-4 flex items-center justify-between gap-4 hover:bg-[var(--foreground)]/[0.015] transition-colors"
                        >
                            {/* Icon + Title + Info Tooltip */}
                            <div className="flex items-center gap-2.5 min-w-0">
                                <IconComponent size={16} className={`shrink-0 ${item.iconColor}`} />
                                <div className="flex items-center gap-2 min-w-0">
                                    <span className="font-semibold text-xs sm:text-sm text-[var(--foreground)] truncate">
                                        {item.title}
                                    </span>
                                    <InfoTooltip title={item.title} content={item.info} />
                                    <span className={`text-[10px] font-mono font-medium hidden sm:inline ml-1 ${item.statusColor}`}>
                                        ({item.statusText})
                                    </span>
                                </div>
                            </div>

                            {/* Toggle switch */}
                            <button
                                onClick={item.onToggle}
                                disabled={saving}
                                className={`
                                    relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none 
                                    ${item.active ? item.activeColor : "bg-neutral-700"}
                                    ${saving ? "opacity-50 cursor-not-allowed" : ""}
                                `}
                            >
                                <span
                                    className={`
                                        pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out
                                        ${item.active ? "translate-x-4" : "translate-x-0"}
                                    `}
                                />
                            </button>
                        </div>
                    );
                })}
            </div>

            {/* ── MLBB WEEKLY PASS PROVIDER ROUTING ── */}
            <div className="space-y-3 pt-2">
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

            {/* ── MLBB DOUBLE / BONUS DIAMONDS ROUTING (SMILE.ONE) ── */}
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
        </div>
    );
};

export default SettingsTab;
