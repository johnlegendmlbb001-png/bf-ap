"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import { useState } from "react";

export default function GameCardList({ game, isOutOfStock, index = 0 }) {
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
      return { text: "All Region", badge: "bg-blue-500 text-white border-blue-600 shadow-sm" };
    }
    if (lower.includes("sg/my") || lower.includes("singapore")) {
      return { text: "SG/MY", badge: "bg-purple-500 text-white border-purple-600 shadow-sm" };
    }
    if (lower.includes("double") || lower.includes("india") || lower === "mobile legends" || lower.includes("indian")) {
      return { text: "Indian", badge: "bg-emerald-500 text-white border-emerald-600 shadow-sm" }; 
    }
    return null;
  };

  const tag = getTag(game.gameName);

  return (
    <div className="h-full">
      <Link href={disabled ? "#" : `/games/${game.gameSlug}`} className="block h-full group">
        
        {/* Minimalist Card */}
        <div className={`relative h-full bg-[var(--card)] rounded-xl p-2.5 sm:p-3 flex items-center gap-3.5 sm:gap-4 transition-colors
          ${disabled 
            ? "opacity-60 cursor-not-allowed border border-[var(--border)]" 
            : "border border-[var(--border)] group-hover:border-[var(--muted)]/50 shadow-xs"}`}
        >
          {/* Left Image Container */}
          <div className="relative shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden bg-[var(--background)] border border-[var(--border)]">
            {!imgError && game.gameImageId?.image ? (
              <Image
                src={game.gameImageId.image}
                alt={game.gameName}
                fill
                sizes="100px"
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
                <div className="relative w-8 h-8 rounded-lg bg-[var(--accent)]/15 border border-[var(--accent)]/30 flex items-center justify-center shadow-xs">
                  <span className="text-xs font-black tracking-tight text-[var(--accent)]">
                    {getFallbackLetter(game.gameName)}
                  </span>
                </div>
              </div>
            )}
            
            {/* Out of Stock Overlay with Premium SVG Badge */}
            {disabled && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/65 backdrop-blur-[2px] z-30 p-1 transition-all">
                <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-black/85 border border-white/20 text-white shadow-lg backdrop-blur-md">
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
                  <span className="text-[7.5px] font-bold uppercase tracking-wider text-rose-100">
                    Sold Out
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Right Content Container */}
          <div className="flex-1 min-w-0 flex flex-col justify-center">
            <div className="min-w-0 w-full pr-2">
              <h3 className={`text-sm sm:text-[15px] font-medium tracking-tight leading-snug break-words transition-colors mb-1.5
                ${disabled ? "text-[var(--muted)]" : "text-[var(--foreground)] group-hover:text-[var(--accent)]"}`}
                title={game.gameName}
              >
                {game.gameName}
              </h3>
            </div>

            {tag && (
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-[10px] font-medium tracking-tight shadow-xs ${tag.badge}`}>
                  {tag.text}
                </span>
              </div>
            )}
          </div>

          {/* Minimal Arrow */}
          {!disabled && (
            <div className="shrink-0 pr-1 flex items-center">
               <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[var(--background)] border border-[var(--border)] flex items-center justify-center text-[var(--muted)] group-hover:text-[var(--foreground)] transition-colors shadow-xs">
                 <FiArrowRight size={13} />
               </div>
            </div>
          )}
        </div>
      </Link>
    </div>
  );
}
