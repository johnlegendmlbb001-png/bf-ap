"use client";

import { useEffect, useRef, useState, Suspense } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";

import GameSkeleton from "@/components/Skeleton/GameSkeleton";
import MLBBPurchaseGuide from "@/components/HelpImage/MLBBPurchaseGuide";

import GameSwitcher from "@/components/GameDetail/GameSwitcher";

import GameHeader from "@/components/GameDetail/GameHeader";
import PackageSelector from "@/components/GameDetail/PackageSelector";
import BuyPanel from "@/components/GameDetail/BuyPanel";
import PackageSelectorBgmi from "@/components/GameDetail/PackageSelectorBgmi";
import BuyPanelBgmi from "@/components/GameDetail/BuyPanelBgmi";
import apiClient from "@/utils/apiClient";

function GameDetailContent() {
  const { slug } = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();

  const sliderRef = useRef<HTMLDivElement | null>(null);
  const buyPanelRef = useRef<HTMLDivElement | null>(null);

  const [game, setGame] = useState<any>(null);
  const [activeItem, setActiveItem] = useState<any>(null);
  const [redirecting, setRedirecting] = useState(false);
  const [viewMode, setViewMode] = useState<"slider" | "grid">("grid");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /** ✅ detect weekly pass */
  const isWeeklyPass = searchParams.get("type") === "weekly-pass";
  const isBGMI =
    game?.gameName?.toLowerCase() === "pubg mobile" ||
    game?.gameName?.toLowerCase() === "bgmi" ||
    slug?.toString().startsWith("bgmi") ||
    slug?.toString().startsWith("pubg");

  const isGenshin =
    game?.gameName?.toLowerCase().includes("genshin") ||
    slug?.toString().startsWith("genshin-impact");
  const isHOK =
    game?.gameName?.toLowerCase().includes("honor") ||
    slug?.toString().startsWith("honor-of-kings");

  const isWuwa =
    slug?.toString().toLowerCase().startsWith("wuthering-of-waves");
  const isWWM =
    slug?.toString().toLowerCase().startsWith("where-winds-meet");

  /* ================= FETCH GAME ================= */
  useEffect(() => {
    setLoading(true);
    setError(null);

    apiClient.get(`/api/games/${slug}`)
      .then((res) => {
        const data = res.data;
        if (!data.data || !data.data.itemId || data.data.itemId.length === 0) {
          setError("No data found for this game");
          setLoading(false);
          return;
        }

        const sortedItems = [...data.data.itemId].sort(
          (a, b) => a.sellingPrice - b.sellingPrice
        );

        setGame({
          ...data.data,
          allItems: sortedItems,
        });

        /** ✅ default active item */
        setActiveItem(sortedItems[0]);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching game:", err);
        setError("Failed to load game data");
        setLoading(false);
      });
  }, [slug]);

  /* ================= WEEKLY PASS AUTO-SELECT (NOT FILTER) ================= */
  useEffect(() => {
    if (!game?.allItems || !isWeeklyPass) return;

    const weeklyPass = game.allItems.find(
      (i: any) =>
        i.itemName === "Weekly Pass" &&
        i.itemSlug === "weekly-pass932"
    );

    if (weeklyPass) {
      setActiveItem(weeklyPass);
    }
  }, [game, isWeeklyPass]);

  if (loading) {
    return <GameSkeleton />;
  }

  if (error || !game || !activeItem) {
    return (
      <section className="min-h-screen bg-[var(--background)] flex items-center justify-center px-4 py-20">
        <div className="max-w-sm w-full text-center">
          <div className="w-12 h-12 bg-[var(--card)] border border-[var(--border)] rounded-full flex items-center justify-center mx-auto mb-3 text-[var(--muted)]">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
              />
            </svg>
          </div>

          <h2 className="text-base font-semibold text-[var(--foreground)] mb-1">
            No Packages Found
          </h2>

          <p className="text-xs text-[var(--muted)] mb-5 leading-relaxed">
            {error || "We couldn't find any packages for this game. Please try again later or check other games."}
          </p>

          <button
            onClick={() => router.push("/games")}
            className="px-4 py-2 bg-[var(--accent)] text-white text-xs font-medium rounded-lg hover:opacity-90 transition-opacity"
          >
            Back to Games
          </button>
        </div>
      </section>
    );
  }

  /* ================= ITEMS ================= */
  const items = game.allItems;
  const visibleItems = items;

  /* ================= HELPERS ================= */
  const calculateDiscount = (selling: number, dummy: number) => {
    if (!dummy || dummy <= selling) return null;
    return Math.round(((dummy - selling) / dummy) * 100);
  };

  const scrollToItem = (item: any) => {
    setActiveItem(item);

    const index = visibleItems.findIndex(
      (i: any) => i.itemSlug === item.itemSlug
    );

    const el = sliderRef.current?.children[index] as HTMLElement;
    el?.scrollIntoView({ behavior: "smooth", inline: "center" });

    buyPanelRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  const goBuy = (item: any) => {
    if (redirecting) return;
    setRedirecting(true);

    const query = new URLSearchParams({
      name: item.itemName,
      price: item.sellingPrice.toString(),
      dummy: item.dummyPrice?.toString() || "",
      image: item.itemImageId?.image || "",
    });
    const basePath = `/games/${slug}/buy`;

    router.push(
      `${basePath}/${item.itemSlug}?${query.toString()}`
    );
  };

  /* ================= RENDER ================= */
  return (
    <section className="min-h-screen bg-[var(--background)] text-[var(--foreground)] px-4 sm:px-6 md:px-8 pb-16 pt-3">
      <div className="max-w-7xl mx-auto w-full space-y-3.5">
        <GameSwitcher />

        {/* ================= HEADER ================= */}
        <GameHeader game={game} />

        {/* ================= PACKAGE SELECTOR ================= */}
        {(isBGMI || isGenshin || isHOK) ? (
          <PackageSelectorBgmi
            items={visibleItems}
            activeItem={activeItem}
            setActiveItem={setActiveItem}
            viewMode={viewMode}
            setViewMode={setViewMode}
            sliderRef={sliderRef}
            buyPanelRef={buyPanelRef}
            calculateDiscount={calculateDiscount}
            scrollToItem={scrollToItem}
          />
        ) : (
          <PackageSelector
            items={visibleItems}
            activeItem={activeItem}
            setActiveItem={setActiveItem}
            viewMode={viewMode}
            setViewMode={setViewMode}
            sliderRef={sliderRef}
            buyPanelRef={buyPanelRef}
            calculateDiscount={calculateDiscount}
            scrollToItem={scrollToItem}
          />
        )}

        {/* ================= BUY PANEL ================= */}
        {(isBGMI || isGenshin || isHOK) ? (
          <BuyPanelBgmi
            activeItem={activeItem}
            gameAvailablity={game.gameAvailablity}
            redirecting={redirecting}
            goBuy={goBuy}
            calculateDiscount={calculateDiscount}
            buyPanelRef={buyPanelRef}
          />
        ) : (
          <BuyPanel
            activeItem={activeItem}
            gameAvailablity={game.gameAvailablity}
            redirecting={redirecting}
            goBuy={goBuy}
            calculateDiscount={calculateDiscount}
            buyPanelRef={buyPanelRef}
          />
        )}

        {/* ================= PURCHASE GUIDE ================= */}
        {!isBGMI && (
          <div className="w-full pt-2">
            <MLBBPurchaseGuide />
          </div>
        )}
      </div>
    </section>
  );
}

export default function GameDetailPage() {
  return (
    <Suspense fallback={<GameSkeleton />}>
      <GameDetailContent />
    </Suspense>
  );
}
