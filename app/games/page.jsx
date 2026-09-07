"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiFilter, FiX, FiSearch, FiGrid, FiList, FiTrendingUp, FiZap, FiPackage, FiTv } from "react-icons/fi";

import GameGrid from "@/components/Games/GameGrid";
import GameList from "@/components/Games/GameList";
import FilterModal from "@/components/Games/FilterModal";
import ServiceGridSection from "@/components/Games/ServiceGridSection";
import apiClient from "@/utils/apiClient";

export default function GamesPage() {
  /* ================= STATE ================= */
  const [category, setCategory] = useState([]);
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);

  const [featuredGames, setFeaturedGames] = useState([]);
  const [mlbbVeriant, setMlbbVeriant] = useState([]);

  const [otts, setOtts] = useState(null);
  const [memberships, setMemberships] = useState(null);

  const [showFilter, setShowFilter] = useState(false);
  const [sort, setSort] = useState("az");
  const [hideOOS, setHideOOS] = useState(false);
  const [viewMode, setViewMode] = useState("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  /* ================= CONFIG ================= */
  const WEEKLY_PASS_SLUG = "mobile-legends114";

  const outOfStockGames = [
    "mobile-legends-backup826",

  ];

  const outOfStockSet = useMemo(() => new Set(outOfStockGames), []);

  const isOutOfStock = useCallback(
    (name) => outOfStockSet.has(name),
    [outOfStockSet]
  );

  /* ================= FETCH ================= */
  useEffect(() => {
    let mounted = true;

    const loadGames = async () => {
      try {
        const res = await apiClient.get("/api/games");
        const json = res.data;
        if (!mounted) return;

        let fetchedGames = json?.data?.games || [];
        let fetchedFeatured = json?.data?.featuredGames || [];
        let fetchedMlbbVariant = json?.data?.mlbbVariants || [];

        // Duplicate Weekly Pass (same slug)
        const weeklyPassSource = fetchedGames.find(
          (g) => g.gameSlug === WEEKLY_PASS_SLUG
        );

        if (weeklyPassSource) {
          const alreadyExists = fetchedGames.some(
            (g) =>
              g.gameSlug === WEEKLY_PASS_SLUG &&
              g.gameName === "Weekly Pass",
          );

          if (!alreadyExists) {
            fetchedGames.push({
              ...weeklyPassSource,
              gameName: "Weekly Pass",
              _variant: "weekly-pass",
              gameImageId: {
                image: "/game-assets/weeklypass.jpg",
              },
            });
          }
        }

        setCategory(json?.data?.category || []);
        setGames(fetchedGames);
        setFeaturedGames(fetchedFeatured);
        setMlbbVeriant(fetchedMlbbVariant);

        setOtts(json?.data?.otts || null);
        setMemberships(json?.data?.memberships || null);
      } catch (err) {
        console.error("Failed to load games:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadGames();
    return () => (mounted = false);
  }, []);

  /* ================= FILTER COUNT ================= */
  const activeFilterCount =
    (sort !== "az" ? 1 : 0) + (hideOOS ? 1 : 0) + (activeTab !== "all" ? 1 : 0) + (viewMode !== "grid" ? 1 : 0);

  /* ================= PROCESSING ================= */
  const processList = useCallback((list) => {
    let result = [...list];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((g) => g.gameName.toLowerCase().includes(q));
    }
    if (hideOOS) {
      result = result.filter((g) => !isOutOfStock(g.gameName));
    }
    if (sort === "az") {
      result.sort((a, b) => a.gameName.localeCompare(b.gameName));
    } else if (sort === "za") {
      result.sort((a, b) => b.gameName.localeCompare(a.gameName));
    }
    return result;
  }, [searchQuery, hideOOS, sort, isOutOfStock]);

  const processedGames = useMemo(() => processList(games), [games, processList]);
  const processedFeaturedGames = useMemo(() => processList(featuredGames), [featuredGames, processList]);
  const processedMlbbGames = useMemo(() => processList(mlbbVeriant), [mlbbVeriant, processList]);

  const isEmpty = processedGames.length === 0 && processedFeaturedGames.length === 0 && processedMlbbGames.length === 0;

  /* ================= HANDLERS ================= */
  const clearFilters = () => {
    setSort("az");
    setHideOOS(false);
    setActiveTab("all");
    setViewMode("grid");
    setSearchQuery("");
  };

  const isMlbbGame = (game) => {
    const slug = game.gameSlug?.toLowerCase() || "";
    const name = game.gameName?.toLowerCase() || "";
    return slug.includes("mlbb") || name.includes("mlbb") || slug.includes("legends988") || slug.includes("weeklymonthly-bundle");
  };

  /* ================= RENDER COMPONENTS ================= */
  const SectionHeader = ({ title, icon: Icon, count, gradient }) => (
    <div className="flex items-center gap-3 mb-6">
      <div className="w-8 h-8 rounded-lg bg-[var(--accent)]/10 flex items-center justify-center text-[var(--accent)] shrink-0">
        <Icon size={16} />
      </div>
      <div className="flex flex-col">
        <h2 className="text-[15px] sm:text-[16px] font-black tracking-tight text-[var(--foreground)] leading-none mb-1">
          {title}
        </h2>
        <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted)]">
          {count} Items Found
        </span>
      </div>
    </div>
  );

  return (
    <main className="min-h-screen bg-[var(--background)] px-4 py-4 sm:py-6 relative overflow-hidden">
      <div className="max-w-7xl mx-auto relative z-10">
        {/* ================= CLEAN SEARCH & FILTER BAR ================= */}
        <div className="flex items-center gap-2.5 mb-8 w-full">
          
          {/* SEARCH */}
          <div className="relative flex-1 group/search bg-[var(--card)] rounded-2xl border border-[var(--border)] shadow-sm flex items-center transition-all focus-within:border-[var(--accent)]/50">
            <FiSearch className="absolute left-3.5 sm:left-4 text-[var(--muted)] group-focus-within/search:text-[var(--foreground)] transition-colors" size={16} />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search games, titles, and items..."
              className="w-full pl-10 sm:pl-11 pr-10 py-2.5 sm:py-3 rounded-2xl bg-transparent border-none focus:ring-0 outline-none text-[12.5px] sm:text-[13px] font-medium transition-all placeholder:text-[var(--muted)]/60 text-[var(--foreground)]"
            />
            <AnimatePresence>
              {searchQuery && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 p-1 rounded-lg hover:bg-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
                >
                  <FiX size={14} />
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          {/* FILTER BUTTON */}
          <button
            onClick={() => setShowFilter(true)}
            className={`relative shrink-0 flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-2xl transition-all duration-300 border shadow-sm font-bold text-xs ${
              activeFilterCount > 0
                ? "bg-[var(--accent)] text-white dark:text-black border-[var(--accent)] shadow-purple-500/20"
                : "bg-[var(--card)] border-[var(--border)] text-[var(--foreground)] hover:border-[var(--accent)]/50 hover:bg-[var(--card)]/80"
            }`}
          >
            <FiFilter size={15} />
            <span className="hidden min-[480px]:inline text-[11px] sm:text-xs font-black uppercase tracking-wider">Filters</span>
            {activeFilterCount > 0 && (
              <span className="w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center bg-black/30 dark:bg-white/30 text-white dark:text-black rounded-full text-[9px] sm:text-[10px] font-black">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* ================= GAME CONTENT ================= */}
        <div className="space-y-20">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-20 text-center flex flex-col items-center justify-center"
              >
                <div className="w-12 h-12 border-4 border-[var(--accent)] border-t-transparent rounded-full animate-spin mb-4"></div>
                <h3 className="text-lg font-black italic uppercase tracking-widest text-[var(--muted)]">Loading Games...</h3>
              </motion.div>
            ) : isEmpty ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-20 text-center"
              >
                <div className="w-24 h-24 bg-[var(--card)] border border-[var(--border)] rounded-full flex items-center justify-center mx-auto mb-6">
                  <FiX size={40} className="text-[var(--muted)]/30" />
                </div>
                <h3 className="text-2xl font-black italic uppercase tracking-tighter mb-2">No Games Found</h3>
                <p className="text-[var(--muted)] text-sm mb-8">Try adjusting your search or filters to find what you're looking for.</p>
                <button
                  onClick={clearFilters}
                  className="px-8 py-4 rounded-2xl bg-[var(--accent)] text-black font-black uppercase tracking-widest text-xs italic hover:scale-105 transition-transform"
                >
                  Reset All Filters
                </button>
              </motion.div>
            ) : (
              <div>
                {/* 1. FEATURED */}
                {/* {(activeTab === "all" || activeTab === "others") && (processedFeaturedGames.filter(g => activeTab !== "others" || !isMlbbGame(g)).length > 0) && (
                  <div className="mb-20">
                    <SectionHeader
                      title="Elite Picks"
                      icon={FiTrendingUp}
                      count={processedFeaturedGames.filter(g => activeTab !== "others" || !isMlbbGame(g)).length}
                      gradient="from-orange-500 to-amber-600"
                    />
                    {viewMode === "grid"
                      ? <GameGrid games={processedFeaturedGames.filter(g => activeTab !== "others" || !isMlbbGame(g))} isOutOfStock={isOutOfStock} />
                      : <GameList games={processedFeaturedGames.filter(g => activeTab !== "others" || !isMlbbGame(g))} isOutOfStock={isOutOfStock} />
                    }
                  </div>
                )} */}

                {/* 2. MLBB VARIANT */}
                {(activeTab === "all" || activeTab === "mlbb") && processedMlbbGames.length > 0 && (
                  <div className="mb-20">
                    <SectionHeader
                      title="MLBB Special"
                      icon={FiZap}
                      count={processedMlbbGames.length}
                      gradient="from-blue-500 to-indigo-600"
                    />
                    {viewMode === "grid"
                      ? <GameGrid games={processedMlbbGames} isOutOfStock={isOutOfStock} />
                      : <GameList games={processedMlbbGames} isOutOfStock={isOutOfStock} />
                    }
                  </div>
                )}

                {/* 3. ALL GAMES */}
                {(activeTab === "all" || activeTab === "others") && (processedGames.filter(g => activeTab !== "others" || !isMlbbGame(g)).length > 0) && (
                  <div className="mb-20">
                    <SectionHeader
                      title="All Games"
                      icon={FiPackage}
                      count={processedGames.filter(g => activeTab !== "others" || !isMlbbGame(g)).length}
                      gradient="from-[var(--accent)] to-cyan-600"
                    />
                    {viewMode === "grid"
                      ? <GameGrid games={processedGames.filter(g => activeTab !== "others" || !isMlbbGame(g))} isOutOfStock={isOutOfStock} />
                      : <GameList games={processedGames.filter(g => activeTab !== "others" || !isMlbbGame(g))} isOutOfStock={isOutOfStock} />
                    }
                  </div>
                )}

                {/* 4. OTT SECTION */}
                {(activeTab === "all" || activeTab === "streaming") && otts?.items?.length > 0 && !searchQuery && (
                  <div className="mb-10 border-t border-[var(--border)]/50 pt-10">
                    <SectionHeader
                      title="Streaming Apps"
                      icon={FiTv}
                      count={otts.items.length}
                      gradient="from-purple-500 to-indigo-600"
                    />
                    <ServiceGridSection
                      title={null}
                      total={otts.total}
                      items={otts.items}
                      hrefPrefix="/games"
                    />
                  </div>
                )}

                {/* 5. MEMBERSHIP SECTION */}
                {(activeTab === "all" || activeTab === "memberships") && memberships?.items?.length > 0 && !searchQuery && (
                  <div className="mb-10 border-t border-[var(--border)]/50 pt-10">
                    <SectionHeader
                      title="Memberships"
                      icon={FiPackage}
                      count={memberships.items.length}
                      gradient="from-amber-500 to-yellow-600"
                    />
                    <ServiceGridSection
                      title={null}
                      total={memberships.total}
                      items={memberships.items}
                      hrefPrefix="/games"
                      showCategory={false}
                      ctaText="Join Now →"
                    />
                  </div>
                )}
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* FILTER MODAL */}
      <FilterModal
        open={showFilter}
        onClose={() => setShowFilter(false)}
        sort={sort}
        setSort={setSort}
        hideOOS={hideOOS}
        setHideOOS={setHideOOS}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        viewMode={viewMode}
        setViewMode={setViewMode}
      />
    </main>
  );
}
