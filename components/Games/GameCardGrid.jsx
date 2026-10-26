"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import { useState } from "react";

export default function GameCardGrid({ game, isOutOfStock, index = 0 }) {
  const [imgError, setImgError] = useState(false);
  
  if (!game) return null;
  const disabled = (typeof isOutOfStock === "function" && isOutOfStock(game.gameName)) || game.gameAvailablity === false;

  const getFallbackLetter = (name) => {
    return name ? name.charAt(0).toUpperCase() : "?";
  };

  const getTag = (name) => {
    if (!name) return null;
    const lower = name.toLowerCase();
    if (lower.includes("all region")) {
      return { text: "All Region", badge: "bg-blue-600/90 text-white" };
    }
    if (lower.includes("double") || lower.includes("india") || lower === "mobile legends" || lower.includes("indian")) {
      return { text: "Indian", badge: "bg-emerald-600/90 text-white" }; 
    }
    return null;
  };

  const tag = getTag(game.gameName);

  return (
    <div className="h-full">
      <Link href={disabled ? "#" : `/games/${game.gameSlug}`} className="block outline-none group active:scale-95 transition-transform duration-150">
        {/* Full-width Square Image Tile */}
        <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-[var(--card)] border border-[var(--border)] group-hover:border-[var(--muted)]/50 transition-colors">
          
          {/* Tag / Badge */}
          {tag && (
            <div className="absolute top-1 left-1 sm:top-1.5 sm:left-1.5 z-20">
              <span className={`px-1.5 py-0.5 rounded text-[8.5px] sm:text-[9px] font-medium tracking-tight shadow-none ${tag.badge}`}>
                {tag.text}
              </span>
            </div>
          )}

          {!imgError && game.gameImageId?.image ? (
            <Image
              src={game.gameImageId.image}
              alt={game.gameName}
              fill
              sizes="(max-width: 640px) 33vw, (max-width: 1024px) 25vw, 16vw"
              className={`object-cover group-hover:scale-105 transition-transform duration-300 ${disabled ? "grayscale opacity-70" : ""}`}
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-[var(--accent)]/5">
              <span className="text-xl font-medium tracking-tight text-[var(--accent)] opacity-40">
                {getFallbackLetter(game.gameName)}
              </span>
            </div>
          )}
          
          {/* Out of Stock Overlay */}
          {disabled && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-xs z-30">
              <span className="px-1.5 py-0.5 rounded border border-white/20 bg-black/80 text-white text-[8.5px] sm:text-[9px] font-medium tracking-wide">
                Sold Out
              </span>
            </div>
          )}
        </div>

        {/* Bottom Title Container */}
        <div className="pt-1 sm:pt-1.5 px-0.5">
          <h3
            className={`text-[11px] sm:text-xs font-medium leading-tight line-clamp-1 sm:line-clamp-2 transition-colors ${
              disabled ? "text-[var(--muted)]" : "text-[var(--foreground)] group-hover:text-[var(--accent)]"
            }`}
            title={game.gameName}
          >
            {game.gameName}
          </h3>
        </div>
      </Link>
    </div>
  );
}
