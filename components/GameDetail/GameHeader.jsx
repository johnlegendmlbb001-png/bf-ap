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
    <div className="relative w-full pt-3 sm:pt-4 pb-3.5 mb-2 border-b-2 border-[var(--border)]">
      <div className="flex items-center justify-between gap-3">
        {/* LEFT: Game Identity */}
        <div className="flex items-center gap-3 sm:gap-3.5 min-w-0 flex-1">
          {/* Square Game Icon */}
          <div className="relative shrink-0 w-12 h-12 sm:w-13 sm:h-13 rounded-lg overflow-hidden bg-[var(--card)] border border-[var(--border)] flex items-center justify-center shadow-xs">
            {(!game.gameImageId?.image || imgError) ? (
              <div className="w-full h-full flex items-center justify-center bg-[var(--accent)]/10 text-[var(--accent)] font-bold text-sm">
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
            <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-[var(--foreground)] leading-tight truncate">
              {game.gameName}
            </h1>
            {game.isValidationRequired === false && game.gameDescription && (
              <p className="text-xs text-[var(--muted)] truncate mt-0.5">
                {game.gameDescription}
              </p>
            )}
          </div>
        </div>

        {/* RIGHT: Simple Icon on Rightmost Side */}
        <div
          className="flex items-center gap-1.5 shrink-0 text-[var(--muted)]"
          title={game.isValidationRequired === false ? "Manual Delivery" : "Instant Delivery"}
        >
          <FiZap size={18} className="text-amber-500 shrink-0" />
          <span className="text-xs font-semibold text-[var(--muted)]">
            {game.isValidationRequired === false ? "Manual" : "Instant"}
          </span>
        </div>
      </div>
    </div>
  );
}
