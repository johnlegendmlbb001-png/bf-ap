"use client";

import { useState, useEffect } from "react";
import { 
    Settings, 
    CheckCircle2, 
    AlertCircle, 
    ShieldAlert, 
    KeyRound, 
    Globe, 
    Users
} from "lucide-react";
import apiClient from "@/utils/apiClient";
import InfoTooltip from "@/components/UI/InfoTooltip";
import { Skeleton } from "@/components/UI/Skeleton";

const SettingsTab = () => {
    const [settings, setSettings] = useState({ 
        maintenanceMode: false, 
        apiServiceEnabled: true, 
        websiteOrdersEnabled: true, 
        memberOnlyOrdersEnabled: false, 
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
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
                    Toggle platform availability and global access settings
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
        </div>
    );
};

export default SettingsTab;
