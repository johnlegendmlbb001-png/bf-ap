type SpinnerSize = "xs" | "sm" | "md" | "lg" | "xl";
type SpinnerColor = "accent" | "white" | "current" | "muted" | "rose";

export interface SpinnerProps {
  /** Diameter of the spinner ring */
  size?: SpinnerSize;
  /** Color preset for the spinner */
  color?: SpinnerColor;
  /** Extra Tailwind classes */
  className?: string;
}

const sizeMap: Record<SpinnerSize, string> = {
  xs: "w-3.5 h-3.5 border-2",
  sm: "w-4 h-4 border-2",
  md: "w-6 h-6 border-2",
  lg: "w-8 h-8 border-2",
  xl: "w-10 h-10 border-[3px]",
};

const colorMap: Record<SpinnerColor, string> = {
  /** Themed accent color — default, for page-level loaders */
  accent: "border-[var(--accent)] border-t-transparent",
  /** White ring — for use inside dark/colored buttons */
  white: "border-white/30 border-t-white",
  /** Inherits the current text color — adapts to any context */
  current: "border-current/20 border-t-current",
  /** Muted border with accent top — subtle secondary loaders */
  muted: "border-[var(--border)] border-t-[var(--accent)]",
  /** Rose accent top — for special events / rose counters */
  rose: "border-[var(--border)] border-t-rose-500",
};

/**
 * Spinner — shared loading indicator.
 *
 * @example
 * // Page-level loader
 * <Spinner size="lg" color="accent" />
 *
 * // Inside a button
 * <Spinner size="sm" color="white" />
 *
 * // Inline (inherits text color)
 * <Spinner size="xs" color="current" />
 */
export default function Spinner({
  size = "md",
  color = "accent",
  className = "",
}: SpinnerProps) {
  const sizeClasses = sizeMap[size] || sizeMap.md;
  const colorClasses = colorMap[color] || colorMap.accent;

  return (
    <div
      role="status"
      aria-label="Loading"
      className={`rounded-full animate-spin shrink-0 ${sizeClasses} ${colorClasses} ${className}`.trim()}
    />
  );
}

export { Spinner };
