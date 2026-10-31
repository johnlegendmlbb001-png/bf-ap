"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { MLBB } from "@/config/games";

export default function GameSwitcher() {
    const router = useRouter();
    const params = useParams();
    const searchParams = useSearchParams();
    const scrollContainerRef = useRef(null);

    const [games, setGames] = useState([]);
    const [loading, setLoading] = useState(true);

    const isWeeklyPassQuery = searchParams.get("type") === "weekly-pass";
    const currentSlug = params?.slug;
    const WEEKLY_PASS_SLUG = MLBB;

    useEffect(() => {
        let mounted = true;

        async function fetchGames() {
            try {
                const res = await fetch("/api/games");
                const json = await res.json();

                if (!mounted) return;

                let fetchedGames = (json?.data?.games || []).filter(
                    (g) => (g.gameName || "").toLowerCase() !== "weekly pass"
                );

                fetchedGames.sort((a, b) => a.gameName.localeCompare(b.gameName));
                setGames(fetchedGames);
                setLoading(false);
            } catch (err) {
                console.error("Failed to load games for switcher:", err);
                setLoading(false);
            }
        }

        fetchGames();
        return () => { mounted = false; };
    }, []);

    useEffect(() => {
        if (!loading && games.length > 0 && scrollContainerRef.current) {
            const activeIndex = games.findIndex(g => {
                const isVariant = g._variant === "weekly-pass";
                if (isVariant && isWeeklyPassQuery && g.gameSlug === currentSlug) return true;
                if (!isVariant && !isWeeklyPassQuery && g.gameSlug === currentSlug) return true;
                return false;
            });

            if (activeIndex !== -1) {
                const container = scrollContainerRef.current;
                const element = container.children[activeIndex];
                if (element) {
                    const scrollLeft = element.offsetLeft - (container.clientWidth / 2) + (element.clientWidth / 2);
                    container.scrollTo({ left: scrollLeft, behavior: 'smooth' });
                }
            }
        }
    }, [loading, games, currentSlug, isWeeklyPassQuery]);

    const handleSwitch = (game) => {
        if (game._variant === "weekly-pass") {
            router.push(`/games/${game.gameSlug}?type=weekly-pass`);
        } else {
            router.push(`/games/${game.gameSlug}`);
        }
    };

    if (loading) return (
        <div className="w-full flex gap-2 overflow-hidden mb-3">
            {[1, 2, 3, 4, 5, 6, 7].map(i => (
                <div key={i} className="flex-shrink-0 flex flex-col items-center gap-1 w-[58px] sm:w-[62px]">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[var(--card)] border border-[var(--border)] animate-pulse" />
                    <div className="w-9 h-2 rounded bg-[var(--card)] animate-pulse" />
                </div>
            ))}
        </div>
    );

    return (
        <div className="w-full mb-2.5 relative z-20">
            <div className="flex items-center gap-2 mb-1 px-0.5">
                <span className="text-[11px] font-medium text-[var(--muted)]">
                    Other Games
                </span>
            </div>

            <div
                ref={scrollContainerRef}
                className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-hide snap-x no-scrollbar"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
                {games.map((game, idx) => (
                    <SwitcherItem
                        key={`${game.gameSlug}-${idx}`}
                        game={game}
                        idx={idx}
                        isActive={(game._variant === "weekly-pass" && isWeeklyPassQuery && game.gameSlug === currentSlug) ||
                            (game._variant !== "weekly-pass" && !isWeeklyPassQuery && game.gameSlug === currentSlug)}
                        handleSwitch={handleSwitch}
                    />
                ))}
            </div>
        </div>
    );
}

function formatSwitcherName(name) {
    if (!name) return "";
    return name
        .replace(/Mobile Legends:\s*Bang\s*Bang/gi, "MLBB")
        .replace(/Mobile Legends/gi, "MLBB");
}

function SwitcherItem({ game, idx, isActive, handleSwitch }) {
    const [imgError, setImgError] = useState(false);
    const displayName = formatSwitcherName(game.gameName);

    return (
        <div
            className="flex-shrink-0 flex flex-col items-center gap-1 snap-start w-[56px] sm:w-[62px]"
        >
            <button
                onClick={() => handleSwitch(game)}
                className={`
                    relative w-10 h-10 sm:w-11 sm:h-11 rounded-xl transition-all duration-150 overflow-hidden border
                    ${isActive
                        ? "border-[var(--accent)] ring-1 ring-[var(--accent)] shadow-xs"
                        : "border-[var(--border)] bg-[var(--card)] opacity-70 hover:opacity-100 hover:border-[var(--muted)]/50"
                    }
                `}
            >
                <div className="relative w-full h-full flex items-center justify-center">
                    {(!game.gameImageId?.image || imgError) ? (
                        <div className="w-full h-full flex items-center justify-center bg-[var(--accent)]/10 text-[var(--accent)] font-semibold text-xs">
                            {game.gameName?.charAt(0)}
                        </div>
                    ) : (
                        <Image
                            src={game.gameImageId?.image || "/placeholder.jpg"}
                            alt={game.gameName}
                            fill
                            unoptimized
                            className="object-cover"
                            onError={() => setImgError(true)}
                        />
                    )}
                </div>
            </button>

            {/* Game Name Label (strictly contained, no vertical overflow) */}
            <p
                className={`
                    text-[8.5px] sm:text-[9px] leading-[1.2] font-medium text-center line-clamp-2 w-full h-[22px] max-h-[22px] overflow-hidden break-words transition-colors
                    ${isActive ? 'text-[var(--accent)] font-semibold' : 'text-[var(--muted)]'}
                `}
                style={{
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                }}
            >
                {displayName}
            </p>
        </div>
    );
}
