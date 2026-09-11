"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

export default function GameSwitcher() {
    const router = useRouter();
    const params = useParams();
    const searchParams = useSearchParams();
    const scrollContainerRef = useRef(null);

    const [games, setGames] = useState([]);
    const [loading, setLoading] = useState(true);

    const isWeeklyPassQuery = searchParams.get("type") === "weekly-pass";
    const currentSlug = params?.slug;
    const WEEKLY_PASS_SLUG = "mobile-legends114";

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
        <div className="w-full flex gap-3 overflow-hidden mb-4">
            {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="flex-shrink-0 w-12 h-12 md:w-14 md:h-14 rounded-xl bg-[var(--card)] border border-[var(--border)] animate-pulse" />
            ))}
        </div>
    );

    return (
        <div className="w-full mb-3 relative z-20">
            <div className="flex items-center gap-2 mb-2 px-0.5">
                <span className="text-[11px] font-medium text-[var(--muted)]">
                    Other Games
                </span>
            </div>

            <div
                ref={scrollContainerRef}
                className="flex gap-2.5 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-hide snap-x no-scrollbar"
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

function SwitcherItem({ game, idx, isActive, handleSwitch }) {
    const [imgError, setImgError] = useState(false);

    return (
        <div
            className="flex-shrink-0 flex flex-col items-center gap-1 snap-center w-[54px] md:w-[60px]"
        >
            <button
                onClick={() => handleSwitch(game)}
                className={`
                    relative w-11 h-11 md:w-12 md:h-12 rounded-xl transition-all duration-200 overflow-hidden border
                    ${isActive
                        ? "border-[var(--accent)] ring-1 ring-[var(--accent)] shadow-xs"
                        : "border-[var(--border)] bg-[var(--card)] opacity-70 hover:opacity-100 hover:border-[var(--muted)]/50"
                    }
                `}
            >
                <div className="relative w-full h-full flex items-center justify-center">
                    {(!game.gameImageId?.image || imgError) ? (
                        <div className="w-full h-full flex items-center justify-center bg-[var(--accent)]/10 text-[var(--accent)] font-semibold text-sm">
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

            {/* Game Name Label */}
            <p className={`
                text-[9px] font-medium text-center line-clamp-1 break-words w-full transition-colors
                ${isActive ? 'text-[var(--accent)] font-semibold' : 'text-[var(--muted)]'}
            `}>
                {game.gameName}
            </p>
        </div>
    );
}
