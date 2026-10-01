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
      <div className="relative px-3 py-2 sm:px-3.5 sm:py-2.5 bg-[var(--card)]/70 backdrop-blur-xs border border-[var(--border)] rounded-lg shadow-2xs flex items-center justify-between gap-3">
        {/* LEFT: Game Identity */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
          {/* Compact Square Game Icon */}
          <div className="relative shrink-0 w-9 h-9 sm:w-10 sm:h-10 rounded-md overflow-hidden bg-[var(--background)] border border-[var(--border)] flex items-center justify-center shadow-xs">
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
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-amber-500/20 bg-amber-500/5 text-amber-500 shrink-0">
            <FiZap size={11} />
            <span className="text-[10px] sm:text-[11px] font-medium">Manual</span>
          </div>
        )}
      </div>
    </div>
  );
}
