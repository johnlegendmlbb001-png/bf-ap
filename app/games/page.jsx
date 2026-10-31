"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiX } from "react-icons/fi";
import { Flame, Gamepad2, Globe2, Tv2, Crown, Search, SlidersHorizontal, Sparkles } from "lucide-react";

import GameGrid from "@/components/Games/GameGrid";
import GameList from "@/components/Games/GameList";
import FilterModal from "@/components/Games/FilterModal";
import ServiceGridSection from "@/components/Games/ServiceGridSection";
import apiClient from "@/utils/apiClient";
import {
  MLBB_SPECIAL_SLUGS,
  MLBB_SPECIAL_SECTION_SLUGS,
  MLBB_PHILIPPINES_SECTION_SLUGS,
} from "@/config/games";
import Spinner from "@/components/UI/Spinner";
import EmptyState from "@/components/UI/EmptyState";
import GamesCatalogSkeleton from "@/components/Skeleton/GamesCatalogSkeleton";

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

        let fetchedGames = (json?.data?.games || []).filter(
          (g) => (g.gameName || "").toLowerCase() !== "weekly pass"
        );
        let fetchedFeatured = json?.data?.featuredGames || [];
        let fetchedMlbbVariant = json?.data?.mlbbVariants || [];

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
      result = result.filter((g) => !isOutOfStock(g.gameName) && g.gameAvailablity !== false);
    }

    result.sort((a, b) => {
      const aOOS = isOutOfStock(a.gameName) || a.gameAvailablity === false ? 1 : 0;
      const bOOS = isOutOfStock(b.gameName) || b.gameAvailablity === false ? 1 : 0;
      if (aOOS !== bOOS) return aOOS - bOOS; // In-stock first, out of stock below
      if (sort === "az") {
        return a.gameName.localeCompare(b.gameName);
      } else if (sort === "za") {
        return b.gameName.localeCompare(a.gameName);
      }
      return 0;
    });

    return result;
  }, [searchQuery, hideOOS, sort, isOutOfStock]);

  // MLBB_SPECIAL_SLUGS imported from @/config/games

  const isMlbbGame = useCallback((game) => {
    const slug = game?.gameSlug?.toLowerCase() || "";
    const name = game?.gameName?.toLowerCase() || "";
    return (
      slug.includes("mlbb") ||
      name.includes("mlbb") ||
      slug.includes("legends") ||
      name.includes("mobile legends") ||
      slug.includes("weeklymonthly-bundle")
    );
  }, []);

  const mlbbIndiaSpecialGames = useMemo(() => {
    const list = MLBB_SPECIAL_SLUGS
      .map((slug) => games.find((g) => g.gameSlug === slug))
      .filter(Boolean);
    return processList(list);
  }, [games, processList]);

  const mlbbSpecialGames = useMemo(() => {
    const list = MLBB_SPECIAL_SECTION_SLUGS
      .map((slug) => games.find((g) => g.gameSlug === slug))
      .filter(Boolean);
    return processList(list);
  }, [games, processList]);

  const mlbbPhilippinesGames = useMemo(() => {
    const list = MLBB_PHILIPPINES_SECTION_SLUGS
      .map((slug) => games.find((g) => g.gameSlug === slug))
      .filter(Boolean);
    return processList(list);
  }, [games, processList]);

  const otherMlbbGames = useMemo(() => {
    const list = games.filter(
      (g) =>
        isMlbbGame(g) &&
        !MLBB_SPECIAL_SLUGS.includes(g.gameSlug) &&
        !MLBB_SPECIAL_SECTION_SLUGS.includes(g.gameSlug) &&
        !MLBB_PHILIPPINES_SECTION_SLUGS.includes(g.gameSlug)
    );
    return processList(list);
  }, [games, isMlbbGame, processList]);

  const processedGames = useMemo(() => processList(games), [games, processList]);
  const processedFeaturedGames = useMemo(() => processList(featuredGames), [featuredGames, processList]);

  const remainingGames = useMemo(() => {
    return processedGames.filter((g) =>
      activeTab === "others"
        ? !isMlbbGame(g)
        : !MLBB_SPECIAL_SLUGS.includes(g.gameSlug) &&
          !MLBB_SPECIAL_SECTION_SLUGS.includes(g.gameSlug) &&
          !MLBB_PHILIPPINES_SECTION_SLUGS.includes(g.gameSlug)
    );
  }, [processedGames, activeTab, isMlbbGame]);

  const isEmpty =
    activeTab === "all"
      ? mlbbIndiaSpecialGames.length === 0 &&
        mlbbSpecialGames.length === 0 &&
        mlbbPhilippinesGames.length === 0 &&
        remainingGames.length === 0
      : activeTab === "mlbb"
      ? mlbbIndiaSpecialGames.length === 0 &&
        mlbbSpecialGames.length === 0 &&
        mlbbPhilippinesGames.length === 0 &&
        otherMlbbGames.length === 0
      : remainingGames.length === 0;

  /* ================= HANDLERS ================= */
  const clearFilters = () => {
    setSort("az");
    setHideOOS(false);
    setActiveTab("all");
    setViewMode("grid");
    setSearchQuery("");
  };

  /* ================= RENDER COMPONENTS ================= */
  const SectionHeader = ({ title, icon: Icon, iconColor = "text-[var(--accent)]", count }) => (
    <div className="flex items-center justify-between gap-3 mb-4 pb-2 border-b border-[var(--border)]">
      <div className="flex items-center gap-2">
        {Icon && <Icon size={18} className={`shrink-0 ${iconColor}`} />}
        <h2 className="text-sm sm:text-base font-semibold text-[var(--foreground)]">
          {title}
        </h2>
      </div>
      {count !== undefined && (
        <span className="text-[11px] font-medium text-[var(--muted)] bg-[var(--card)] px-2 py-0.5 rounded-md border border-[var(--border)]">
          {count} {count === 1 ? "item" : "items"}
        </span>
      )}
    </div>
  );

  return (
    <main className="min-h-screen bg-[var(--background)] px-4 py-4 sm:py-6">
      <div className="max-w-7xl mx-auto">
        {/* ================= UNIFIED SEARCH & FILTER BAR ================= */}
        <div className="mb-6 w-full">
          <div className="relative w-full group/search bg-[var(--card)] rounded-2xl border border-[var(--border)] shadow-xs flex items-center transition-all focus-within:border-[var(--accent)] p-1.5 pl-3.5 sm:pl-4">
            <Search className="text-[var(--muted)] group-focus-within/search:text-[var(--foreground)] transition-colors pointer-events-none shrink-0" size={16} />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search games, titles, and items..."
              className="w-full pl-2.5 sm:pl-3 pr-2 py-1.5 sm:py-2 bg-transparent border-none focus:ring-0 outline-none text-xs sm:text-sm font-normal transition-all placeholder:text-[var(--muted)] text-[var(--foreground)]"
            />
            
            <div className="flex items-center gap-1 flex-shrink-0 pr-0.5">
              <AnimatePresence>
                {searchQuery && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="w-7 h-7 rounded-lg hover:bg-[var(--foreground)]/5 text-[var(--muted)] hover:text-[var(--foreground)] flex items-center justify-center transition-colors"
                  >
                    <FiX size={14} />
                  </motion.button>
                )}
              </AnimatePresence>

              <div className="w-px h-5 bg-[var(--border)]/60 mx-1" />

              {/* INTEGRATED FILTER ICON BUTTON */}
              <button
                onClick={() => setShowFilter(true)}
                aria-label="Filter games"
                className={`relative w-8 h-8 rounded-xl transition-all flex items-center justify-center ${
                  activeFilterCount > 0
                    ? "bg-[var(--accent)] text-white shadow-xs"
                    : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5"
                }`}
              >
                <SlidersHorizontal size={15} />
                {activeFilterCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 flex items-center justify-center bg-[var(--accent)] text-white rounded-full text-[9px] font-bold border-2 border-[var(--card)]">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* ================= GAME CONTENT ================= */}
        <div>
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <GamesCatalogSkeleton />
              </motion.div>
            ) : isEmpty ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <EmptyState
                  icon={<FiSearch size={20} />}
                  title="No Games Found"
                  description="Try adjusting your search query or reset your filters to view all catalog items."
                  variant="simple"
                  size="lg"
                  action={
                    <button
                      onClick={clearFilters}
                      className="px-4 py-2 rounded-lg bg-[var(--accent)] text-white text-xs font-medium hover:opacity-90 transition-opacity"
                    >
                      Reset Filters
                    </button>
                  }
                />
              </motion.div>
            ) : (
              <div className="space-y-8">
                {/* 1. MLBB INDIA SPECIAL */}
                {(activeTab === "all" || activeTab === "mlbb") && mlbbIndiaSpecialGames.length > 0 && (
                  <div>
                    <SectionHeader
                      title="MLBB India Special"
                      icon={Flame}
                      iconColor="text-amber-500 fill-amber-500/20"
                      count={mlbbIndiaSpecialGames.length}
                    />
                    {viewMode === "grid"
                      ? <GameGrid games={mlbbIndiaSpecialGames} isOutOfStock={isOutOfStock} />
                      : <GameList games={mlbbIndiaSpecialGames} isOutOfStock={isOutOfStock} />
                    }
                  </div>
                )}

                {/* 2. MLBB SPECIAL */}
                {(activeTab === "all" || activeTab === "mlbb") && mlbbSpecialGames.length > 0 && (
                  <div>
                    <SectionHeader
                      title="MLBB Special"
                      icon={Sparkles}
                      iconColor="text-cyan-500 fill-cyan-500/20"
                      count={mlbbSpecialGames.length}
                    />
                    {viewMode === "grid"
                      ? <GameGrid games={mlbbSpecialGames} isOutOfStock={isOutOfStock} />
                      : <GameList games={mlbbSpecialGames} isOutOfStock={isOutOfStock} />
                    }
                  </div>
                )}

                {/* 3. MLBB PHILIPPINES */}
                {(activeTab === "all" || activeTab === "mlbb") && mlbbPhilippinesGames.length > 0 && (
                  <div>
                    <SectionHeader
                      title="MLBB Philippines"
                      icon={Globe2}
                      iconColor="text-amber-500 fill-amber-500/20"
                      count={mlbbPhilippinesGames.length}
                    />
                    {viewMode === "grid"
                      ? <GameGrid games={mlbbPhilippinesGames} isOutOfStock={isOutOfStock} />
                      : <GameList games={mlbbPhilippinesGames} isOutOfStock={isOutOfStock} />
                    }
                  </div>
                )}

                {/* 3. MORE MLBB REGIONS & SERVERS (shown under MLBB tab) */}
                {activeTab === "mlbb" && otherMlbbGames.length > 0 && (
                  <div>
                    <SectionHeader
                      title="More MLBB Regions & Servers"
                      icon={Globe2}
                      iconColor="text-blue-500"
                      count={otherMlbbGames.length}
                    />
                    {viewMode === "grid"
                      ? <GameGrid games={otherMlbbGames} isOutOfStock={isOutOfStock} />
                      : <GameList games={otherMlbbGames} isOutOfStock={isOutOfStock} />
                    }
                  </div>
                )}

                {/* 4. ALL GAMES */}
                {(activeTab === "all" || activeTab === "others") && remainingGames.length > 0 && (
                  <div>
                    <SectionHeader
                      title={activeTab === "others" ? "Other Games" : "All Games"}
                      icon={Gamepad2}
                      iconColor="text-[var(--accent)]"
                      count={remainingGames.length}
                    />
                    {viewMode === "grid"
                      ? <GameGrid games={remainingGames} isOutOfStock={isOutOfStock} />
                      : <GameList games={remainingGames} isOutOfStock={isOutOfStock} />
                    }
                  </div>
                )}

                {/* 4. OTT SECTION */}
                {(activeTab === "all" || activeTab === "streaming") && otts?.items?.length > 0 && !searchQuery && (
                  <div className="pt-2">
                    <SectionHeader
                      title="Streaming Apps"
                      icon={Tv2}
                      iconColor="text-purple-500"
                      count={otts.items.length}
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
                  <div className="pt-2">
                    <SectionHeader
                      title="Memberships"
                      icon={Crown}
                      iconColor="text-amber-500 fill-amber-500/20"
                      count={memberships.items.length}
                    />
                    <ServiceGridSection
                      title={null}
                      total={memberships.total}
                      items={memberships.items}
                      hrefPrefix="/games"
                      showCategory={false}
                      ctaText="Join Now"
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
