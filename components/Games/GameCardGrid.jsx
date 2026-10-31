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
    if (lower.includes("sg/my") || lower.includes("singapore")) {
      return { text: "Singapore Malaysia", badge: "bg-purple-600/90 text-white" };
    }
    if (lower.includes("indo")) {
      return { text: "Indo", badge: "bg-red-600/90 text-white" };
    }
    if (lower.includes("philippines")) {
      return { text: "Philippines", badge: "bg-amber-600/90 text-white" };
    }
    if (lower.includes("global")) {
      return { text: "Global", badge: "bg-indigo-600/90 text-white" };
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
              className={`object-cover group-hover:scale-105 transition-transform duration-300 ${disabled ? "grayscale opacity-50 contrast-75" : ""}`}
              onError={() => setImgError(true)}
            />
          ) : (
            <div className={`absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[var(--card)] via-[var(--card)] to-[var(--accent)]/10 overflow-hidden ${disabled ? "grayscale opacity-60" : ""}`}>
              {/* Subtle Gaming Vector Mesh Background */}
              <svg
                className="absolute inset-0 w-full h-full text-[var(--accent)]/10 pointer-events-none"
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle cx="50" cy="50" r="38" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
                <path d="M28 42H38M33 37V47M63 43A2.5 2.5 0 1 1 63 38A2.5 2.5 0 0 1 63 43ZM70 50A2.5 2.5 0 1 1 70 45A2.5 2.5 0 0 1 70 50Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <div className="relative w-9 h-9 rounded-xl bg-[var(--accent)]/15 border border-[var(--accent)]/30 flex items-center justify-center shadow-xs">
                <span className="text-sm font-black tracking-tight text-[var(--accent)]">
                  {getFallbackLetter(game.gameName)}
                </span>
              </div>
            </div>
          )}
          
          {/* Out of Stock Overlay with Premium SVG Badge */}
          {disabled && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/65 backdrop-blur-[2px] z-30 p-1.5 transition-all">
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/85 border border-white/20 text-white shadow-lg backdrop-blur-md">
                <svg
                  className="w-2.5 h-2.5 text-rose-400 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
                </svg>
                <span className="text-[8px] sm:text-[9px] font-bold uppercase tracking-wider text-rose-100">
                  Sold Out
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Title Container */}
        <div className="pt-1 sm:pt-1.5 px-0.5">
          <h3
            className={`text-[11px] sm:text-xs font-medium leading-tight break-words transition-colors ${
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
