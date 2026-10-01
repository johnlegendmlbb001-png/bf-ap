import { FiUser, FiGlobe, FiInfo, FiArrowRight, FiChevronDown, FiUserCheck } from "react-icons/fi";
import RecentVerifiedPlayers from "../../../../region/RecentVerifiedPlayers";

export default function ValidationStep({
  game,
  playerId,
  setPlayerId,
  zoneId,
  setZoneId,
  onValidate,
  loading,
  error,
  setError,
}) {
  const isValidationRequired = game?.isValidationRequired !== false;
  const fieldOneLabel = game?.inputFieldOne || "Player ID";
  const fieldTwoLabel = game?.inputFieldTwo;
  const buttonText = isValidationRequired ? "Check Player" : "Continue to Payment";

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center shrink-0">
          <FiUserCheck size={16} />
        </div>
        <h2 className="text-sm sm:text-base font-semibold text-[var(--foreground)]">
          Account Verification
        </h2>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-500 px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2">
          <FiInfo size={14} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Input Group */}
      <div className={`grid grid-cols-1 ${fieldTwoLabel ? "sm:grid-cols-2" : ""} gap-3`}>
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[var(--foreground)]">
            {fieldOneLabel}
          </label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--accent)]/80 pointer-events-none">
              <FiUser size={15} />
            </div>
            <input
              value={playerId}
              onChange={(e) => {
                setPlayerId(e.target.value);
                if (error && setError) setError("");
              }}
              placeholder={`Enter ${fieldOneLabel}`}
              className={`w-full pl-9 pr-3 py-2 rounded-lg bg-[var(--background)] border text-xs sm:text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] outline-none transition-colors
                ${error ? "border-rose-500 focus:border-rose-500" : "border-[var(--border)] focus:border-[var(--accent)]"}
              `}
              disabled={loading}
            />
          </div>
        </div>

        {fieldTwoLabel && (
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[var(--foreground)]">
              {fieldTwoLabel}
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--accent)]/80 pointer-events-none z-10">
                <FiGlobe size={15} />
              </div>
              
              {game?.inputFieldTwoOptions && game.inputFieldTwoOptions.length > 0 ? (
                <>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)] pointer-events-none z-10">
                    <FiChevronDown size={15} />
                  </div>
                  <select
                    value={zoneId}
                    onChange={(e) => {
                      setZoneId(e.target.value);
                      if (error && setError) setError("");
                    }}
                    disabled={loading}
                    className="w-full pl-9 pr-8 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs sm:text-sm text-[var(--foreground)] focus:border-[var(--accent)] outline-none transition-colors appearance-none cursor-pointer"
                  >
                    <option value="" disabled>Select {fieldTwoLabel}</option>
                    {game.inputFieldTwoOptions.map((opt) => (
                      <option key={opt.value} value={opt.value} className="bg-[var(--card)] text-[var(--foreground)]">
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </>
              ) : (
                <input
                  value={zoneId}
                  onChange={(e) => {
                    setZoneId(e.target.value);
                    if (error && setError) setError("");
                  }}
                  placeholder={`Enter ${fieldTwoLabel}`}
                  className={`w-full pl-9 pr-3 py-2 rounded-lg bg-[var(--background)] border text-xs sm:text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] outline-none transition-colors
                    ${error ? "border-rose-500 focus:border-rose-500" : "border-[var(--border)] focus:border-[var(--accent)]"}
                  `}
                  disabled={loading}
                />
              )}
            </div>
          </div>
        )}
      </div>

      {/* Action Button */}
      <div className="pt-1">
        <button
          onClick={onValidate}
          disabled={loading || !!error || !playerId || (fieldTwoLabel && !zoneId)}
          className={`w-full h-10 rounded-lg text-xs sm:text-sm font-medium transition-opacity flex items-center justify-center gap-2
            ${loading || error || !playerId || (fieldTwoLabel && !zoneId)
              ? "bg-[var(--card)] text-[var(--muted)] cursor-not-allowed border border-[var(--border)]"
              : "bg-[var(--accent)] text-white hover:opacity-90 active:scale-[0.99]"
            }`}
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Verifying...</span>
            </span>
          ) : (
            <>
              <span>{buttonText}</span>
              <FiArrowRight size={15} />
            </>
          )}
        </button>
      </div>

      {/* Recent Players List */}
      <div className="pt-2">
        <RecentVerifiedPlayers
          limit={3}
          onSelect={(player) => {
            setPlayerId(player.playerId);
            if (setZoneId) setZoneId(player.zoneId || "");
          }}
        />
      </div>
    </div>
  );
}
