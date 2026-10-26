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
    <div className="relative w-full pt-1 pb-3 mb-1 border-b-2 border-[var(--border)]">
      <div className="flex items-center justify-between gap-3">
        {/* LEFT: Game Identity */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {/* Square Game Icon */}
          <div className="relative shrink-0 w-11 h-11 sm:w-12 sm:h-12 rounded-lg overflow-hidden bg-[var(--card)] border border-[var(--border)] flex items-center justify-center shadow-xs">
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
            <h1 className="text-base sm:text-lg font-bold text-[var(--foreground)] leading-tight truncate">
              {game.gameName}
            </h1>
            {game.isValidationRequired === false && game.gameDescription && (
              <p className="text-xs text-[var(--muted)] truncate mt-0.5">
                {game.gameDescription}
              </p>
            )}
          </div>
        </div>

        {/* RIGHT: Only show manual if needed */}
        {game.isValidationRequired === false && !game.gameSlug?.toLowerCase().includes('bgmi') && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded border border-amber-500/25 bg-amber-500/10 text-amber-500 shrink-0 font-medium text-xs">
            <FiZap size={13} />
            <span>Manual</span>
          </div>
        )}
      </div>
    </div>
  );
}
