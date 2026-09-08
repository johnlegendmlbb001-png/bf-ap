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
      <Link href={disabled ? "#" : `/games/${game.gameSlug}`} className="block outline-none group">
        {/* Full-width Square Image Tile */}
        <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-[var(--card)] border border-[var(--border)] shadow-xs">
          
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
              className={`object-cover ${disabled ? "grayscale opacity-80" : ""}`}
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

        {/* Bottom Title Container */}
        <div className="pt-1.5 px-0.5">
          <h3
            className={`text-[11px] sm:text-[12px] font-bold tracking-tight leading-snug line-clamp-2 ${
              disabled ? "text-[var(--muted)]" : "text-[var(--foreground)]"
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
