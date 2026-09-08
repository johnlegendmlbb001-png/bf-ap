"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";

import Loader from "@/components/Loader/Loader";
import GameSkeleton from "@/components/Skeleton/GameSkeleton";
import MLBBPurchaseGuide from "@/components/HelpImage/MLBBPurchaseGuide";

import GameSwitcher from "@/components/GameDetail/GameSwitcher";

import GameHeader from "@/components/GameDetail/GameHeader";
import PackageSelector from "@/components/GameDetail/PackageSelector";
import BuyPanel from "@/components/GameDetail/BuyPanel";
import PackageSelectorBgmi from "@/components/GameDetail/PackageSelectorBgmi";
import BuyPanelBgmi from "@/components/GameDetail/BuyPanelBgmi";

import { Suspense } from "react";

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
        i.itemSlug === "weekly-pass816"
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
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="max-w-md w-full text-center"
        >
          {/* Icon */}
          <div className="mb-8 flex justify-center">
            <div className="relative">
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 bg-[var(--accent)]/20 blur-3xl rounded-full"
              />
              <svg
                className="w-28 h-28 text-[var(--accent)]/60 relative"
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
          </div>

          {/* Title */}
          <h2 className="text-3xl font-extrabold mb-4 bg-gradient-to-r from-[var(--accent)] to-purple-400 bg-clip-text text-transparent">
            No Items Found
          </h2>

          {/* Message */}
          <p className="text-[var(--muted)] mb-10 text-base">
            {error || "We couldn't find any packages for this game. Please try again later or contact support."}
          </p>

          {/* Action Button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => router.push("/")}
            className="px-8 py-4 bg-gradient-to-r from-[var(--accent)] to-purple-600 hover:from-[var(--accent)] hover:to-purple-700 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-[var(--accent)]/25 hover:shadow-[var(--accent)]/40"
          >
            Back to Home
          </motion.button>
        </motion.div>
      </section>
    );
  }

  /* ================= ITEMS ================= */
  const items = game.allItems;

  /** ✅ SHOW ALL ITEMS ALWAYS */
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
    <section className="min-h-screen bg-[var(--background)] text-[var(--foreground)] px-4 sm:px-6 md:px-10 pb-16 pt-3">
      <div className="max-w-7xl mx-auto w-full space-y-4 sm:space-y-6">
        <GameSwitcher />

        {/* ================= HEADER ================= */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <GameHeader game={game} />
        </motion.div>

        {/* ================= PACKAGE SELECTOR ================= */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
        >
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
        </motion.div>

        {/* ================= BUY PANEL ================= */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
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
        </motion.div>

        {/* ================= PURCHASE GUIDE ================= */}
        {!isBGMI && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.15 }}
            className="w-full pt-4"
          >
            <MLBBPurchaseGuide />
          </motion.div>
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
