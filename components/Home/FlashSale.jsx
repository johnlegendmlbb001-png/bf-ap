import { GAME_ASSET_IMAGES } from "@/config/images";
import { GAME_SLUGS } from "@/config/games";
"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { FiZap, FiClock, FiChevronRight } from "react-icons/fi";
import { useEffect, useState } from "react";
import { formatPrice } from "@/utils/currency";


const flashSaleData = [
    {
        id: 1,
        name: "Weekly Pass",
        game: "MLBB",
        image: GAME_ASSET_IMAGES.WEEKLY_PASS,
        price: "142",
        originalPrice: "175",
        slug: `${GAME_SLUGS.MLBB}?type=weekly-pass`,
        badge: "Hot"
    },

    {
        id: 3,
        name: "Starlight Card",
        game: "MLBB",
        image: GAME_ASSET_IMAGES.STARLIGHT,
        price: "225",
        originalPrice: "299",
        slug: "starlight-card-manual",
        badge: "New"
    },
    {
        id: 2,
        name: "Blessing Welkin",
        game: "Genshin",
        image: GAME_ASSET_IMAGES.GENSHIN,
        price: "385",
        originalPrice: "450",
        slug: GAME_SLUGS.GENSHIN_IMPACT,
        badge: "Sale"
    },
    // {
    //     id: 3,
    //     name: "Weekly Card Plus",
    //     game: "HOK",
    //     image: GAME_ASSET_IMAGES.HOK,
    //     price: "240",
    //     originalPrice: "299",
    //     slug: GAME_SLUGS.HONOR_OF_KINGS,
    //     badge: "Best"
    // },
    {
        id: 5,
        name: "Weekly Bundle",
        game: "MLBB",
        image: GAME_ASSET_IMAGES.WEEKLY_MONTHLY_BUNDLE,
        price: "79",
        originalPrice: "100",
        slug: GAME_SLUGS.MLBB_WEEKLY_BUNDLE,
        badge: "Value"
    },

];


export default function FlashSale() {
    const [timeLeft, setTimeLeft] = useState({ hours: 12, minutes: 45, seconds: 30 });

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
                if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
                if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
                return { hours: 23, minutes: 59, seconds: 59 };
            });
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    return (
        <section className="relative py-2 px-4 overflow-hidden border-b border-[var(--border)] bg-black/5">
            {/* Background design */}
            <div className="absolute top-0 right-0 w-[150px] h-[150px] bg-amber-500/5 blur-[60px] pointer-events-none" />

            <div className="max-w-7xl mx-auto">
                {/* Top bar */}
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                        <div className="p-1 rounded-lg bg-amber-500 text-black shadow-[0_0_15px_rgba(245,158,11,0.3)] shrink-0">
                            <FiZap size={12} fill="currentColor" />
                        </div>
                        <h2 className="text-[15px] sm:text-base font-bold text-[var(--foreground)]">
                            Flash <span className="text-amber-500">Sale</span>
                        </h2>
                    </div>

                    <div className="flex items-center gap-2 bg-white/5 backdrop-blur-md border border-white/10 px-3 py-1 rounded-xl">
                        <FiClock className="text-amber-500 hidden sm:block" size={10} />
                        <div className="flex items-center gap-2 font-bold text-[10px] tabular-nums text-amber-500">
                            <span className="opacity-60 text-[8px] uppercase tracking-widest text-[var(--foreground)] mr-1 hidden md:block">Over In</span>
                            <span>{String(timeLeft.hours).padStart(2, '0')}</span>
                            <span className="opacity-30 text-[var(--foreground)]">:</span>
                            <span>{String(timeLeft.minutes).padStart(2, '0')}</span>
                            <span className="opacity-30 text-[var(--foreground)]">:</span>
                            <span>{String(timeLeft.seconds).padStart(2, '0')}</span>
                        </div>
                    </div>
                </div>

                {/* Sale list */}
                <div className="overflow-x-auto pb-4 custom-scrollbar-premium snap-x snap-mandatory">
                    <div className="flex gap-3 md:gap-4 px-1 md:justify-center min-w-max md:min-w-0">
                        {flashSaleData.map((item, index) => (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.4, delay: index * 0.05 }}
                                viewport={{ once: true }}
                                className="snap-start"
                            >
                                <Link
                                    href={`/games/${item.slug}`}
                                    className="group relative block w-[120px] sm:w-[140px] md:w-[180px] bg-[var(--card)]/40 backdrop-blur-lg border border-[var(--border)]/30 rounded-[0.8rem] p-1.5 transition-all duration-500 hover:border-amber-500/30 hover:bg-amber-500/[0.04] shadow-md"
                                >
                                    {/* Badge */}
                                    <div className="absolute top-3 left-3 z-20">
                                        <span className="text-[7px] md:text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-md bg-amber-500 text-black shadow-lg">
                                            {item.badge}
                                        </span>
                                    </div>

                                    {/* Product image */}
                                    <div className="relative aspect-square rounded-[0.8rem] overflow-hidden mb-2 ring-1 ring-white/5 bg-black/20">
                                        <Image
                                            src={item.image}
                                            alt={item.name}
                                            fill
                                            className="object-cover transition-transform duration-700 group-hover:scale-110"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-40 transition-opacity group-hover:opacity-60" />
                                    </div>

                                    {/* Info */}
                                    <div className="space-y-0.5">
                                        <p className="text-[7px] md:text-[9px] font-bold text-amber-500/80 uppercase tracking-widest">{item.game}</p>
                                        <h3 className="text-[10px] md:text-[12px] font-bold text-[var(--foreground)] group-hover:text-amber-500 transition-colors">
                                            {item.name}
                                        </h3>

                                        <div className="flex items-center justify-between">
                                            <span className="text-[13px] md:text-[15px] font-bold text-[var(--foreground)]">
                                                {formatPrice(item.price)}
                                            </span>
                                            <span className="text-[9px] md:text-[11px] font-bold text-[var(--muted)] line-through opacity-50 decoration-red-500/50">
                                                {formatPrice(item.originalPrice)}
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </div>

                <style jsx global>{`
                    .custom-scrollbar-premium::-webkit-scrollbar {
                        height: 3px;
                    }
                    .custom-scrollbar-premium::-webkit-scrollbar-track {
                        background: rgba(255, 255, 255, 0.02);
                        border-radius: 10px;
                    }
                    .custom-scrollbar-premium::-webkit-scrollbar-thumb {
                        background: rgba(245, 158, 11, 0.2);
                        border-radius: 10px;
                    }
                    .custom-scrollbar-premium::-webkit-scrollbar-thumb:hover {
                        background: rgba(245, 158, 11, 0.4);
                    }
                `}</style>
            </div>
        </section>
    );
}
