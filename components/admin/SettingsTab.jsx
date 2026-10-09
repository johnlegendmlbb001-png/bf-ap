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
    Check
} from "lucide-react";
import apiClient from "@/utils/apiClient";
import InfoTooltip from "@/components/UI/InfoTooltip";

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

const SettingsTab = () => {
    const [settings, setSettings] = useState({ maintenanceMode: false, apiServiceEnabled: true, websiteOrdersEnabled: true, memberOnlyOrdersEnabled: false, mlbbWeeklyProvider: "1game" });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [providerSaving, setProviderSaving] = useState(false);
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
                setSettings(data.data);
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

    if (loading) {
        return (
            <div className="space-y-6 max-w-2xl animate-pulse">
                {/* Header Skeleton */}
                <div className="space-y-2">
                    <div className="h-5 w-40 bg-[var(--card)] rounded-md" />
                    <div className="h-3 w-64 bg-[var(--card)]/60 rounded-md" />
                </div>

                {/* Toggles Card Skeleton */}
                <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl divide-y divide-[var(--border)] overflow-hidden">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="p-3.5 sm:p-4 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-2">
                                <div className="h-4 w-32 sm:w-44 bg-[var(--background)] rounded-md" />
                                <div className="w-4 h-4 rounded-full bg-[var(--background)]" />
                            </div>
                            <div className="h-5 w-9 rounded-full bg-[var(--background)] shrink-0" />
                        </div>
                    ))}
                </div>

                {/* Providers Skeleton */}
                <div className="space-y-3 pt-2">
                    <div className="flex items-center gap-2">
                        <div className="h-4 w-48 bg-[var(--card)] rounded-md" />
                        <div className="w-4 h-4 rounded-full bg-[var(--card)]" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="p-3 rounded-xl border border-[var(--border)] bg-[var(--card)] flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="w-2.5 h-2.5 rounded-full bg-[var(--background)] shrink-0" />
                                    <div className="h-3.5 w-20 bg-[var(--background)] rounded-md" />
                                </div>
                                <div className="h-4 w-10 bg-[var(--background)] rounded-md" />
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
            iconBg: "text-rose-400 bg-rose-500/10 border-rose-500/20",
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
            iconBg: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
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
            iconBg: "text-blue-400 bg-blue-500/10 border-blue-500/20",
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
            iconBg: "text-purple-400 bg-purple-500/10 border-purple-500/20",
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
                                <div className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${item.iconBg}`}>
                                    <IconComponent size={13} />
                                </div>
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
                    <div className="w-5 h-5 rounded-md bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center shrink-0">
                        <Gamepad2 size={12} />
                    </div>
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
        </div>
    );
};

export default SettingsTab;
