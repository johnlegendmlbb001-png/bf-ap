import { useEffect, useState } from "react";
import Image from "next/image";
import { FiZap, FiShield, FiCheckCircle } from "react-icons/fi";

export default function GameHeader({ game }) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [game]);

  if (!game) return null;

  return (
    <div className="relative w-full mb-3 mt-0">
      <div className="relative px-3.5 py-2.5 sm:px-4 sm:py-3 bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-xs flex items-center justify-between gap-4">
        {/* LEFT: Game Identity */}
        <div className="flex items-center gap-3">
          {/* Game Icon Container */}
          <div className="relative shrink-0 w-11 h-11 sm:w-12 sm:h-12 rounded-lg overflow-hidden bg-[var(--background)] border border-[var(--border)] flex items-center justify-center">
            {(!game.gameImageId?.image || imgError) ? (
              <div className="w-full h-full flex items-center justify-center bg-[var(--accent)]/10 text-[var(--accent)] font-semibold text-lg">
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

          {/* Name & Info */}
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <h1 className="text-sm sm:text-base font-semibold text-[var(--foreground)] leading-tight">
                {game.gameName}
              </h1>
              <FiCheckCircle className="text-[var(--accent)] shrink-0" size={13} />
            </div>

            {game.isValidationRequired === false && game.gameDescription && (
              <p className="text-[11px] text-[var(--muted)] line-clamp-1 mt-0.5">
                {game.gameDescription}
              </p>
            )}
          </div>
        </div>

        {/* RIGHT: Minimalist Badges */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Instant/Manual Delivery Badge */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--muted)]">
            <FiZap className={`${(game.isValidationRequired === false && !game.gameSlug?.toLowerCase().includes('bgmi')) ? "text-amber-500" : "text-[var(--accent)]"}`} size={12} />
            <span className="text-xs font-medium text-[var(--foreground)]">
              {(game.isValidationRequired === false && !game.gameSlug?.toLowerCase().includes('bgmi')) ? "Manual" : "Instant"}
            </span>
          </div>

          {/* Secure Badge */}
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--muted)]">
            <FiShield className="text-emerald-500" size={12} />
            <span className="text-xs font-medium text-[var(--foreground)]">Secure</span>
          </div>
        </div>
      </div>
    </div>
  );
}
