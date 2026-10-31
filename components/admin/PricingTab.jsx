"use client";

import { WEEKLY_PASS_ITEM_SLUG } from "@/config/games";
import { UPSTREAM_GAME_API_BASE } from "@/config/api";

import { useEffect, useMemo, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Percent,
  Coins,
  Trash2,
  RefreshCcw,
  Gamepad2,
  Save,
  ChevronDown,
  DollarSign,
  Package,
  Search,
  Check,
  X,
  Globe,
  SlidersHorizontal,
  RotateCcw
} from "lucide-react";

import apiClient from "@/utils/apiClient";
import { getUsdRate, roundToCents } from "@/utils/currency";
import AdminSearchInput from "@/components/admin/common/AdminSearchInput";

const API_BASE = UPSTREAM_GAME_API_BASE;

export default function PricingTab({
  pricingType,
  setPricingType,
  slabs,
  setSlabs,
  overrides,
  setOverrides,
  savingPricing,
  onSave,
}) {
  const [pricingMode, setPricingMode] = useState("percent");
  const [games, setGames] = useState([]);
  const [itemsByGame, setItemsByGame] = useState({});
  const [fixedGameFilter, setFixedGameFilter] = useState("");
  const [fixedItemFilter, setFixedItemFilter] = useState("");
  const [loadingFixedPrices, setLoadingFixedPrices] = useState(false);
  const [bulkPercent, setBulkPercent] = useState("");
  const [gameDropdownOpen, setGameDropdownOpen] = useState(false);
  const [gameSearchQuery, setGameSearchQuery] = useState("");
  const gameDropdownRef = useRef(null);
  const [itemFilterStatus, setItemFilterStatus] = useState("all"); // "all" | "override" | "active" | "disabled"
  const [showItemFilterPopover, setShowItemFilterPopover] = useState(false);
  const itemFilterPopoverRef = useRef(null);
  const [itemSearchText, setItemSearchText] = useState("");
  const [allGamesHydrated, setAllGamesHydrated] = useState(false);
  const [displayLimit, setDisplayLimit] = useState(60);

  /* ===== DISABLED ITEMS & GAMES STATE ===== */
  const [disabledKeys, setDisabledKeys] = useState(new Set());
  const [disabledGameSlugs, setDisabledGameSlugs] = useState(new Set());
  const [toggling, setToggling] = useState(new Set());
  const [togglingGames, setTogglingGames] = useState(new Set());

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/games/list`);
        const json = await res.json();
        if (json.success) setGames(json.data.games);
      } catch (e) {
        console.error("Game fetch failed", e);
      }
    })();
  }, []);

  useEffect(() => {
    // Fetch disabled keys and disabled games on mount
    apiClient.get("/api/admin/disabled-items")
      .then(res => {
        if (res.data?.success) {
          setDisabledKeys(new Set(res.data.data || []));
          setDisabledGameSlugs(new Set(res.data.disabledGames || []));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (gameDropdownRef.current && !gameDropdownRef.current.contains(e.target)) {
        setGameDropdownOpen(false);
      }
      if (itemFilterPopoverRef.current && !itemFilterPopoverRef.current.contains(e.target)) {
        setShowItemFilterPopover(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredGames = useMemo(() => {
    if (!gameSearchQuery.trim()) return games;
    const q = gameSearchQuery.toLowerCase();
    return games.filter((g) => (g.gameName || g.gameSlug).toLowerCase().includes(q));
  }, [games, gameSearchQuery]);

  const selectedGameObj = useMemo(() => {
    if (!fixedGameFilter) return null;
    return games.find((g) => g.gameSlug === fixedGameFilter) || { gameSlug: fixedGameFilter, gameName: fixedGameFilter };
  }, [games, fixedGameFilter]);

  const selectedGameName = useMemo(() => {
    if (!fixedGameFilter) return `All Games (${overrides.length} items configured)`;
    return selectedGameObj?.gameName || fixedGameFilter;
  }, [selectedGameObj, fixedGameFilter, overrides.length]);

  const toggleItem = async (gameSlug, itemSlug) => {
    const key = `${gameSlug}_${itemSlug}`;
    const willDisable = !disabledKeys.has(key);

    setToggling(prev => new Set([...prev, key]));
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
      }
    } catch (err) {
      console.error("Failed to toggle item", err);
    } finally {
      setToggling(prev => { const n = new Set(prev); n.delete(key); return n; });
    }
  };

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
      }
    } catch (err) {
      console.error("Failed to toggle game stock", err);
    } finally {
      setTogglingGames(prev => {
        const next = new Set(prev);
        next.delete(gameSlug);
        return next;
      });
    }
  };

  const fetchItemsForGame = async (gameSlug) => {
    if (!gameSlug) return [];
    if (itemsByGame[gameSlug]) return itemsByGame[gameSlug];

    try {
      const res = await fetch(`${API_BASE}/games/${gameSlug}/items`);
      const json = await res.json();
      if (json.success) {
        let items = json.data.items || [];

        /* ================= INJECT COMBO OFFERS (ADMIN) ================= */
        const weeklyPass = items.find((i) => i.itemSlug === WEEKLY_PASS_ITEM_SLUG);
        if (weeklyPass) {
          const combos = [
            { multiplier: 2, label: "2x" },
            { multiplier: 3, label: "3x" },
          ];

          combos.forEach((combo) => {
            const comboSlug = `${weeklyPass.itemSlug}-${combo.multiplier}x`;
            if (!items.find((i) => i.itemSlug === comboSlug)) {
              items.push({
                ...weeklyPass,
                itemName: `${combo.label} ${weeklyPass.itemName}`,
                itemSlug: comboSlug,
                sellingPrice: Number(weeklyPass.sellingPrice) * combo.multiplier,
                index: weeklyPass.index + combo.multiplier * 0.1,
              });
            }
          });
          items.sort((a, b) => (Number(a.sellingPrice) || 0) - (Number(b.sellingPrice) || 0));
        }

        setItemsByGame((p) => ({ ...p, [gameSlug]: items }));
        return items;
      }
    } catch (e) {
      console.error("Item fetch failed", e);
    }
    return [];
  };

  const hydrateFixedPricing = async (gameSlug) => {
    if (!gameSlug) return;
    setLoadingFixedPrices(true);
    try {
      const items = await fetchItemsForGame(gameSlug);
      const rate = getUsdRate();
      const hydrated = items.map((item) => {
        const existing = overrides.find(
          (o) => o.gameSlug === gameSlug && o.itemSlug === item.itemSlug
        );
        return {
          gameSlug,
          itemSlug: item.itemSlug,
          itemName: item.itemName,
          fixedPrice: existing?.fixedPrice !== undefined 
            ? roundToCents(existing.fixedPrice) 
            : roundToCents((Number(item.sellingPrice) || 0) / rate),
          useOverride: existing?.useOverride ?? false,
        };
      });
      setOverrides((prev) => {
        const otherGames = prev.filter((o) => o.gameSlug !== gameSlug);
        return [...otherGames, ...hydrated];
      });
      setFixedItemFilter("");
    } finally {
      setLoadingFixedPrices(false);
    }
  };

  const hydrateAllGames = async (gameList) => {
    if (!gameList || gameList.length === 0) return;
    setLoadingFixedPrices(true);
    try {
      const rate = getUsdRate();
      const allResults = await Promise.all(
        gameList.map(async (g) => {
          try {
            const items = await fetchItemsForGame(g.gameSlug);
            return { gameSlug: g.gameSlug, items };
          } catch {
            return { gameSlug: g.gameSlug, items: [] };
          }
        })
      );

      setOverrides((prev) => {
        const existingMap = new Map();
        for (const o of prev) {
          existingMap.set(`${o.gameSlug}_${o.itemSlug}`, o);
        }

        const next = [];
        for (const res of allResults) {
          for (const item of res.items) {
            const key = `${res.gameSlug}_${item.itemSlug}`;
            const existing = existingMap.get(key);
            next.push({
              gameSlug: res.gameSlug,
              itemSlug: item.itemSlug,
              itemName: item.itemName || existing?.itemName || item.itemSlug,
              fixedPrice: existing?.fixedPrice !== undefined 
                ? roundToCents(existing.fixedPrice) 
                : roundToCents((Number(item.sellingPrice) || 0) / rate),
              useOverride: existing?.useOverride ?? false,
            });
            existingMap.delete(key);
          }
        }

        // Retain any remaining overrides not in upstream list
        for (const leftover of existingMap.values()) {
          next.push(leftover);
        }

        return next;
      });
      setAllGamesHydrated(true);
    } catch (e) {
      console.error("Hydrate all games error", e);
    } finally {
      setLoadingFixedPrices(false);
    }
  };

  // Reset hydrated flag when role changes so new role's prices load
  useEffect(() => {
    setAllGamesHydrated(false);
  }, [pricingType]);

  useEffect(() => {
    if (pricingMode !== "fixed") return;
    if (!fixedGameFilter) {
      if (games.length > 0 && !allGamesHydrated) {
        hydrateAllGames(games);
      }
      return;
    }
    hydrateFixedPricing(fixedGameFilter);
    setItemSearchText("");
    setItemFilterStatus("all");
  }, [pricingMode, pricingType, fixedGameFilter, games, allGamesHydrated]);

  const gameOverrides = useMemo(() => {
    if (!fixedGameFilter) return overrides;
    return overrides.filter((o) => o.gameSlug === fixedGameFilter);
  }, [overrides, fixedGameFilter]);

  const itemCounts = useMemo(() => {
    let all = gameOverrides.length;
    let overrideCount = 0;
    let activeCount = 0;
    let disabledCount = 0;

    for (const o of gameOverrides) {
      if (o.useOverride) overrideCount++;
      const isDisabled = disabledKeys.has(`${o.gameSlug}_${o.itemSlug}`) || disabledGameSlugs.has(o.gameSlug);
      if (isDisabled) {
        disabledCount++;
      } else {
        activeCount++;
      }
    }

    return { all, overrideCount, activeCount, disabledCount };
  }, [gameOverrides, disabledKeys, disabledGameSlugs]);

  const visibleOverrides = useMemo(() => {
    const list = gameOverrides.filter((o) => {
      const isDisabled = disabledKeys.has(`${o.gameSlug}_${o.itemSlug}`) || disabledGameSlugs.has(o.gameSlug);
      if (itemFilterStatus === "override" && !o.useOverride) return false;
      if (itemFilterStatus === "active" && isDisabled) return false;
      if (itemFilterStatus === "disabled" && !isDisabled) return false;

      if (itemSearchText.trim()) {
        const q = itemSearchText.toLowerCase();
        const matchesName = (o.itemName || "").toLowerCase().includes(q);
        const matchesSlug = (o.itemSlug || "").toLowerCase().includes(q);
        const gameInfo = games.find((g) => g.gameSlug === o.gameSlug);
        const matchesGame = (gameInfo?.gameName || o.gameSlug).toLowerCase().includes(q);
        if (!matchesName && !matchesSlug && !matchesGame) return false;
      }

      return true;
    });

    // Sort: In-stock items first, disabled / out-of-stock items at the bottom
    return list.sort((a, b) => {
      const aDisabled = disabledKeys.has(`${a.gameSlug}_${a.itemSlug}`) || disabledGameSlugs.has(a.gameSlug) ? 1 : 0;
      const bDisabled = disabledKeys.has(`${b.gameSlug}_${b.itemSlug}`) || disabledGameSlugs.has(b.gameSlug) ? 1 : 0;
      return aDisabled - bDisabled;
    });
  }, [gameOverrides, itemFilterStatus, disabledKeys, disabledGameSlugs, itemSearchText, games]);

  useEffect(() => {
    setDisplayLimit(60);
  }, [fixedGameFilter, itemFilterStatus, itemSearchText]);

  const renderedOverrides = useMemo(() => {
    if (itemSearchText.trim() || itemFilterStatus !== "all" || fixedGameFilter) {
      return visibleOverrides;
    }
    return visibleOverrides.slice(0, displayLimit);
  }, [visibleOverrides, displayLimit, itemSearchText, itemFilterStatus, fixedGameFilter]);

  const updateOverridePrice = (itemSlug, gameSlug, value) => {
    setOverrides(prev => prev.map((item) => 
      item.itemSlug === itemSlug && item.gameSlug === gameSlug
        ? { ...item, fixedPrice: Math.max(0, Number(value) || 0) }
        : item
    ));
  };

  const toggleOverride = (itemSlug, gameSlug) => {
    setOverrides(prev => prev.map((item) => 
      item.itemSlug === itemSlug && item.gameSlug === gameSlug
        ? { ...item, useOverride: !item.useOverride }
        : item
    ));
  };

  const applyBulkPercentage = () => {
    const percent = Number(bulkPercent);
    if (!Number.isFinite(percent) || percent === 0) return;
    const multiplier = 1 + percent / 100;
    const next = overrides.map((o) => {
      if ((fixedGameFilter && o.gameSlug !== fixedGameFilter) || (fixedItemFilter && o.itemSlug !== fixedItemFilter)) {
        return o;
      }
      return { ...o, fixedPrice: roundToCents(o.fixedPrice * multiplier) };
    });
    setOverrides(next);
    setBulkPercent("");
  };

  const updateSlab = (i, key, value) => {
    const next = [...slabs];
    next[i][key] = Math.max(0, Number(value) || 0);
    setSlabs(next);
  };

  const addSlab = () => setSlabs([...slabs, { min: 0, max: 0, percent: 0 }]);
  const deleteSlab = (i) => setSlabs(slabs.filter((_, idx) => idx !== i));
  const canSave = !savingPricing && ((pricingMode === "percent" && slabs.length) || (pricingMode === "fixed" && overrides.length));

  return (
    <div className="space-y-4 pb-20 max-w-full overflow-x-hidden">
      {/* ================= HEADER & CONTROLS ================= */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1 py-1">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-2 h-2 rounded-full bg-[var(--accent)] shadow-[0_0_8px_rgba(var(--accent-rgb),0.6)] shrink-0" />
          <h2 className="text-base font-black tracking-tight text-[var(--foreground)] truncate">
            Set Prices
          </h2>
          <span className="text-[11px] text-[var(--muted)] hidden lg:inline">• Margin &amp; item catalog</span>
        </div>

        {/* Compact Toolbar with Wrap */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {/* Target Role Toggle */}
          <div className="flex-1 sm:flex-initial flex items-center bg-[var(--card)] p-0.5 rounded-lg border border-[var(--border)] shadow-xs">
            {["user", "member"].map((type) => {
              const isSelected = pricingType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setPricingType(type)}
                  className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-md text-[11px] font-bold uppercase tracking-wider text-center transition-all duration-150 ${
                    isSelected
                      ? "bg-[var(--accent)] text-white shadow-xs"
                      : "text-[var(--muted)] hover:text-[var(--foreground)]"
                  }`}
                >
                  {type}s
                </button>
              );
            })}
          </div>

          <div className="h-4 w-px bg-[var(--border)]/70 mx-0.5 hidden md:block" />

          {/* Pricing Mode Toggle */}
          <div className="flex-1 sm:flex-initial flex items-center bg-[var(--card)] p-0.5 rounded-lg border border-[var(--border)] shadow-xs">
            {[
              { id: "percent", label: "Profit (%)", icon: <Percent size={11} strokeWidth={2.5} /> },
              { id: "fixed", label: "Fixed Price", icon: <Coins size={11} strokeWidth={2.5} /> }
            ].map((m) => {
              const isSelected = pricingMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPricingMode(m.id)}
                  className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-bold uppercase tracking-wider whitespace-nowrap transition-all duration-150 ${
                    isSelected
                      ? "bg-[var(--accent)] text-white shadow-xs"
                      : "text-[var(--muted)] hover:text-[var(--foreground)]"
                  }`}
                >
                  {m.icon}
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="w-full space-y-4 px-0 md:px-0 mt-2">
        {/* ================= MAIN CONFIGURATION AREA ================= */}
        <div className="w-full space-y-4">

          <AnimatePresence mode="wait">
            {pricingMode === "percent" ? (
              <motion.div
                key="markup"
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.99 }}
                className="p-3.5 sm:p-5 rounded-[1rem] border border-[var(--border)]/40 bg-[var(--card)] shadow-sm space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[var(--accent)]/10 flex items-center justify-center text-[var(--accent)] shrink-0">
                      <Percent size={14} strokeWidth={2.5} />
                    </div>
                    <h3 className="text-sm font-black text-[var(--foreground)] tracking-tight">Set Profit Based on Price</h3>
                  </div>
                  <button
                    onClick={addSlab}
                    className="w-full sm:w-auto h-9 px-4 rounded-full bg-[var(--accent)] text-white text-[10px] font-bold uppercase tracking-wider hover:shadow-[0_2px_12px_rgba(var(--accent-rgb),0.3)] active:scale-95 transition-all outline-none"
                  >
                    + New Price Range
                  </button>
                </div>

                <div className="space-y-1.5">
                  <div className="hidden sm:grid grid-cols-12 gap-2 px-2 text-[9px] font-black uppercase tracking-widest text-[var(--muted)]/70">
                    <div className="col-span-4">Minimum Price ($)</div>
                    <div className="col-span-4">Maximum Price ($)</div>
                    <div className="col-span-3">Add Profit (%)</div>
                    <div className="col-span-1"></div>
                  </div>

                  {slabs.map((s, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-2.5 items-center p-2.5 sm:p-2 rounded-xl border border-[var(--border)]/60 bg-[var(--card)] shadow-sm"
                    >
                      <div className="col-span-4 flex items-center gap-2 sm:block sm:gap-0">
                        <label className="sm:hidden w-24 shrink-0 text-[10px] font-bold text-[var(--muted)]/70 uppercase tracking-widest">Min Price</label>
                        <div className="relative flex-1">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)] text-[11px]">$</span>
                          <input
                            type="number"
                            value={s.min}
                            onChange={(e) => updateSlab(i, "min", e.target.value)}
                            className="w-full h-8 pl-6 pr-3 rounded-lg bg-[var(--foreground)]/[0.02] border border-[var(--border)]/60 text-[var(--foreground)] font-semibold text-xs outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/20 transition-all font-mono"
                            placeholder="0"
                          />
                        </div>
                      </div>
                      <div className="col-span-4 flex items-center gap-2 sm:block sm:gap-0">
                        <label className="sm:hidden w-24 shrink-0 text-[10px] font-bold text-[var(--muted)]/70 uppercase tracking-widest">Max Price</label>
                        <div className="relative flex-1">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)] text-[11px]">$</span>
                          <input
                            type="number"
                            value={s.max}
                            onChange={(e) => updateSlab(i, "max", e.target.value)}
                            className="w-full h-8 pl-6 pr-3 rounded-lg bg-[var(--foreground)]/[0.02] border border-[var(--border)]/60 text-[var(--foreground)] font-semibold text-xs outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/20 transition-all font-mono"
                            placeholder="1000"
                          />
                        </div>
                      </div>
                      <div className="col-span-3 flex items-center gap-2 sm:block sm:gap-0">
                        <label className="sm:hidden w-24 shrink-0 text-[10px] font-bold text-[var(--muted)]/70 uppercase tracking-widest">Profit (%)</label>
                        <div className="relative flex-1">
                          <input
                            type="number"
                            value={s.percent}
                            onChange={(e) => updateSlab(i, "percent", e.target.value)}
                            className="w-full h-8 pl-3 pr-7 rounded-lg bg-[var(--accent)]/10 border border-[var(--accent)]/20 text-[var(--accent)] font-black text-xs outline-none focus:border-[var(--accent)]/50 focus:ring-1 focus:ring-[var(--accent)]/20 transition-all"
                            placeholder="5"
                          />
                          <Percent size={10} strokeWidth={3} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--accent)]/60" />
                        </div>
                      </div>
                      <div className="col-span-1 flex justify-end sm:justify-center">
                        <button
                          onClick={() => deleteSlab(i)}
                          className="p-1.5 rounded-md text-[var(--muted)]/60 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </motion.div>
                  ))}

                  {!slabs.length && (
                    <div className="py-16 text-center border border-dashed border-[var(--border)] rounded-2xl">
                      <p className="text-xs font-medium text-[var(--muted)]">No markup ranges defined.</p>
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="fixed"
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.99 }}
                className="space-y-4"
              >
                {/* GAME SELECTOR & SEARCH TOOLBAR */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  {/* Searchable Game Selector Dropdown */}
                  <div className="relative sm:w-80 shrink-0" ref={gameDropdownRef}>
                    <button
                      type="button"
                      onClick={() => setGameDropdownOpen((prev) => !prev)}
                      className="w-full h-10 px-3 rounded-xl border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--foreground)]/[0.03] text-[var(--foreground)] font-bold text-xs flex items-center justify-between gap-2 transition-all focus:border-[var(--accent)] shadow-xs text-left"
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <Gamepad2 className="text-[var(--accent)] shrink-0" size={14} />
                        <span className={`truncate ${fixedGameFilter ? "text-[var(--foreground)] font-bold" : "text-[var(--muted)]"}`}>
                          {selectedGameName || "All Games"}
                        </span>
                        {fixedGameFilter && (
                          <span className="text-[9.5px] font-mono text-[var(--muted)] shrink-0 px-1.5 py-0.5 rounded bg-[var(--foreground)]/5 border border-[var(--border)]/50">
                            {fixedGameFilter}
                          </span>
                        )}
                        {fixedGameFilter && disabledGameSlugs.has(fixedGameFilter) && (
                          <span className="text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-red-500 text-white shrink-0">
                            Out of Stock
                          </span>
                        )}
                      </div>
                      <ChevronDown
                        className={`text-[var(--muted)] shrink-0 transition-transform duration-200 pointer-events-none ${gameDropdownOpen ? "rotate-180 text-[var(--accent)]" : ""}`}
                        size={14}
                      />
                    </button>

                    {/* Dropdown Menu */}
                    {gameDropdownOpen && (
                      <div className="absolute z-50 left-0 right-0 sm:w-96 top-full mt-1.5 bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-80">
                        {/* Search Input */}
                        <div className="p-2 border-b border-[var(--border)] bg-[var(--background)]/70 sticky top-0 z-10 backdrop-blur-sm">
                          <div className="relative">
                            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
                            <input
                              type="text"
                              value={gameSearchQuery}
                              onChange={(e) => setGameSearchQuery(e.target.value)}
                              placeholder="Search game name or ID..."
                              autoFocus
                              className="w-full h-8 pl-8 pr-7 rounded-lg bg-[var(--card)] border border-[var(--border)] text-xs text-[var(--foreground)] placeholder:text-[var(--muted)]/60 font-medium outline-none focus:border-[var(--accent)] transition-all"
                            />
                            {gameSearchQuery && (
                              <button
                                type="button"
                                onClick={() => setGameSearchQuery("")}
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--foreground)] p-0.5"
                              >
                                <X size={12} />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Options List */}
                        <div className="overflow-y-auto no-scrollbar py-1 divide-y divide-[var(--border)]/20">
                          {/* All Games option */}
                          <button
                            type="button"
                            onClick={() => {
                              setFixedGameFilter("");
                              setGameDropdownOpen(false);
                              setGameSearchQuery("");
                            }}
                            className={`w-full px-3.5 py-2.5 text-xs text-left flex items-center justify-between gap-2 transition-colors border-b border-[var(--border)]/30 ${
                              !fixedGameFilter
                                ? "bg-[var(--accent)]/15 text-[var(--accent)] font-bold"
                                : "text-[var(--foreground)] hover:bg-[var(--foreground)]/5 font-medium"
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <Globe size={13} className={!fixedGameFilter ? "text-[var(--accent)]" : "text-[var(--muted)]"} />
                              <span className="truncate">All Games ({overrides.length})</span>
                            </div>
                            {!fixedGameFilter && <Check size={14} className="text-[var(--accent)] shrink-0" />}
                          </button>

                          {filteredGames.length === 0 ? (
                            <div className="p-4 text-center text-xs text-[var(--muted)]">
                              No games found matching &quot;{gameSearchQuery}&quot;
                            </div>
                          ) : (
                            filteredGames.map((g) => {
                              const isSelected = fixedGameFilter === g.gameSlug;
                              const isGameOutOfStock = disabledGameSlugs.has(g.gameSlug);
                              const isTogglingThisGame = togglingGames.has(g.gameSlug);

                              return (
                                <div
                                  key={g.gameSlug}
                                  onClick={() => {
                                    setFixedGameFilter(g.gameSlug);
                                    setGameDropdownOpen(false);
                                    setGameSearchQuery("");
                                  }}
                                  className={`w-full px-3 py-2 text-xs text-left flex items-center justify-between gap-2 transition-colors cursor-pointer border-b border-[var(--border)]/15 last:border-0 ${
                                    isSelected
                                      ? "bg-[var(--accent)]/15 font-bold"
                                      : "text-[var(--foreground)] hover:bg-[var(--foreground)]/5 font-medium"
                                  }`}
                                >
                                  <div className="flex flex-col min-w-0 pr-1 flex-1">
                                    <div className="flex items-center gap-1.5 min-w-0">
                                      <span className={`truncate text-xs ${isSelected ? "text-[var(--accent)] font-bold" : "text-[var(--foreground)] font-semibold"}`}>
                                        {g.gameName || g.gameSlug}
                                      </span>
                                      {isSelected && <Check size={13} className="text-[var(--accent)] shrink-0" />}
                                    </div>
                                    <div className="flex items-center gap-1.5 mt-0.5">
                                      <span className="text-[9.5px] font-mono text-[var(--muted)] truncate tracking-tight">
                                        ID: <span className="font-semibold text-[var(--foreground)]/70">{g.gameSlug}</span>
                                      </span>
                                    </div>
                                  </div>

                                  {/* Out of Stock Quick Toggle */}
                                  <div
                                    className="flex items-center gap-1.5 shrink-0 pl-1"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        toggleGameStock(g.gameSlug);
                                      }}
                                      disabled={isTogglingThisGame}
                                      className={`w-7 h-4 rounded-full flex items-center p-0.5 transition-colors ${
                                        isGameOutOfStock
                                          ? "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]"
                                          : "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]"
                                      } disabled:opacity-50 cursor-pointer`}
                                      title={isGameOutOfStock ? "Game is Out of Stock (Click to make Active)" : "Game is Active (Click to make Out of Stock)"}
                                    >
                                      <div
                                        className={`w-3 h-3 rounded-full bg-white transition-transform ${
                                          isGameOutOfStock ? "translate-x-3" : "translate-x-0"
                                        }`}
                                      />
                                    </button>
                                    <span
                                      className={`text-[7.5px] font-black uppercase tracking-wider min-w-[50px] text-right ${
                                        isGameOutOfStock ? "text-red-500" : "text-green-500"
                                      }`}
                                    >
                                      {isGameOutOfStock ? "Out Stock" : "Active"}
                                    </span>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* ITEMS SEARCH & IN-INPUT FILTER */}
                  {!loadingFixedPrices && gameOverrides.length > 0 && (
                    <div className="relative flex-1" ref={itemFilterPopoverRef}>
                      <AdminSearchInput
                      value={itemSearchText}
                      onChange={(val) => setItemSearchText(val)}
                      placeholder="Search items by name, slug..."
                      maxWidth="max-w-none"
                      onFilter={() => setShowItemFilterPopover(!showItemFilterPopover)}
                      hasActiveFilter={itemFilterStatus !== "all"}
                      filterTitle="Filter pricing items"
                    />

                    {/* Filter Popover Dropdown */}
                    {showItemFilterPopover && (
                      <div className="absolute right-0 mt-2 z-30 w-72 p-3.5 rounded-2xl bg-[var(--card)] border border-[var(--border)] shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-top-2 duration-150 space-y-3">
                        <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]/60">
                          <div className="flex items-center gap-1.5">
                            <SlidersHorizontal size={13} className="text-[var(--accent)]" />
                            <span className="text-xs font-semibold text-[var(--foreground)]">Filter Items</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setShowItemFilterPopover(false)}
                            className="p-1 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5 transition-colors"
                          >
                            <X size={13} />
                          </button>
                        </div>

                        {/* Status Grid */}
                        <div className="grid grid-cols-2 gap-1.5">
                          {[
                            { id: "all", label: "All Items", count: itemCounts.all },
                            { id: "override", label: "Overrides", count: itemCounts.overrideCount, activeClass: "bg-purple-500 text-white font-bold" },
                            { id: "active", label: "Active", count: itemCounts.activeCount, activeClass: "bg-emerald-500 text-white font-bold" },
                            { id: "disabled", label: "Disabled", count: itemCounts.disabledCount, activeClass: "bg-rose-500 text-white font-bold" },
                          ].map((f) => {
                            const isSelected = itemFilterStatus === f.id;
                            return (
                              <button
                                key={f.id}
                                type="button"
                                onClick={() => {
                                  setItemFilterStatus(f.id);
                                  setShowItemFilterPopover(false);
                                }}
                                className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                                  isSelected
                                    ? (f.activeClass || "bg-[var(--accent)] text-white border-[var(--accent)] font-bold shadow-xs")
                                    : "bg-[var(--background)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)]"
                                }`}
                              >
                                <span className="truncate">{f.label}</span>
                                <span
                                  className={`text-[10px] px-1.5 py-0.2 rounded-md font-mono ${
                                    isSelected
                                      ? "bg-white/20 text-white"
                                      : "bg-[var(--foreground)]/5 text-[var(--muted)]"
                                  }`}
                                >
                                  {f.count}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Bulk Adjust for Selected Game */}
                        {fixedGameFilter && (
                          <div className="pt-2 border-t border-[var(--border)]/60 space-y-1.5">
                            <span className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-wider block">
                              Bulk Adjust Prices (%)
                            </span>
                            <div className="flex items-center gap-1.5">
                              <div className="relative flex-1">
                                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-[var(--accent)]">%</span>
                                <input
                                  type="number"
                                  placeholder="+10 or -5"
                                  value={bulkPercent}
                                  onChange={(e) => setBulkPercent(e.target.value)}
                                  className="w-full h-7 pl-6 pr-2 rounded-lg bg-[var(--background)] border border-[var(--border)] text-[var(--foreground)] font-bold text-[11px] tabular-nums outline-none focus:border-[var(--accent)]"
                                />
                              </div>
                              <button
                                type="button"
                                onClick={applyBulkPercentage}
                                disabled={!bulkPercent}
                                className="px-3 h-7 rounded-lg bg-[var(--accent)] text-white text-[10px] font-bold uppercase tracking-wider hover:brightness-110 active:scale-95 disabled:opacity-40 transition-all shrink-0"
                              >
                                Apply
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Bottom Actions */}
                        <div className="flex items-center justify-between pt-1 border-t border-[var(--border)]/60">
                          {itemFilterStatus !== "all" ? (
                            <button
                              type="button"
                              onClick={() => {
                                setItemFilterStatus("all");
                              }}
                              className="inline-flex items-center gap-1 text-[11px] text-rose-500 hover:text-rose-400 font-medium py-1 px-1.5 rounded-lg hover:bg-rose-500/10 transition-colors"
                            >
                              <RotateCcw size={11} />
                              Reset to All
                            </button>
                          ) : (
                            <span className="text-[10px] text-[var(--muted)]">Default: All Items</span>
                          )}
                          <button
                            type="button"
                            onClick={() => setShowItemFilterPopover(false)}
                            className="text-[11px] font-semibold text-white bg-[var(--accent)] hover:opacity-90 px-3 py-1 rounded-lg transition-opacity ml-auto"
                          >
                            Done
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
                </div>

                {/* Dedicated Game Stock Banner when a game is selected */}
                {fixedGameFilter && (
                  <div className={`p-3 sm:p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                    disabledGameSlugs.has(fixedGameFilter)
                      ? "bg-red-500/10 border-red-500/30"
                      : "bg-[var(--card)] border-[var(--border)]/70"
                  }`}>
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        disabledGameSlugs.has(fixedGameFilter)
                          ? "bg-red-500/20 text-red-500"
                          : "bg-emerald-500/10 text-emerald-500"
                      }`}>
                        <Gamepad2 size={16} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-black text-[var(--foreground)] truncate">
                            {selectedGameName}
                          </span>
                          <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-[var(--foreground)]/5 text-[var(--muted)] border border-[var(--border)]">
                            ID: {fixedGameFilter}
                          </span>
                          <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                            disabledGameSlugs.has(fixedGameFilter)
                              ? "bg-red-500 text-white"
                              : "bg-emerald-500 text-white"
                          }`}>
                            {disabledGameSlugs.has(fixedGameFilter) ? "Entire Game Out of Stock" : "Game In Stock (Active)"}
                          </span>
                        </div>
                        <p className="text-[10px] text-[var(--muted)] mt-0.5">
                          {disabledGameSlugs.has(fixedGameFilter)
                            ? "This entire game is currently marked Out of Stock. Checkout and API orders for this game are disabled."
                            : "This game is active. You can make the entire game out of stock at once or manage individual items below."}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleGameStock(fixedGameFilter)}
                        disabled={togglingGames.has(fixedGameFilter)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
                          disabledGameSlugs.has(fixedGameFilter)
                            ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs"
                            : "bg-red-600 hover:bg-red-500 text-white shadow-xs"
                        } disabled:opacity-50`}
                      >
                        {disabledGameSlugs.has(fixedGameFilter)
                          ? "Set Game In Stock (Active)"
                          : "Make Entire Game Out of Stock"}
                      </button>
                    </div>
                  </div>
                )}

                {/* ITEMS GRID */}
                {loadingFixedPrices ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-2.5">
                      {Array.from({ length: 8 }).map((_, i) => (
                        <div
                          key={`pricing-skel-${i}`}
                          className="p-2 sm:p-3 rounded-xl border border-[var(--border)]/60 bg-[var(--card)]/60 flex flex-col gap-2 relative overflow-hidden animate-pulse"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="h-4 w-24 sm:w-32 bg-[var(--foreground)]/10 rounded" />
                            <div className="h-4 w-10 sm:w-12 bg-[var(--foreground)]/10 rounded-full" />
                          </div>
                          <div className="h-3 w-16 sm:w-20 bg-[var(--foreground)]/5 rounded" />
                          <div className="flex items-center justify-between gap-2 sm:gap-3 mt-1 pt-2 border-t border-[var(--border)]/30">
                            <div className="h-7 w-20 sm:w-28 bg-[var(--foreground)]/10 rounded-lg" />
                            <div className="h-7 w-14 sm:w-16 bg-[var(--foreground)]/10 rounded-lg" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : visibleOverrides.length === 0 ? (
                  <div className="py-12 flex flex-col items-center justify-center text-center p-6 rounded-xl border border-dashed border-[var(--border)] bg-[var(--card)]/40">
                    <Package size={28} className="text-[var(--muted)]/40 mb-2" />
                    <p className="text-xs font-bold text-[var(--foreground)]">No matching items found</p>
                    <p className="text-[11px] text-[var(--muted)] mt-0.5 max-w-sm">
                      {itemFilterStatus !== "all" || itemSearchText
                        ? `No items match the selected filter "${itemFilterStatus !== "all" ? itemFilterStatus : ""}" ${itemSearchText ? `("${itemSearchText}")` : ""}.`
                        : !fixedGameFilter
                        ? "No items configured across games yet. Select a specific game above to configure new items."
                        : "No items found for this game."}
                    </p>
                    {(itemFilterStatus !== "all" || itemSearchText) && (
                      <button
                        type="button"
                        onClick={() => {
                          setItemFilterStatus("all");
                          setItemSearchText("");
                        }}
                        className="mt-3 px-3 py-1.5 rounded-lg bg-[var(--accent)]/15 hover:bg-[var(--accent)]/25 text-[var(--accent)] text-xs font-bold transition-colors"
                      >
                        Reset Filter to All
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-2.5">
                      {renderedOverrides.map((o) => {
                        const gameInfo = games.find((g) => g.gameSlug === o.gameSlug);
                        const gameDisplayName = gameInfo?.gameName || o.gameSlug;
                        const itemKey = `${o.gameSlug}_${o.itemSlug}`;
                        const isItemDisabled = disabledKeys.has(itemKey);
                        const isTogglingItem = toggling.has(itemKey);

                        return (
                          <div
                            key={itemKey}
                            className="p-2 sm:p-3 rounded-xl border border-[var(--border)]/60 bg-[var(--card)] shadow-sm hover:shadow-md transition-all flex flex-col gap-2 relative overflow-hidden"
                          >
                            <div className="flex items-start justify-between gap-1.5 sm:gap-2">
                              <div className="flex flex-col min-w-0 pr-1 sm:pr-2">
                                <p className="text-[10.5px] sm:text-[11px] font-bold text-[var(--foreground)] truncate leading-tight" title={o.itemName || o.itemSlug}>
                                  {o.itemName || o.itemSlug}
                                </p>
                                <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap mt-0.5">
                                  <p className="text-[8.5px] sm:text-[9px] font-bold text-[var(--accent)] uppercase tracking-wider truncate leading-tight" title={gameDisplayName}>
                                    {gameDisplayName}
                                  </p>
                                  <span className="text-[7.5px] sm:text-[8px] font-mono text-[var(--muted)]/80 px-1 py-0.2 rounded bg-[var(--foreground)]/[0.04] border border-[var(--border)]/40">
                                    {o.gameSlug}
                                  </span>
                                  {disabledGameSlugs.has(o.gameSlug) && (
                                    <span className="text-[7px] sm:text-[7.5px] font-bold uppercase tracking-wider text-red-500 bg-red-500/10 px-1 py-0.2 rounded border border-red-500/20">
                                      Game Out of Stock
                                    </span>
                                  )}
                                </div>
                              </div>
                              
                              <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                                {/* OVERRIDE TOGGLE */}
                                <div className="flex flex-col items-center gap-0.5">
                                  <button
                                    onClick={() => toggleOverride(o.itemSlug, o.gameSlug)}
                                    className={`w-6 sm:w-7 h-3.5 sm:h-4 rounded-full flex items-center p-0.5 transition-colors ${o.useOverride ? 'bg-[var(--accent)] shadow-[0_0_8px_rgba(var(--accent-rgb),0.4)]' : 'bg-[var(--foreground)]/10'}`}
                                  >
                                    <div className={`w-2.5 sm:w-3 h-2.5 sm:h-3 rounded-full bg-white transition-transform ${o.useOverride ? 'translate-x-2.5 sm:translate-x-3' : 'translate-x-0'}`} />
                                  </button>
                                  <span className={`text-[6.5px] sm:text-[7px] font-black uppercase tracking-widest ${o.useOverride ? 'text-[var(--accent)]' : 'text-[var(--muted)]/40'}`}>Override</span>
                                </div>
                                
                                <div className="w-px h-5 sm:h-6 bg-[var(--border)]/60 mx-0.5" />
                                
                                {/* OUT OF SERVICE TOGGLE */}
                                <div className="flex flex-col items-center gap-0.5">
                                  <button
                                    onClick={() => toggleItem(o.gameSlug, o.itemSlug)}
                                    disabled={isTogglingItem}
                                    className={`w-6 sm:w-7 h-3.5 sm:h-4 rounded-full flex items-center p-0.5 transition-colors ${isItemDisabled ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]' : 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]'} disabled:opacity-50`}
                                    title={isItemDisabled ? "Currently Out of Service" : "Currently Active"}
                                  >
                                    <div className={`w-2.5 sm:w-3 h-2.5 sm:h-3 rounded-full bg-white flex items-center justify-center transition-transform ${isItemDisabled ? 'translate-x-2.5 sm:translate-x-3' : 'translate-x-0'}`} />
                                  </button>
                                  <span className={`text-[6.5px] sm:text-[7px] font-black uppercase tracking-widest ${isItemDisabled ? 'text-red-500' : 'text-green-500'}`}>
                                    {isItemDisabled ? 'Disabled' : 'Active'}
                                  </span>
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex items-center justify-between gap-2 sm:gap-3 pt-1.5 border-t border-[var(--border)]/30 mt-auto">
                              <label className="text-[8px] sm:text-[9px] font-bold text-[var(--muted)]/60 uppercase tracking-widest shrink-0">Selling Price</label>
                              <div className="relative flex-1 opacity-100 transition-opacity max-w-[85px] sm:max-w-[120px]" style={{ opacity: o.useOverride ? 1 : 0.4 }}>
                                <DollarSign size={11} className="absolute left-2 sm:left-2.5 top-1/2 -translate-y-1/2 text-[var(--accent)]" />
                                <input
                                  type="number"
                                  value={o.fixedPrice}
                                  onChange={(e) =>
                                    updateOverridePrice(o.itemSlug, o.gameSlug, e.target.value)
                                  }
                                  className="w-full h-6 sm:h-7 pl-5 sm:pl-7 pr-1.5 sm:pr-2 rounded-lg bg-[var(--foreground)]/[0.02] border border-[var(--border)]/60 text-[var(--foreground)] font-bold text-[10.5px] sm:text-[11px] tabular-nums outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/20 transition-all font-mono shadow-sm"
                                  placeholder="0.00"
                                  disabled={!o.useOverride}
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {visibleOverrides.length > renderedOverrides.length && (
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-2 p-3 bg-[var(--card)] rounded-xl border border-[var(--border)]/40 text-xs">
                        <span className="text-[var(--muted)] font-medium">
                          Showing {renderedOverrides.length} of {visibleOverrides.length} items across all games
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setDisplayLimit((prev) => prev + 60)}
                            className="px-4 py-1.5 rounded-lg bg-[var(--accent)]/15 hover:bg-[var(--accent)]/25 text-[var(--accent)] font-bold text-xs transition-colors"
                          >
                            Load 60 More
                          </button>
                          <button
                            type="button"
                            onClick={() => setDisplayLimit(visibleOverrides.length)}
                            className="px-3 py-1.5 rounded-lg bg-[var(--foreground)]/5 hover:bg-[var(--foreground)]/10 text-[var(--foreground)] font-bold text-xs transition-colors"
                          >
                            Show All ({visibleOverrides.length})
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ================= FIXED COMPACT BOTTOM SAVE BAR ================= */}
      <div className="fixed bottom-0 left-0 right-0 z-40 p-2 sm:p-2.5 bg-[var(--card)]/90 backdrop-blur-xl border-t border-[var(--border)] shadow-[0_-10px_25px_rgba(0,0,0,0.5)]">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 px-2 sm:px-4">
          {/* Compact Summary Pills */}
          <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto no-scrollbar py-0.5">
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-[10px] text-[var(--muted)] uppercase tracking-wider font-semibold hidden sm:inline">Price Type:</span>
              <span className="text-[11px] font-bold text-[var(--foreground)] bg-[var(--background)] px-2 py-0.5 rounded-md border border-[var(--border)]/60">
                {pricingMode === 'percent' ? 'Profit (%)' : 'Fixed Price'}
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-[10px] text-[var(--muted)] uppercase tracking-wider font-semibold hidden sm:inline">Applies To:</span>
              <span className="text-[11px] font-bold text-white bg-[var(--accent)] px-2 py-0.5 rounded-md text-[10px] uppercase tracking-wide">
                {pricingType}s
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-[10px] text-[var(--muted)] uppercase tracking-wider font-semibold hidden sm:inline">Total Items:</span>
              <span className="text-[11px] font-mono font-bold text-[var(--foreground)] bg-[var(--background)] px-2 py-0.5 rounded-md border border-[var(--border)]/60">
                {pricingMode === 'percent'
                  ? slabs.length
                  : (visibleOverrides.length === gameOverrides.length
                    ? gameOverrides.length
                    : `${visibleOverrides.length} / ${gameOverrides.length}`)}
              </span>
            </div>
          </div>

          {/* Compact Save Button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onSave}
              disabled={!canSave}
              className={`
                h-9 px-4 sm:px-6 rounded-xl flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider transition-all outline-none
                ${canSave
                  ? "bg-[var(--accent)] text-white shadow-lg shadow-[var(--accent)]/20 hover:brightness-110 active:scale-95 cursor-pointer"
                  : "bg-[var(--foreground)]/[0.06] text-[var(--muted)]/40 cursor-not-allowed"}
              `}
            >
              {savingPricing ? (
                <>
                  <RefreshCcw size={13} className="animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save size={13} />
                  <span>Save Pricing</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
