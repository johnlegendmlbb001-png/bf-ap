"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { 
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
    X, 
    Boxes, 
    RefreshCw,
    AlertTriangle,
    PackageX,
    ExternalLink,
    Gem
} from "lucide-react";
import apiClient from "@/utils/apiClient";
import InfoTooltip from "@/components/UI/InfoTooltip";
import { Skeleton } from "@/components/UI/Skeleton";
import { 
    MLBB_DOUBLE_BONUS_CONFIG, 
    MLBB_DOUBLE_BONUS_SLUGS,
    MLBB_BUNDLE_CONFIG,
    MLBB_BUNDLE_SLUGS,
    MLBB_DIAMOND_PACK_CONFIG,
    MLBB_DIAMOND_PACK_SLUGS,
} from "@/config/games";
import { UPSTREAM_GAME_API_BASE } from "@/config/api";
import { useAdminStore } from "@/store/useAdminStore";

const PROVIDER_OPTIONS = [
    {
        value: "1game",
        label: "1Game",
        description: "Fulfillment provider for MLBB Weekly Pass orders via 1Game API.",
        accentColor: "text-blue-400 bg-blue-500/10 border-blue-500/20",
        dotColor: "bg-blue-400",
    },
    {
        value: "1gameflashsell",
        label: "1Game Flash Sale",
        description: "Alternative fulfillment provider for MLBB Weekly Pass via 1Game (mlbbindia929 / mlbbindiaweekly183).",
        accentColor: "text-amber-400 bg-amber-500/10 border-amber-500/20",
        dotColor: "bg-amber-400",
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

const DIAMOND_PACK_OPTIONS = MLBB_DIAMOND_PACK_CONFIG;
const ALL_DIAMOND_PACK_SLUGS = Array.from(MLBB_DIAMOND_PACK_SLUGS);

const ProductCatalogTab = () => {
    const {
        catalogActiveSubTab,
        catalogStockViewMode,
        catalogSelectedGameSlug,
        catalogGames,
        catalogItemsByGame,
        catalogDisabledKeys,
        catalogDisabledGameSlugs,
        catalogSettings,
        setCatalogActiveSubTab,
        setCatalogStockViewMode,
        setCatalogSelectedGameSlug,
        setCatalogGames,
        setCatalogItemsForGame,
        setCatalogDisabledData,
        setCatalogSettings,
    } = useAdminStore();

    // Sub-tab: "routing" | "stock"
    const activeSubTab = catalogActiveSubTab;
    const setActiveSubTab = setCatalogActiveSubTab;

    /* ── ROUTING STATE ── */
    const [settings, setSettings] = useState(() => catalogSettings || {
        mlbbWeeklyProvider: "1game",
        smileDoubleBonusEnabled: true,
        smileDoubleBonusItems: ALL_BONUS_SLUGS,
        smileBundlesEnabled: true,
        smileBundlesItems: ALL_BUNDLE_SLUGS,
        smileDiamondPacksEnabled: true,
        smileDiamondPacksItems: ALL_DIAMOND_PACK_SLUGS,
    });
    const [loadingSettings, setLoadingSettings] = useState(() => !catalogSettings);
    const [providerSaving, setProviderSaving] = useState(false);
    const [bonusSaving, setBonusSaving] = useState(false);
    const [bundlesSaving, setBundlesSaving] = useState(false);
    const [diamondPacksSaving, setDiamondPacksSaving] = useState(false);

    /* ── STOCK CONTROL STATE ── */
    // View modes: "by_game" | "out_of_stock_games" | "out_of_stock_items"
    const stockViewMode = catalogStockViewMode;
    const setStockViewMode = setCatalogStockViewMode;

    const [disabledKeys, setDisabledKeys] = useState(() => new Set(catalogDisabledKeys || []));
    const [disabledGameSlugs, setDisabledGameSlugs] = useState(() => new Set(catalogDisabledGameSlugs || []));
    const [togglingKeys, setTogglingKeys] = useState(new Set());
    const [togglingGames, setTogglingGames] = useState(new Set());
    const [batchSaving, setBatchSaving] = useState(false);

    const [games, setGames] = useState(() => catalogGames || []);
    const [loadingGames, setLoadingGames] = useState(() => !catalogGames || catalogGames.length === 0);
    const selectedGameSlug = catalogSelectedGameSlug;
    const setSelectedGameSlug = setCatalogSelectedGameSlug;
    const [itemsByGame, setItemsByGame] = useState(() => catalogItemsByGame || {});
    const [loadingItems, setLoadingItems] = useState(false);

    const [gameSearchQuery, setGameSearchQuery] = useState("");
    const [itemSearchQuery, setItemSearchQuery] = useState("");
    const [outOfStockSearch, setOutOfStockSearch] = useState("");
    const [selectedOutGameFilter, setSelectedOutGameFilter] = useState("all");
    const [itemFilterStatus, setItemFilterStatus] = useState("all"); // "all" | "in_stock" | "out_of_stock"
    const [gameDropdownOpen, setGameDropdownOpen] = useState(false);
    const [onlyOutGamesInDropdown, setOnlyOutGamesInDropdown] = useState(false);
    const gameDropdownRef = useRef(null);

    const [message, setMessage] = useState({ type: "", text: "" });

    // Keep store synchronized when disabled sets change locally
    useEffect(() => {
        if (disabledKeys.size > 0 || disabledGameSlugs.size > 0) {
            setCatalogDisabledData(Array.from(disabledKeys), Array.from(disabledGameSlugs));
        }
    }, [disabledKeys, disabledGameSlugs, setCatalogDisabledData]);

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
            if (!catalogSettings) setLoadingSettings(true);
            const res = await apiClient.get("/api/admin/settings");
            const data = res.data;
            if (data.success) {
                const s = {
                    ...data.data,
                    smileDoubleBonusEnabled: data.data.smileDoubleBonusEnabled ?? true,
                    smileDoubleBonusItems: data.data.smileDoubleBonusItems ?? ALL_BONUS_SLUGS,
                    smileBundlesEnabled: data.data.smileBundlesEnabled ?? true,
                    smileBundlesItems: data.data.smileBundlesItems ?? ALL_BUNDLE_SLUGS,
                    smileDiamondPacksEnabled: data.data.smileDiamondPacksEnabled ?? true,
                    smileDiamondPacksItems: data.data.smileDiamondPacksItems ?? ALL_DIAMOND_PACK_SLUGS,
                };
                setSettings(s);
                setCatalogSettings(s);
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
                const keys = res.data.data || [];
                const dGames = res.data.disabledGames || [];
                setDisabledKeys(new Set(keys));
                setDisabledGameSlugs(new Set(dGames));
                setCatalogDisabledData(keys, dGames);
            }
        } catch (err) {
            console.error("Failed to fetch disabled items", err);
        }
    };

    const fetchGames = async () => {
        try {
            if (!catalogGames || catalogGames.length === 0) setLoadingGames(true);
            const res = await fetch(`${UPSTREAM_GAME_API_BASE}/games/list`);
            const json = await res.json();
            let gamesList = [];
            if (json.success && json.data?.games) {
                gamesList = json.data.games;
            } else {
                const fallbackRes = await fetch("/api/games");
                const fallbackJson = await fallbackRes.json();
                if (fallbackJson.success && fallbackJson.data?.games) {
                    gamesList = fallbackJson.data.games;
                }
            }
            if (gamesList.length > 0) {
                setGames(gamesList);
                setCatalogGames(gamesList);
                if (!selectedGameSlug) {
                    setSelectedGameSlug(gamesList[0].gameSlug);
                }
            }
        } catch {
            try {
                const fallbackRes = await fetch("/api/games");
                const fallbackJson = await fallbackRes.json();
                if (fallbackJson.success && fallbackJson.data?.games) {
                    const gamesList = fallbackJson.data.games;
                    setGames(gamesList);
                    setCatalogGames(gamesList);
                    if (!selectedGameSlug) {
                        setSelectedGameSlug(gamesList[0].gameSlug);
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
            if (!itemsByGame[gameSlug]) setLoadingItems(true);
            const res = await fetch(`${UPSTREAM_GAME_API_BASE}/games/${gameSlug}/items`);
            const json = await res.json();
            if (json.success && json.data?.items) {
                setItemsByGame(prev => ({ ...prev, [gameSlug]: json.data.items }));
                setCatalogItemsForGame(gameSlug, json.data.items);
            } else {
                const fallbackRes = await fetch(`/api/games/${gameSlug}`);
                const fallbackJson = await fallbackRes.json();
                const items = fallbackJson.data?.items || fallbackJson.data?.game?.itemId || [];
                setItemsByGame(prev => ({ ...prev, [gameSlug]: items }));
                setCatalogItemsForGame(gameSlug, items);
            }
        } catch {
            try {
                const fallbackRes = await fetch(`/api/games/${gameSlug}`);
                const fallbackJson = await fallbackRes.json();
                const items = fallbackJson.data?.items || fallbackJson.data?.game?.itemId || [];
                setItemsByGame(prev => ({ ...prev, [gameSlug]: items }));
                setCatalogItemsForGame(gameSlug, items);
            } catch (err) {
                console.error("Failed to fetch items for game", err);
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

    const toggleSmileDiamondPacksMaster = async () => {
        try {
            setDiamondPacksSaving(true);
            setMessage({ type: "", text: "" });
            const newValue = !settings.smileDiamondPacksEnabled;

            const res = await apiClient.patch("/api/admin/settings", { smileDiamondPacksEnabled: newValue });
            const data = res.data;
            if (data.success) {
                setSettings(data.data);
                setCatalogSettings(data.data);
                setMessage({ 
                    type: "success", 
                    text: `Smile.One Diamond Packs routing ${newValue ? "enabled" : "disabled (falling back to 1Game)"}!` 
                });
            } else {
                setMessage({ type: "error", text: data.message || "Failed to update diamond pack routing" });
            }
        } catch (err) {
            console.error("Failed to update diamond packs master toggle", err);
            setMessage({ type: "error", text: "Something went wrong updating settings" });
        } finally {
            setDiamondPacksSaving(false);
        }
    };

    const toggleDiamondPack = async (itemSlug) => {
        try {
            setDiamondPacksSaving(true);
            setMessage({ type: "", text: "" });

            const currentSet = new Set(settings.smileDiamondPacksItems || []);
            if (currentSet.has(itemSlug)) {
                currentSet.delete(itemSlug);
            } else {
                currentSet.add(itemSlug);
            }

            const updatedList = Array.from(currentSet);
            const res = await apiClient.patch("/api/admin/settings", { smileDiamondPacksItems: updatedList });
            const data = res.data;
            if (data.success) {
                setSettings(data.data);
                setCatalogSettings(data.data);
                const pack = DIAMOND_PACK_OPTIONS.find(p => p.itemSlug === itemSlug);
                const isNowActive = currentSet.has(itemSlug);
                setMessage({ 
                    type: "success", 
                    text: `${pack?.label || "Diamond Pack"} ${isNowActive ? "routed to Smile.One" : "routed to 1Game"} successfully!` 
                });
            } else {
                setMessage({ type: "error", text: data.message || "Failed to update diamond pack" });
            }
        } catch (err) {
            console.error("Failed to toggle diamond pack", err);
            setMessage({ type: "error", text: "Something went wrong" });
        } finally {
            setDiamondPacksSaving(false);
        }
    };

    const setAllDiamondPacks = async (enableAll) => {
        try {
            setDiamondPacksSaving(true);
            setMessage({ type: "", text: "" });

            const updatedList = enableAll ? ALL_DIAMOND_PACK_SLUGS : [];
            const res = await apiClient.patch("/api/admin/settings", { 
                smileDiamondPacksEnabled: enableAll ? true : settings.smileDiamondPacksEnabled,
                smileDiamondPacksItems: updatedList 
            });
            const data = res.data;
            if (data.success) {
                setSettings(data.data);
                setCatalogSettings(data.data);
                setMessage({ 
                    type: "success", 
                    text: enableAll ? "All diamond packs enabled on Smile.One!" : "All diamond packs set to 1Game!" 
                });
            } else {
                setMessage({ type: "error", text: data.message || "Failed to update diamond packs" });
            }
        } catch (err) {
            console.error("Failed to bulk update diamond packs", err);
            setMessage({ type: "error", text: "Something went wrong" });
        } finally {
            setDiamondPacksSaving(false);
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

    const restoreAllItemsInStock = async () => {
        if (disabledKeys.size === 0) return;
        const allKeys = Array.from(disabledKeys);
        try {
            setBatchSaving(true);
            setMessage({ type: "", text: "" });
            const res = await apiClient.patch("/api/admin/disabled-items", {
                itemKeys: allKeys,
                disabled: false,
            });
            if (res.data?.success) {
                setDisabledKeys(new Set());
                setMessage({
                    type: "success",
                    text: `All ${allKeys.length} out-of-stock items restored to In Stock!`
                });
            }
        } catch (err) {
            console.error("Failed to restore all items", err);
            setMessage({ type: "error", text: "Failed to restore items" });
        } finally {
            setBatchSaving(false);
        }
    };

    const restoreAllGamesInStock = async () => {
        if (disabledGameSlugs.size === 0) return;
        const allGames = Array.from(disabledGameSlugs);
        try {
            setBatchSaving(true);
            setMessage({ type: "", text: "" });
            for (const gSlug of allGames) {
                await apiClient.patch("/api/admin/disabled-items", {
                    gameSlug: gSlug,
                    disabled: false,
                });
            }
            setDisabledGameSlugs(new Set());
            setMessage({
                type: "success",
                text: `All ${allGames.length} out-of-stock games restored to In Stock!`
            });
        } catch (err) {
            console.error("Failed to restore all games", err);
            setMessage({ type: "error", text: "Failed to restore games" });
        } finally {
            setBatchSaving(false);
        }
    };

    /* ── FILTERED DATA ── */
    const filteredGames = useMemo(() => {
        let list = games;
        if (onlyOutGamesInDropdown) {
            list = list.filter(g => disabledGameSlugs.has(g.gameSlug));
        }
        if (gameSearchQuery.trim()) {
            const q = gameSearchQuery.toLowerCase();
            list = list.filter(g => (g.gameName || g.gameSlug).toLowerCase().includes(q));
        }
        return list;
    }, [games, gameSearchQuery, onlyOutGamesInDropdown, disabledGameSlugs]);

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

    // Out-of-Stock Games List
    const outOfStockGamesList = useMemo(() => {
        const list = games.filter(g => disabledGameSlugs.has(g.gameSlug));
        if (!outOfStockSearch.trim()) return list;
        const q = outOfStockSearch.toLowerCase();
        return list.filter(g => (g.gameName || g.gameSlug).toLowerCase().includes(q));
    }, [games, disabledGameSlugs, outOfStockSearch]);

    // Out-of-Stock Items parsed with parent Game
    const parsedDisabledItems = useMemo(() => {
        const sortedGames = [...games].sort((a, b) => (b.gameSlug || "").length - (a.gameSlug || "").length);

        return Array.from(disabledKeys).map((key) => {
            const matchedGame = sortedGames.find(g => key.startsWith(g.gameSlug + "_"));
            if (matchedGame) {
                const itemSlug = key.slice(matchedGame.gameSlug.length + 1);
                const itemDetails = itemsByGame[matchedGame.gameSlug]?.find(i => i.itemSlug === itemSlug);
                return {
                    key,
                    gameSlug: matchedGame.gameSlug,
                    gameName: matchedGame.gameName || matchedGame.gameSlug,
                    itemSlug,
                    itemName: itemDetails?.itemName || itemSlug,
                    price: itemDetails?.price,
                };
            }
            const idx = key.indexOf("_");
            const gSlug = idx !== -1 ? key.substring(0, idx) : "unknown";
            const iSlug = idx !== -1 ? key.substring(idx + 1) : key;
            return {
                key,
                gameSlug: gSlug,
                gameName: gSlug,
                itemSlug: iSlug,
                itemName: iSlug,
            };
        });
    }, [disabledKeys, games, itemsByGame]);

    const filteredOutOfStockItems = useMemo(() => {
        let list = parsedDisabledItems;
        if (selectedOutGameFilter !== "all") {
            list = list.filter(i => i.gameSlug === selectedOutGameFilter);
        }
        if (outOfStockSearch.trim()) {
            const q = outOfStockSearch.toLowerCase();
            list = list.filter(i => 
                (i.itemName || "").toLowerCase().includes(q) ||
                (i.itemSlug || "").toLowerCase().includes(q) ||
                (i.gameName || "").toLowerCase().includes(q)
            );
        }
        return list;
    }, [parsedDisabledItems, selectedOutGameFilter, outOfStockSearch]);

    // Games that have out-of-stock items for filtering dropdown
    const gamesWithDisabledItems = useMemo(() => {
        const gameSlugsSet = new Set(parsedDisabledItems.map(i => i.gameSlug));
        return games.filter(g => gameSlugsSet.has(g.gameSlug));
    }, [parsedDisabledItems, games]);

    if (loadingSettings && activeSubTab === "routing") {
        return (
            <div className="space-y-6 max-w-2xl">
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

            {/* ── SUB-TABS NAVIGATION (SEGMENTED CONTROL) ── */}
            <div className="flex items-center gap-2">
                <div className="inline-flex p-1 rounded-2xl bg-[var(--card)] border border-[var(--border)] shadow-2xs">
                    <button
                        type="button"
                        onClick={() => setActiveSubTab("routing")}
                        className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                            activeSubTab === "routing"
                                ? "bg-[var(--accent)] text-white shadow-xs"
                                : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5"
                        }`}
                    >
                        <Sparkles size={14} />
                        <span>Provider Routing</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveSubTab("stock")}
                        className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                            activeSubTab === "stock"
                                ? "bg-[var(--accent)] text-white shadow-xs"
                                : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5"
                        }`}
                    >
                        <Layers size={14} />
                        <span>Stock Status</span>
                        {(disabledGameSlugs.size > 0 || disabledKeys.size > 0) && (
                            <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ml-0.5 transition-colors ${
                                activeSubTab === "stock"
                                    ? "bg-rose-500 text-white shadow-2xs"
                                    : "bg-rose-500/15 text-rose-500 border border-rose-500/20"
                            }`}>
                                {disabledGameSlugs.size + disabledKeys.size} Out
                            </span>
                        )}
                    </button>
                </div>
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

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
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

                    {/* ── 4. MLBB DIAMOND PACKS ROUTING (SMILE.ONE) ── */}
                    <div className="space-y-3 pt-3 border-t border-[var(--border)]">
                        <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-2">
                                <Gem size={16} className="text-cyan-400 shrink-0" />
                                <div>
                                    <h3 className="font-bold text-xs sm:text-sm text-[var(--foreground)] flex items-center gap-1.5">
                                        MLBB Diamond Packs (Smile.One)
                                        <InfoTooltip
                                            title="Smile.One Diamond Packs"
                                            content="Route MLBB 78+8, 156+16, and 234+23 Diamond packs to Smile.One API instead of 1Game. Master toggle controls all 3 packs, or toggle individual packs below."
                                        />
                                    </h3>
                                    <p className="text-[11px] text-[var(--muted)]">
                                        Master toggle for 78+8, 156+16 & 234+23 packs, plus individual pack controls
                                    </p>
                                </div>
                            </div>

                            {/* Master Switch for Diamond Packs */}
                            <div className="flex items-center gap-2 shrink-0">
                                <span className={`text-[10px] font-mono font-medium hidden sm:inline ${settings.smileDiamondPacksEnabled ? "text-cyan-400" : "text-[var(--muted)]"}`}>
                                    {settings.smileDiamondPacksEnabled ? "Active" : "Disabled (1Game)"}
                                </span>
                                <button
                                    onClick={toggleSmileDiamondPacksMaster}
                                    disabled={diamondPacksSaving}
                                    className={`
                                        relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none 
                                        ${settings.smileDiamondPacksEnabled ? "bg-cyan-500" : "bg-neutral-700"}
                                        ${diamondPacksSaving ? "opacity-50 cursor-not-allowed" : ""}
                                    `}
                                >
                                    <span
                                        className={`
                                            pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out
                                            ${settings.smileDiamondPacksEnabled ? "translate-x-4" : "translate-x-0"}
                                        `}
                                    />
                                </button>
                            </div>
                        </div>

                        {/* Quick actions for diamond packs */}
                        <div className="flex items-center justify-between text-[11px] text-[var(--muted)] px-1">
                            <span>Individual Pack Routing:</span>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setAllDiamondPacks(true)}
                                    disabled={diamondPacksSaving}
                                    className="text-cyan-400 hover:underline hover:text-cyan-300 disabled:opacity-50 cursor-pointer"
                                >
                                    Enable All
                                </button>
                                <span>•</span>
                                <button
                                    onClick={() => setAllDiamondPacks(false)}
                                    disabled={diamondPacksSaving}
                                    className="text-[var(--muted)] hover:underline hover:text-[var(--foreground)] disabled:opacity-50 cursor-pointer"
                                >
                                    Disable All
                                </button>
                            </div>
                        </div>

                        {/* Individual Diamond Pack Switches */}
                        <div className={`grid grid-cols-1 sm:grid-cols-2 gap-2.5 transition-opacity duration-200 ${!settings.smileDiamondPacksEnabled ? "opacity-40" : ""}`}>
                            {DIAMOND_PACK_OPTIONS.map((pack) => {
                                const isPackActive = (settings.smileDiamondPacksItems || []).includes(pack.itemSlug);
                                const isEffective = settings.smileDiamondPacksEnabled && isPackActive;

                                return (
                                    <div
                                        key={pack.itemSlug}
                                        className={`p-3 rounded-xl border transition-all flex items-center justify-between ${
                                            isEffective
                                                ? "border-cyan-500/30 bg-cyan-500/10 shadow-xs"
                                                : "border-[var(--border)] bg-[var(--card)]"
                                        }`}
                                    >
                                        <div className="min-w-0 pr-2">
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                <span className="font-semibold text-xs text-[var(--foreground)]">
                                                    {pack.label}
                                                </span>
                                                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-400 border border-cyan-500/20">
                                                    ID: {pack.smileId}
                                                </span>
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => toggleDiamondPack(pack.itemSlug)}
                                            disabled={diamondPacksSaving || !settings.smileDiamondPacksEnabled}
                                            className={`
                                                relative inline-flex h-4 w-8 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none 
                                                ${isEffective ? "bg-cyan-500" : "bg-neutral-700"}
                                                ${diamondPacksSaving || !settings.smileDiamondPacksEnabled ? "opacity-50 cursor-not-allowed" : ""}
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
                <div className="space-y-4 sm:space-y-5">
                    {/* ── STATS SUMMARY / INTERACTIVE QUICK FILTERS ── */}
                    <div className="grid grid-cols-3 gap-2 sm:gap-3">
                        {/* Total Games */}
                        <button
                            type="button"
                            onClick={() => {
                                setStockViewMode("by_game");
                                setOutOfStockSearch("");
                            }}
                            className={`group p-2.5 sm:p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                                stockViewMode === "by_game"
                                    ? "border-[var(--accent)] bg-[var(--accent)]/10 ring-1 ring-[var(--accent)] shadow-xs"
                                    : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--accent)]/40 hover:bg-[var(--foreground)]/[0.02]"
                            }`}
                        >
                            <div className="flex items-center justify-between gap-1 w-full">
                                <span className="text-[10px] sm:text-xs font-bold text-[var(--muted)] group-hover:text-[var(--foreground)] truncate transition-colors">
                                    All Games
                                </span>
                                {stockViewMode === "by_game" ? (
                                    <span className="text-[9px] font-bold uppercase tracking-wider text-[var(--accent)] bg-[var(--accent)]/15 px-1.5 py-0.5 rounded-full flex items-center gap-1 shrink-0">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
                                        <span className="hidden sm:inline">Active</span>
                                    </span>
                                ) : (
                                    <span className="text-[9px] text-[var(--muted)]/50 font-medium hidden sm:inline">Filter</span>
                                )}
                            </div>
                            <div className="flex items-center gap-2 sm:gap-2.5">
                                <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                                    stockViewMode === "by_game"
                                        ? "bg-[var(--accent)] text-white shadow-2xs"
                                        : "bg-[var(--accent)]/10 text-[var(--accent)]"
                                }`}>
                                    <Boxes size={15} className="sm:w-4 sm:h-4" />
                                </div>
                                <span className="text-base sm:text-xl font-black font-mono text-[var(--foreground)] leading-none">
                                    {games.length}
                                </span>
                            </div>
                        </button>

                        {/* Games Out of Stock (Clickable Filter) */}
                        <button
                            type="button"
                            onClick={() => {
                                setStockViewMode("out_of_stock_games");
                                setOutOfStockSearch("");
                            }}
                            className={`group p-2.5 sm:p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                                stockViewMode === "out_of_stock_games"
                                    ? "border-rose-500 bg-rose-500/10 ring-1 ring-rose-500 shadow-xs"
                                    : "border-[var(--border)] bg-[var(--card)] hover:border-rose-500/40 hover:bg-[var(--foreground)]/[0.02]"
                            }`}
                        >
                            <div className="flex items-center justify-between gap-1 w-full">
                                <span className="text-[10px] sm:text-xs font-bold text-[var(--muted)] group-hover:text-[var(--foreground)] truncate transition-colors">
                                    Games Out
                                </span>
                                {stockViewMode === "out_of_stock_games" ? (
                                    <span className="text-[9px] font-bold uppercase tracking-wider text-rose-400 bg-rose-500/20 px-1.5 py-0.5 rounded-full flex items-center gap-1 shrink-0">
                                        <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
                                        <span className="hidden sm:inline">Active</span>
                                    </span>
                                ) : disabledGameSlugs.size > 0 ? (
                                    <span className="text-[9px] font-bold text-rose-400 bg-rose-500/15 px-1.5 py-0.5 rounded-full hidden sm:inline">
                                        Alert
                                    </span>
                                ) : (
                                    <span className="text-[9px] text-[var(--muted)]/50 font-medium hidden sm:inline">Filter</span>
                                )}
                            </div>
                            <div className="flex items-center gap-2 sm:gap-2.5">
                                <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                                    stockViewMode === "out_of_stock_games"
                                        ? "bg-rose-500 text-white shadow-2xs"
                                        : disabledGameSlugs.size > 0 ? "bg-rose-500/15 text-rose-500" : "bg-emerald-500/15 text-emerald-500"
                                }`}>
                                    <AlertTriangle size={15} className="sm:w-4 sm:h-4" />
                                </div>
                                <span className={`text-base sm:text-xl font-black font-mono leading-none ${
                                    disabledGameSlugs.size > 0 ? "text-rose-500" : "text-emerald-500"
                                }`}>
                                    {disabledGameSlugs.size}
                                </span>
                            </div>
                        </button>

                        {/* Items Out of Stock (Clickable Filter) */}
                        <button
                            type="button"
                            onClick={() => {
                                setStockViewMode("out_of_stock_items");
                                setOutOfStockSearch("");
                            }}
                            className={`group p-2.5 sm:p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                                stockViewMode === "out_of_stock_items"
                                    ? "border-rose-500 bg-rose-500/10 ring-1 ring-rose-500 shadow-xs"
                                    : "border-[var(--border)] bg-[var(--card)] hover:border-rose-500/40 hover:bg-[var(--foreground)]/[0.02]"
                            }`}
                        >
                            <div className="flex items-center justify-between gap-1 w-full">
                                <span className="text-[10px] sm:text-xs font-bold text-[var(--muted)] group-hover:text-[var(--foreground)] truncate transition-colors">
                                    Items Out
                                </span>
                                {stockViewMode === "out_of_stock_items" ? (
                                    <span className="text-[9px] font-bold uppercase tracking-wider text-rose-400 bg-rose-500/20 px-1.5 py-0.5 rounded-full flex items-center gap-1 shrink-0">
                                        <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
                                        <span className="hidden sm:inline">Active</span>
                                    </span>
                                ) : disabledKeys.size > 0 ? (
                                    <span className="text-[9px] font-bold text-rose-400 bg-rose-500/15 px-1.5 py-0.5 rounded-full hidden sm:inline">
                                        Alert
                                    </span>
                                ) : (
                                    <span className="text-[9px] text-[var(--muted)]/50 font-medium hidden sm:inline">Filter</span>
                                )}
                            </div>
                            <div className="flex items-center gap-2 sm:gap-2.5">
                                <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                                    stockViewMode === "out_of_stock_items"
                                        ? "bg-rose-500 text-white shadow-2xs"
                                        : disabledKeys.size > 0 ? "bg-rose-500/15 text-rose-500" : "bg-emerald-500/15 text-emerald-500"
                                }`}>
                                    <PackageX size={15} className="sm:w-4 sm:h-4" />
                                </div>
                                <span className={`text-base sm:text-xl font-black font-mono leading-none ${
                                    disabledKeys.size > 0 ? "text-rose-500" : "text-emerald-500"
                                }`}>
                                    {disabledKeys.size}
                                </span>
                            </div>
                        </button>
                    </div>

                    {/* ══════════════════════════════════════════════════════════
                       VIEW 1: OUT OF STOCK GAMES LIST
                    ══════════════════════════════════════════════════════════ */}
                    {stockViewMode === "out_of_stock_games" && (
                        <div className="space-y-3.5">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div>
                                    <h3 className="font-bold text-sm text-[var(--foreground)] flex items-center gap-2">
                                        <AlertTriangle size={16} className="text-rose-400" />
                                        Out of Stock Games ({disabledGameSlugs.size})
                                    </h3>
                                    <p className="text-[11px] text-[var(--muted)] mt-0.5">
                                        These games are hidden and customers cannot order them.
                                    </p>
                                </div>

                                <div className="flex items-center gap-2">
                                    <div className="relative flex-1 sm:w-60">
                                        <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
                                        <input
                                            type="text"
                                            value={outOfStockSearch}
                                            onChange={(e) => setOutOfStockSearch(e.target.value)}
                                            placeholder="Search disabled games..."
                                            className="w-full pl-7 pr-3 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)] text-xs text-[var(--foreground)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--accent)]"
                                        />
                                    </div>
                                    {disabledGameSlugs.size > 0 && (
                                        <button
                                            type="button"
                                            onClick={restoreAllGamesInStock}
                                            disabled={batchSaving}
                                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all cursor-pointer shrink-0 disabled:opacity-50"
                                        >
                                            {batchSaving ? <Loader2 size={12} className="animate-spin inline mr-1" /> : null}
                                            Turn All Games In Stock
                                        </button>
                                    )}
                                </div>
                            </div>

                            {outOfStockGamesList.length === 0 ? (
                                <div className="p-8 text-center rounded-2xl border border-emerald-500/20 bg-emerald-500/5 text-emerald-400 text-xs flex flex-col items-center gap-2">
                                    <CheckCircle2 size={24} />
                                    <p className="font-semibold">All games are in stock!</p>
                                    <p className="text-[11px] text-[var(--muted)]">Customers can order from every game in your store.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {outOfStockGamesList.map((g) => (
                                        <div
                                            key={g.gameSlug}
                                            className="p-3.5 sm:p-4 rounded-xl border border-rose-500/30 bg-rose-500/5 flex items-center justify-between gap-3"
                                        >
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-2">
                                                    <h4 className="font-bold text-xs text-[var(--foreground)] truncate">
                                                        {g.gameName || g.gameSlug}
                                                    </h4>
                                                    <span className="text-[9px] font-mono uppercase px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-400 font-bold shrink-0">
                                                        Out of Stock
                                                    </span>
                                                </div>
                                                <p className="text-[10px] font-mono text-[var(--muted)] mt-0.5 truncate">
                                                    {g.gameSlug}
                                                </p>
                                            </div>

                                            <div className="flex items-center gap-1.5 shrink-0">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setSelectedGameSlug(g.gameSlug);
                                                        setStockViewMode("by_game");
                                                    }}
                                                    className="p-2 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:border-[var(--accent)] text-[var(--foreground)] text-[11px] font-semibold transition-all cursor-pointer flex items-center gap-1"
                                                    title="View items for this game"
                                                >
                                                    <ExternalLink size={12} /> View Items
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => toggleGameStock(g.gameSlug)}
                                                    disabled={togglingGames.has(g.gameSlug)}
                                                    className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1 shadow-2xs"
                                                    title="Turn this game In Stock"
                                                >
                                                    {togglingGames.has(g.gameSlug) ? <Loader2 size={11} className="animate-spin" /> : <Check size={11} />}
                                                    <span>In Stock</span>
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* ══════════════════════════════════════════════════════════
                       VIEW 2: ALL OUT OF STOCK PACKS ACROSS ALL GAMES
                    ══════════════════════════════════════════════════════════ */}
                    {stockViewMode === "out_of_stock_items" && (
                        <div className="space-y-3.5">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div>
                                    <h3 className="font-bold text-sm text-[var(--foreground)] flex items-center gap-2">
                                        <PackageX size={16} className="text-rose-400" />
                                        Out of Stock Items ({disabledKeys.size})
                                    </h3>
                                    <p className="text-[11px] text-[var(--muted)] mt-0.5">
                                        These items are turned off across your store.
                                    </p>
                                </div>

                                <div className="flex items-center gap-2 flex-wrap">
                                    {/* Game Filter */}
                                    {gamesWithDisabledItems.length > 1 && (
                                        <select
                                            value={selectedOutGameFilter}
                                            onChange={(e) => setSelectedOutGameFilter(e.target.value)}
                                            className="px-2.5 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] cursor-pointer"
                                        >
                                            <option value="all">All Games ({parsedDisabledItems.length})</option>
                                            {gamesWithDisabledItems.map((g) => (
                                                <option key={g.gameSlug} value={g.gameSlug}>
                                                    {g.gameName || g.gameSlug}
                                                </option>
                                            ))}
                                        </select>
                                    )}

                                    {/* Search */}
                                    <div className="relative flex-1 sm:w-60">
                                        <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
                                        <input
                                            type="text"
                                            value={outOfStockSearch}
                                            onChange={(e) => setOutOfStockSearch(e.target.value)}
                                            placeholder="Search pack name or slug..."
                                            className="w-full pl-7 pr-3 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)] text-xs text-[var(--foreground)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--accent)]"
                                        />
                                    </div>

                                    {/* Bulk Restore Button */}
                                    {disabledKeys.size > 0 && (
                                        <button
                                            type="button"
                                            onClick={restoreAllItemsInStock}
                                            disabled={batchSaving}
                                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all cursor-pointer shrink-0 disabled:opacity-50 flex items-center gap-1.5 shadow-2xs"
                                        >
                                            {batchSaving ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />}
                                            <span>Restore All Items ({disabledKeys.size})</span>
                                        </button>
                                    )}
                                </div>
                            </div>

                            {filteredOutOfStockItems.length === 0 ? (
                                <div className="p-8 text-center rounded-2xl border border-emerald-500/20 bg-emerald-500/5 text-emerald-400 text-xs flex flex-col items-center gap-2">
                                    <CheckCircle2 size={24} />
                                    <p className="font-semibold">
                                        {disabledKeys.size === 0 
                                            ? "All items are currently in stock!" 
                                            : "No out-of-stock items match your search."}
                                    </p>
                                    <p className="text-[11px] text-[var(--muted)]">
                                        {disabledKeys.size === 0 ? "No items are turned off in your catalog." : "Try clearing your search query."}
                                    </p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                                    {filteredOutOfStockItems.map((item) => {
                                        const isToggling = togglingKeys.has(item.key);
                                        const hasCustomName = item.itemName && item.itemName !== item.itemSlug;

                                        return (
                                            <div
                                                key={item.key}
                                                className="p-2 sm:p-2.5 rounded-xl border border-rose-500/25 bg-rose-500/5 hover:border-rose-500/40 flex items-center justify-between gap-1.5 transition-all shadow-2xs"
                                            >
                                                <div className="min-w-0 flex-1 pr-1">
                                                    <div className="flex items-center gap-1 flex-wrap">
                                                        <span 
                                                            className="inline-flex items-center gap-1 text-[8.5px] font-bold uppercase tracking-wider text-purple-400 bg-purple-500/15 border border-purple-500/20 px-1.5 py-0.2 rounded truncate max-w-[95px]" 
                                                            title={item.gameName}
                                                        >
                                                            <Gamepad2 size={8} className="shrink-0" />
                                                            <span className="truncate">{item.gameName}</span>
                                                        </span>
                                                        <span className="inline-flex items-center gap-1 text-[8px] font-mono uppercase font-bold px-1.5 py-0.2 rounded bg-rose-500/15 text-rose-400 border border-rose-500/20">
                                                            <span className="w-1 h-1 rounded-full bg-rose-500 shrink-0" />
                                                            Out
                                                        </span>
                                                    </div>

                                                    <p className="font-semibold text-[11px] sm:text-xs text-[var(--foreground)] truncate mt-1 leading-tight" title={item.itemName || item.itemSlug}>
                                                        {item.itemName || item.itemSlug}
                                                    </p>
                                                    
                                                    {hasCustomName && (
                                                        <p className="text-[8.5px] sm:text-[9px] font-mono text-[var(--muted)] truncate mt-0.5">
                                                            {item.itemSlug}
                                                        </p>
                                                    )}

                                                    {item.price && (
                                                        <span className="text-[8.5px] sm:text-[9px] font-mono font-bold text-[var(--accent)] mt-0.5 inline-block">
                                                            ${Number(item.price).toFixed(2)}
                                                        </span>
                                                    )}
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => toggleItemStock(item.gameSlug, item.itemSlug)}
                                                    disabled={isToggling}
                                                    className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-semibold transition-all cursor-pointer shrink-0 disabled:opacity-50 flex items-center gap-1 shadow-2xs"
                                                    title="Click to restore to In Stock"
                                                >
                                                    {isToggling ? (
                                                        <Loader2 size={10} className="animate-spin" />
                                                    ) : (
                                                        <Check size={10} className="shrink-0" />
                                                    )}
                                                    <span>In Stock</span>
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    {/* ══════════════════════════════════════════════════════════
                       VIEW 3: BROWSE BY GAME (STANDARD SELECTOR & LIST)
                    ══════════════════════════════════════════════════════════ */}
                    {stockViewMode === "by_game" && (
                        <div className="space-y-4">
                            {/* ── GAME SELECTOR & STOCK CONTROL ── */}
                            <div className={`p-3.5 sm:p-4 rounded-2xl border transition-all space-y-3 ${
                                disabledGameSlugs.has(selectedGameSlug)
                                    ? "border-rose-500/30 bg-rose-500/5"
                                    : "border-[var(--border)] bg-[var(--card)]"
                            }`}>
                                {/* Header: Label + Status Badge + Toggle Action */}
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                                            Selected Game
                                        </span>
                                        <span className={`text-[10px] font-mono uppercase tracking-wider font-bold px-2 py-0.5 rounded-full border ${
                                            disabledGameSlugs.has(selectedGameSlug)
                                                ? "border-rose-500/30 bg-rose-500/15 text-rose-400"
                                                : "border-emerald-500/30 bg-emerald-500/15 text-emerald-400"
                                        }`}>
                                            {disabledGameSlugs.has(selectedGameSlug) ? "Out of Stock" : "In Stock"}
                                        </span>
                                    </div>

                                    {selectedGameObj && (
                                        <button
                                            type="button"
                                            onClick={() => toggleGameStock(selectedGameSlug)}
                                            disabled={togglingGames.has(selectedGameSlug)}
                                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 flex items-center justify-center gap-1.5 ${
                                                disabledGameSlugs.has(selectedGameSlug)
                                                    ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs"
                                                    : "bg-rose-600 hover:bg-rose-500 text-white shadow-xs"
                                            } disabled:opacity-50`}
                                        >
                                            {togglingGames.has(selectedGameSlug) && <Loader2 size={12} className="animate-spin" />}
                                            <span>
                                                {disabledGameSlugs.has(selectedGameSlug) ? "Turn In Stock" : "Turn Out of Stock"}
                                            </span>
                                        </button>
                                    )}
                                </div>

                                {/* Dropdown Selector + Refresh Button on same row */}
                                <div className="flex items-center gap-2">
                                    {/* Custom Game Picker Dropdown */}
                                    <div className="relative flex-1" ref={gameDropdownRef}>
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

                                                {/* Quick filter in dropdown */}
                                                {disabledGameSlugs.size > 0 && (
                                                    <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-[var(--border)] px-1">
                                                        <span className="text-[10px] text-[var(--muted)] font-medium">Show Out of Stock Only</span>
                                                        <button
                                                            type="button"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setOnlyOutGamesInDropdown(!onlyOutGamesInDropdown);
                                                            }}
                                                            className={`text-[10px] font-bold px-2 py-0.5 rounded transition-colors cursor-pointer ${
                                                                onlyOutGamesInDropdown
                                                                    ? "bg-rose-500 text-white"
                                                                    : "bg-[var(--foreground)]/10 text-[var(--muted)]"
                                                            }`}
                                                        >
                                                            {onlyOutGamesInDropdown ? "Filtered (Out Only)" : `All (${games.length})`}
                                                        </button>
                                                    </div>
                                                )}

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

                                    {/* Quick Refresh Button */}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (selectedGameSlug) fetchItemsForGame(selectedGameSlug);
                                            fetchDisabledItems();
                                        }}
                                        disabled={loadingItems}
                                        className="p-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] hover:border-[var(--accent)] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors cursor-pointer shrink-0"
                                        title="Refresh items"
                                    >
                                        <RefreshCw size={14} className={loadingItems ? "animate-spin" : ""} />
                                    </button>
                                </div>

                                {/* Helper explanation */}
                                <p className="text-[11px] text-[var(--muted)]">
                                    {disabledGameSlugs.has(selectedGameSlug)
                                        ? "This game is turned off. Customers cannot order from it."
                                        : "Game is active in store. Turn individual items on or off below."}
                                </p>
                            </div>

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
                                    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-2 sm:gap-2.5">
                                        {[1, 2, 3, 4, 5, 6].map((i) => (
                                            <div key={i} className="p-2.5 sm:p-3 rounded-xl border border-[var(--border)] bg-[var(--card)] h-20 animate-pulse" />
                                        ))}
                                    </div>
                                ) : filteredItems.length === 0 ? (
                                    <div className="p-8 text-center rounded-2xl border border-[var(--border)] bg-[var(--card)] text-[var(--muted)] text-xs">
                                        No items found for this filter.
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-2 sm:gap-2.5">
                                        {filteredItems.map((item) => {
                                            const itemKey = `${selectedGameSlug}_${item.itemSlug}`;
                                            const isOut = disabledKeys.has(itemKey);
                                            const isToggling = togglingKeys.has(itemKey);

                                            return (
                                                <div
                                                    key={item.itemSlug}
                                                    className={`p-2 sm:p-2.5 rounded-xl border transition-all flex items-center justify-between gap-1.5 ${
                                                        isOut
                                                            ? "border-rose-500/25 bg-rose-500/5"
                                                            : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--accent)]/30"
                                                    }`}
                                                >
                                                    <div className="min-w-0 pr-1 flex-1">
                                                        <p className="font-semibold text-[11px] sm:text-xs text-[var(--foreground)] truncate leading-tight" title={item.itemName}>
                                                            {item.itemName}
                                                        </p>
                                                        <div className="flex items-center gap-1 mt-0.5">
                                                            <span className="text-[8.5px] sm:text-[9px] font-mono text-[var(--muted)] truncate max-w-full">
                                                                {item.itemSlug}
                                                            </span>
                                                            {item.price && (
                                                                <span className="text-[8.5px] sm:text-[9px] font-mono font-bold text-[var(--accent)] shrink-0">
                                                                    ${Number(item.price).toFixed(2)}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <span className={`inline-block mt-1 text-[8px] sm:text-[8.5px] font-mono uppercase font-bold px-1.5 py-0.5 rounded ${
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
                                                            relative inline-flex h-4.5 w-8 flex-shrink-0 cursor-pointer rounded-full border border-transparent transition-colors duration-200 ease-in-out focus:outline-none 
                                                            ${isOut ? "bg-neutral-700" : "bg-emerald-500"}
                                                            ${isToggling || disabledGameSlugs.has(selectedGameSlug) ? "opacity-50 cursor-not-allowed" : ""}
                                                        `}
                                                        title={isOut ? "Currently Out of Stock (Click to make In Stock)" : "Currently In Stock (Click to make Out of Stock)"}
                                                    >
                                                        <span
                                                            className={`
                                                                pointer-events-none inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out mt-[1px] ml-[1px]
                                                                ${isOut ? "translate-x-0" : "translate-x-3.5"}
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
            )}
        </div>
    );
};

export default ProductCatalogTab;