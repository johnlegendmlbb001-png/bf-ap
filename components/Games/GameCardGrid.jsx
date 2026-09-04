"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import { useState } from "react";

export default function GameCardGrid({ game, isOutOfStock, index = 0 }) {
  const [imgError, setImgError] = useState(false);
  
  if (!game) return null;
  const disabled = isOutOfStock(game.gameName);

  const getFallbackLetter = (name) => {
    return name ? name.charAt(0).toUpperCase() : "?";
  };

  const getTag = (name) => {
    if (!name) return null;
    const lower = name.toLowerCase();
    if (lower.includes("all region")) {
      return { text: "All Region", badge: "bg-blue-500 text-white border-blue-600 shadow-sm" };
    }
    if (lower.includes("double") || lower.includes("india") || lower === "mobile legends" || lower.includes("indian")) {
      return { text: "Indian", badge: "bg-emerald-500 text-white border-emerald-600 shadow-sm" }; 
    }
    return null;
  };

  const tag = getTag(game.gameName);

  return (
    <div className="h-full">
      <Link href={disabled ? "#" : `/games/${game.gameSlug}`} className="block h-full outline-none group">
        
        {/* Modern Unified Card Shell */}
        <div
          className={`relative h-full p-2 sm:p-2.5 rounded-2xl border transition-all duration-300 flex flex-col justify-between ${
            disabled
              ? "opacity-60 cursor-not-allowed bg-[var(--card)]/20 border-[var(--border)]"
              : "bg-[var(--card)]/40 hover:bg-[var(--card)] border-[var(--border)] hover:border-[var(--accent)]/50 hover:shadow-xl hover:shadow-purple-500/10 hover:-translate-y-1"
          }`}
        >
          {/* Top Image Container */}
          <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-[var(--background)] border border-[var(--border)]/60 transition-all duration-300">
            
            {/* Tag / Badge */}
            {tag && (
              <div className="absolute top-1.5 left-1.5 z-20">
                <span className={`px-2 py-0.5 rounded-full text-[8px] sm:text-[9px] font-black uppercase tracking-wider shadow-md backdrop-blur-md border ${tag.badge}`}>
                  {tag.text}
                </span>
              </div>
            )}

            {!imgError && game.gameImageId?.image ? (
              <Image
                src={game.gameImageId.image}
                alt={game.gameName}
                fill
                sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 15vw"
                className={`object-cover transition-transform duration-500 group-hover:scale-105 ${disabled ? "grayscale opacity-80" : ""}`}
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-[var(--accent)]/5">
                <span className="text-2xl font-black tracking-tight text-[var(--accent)] opacity-30">
                  {getFallbackLetter(game.gameName)}
                </span>
              </div>
            )}
            
            {/* Out of Stock Overlay */}
            {disabled && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-30">
                <span className="px-2 py-1 rounded-lg border border-white/20 bg-black/80 text-white text-[9px] font-black uppercase tracking-widest shadow-md">
                  Sold Out
                </span>
              </div>
            )}
          </div>

          {/* Bottom Content Container */}
          <div className="pt-2 px-1 flex items-start justify-between gap-1.5">
            <h3
              className={`text-[11px] sm:text-[12.5px] font-black tracking-tight leading-tight line-clamp-2 transition-colors duration-200 group-hover:text-[var(--accent)] flex-1 min-h-[26px] sm:min-h-[30px] ${
                disabled ? "text-[var(--muted)]" : "text-[var(--foreground)]"
              }`}
              title={game.gameName}
            >
              {game.gameName}
            </h3>

            {!disabled && (
              <FiArrowRight
                size={12}
                className="text-[var(--muted)] group-hover:text-[var(--accent)] group-hover:translate-x-0.5 transition-all flex-shrink-0 opacity-50 group-hover:opacity-100 mt-0.5"
              />
            )}
          </div>
        </div>
      </Link>
    </div>
  );
}
