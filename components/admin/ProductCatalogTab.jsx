"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { 
    Package, 
    CheckCircle2, 
    AlertCircle, 
    Loader2, 
    Gamepad2,
    Check,
    Sparkles,
    Gift,
    Layers,
    Search,
    ChevronDown,
    ChevronLeft,
    X,
    Boxes,
    RefreshCw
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
import { UPSTREAM_GAME_API_BASE } from "@/config/api";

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
    // Sub-tab: "routing" | "stock"
    const [activeSubTab, setActiveSubTab] = useState("routing");

    /* ── ROUTING STATE ── */
    const [settings, setSettings] = useState({
        mlbbWeeklyProvider: "1game",
        smileDoubleBonusEnabled: true,
        smileDoubleBonusItems: ALL_BONUS_SLUGS,
        smileBundlesEnabled: true,
        smileBundlesItems: ALL_BUNDLE_SLUGS,
    });
    const [loadingSettings, setLoadingSettings] = useState(true);
    const [providerSaving, setProviderSaving] = useState(false);
    const [bonusSaving, setBonusSaving] = useState(false);
    const [bundlesSaving, setBundlesSaving] = useState(false);

    /* ── STOCK CONTROL STATE ── */
    const [disabledKeys, setDisabledKeys] = useState(new Set());
    const [disabledGameSlugs, setDisabledGameSlugs] = useState(new Set());
    const [togglingKeys, setTogglingKeys] = useState(new Set());
    const [togglingGames, setTogglingGames] = useState(new Set());
    const [batchSaving, setBatchSaving] = useState(false);

    const [games, setGames] = useState([]);
    const [loadingGames, setLoadingGames] = useState(false);
    const [selectedGameSlug, setSelectedGameSlug] = useState("");
    const [itemsByGame, setItemsByGame] = useState({});
    const [loadingItems, setLoadingItems] = useState(false);

    const [gameSearchQuery, setGameSearchQuery] = useState("");
    const [itemSearchQuery, setItemSearchQuery] = useState("");
    const [itemFilterStatus, setItemFilterStatus] = useState("all"); // "all" | "in_stock" | "out_of_stock"
    const [gameDropdownOpen, setGameDropdownOpen] = useState(false);
    const gameDropdownRef = useRef(null);

    const [message, setMessage] = useState({ type: "", text: "" });

    /* ── INITIAL FETCHES ── */
    useEffect(() => {
        fetchSettings();
        fetchDisabledItems();
        fetchGames();
    }, []);

    // Close game dropdown on click outside
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (gameDropdownRef.current && !gameDropdownRef.current.contains(e.target)) {
                setGameDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Auto-fetch items when selected game changes
    useEffect(() => {
        if (selectedGameSlug && !itemsByGame[selectedGameSlug]) {
            fetchItemsForGame(selectedGameSlug);
        }
    }, [selectedGameSlug]);

    const fetchSettings = async () => {
        try {
            setLoadingSettings(true);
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
            console.error("Failed to fetch settings", err);
        } finally {
            setLoadingSettings(false);
        }
    };

    const fetchDisabledItems = async () => {
        try {
            const res = await apiClient.get("/api/admin/disabled-items");
            if (res.data?.success) {
                setDisabledKeys(new Set(res.data.data || []));
                setDisabledGameSlugs(new Set(res.data.disabledGames || []));
            }
        } catch (err) {
            console.error("Failed to fetch disabled items", err);
        }
    };

    const fetchGames = async () => {
        try {
            setLoadingGames(true);
            const res = await fetch(`${UPSTREAM_GAME_API_BASE}/games/list`);
            const json = await res.json();
            if (json.success && json.data?.games) {
                setGames(json.data.games);
                if (!selectedGameSlug && json.data.games.length > 0) {
                    setSelectedGameSlug(json.data.games[0].gameSlug);
                }
            } else {
                const fallbackRes = await fetch("/api/games");
                const fallbackJson = await fallbackRes.json();
                if (fallbackJson.success && fallbackJson.data?.games) {
                    setGames(fallbackJson.data.games);
                    if (!selectedGameSlug && fallbackJson.data.games.length > 0) {
                        setSelectedGameSlug(fallbackJson.data.games[0].gameSlug);
                    }
                }
            }
        } catch {
            try {
                const fallbackRes = await fetch("/api/games");
                const fallbackJson = await fallbackRes.json();
                if (fallbackJson.success && fallbackJson.data?.games) {
                    setGames(fallbackJson.data.games);
                    if (!selectedGameSlug && fallbackJson.data.games.length > 0) {
                        setSelectedGameSlug(fallbackJson.data.games[0].gameSlug);
                    }
                }
            } catch (err) {
                console.error("Failed to fetch games list", err);
            }
        } finally {
            setLoadingGames(false);
        }
    };

    const fetchItemsForGame = async (gameSlug) => {
        if (!gameSlug) return;
        try {
            setLoadingItems(true);
            const res = await fetch(`${UPSTREAM_GAME_API_BASE}/games/${gameSlug}/items`);
            const json = await res.json();
            if (json.success && json.data?.items) {
                setItemsByGame(prev => ({ ...prev, [gameSlug]: json.data.items }));
            } else {
                const fallbackRes = await fetch(`/api/games/${gameSlug}`);
                const fallbackJson = await fallbackRes.json();
                const items = fallbackJson.data?.items || fallbackJson.data?.game?.itemId || [];
                setItemsByGame(prev => ({ ...prev, [gameSlug]: items }));
            }
        } catch {
            try {
                const fallbackRes = await fetch(`/api/games/${gameSlug}`);
                const fallbackJson = await fallbackRes.json();
                const items = fallbackJson.data?.items || fallbackJson.data?.game?.itemId || [];
                setItemsByGame(prev => ({ ...prev, [gameSlug]: items }));
            } catch (err) {
                console.error(`Failed to load items for ${gameSlug}`, err);
            }
        } finally {
            setLoadingItems(false);
        }
    };

    /* ── ROUTING HANDLERS ── */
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

    /* ── STOCK CONTROL HANDLERS ── */
    const toggleGameStock = async (gameSlug) => {
        if (!gameSlug) return;
        const willDisable = !disabledGameSlugs.has(gameSlug);
        setTogglingGames(prev => new Set([...prev, gameSlug]));
        try {
            const res = await apiClient.patch("/api/admin/disabled-items", {
                gameSlug,
                disabled: willDisable,
            });
            if (res.data?.success) {
                setDisabledGameSlugs(prev => {
                    const next = new Set(prev);
                    willDisable ? next.add(gameSlug) : next.delete(gameSlug);
                    return next;
                });
                setMessage({
                    type: "success",
                    text: `Game ${willDisable ? "marked Out of Stock" : "marked In Stock (Active)"} successfully!`
                });
            }
        } catch (err) {
            console.error("Failed to toggle game stock", err);
            setMessage({ type: "error", text: "Failed to update game stock" });
        } finally {
            setTogglingGames(prev => {
                const next = new Set(prev);
                next.delete(gameSlug);
                return next;
            });
        }
    };

    const toggleItemStock = async (gameSlug, itemSlug) => {
        const key = `${gameSlug}_${itemSlug}`;
        const willDisable = !disabledKeys.has(key);
        setTogglingKeys(prev => new Set([...prev, key]));
        try {
            const res = await apiClient.patch("/api/admin/disabled-items", {
                itemKey: key,
                disabled: willDisable,
            });
            if (res.data?.success) {
                setDisabledKeys(prev => {
                    const next = new Set(prev);
                    willDisable ? next.add(key) : next.delete(key);
                    return next;
                });
                setMessage({
                    type: "success",
                    text: `Item ${willDisable ? "marked Out of Stock" : "marked In Stock (Active)"} successfully!`
                });
            }
        } catch (err) {
            console.error("Failed to toggle item stock", err);
            setMessage({ type: "error", text: "Failed to update item stock" });
        } finally {
            setTogglingKeys(prev => {
                const next = new Set(prev);
                next.delete(key);
                return next;
            });
        }
    };

    const batchSetItemsStock = async (items, setInStock) => {
        if (!items || items.length === 0 || !selectedGameSlug) return;
        const willDisable = !setInStock;
        const keys = items.map(i => `${selectedGameSlug}_${i.itemSlug}`);
        try {
            setBatchSaving(true);
            setMessage({ type: "", text: "" });
            const res = await apiClient.patch("/api/admin/disabled-items", {
                itemKeys: keys,
                disabled: willDisable,
            });
            if (res.data?.success) {
                setDisabledKeys(prev => {
                    const next = new Set(prev);
                    if (willDisable) {
                        keys.forEach(k => next.add(k));
                    } else {
                        keys.forEach(k => next.delete(k));
                    }
                    return next;
                });
                setMessage({
                    type: "success",
                    text: `All ${items.length} items marked ${willDisable ? "Out of Stock" : "In Stock"} successfully!`
                });
            }
        } catch (err) {
            console.error("Failed to batch update items stock", err);
            setMessage({ type: "error", text: "Failed to batch update items stock" });
        } finally {
            setBatchSaving(false);
        }
    };

    /* ── FILTERED DATA ── */
    const filteredGames = useMemo(() => {
        if (!gameSearchQuery.trim()) return games;
        const q = gameSearchQuery.toLowerCase();
        return games.filter(g => (g.gameName || g.gameSlug).toLowerCase().includes(q));
    }, [games, gameSearchQuery]);

    const selectedGameObj = useMemo(() => {
        if (!selectedGameSlug) return null;
        return games.find(g => g.gameSlug === selectedGameSlug) || { gameSlug: selectedGameSlug, gameName: selectedGameSlug };
    }, [games, selectedGameSlug]);

    const currentItems = useMemo(() => {
        return itemsByGame[selectedGameSlug] || [];
    }, [itemsByGame, selectedGameSlug]);

    const filteredItems = useMemo(() => {
        let list = currentItems;
        if (itemSearchQuery.trim()) {
            const q = itemSearchQuery.toLowerCase();
            list = list.filter(i => (i.itemName || i.itemSlug).toLowerCase().includes(q));
        }
        if (itemFilterStatus === "in_stock") {
            list = list.filter(i => !disabledKeys.has(`${selectedGameSlug}_${i.itemSlug}`));
        } else if (itemFilterStatus === "out_of_stock") {
            list = list.filter(i => disabledKeys.has(`${selectedGameSlug}_${i.itemSlug}`));
        }
        return list;
    }, [currentItems, itemSearchQuery, itemFilterStatus, disabledKeys, selectedGameSlug]);

    const selectedGameOutOfStockCount = useMemo(() => {
        if (!selectedGameSlug || !currentItems.length) return 0;
        return currentItems.filter(i => disabledKeys.has(`${selectedGameSlug}_${i.itemSlug}`)).length;
    }, [currentItems, disabledKeys, selectedGameSlug]);

    if (loadingSettings && activeSubTab === "routing") {
        return (
            <div className="space-y-6 max-w-2xl">
                <div className="space-y-2">
                    <Skeleton className="h-5 w-48" rounded="rounded-md" />
                    <Skeleton className="h-3 w-64" rounded="rounded-md" />
                </div>
                <div className="space-y-3 pt-2">
                    <Skeleton className="h-4 w-48" rounded="rounded-md" />
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--card)] h-16" />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-4xl">
            {/* ── HEADER ── */}
            <div>
                <h2 className="text-base sm:text-lg font-bold text-[var(--foreground)] flex items-center gap-2">
                    <Package size={17} className="text-[var(--accent)]" />
                    Product Catalog & Operations
                </h2>
                <p className="text-[11px] text-[var(--muted)] mt-0.5">
                    Manage upstream fulfillment routing, plus in-stock and out-of-stock availability for all games & items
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

            {/* ── SUB-TABS NAVIGATION ── */}
            <div className="flex items-center gap-2 border-b border-[var(--border)] pb-3">
                <button
                    type="button"
                    onClick={() => setActiveSubTab("routing")}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        activeSubTab === "routing"
                            ? "bg-[var(--accent)] text-white shadow-xs"
                            : "bg-[var(--card)] text-[var(--muted)] hover:text-[var(--foreground)] border border-[var(--border)]"
                    }`}
                >
                    <Sparkles size={14} />
                    <span>Fulfillment Routing</span>
                </button>
                <button
                    type="button"
                    onClick={() => setActiveSubTab("stock")}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        activeSubTab === "stock"
                            ? "bg-[var(--accent)] text-white shadow-xs"
                            : "bg-[var(--card)] text-[var(--muted)] hover:text-[var(--foreground)] border border-[var(--border)]"
                    }`}
                >
                    <Layers size={14} />
                    <span>Stock Management (In / Out)</span>
                    {(disabledGameSlugs.size > 0 || disabledKeys.size > 0) && (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-rose-500/20 text-rose-400 font-bold ml-1">
                            {disabledGameSlugs.size + disabledKeys.size} Out
                        </span>
                    )}
                </button>
            </div>

            {/* ══════════════════════════════════════════════════════════
               SUB-TAB 1: FULFILLMENT ROUTING
            ══════════════════════════════════════════════════════════ */}
            {activeSubTab === "routing" && (
                <div className="space-y-6 max-w-2xl">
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
            )}

            {/* ══════════════════════════════════════════════════════════
               SUB-TAB 2: STOCK MANAGEMENT (IN / OUT OF STOCK)
            ══════════════════════════════════════════════════════════ */}
            {activeSubTab === "stock" && (
                <div className="space-y-5">
                    {/* ── STATS SUMMARY ── */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div className="p-3 rounded-xl border border-[var(--border)] bg-[var(--card)]">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">Total Games</span>
                            <p className="text-lg font-bold text-[var(--foreground)] mt-0.5 flex items-center gap-1.5">
                                <Boxes size={16} className="text-[var(--accent)]" />
                                {games.length}
                            </p>
                        </div>
                        <div className="p-3 rounded-xl border border-[var(--border)] bg-[var(--card)]">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">Games Out of Stock</span>
                            <p className={`text-lg font-bold mt-0.5 ${disabledGameSlugs.size > 0 ? "text-rose-400" : "text-emerald-400"}`}>
                                {disabledGameSlugs.size}
                            </p>
                        </div>
                        <div className="p-3 rounded-xl border border-[var(--border)] bg-[var(--card)]">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">Items Out of Stock</span>
                            <p className={`text-lg font-bold mt-0.5 ${disabledKeys.size > 0 ? "text-rose-400" : "text-emerald-400"}`}>
                                {disabledKeys.size}
                            </p>
                        </div>
                    </div>

                    {/* ── GAME SELECTOR DROPDOWN & SEARCH ── */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--card)] p-3 rounded-2xl border border-[var(--border)]">
                        {/* Custom Game Picker Dropdown */}
                        <div className="relative flex-1" ref={gameDropdownRef}>
                            <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)] block mb-1">
                                Selected Game
                            </label>
                            <button
                                type="button"
                                onClick={() => setGameDropdownOpen(!gameDropdownOpen)}
                                className="w-full flex items-center justify-between p-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] hover:border-[var(--accent)] transition-all cursor-pointer text-left text-xs font-semibold text-[var(--foreground)]"
                            >
                                <span className="truncate">
                                    {selectedGameObj?.gameName || selectedGameSlug || "Select a Game..."}
                                </span>
                                <ChevronDown size={14} className="text-[var(--muted)] shrink-0 ml-2" />
                            </button>

                            {/* Dropdown Menu */}
                            {gameDropdownOpen && (
                                <div className="absolute z-30 left-0 right-0 mt-1.5 max-h-64 overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-xl p-2 space-y-1">
                                    {/* Search inside dropdown */}
                                    <div className="relative mb-2">
                                        <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
                                        <input
                                            type="text"
                                            value={gameSearchQuery}
                                            onChange={(e) => setGameSearchQuery(e.target.value)}
                                            placeholder="Search games..."
                                            className="w-full pl-7 pr-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs text-[var(--foreground)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--accent)]"
                                            onClick={(e) => e.stopPropagation()}
                                        />
                                    </div>

                                    {filteredGames.map((g) => {
                                        const isSelected = g.gameSlug === selectedGameSlug;
                                        const isGameOut = disabledGameSlugs.has(g.gameSlug);
                                        return (
                                            <button
                                                key={g.gameSlug}
                                                type="button"
                                                onClick={() => {
                                                    setSelectedGameSlug(g.gameSlug);
                                                    setGameDropdownOpen(false);
                                                }}
                                                className={`w-full flex items-center justify-between p-2 rounded-lg text-xs transition-colors cursor-pointer text-left ${
                                                    isSelected
                                                        ? "bg-[var(--accent)] text-white font-bold"
                                                        : "text-[var(--foreground)] hover:bg-[var(--foreground)]/[0.04]"
                                                }`}
                                            >
                                                <span className="truncate pr-2">{g.gameName || g.gameSlug}</span>
                                                {isGameOut && (
                                                    <span className={`text-[9px] font-mono uppercase px-1.5 py-0.2 rounded ${
                                                        isSelected ? "bg-white/20 text-white" : "bg-rose-500/15 text-rose-400"
                                                    }`}>
                                                        Out of Stock
                                                    </span>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* Quick Refresh */}
                        <div className="flex items-center gap-2 self-end sm:self-center">
                            <button
                                type="button"
                                onClick={() => {
                                    if (selectedGameSlug) fetchItemsForGame(selectedGameSlug);
                                    fetchDisabledItems();
                                }}
                                disabled={loadingItems}
                                className="p-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] hover:border-[var(--accent)] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
                                title="Refresh items"
                            >
                                <RefreshCw size={14} className={loadingItems ? "animate-spin" : ""} />
                            </button>
                        </div>
                    </div>

                    {/* ── GAME STOCK BANNER ── */}
                    {selectedGameObj && (
                        <div className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 ${
                            disabledGameSlugs.has(selectedGameSlug)
                                ? "border-rose-500/30 bg-rose-500/5"
                                : "border-emerald-500/30 bg-emerald-500/5"
                        }`}>
                            <div>
                                <div className="flex items-center gap-2">
                                    <h3 className="font-bold text-sm text-[var(--foreground)]">
                                        {selectedGameObj.gameName || selectedGameSlug}
                                    </h3>
                                    <span className={`text-[10px] font-mono uppercase tracking-wider font-bold px-2 py-0.5 rounded-full border ${
                                        disabledGameSlugs.has(selectedGameSlug)
                                            ? "border-rose-500/30 bg-rose-500/15 text-rose-400"
                                            : "border-emerald-500/30 bg-emerald-500/15 text-emerald-400"
                                    }`}>
                                        {disabledGameSlugs.has(selectedGameSlug) ? "Game Out of Stock" : "Game In Stock (Active)"}
                                    </span>
                                </div>
                                <p className="text-[11px] text-[var(--muted)] mt-1">
                                    {disabledGameSlugs.has(selectedGameSlug)
                                        ? "This entire game is disabled. Checkout and external API orders for this game will be rejected."
                                        : `Game is active. Manage individual item stock below or mark the whole game out of stock at once.`}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => toggleGameStock(selectedGameSlug)}
                                disabled={togglingGames.has(selectedGameSlug)}
                                className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shrink-0 flex items-center justify-center gap-1.5 ${
                                    disabledGameSlugs.has(selectedGameSlug)
                                        ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs"
                                        : "bg-rose-600 hover:bg-rose-500 text-white shadow-xs"
                                } disabled:opacity-50`}
                            >
                                {togglingGames.has(selectedGameSlug) && <Loader2 size={12} className="animate-spin" />}
                                {disabledGameSlugs.has(selectedGameSlug)
                                    ? "Mark Game In Stock"
                                    : "Mark Entire Game Out of Stock"}
                            </button>
                        </div>
                    )}

                    {/* ── ITEM STOCK MANAGEMENT SECTION ── */}
                    <div className="space-y-3">
                        {/* Item Filters & Search Bar */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                            <div className="relative flex-1 max-w-sm">
                                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
                                <input
                                    type="text"
                                    value={itemSearchQuery}
                                    onChange={(e) => setItemSearchQuery(e.target.value)}
                                    placeholder="Filter items by name or slug..."
                                    className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)] text-xs text-[var(--foreground)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--accent)]"
                                />
                                {itemSearchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => setItemSearchQuery("")}
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--foreground)]"
                                    >
                                        <X size={12} />
                                    </button>
                                )}
                            </div>

                            <div className="flex items-center gap-1.5 flex-wrap">
                                {/* Filter status pills */}
                                <button
                                    type="button"
                                    onClick={() => setItemFilterStatus("all")}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                                        itemFilterStatus === "all"
                                            ? "bg-[var(--accent)] text-white"
                                            : "bg-[var(--card)] text-[var(--muted)] hover:text-[var(--foreground)] border border-[var(--border)]"
                                    }`}
                                >
                                    All ({currentItems.length})
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setItemFilterStatus("in_stock")}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                                        itemFilterStatus === "in_stock"
                                            ? "bg-emerald-600 text-white"
                                            : "bg-[var(--card)] text-[var(--muted)] hover:text-[var(--foreground)] border border-[var(--border)]"
                                    }`}
                                >
                                    In Stock ({currentItems.length - selectedGameOutOfStockCount})
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setItemFilterStatus("out_of_stock")}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                                        itemFilterStatus === "out_of_stock"
                                            ? "bg-rose-600 text-white"
                                            : "bg-[var(--card)] text-[var(--muted)] hover:text-[var(--foreground)] border border-[var(--border)]"
                                    }`}
                                >
                                    Out of Stock ({selectedGameOutOfStockCount})
                                </button>

                                {/* Batch Actions */}
                                <span className="text-[var(--border)] mx-1">|</span>
                                <button
                                    type="button"
                                    onClick={() => batchSetItemsStock(currentItems, true)}
                                    disabled={batchSaving || currentItems.length === 0}
                                    className="text-[11px] text-emerald-400 hover:underline disabled:opacity-50 cursor-pointer"
                                >
                                    All In Stock
                                </button>
                                <button
                                    type="button"
                                    onClick={() => batchSetItemsStock(currentItems, false)}
                                    disabled={batchSaving || currentItems.length === 0}
                                    className="text-[11px] text-rose-400 hover:underline disabled:opacity-50 cursor-pointer ml-1"
                                >
                                    All Out of Stock
                                </button>
                            </div>
                        </div>

                        {/* Items Grid */}
                        {loadingItems ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                                {[1, 2, 3, 4, 5, 6].map((i) => (
                                    <div key={i} className="p-3 rounded-xl border border-[var(--border)] bg-[var(--card)] h-20 animate-pulse" />
                                ))}
                            </div>
                        ) : filteredItems.length === 0 ? (
                            <div className="p-8 text-center rounded-2xl border border-[var(--border)] bg-[var(--card)] text-[var(--muted)] text-xs">
                                No items found for this filter.
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                                {filteredItems.map((item) => {
                                    const itemKey = `${selectedGameSlug}_${item.itemSlug}`;
                                    const isOut = disabledKeys.has(itemKey);
                                    const isToggling = togglingKeys.has(itemKey);

                                    return (
                                        <div
                                            key={item.itemSlug}
                                            className={`p-3 rounded-xl border transition-all flex items-center justify-between gap-2 ${
                                                isOut
                                                    ? "border-rose-500/25 bg-rose-500/5"
                                                    : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--accent)]/30"
                                            }`}
                                        >
                                            <div className="min-w-0 pr-1 flex-1">
                                                <p className="font-semibold text-xs text-[var(--foreground)] truncate" title={item.itemName}>
                                                    {item.itemName}
                                                </p>
                                                <div className="flex items-center gap-1.5 mt-0.5">
                                                    <span className="text-[10px] font-mono text-[var(--muted)] truncate">
                                                        {item.itemSlug}
                                                    </span>
                                                    {item.price && (
                                                        <span className="text-[10px] font-mono font-bold text-[var(--accent)]">
                                                            ${Number(item.price).toFixed(2)}
                                                        </span>
                                                    )}
                                                </div>
                                                <span className={`inline-block mt-1 text-[9px] font-mono uppercase font-bold px-1.5 py-0.2 rounded ${
                                                    isOut ? "bg-rose-500/15 text-rose-400" : "bg-emerald-500/15 text-emerald-400"
                                                }`}>
                                                    {isOut ? "Out of Stock" : "In Stock"}
                                                </span>
                                            </div>

                                            {/* In Stock / Out of Stock Switch */}
                                            <button
                                                type="button"
                                                onClick={() => toggleItemStock(selectedGameSlug, item.itemSlug)}
                                                disabled={isToggling || disabledGameSlugs.has(selectedGameSlug)}
                                                className={`
                                                    relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none 
                                                    ${isOut ? "bg-neutral-700" : "bg-emerald-500"}
                                                    ${isToggling || disabledGameSlugs.has(selectedGameSlug) ? "opacity-50 cursor-not-allowed" : ""}
                                                `}
                                                title={isOut ? "Currently Out of Stock (Click to make In Stock)" : "Currently In Stock (Click to make Out of Stock)"}
                                            >
                                                <span
                                                    className={`
                                                        pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out
                                                        ${isOut ? "translate-x-0" : "translate-x-4"}
                                                    `}
                                                />
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductCatalogTab;
