import { useEffect, useState } from "react";
import Image from "next/image";
import { FiZap } from "react-icons/fi";

export default function GameHeader({ game }) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [game]);

  if (!game) return null;

  return (
    <div className="relative w-full mb-1">
      <div className="relative px-3 py-2 sm:px-3.5 sm:py-2.5 bg-[var(--card)]/80 backdrop-blur-xs border border-[var(--border)] rounded-xl shadow-2xs flex items-center justify-between gap-3 overflow-hidden">
        {/* Subtle Curvy Fluid Vector Accent */}
        <svg
          className="absolute right-0 top-0 bottom-0 h-full w-32 pointer-events-none text-[var(--accent)] opacity-[0.07]"
          viewBox="0 0 120 60"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M20 60C45 35 75 20 120 8" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" />
          <path d="M40 60C65 30 90 15 120 2" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="105" cy="30" r="22" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
          <circle cx="105" cy="30" r="12" stroke="currentColor" strokeWidth="1" />
        </svg>

        {/* LEFT: Game Identity */}
        <div className="relative z-10 flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
          {/* Compact Square Game Icon */}
          <div className="relative shrink-0 w-9 h-9 sm:w-10 sm:h-10 rounded-lg overflow-hidden bg-[var(--background)] border border-[var(--border)] flex items-center justify-center shadow-xs">
            {(!game.gameImageId?.image || imgError) ? (
              <div className="w-full h-full flex items-center justify-center bg-[var(--accent)]/10 text-[var(--accent)] font-semibold text-xs">
                {game.gameName?.charAt(0)}
              </div>
            ) : (
              <Image
                src={game.gameImageId?.image || "/bb-api-logo.png"}
                alt={game.gameName}
                fill
                className="object-cover"
                onError={() => setImgError(true)}
              />
            )}
          </div>

          {/* Name & Optional manual note */}
          <div className="flex flex-col min-w-0 flex-1">
            <h1 className="text-xs sm:text-sm font-semibold text-[var(--foreground)] leading-tight truncate">
              {game.gameName}
            </h1>
            {game.isValidationRequired === false && game.gameDescription && (
              <p className="text-[10px] text-[var(--muted)] truncate mt-0.5">
                {game.gameDescription}
              </p>
            )}
          </div>
        </div>

        {/* RIGHT: Only show manual if needed */}
        {game.isValidationRequired === false && !game.gameSlug?.toLowerCase().includes('bgmi') && (
          <div className="relative z-10 flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-amber-500/20 bg-amber-500/5 text-amber-500 shrink-0">
            <FiZap size={11} />
            <span className="text-[10px] sm:text-[11px] font-medium">Manual</span>
          </div>
        )}
      </div>
    </div>
  );
}
