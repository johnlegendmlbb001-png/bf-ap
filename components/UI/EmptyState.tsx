import React from "react";

export type EmptyStateVariant = "dashed" | "card" | "simple";
export type EmptyStateSize = "sm" | "md" | "lg";

export interface EmptyStateProps {
  /** Icon element to display */
  icon?: React.ReactNode;
  /** Primary headline text */
  title: string;
  /** Optional secondary descriptive text */
  description?: string;
  /** Optional action button or element (e.g. Reset filters) */
  action?: React.ReactNode;
  /** Visual presentation style */
  variant?: EmptyStateVariant;
  /** Size/padding preset */
  size?: EmptyStateSize;
  /** Extra Tailwind classes */
  className?: string;
}

const variantStyles: Record<EmptyStateVariant, string> = {
  dashed: "border border-dashed border-[var(--border)] rounded-2xl bg-[var(--card)]/40",
  card: "border border-[var(--border)] rounded-2xl bg-[var(--card)] shadow-xs",
  simple: "",
};

const sizeStyles: Record<EmptyStateSize, string> = {
  sm: "py-6 px-4",
  md: "py-12 px-6",
  lg: "py-16 px-6",
};

/**
 * EmptyState — shared component for empty tables, lists, search results, and tabs.
 *
 * @example
 * // Dashed container with icon & action
 * <EmptyState
 *   icon={<FiSearch size={20} />}
 *   title="No Games Found"
 *   description="Try adjusting your search query or reset your filters."
 *   action={<button onClick={reset}>Reset Filters</button>}
 * />
 *
 * // Compact borderless for tables or secondary tabs
 * <EmptyState title="No transactions found." variant="simple" size="sm" />
 */
export default function EmptyState({
  icon,
  title,
  description,
  action,
  variant = "dashed",
  size = "md",
  className = "",
}: EmptyStateProps) {
  const variantClass = variantStyles[variant] || "";
  const sizeClass = sizeStyles[size] || sizeStyles.md;

  return (
    <div
      className={`text-center flex flex-col items-center justify-center ${variantClass} ${sizeClass} ${className}`.trim()}
    >
      {icon && (
        <div className="w-12 h-12 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex items-center justify-center mb-3 text-[var(--muted)] shadow-xs">
          {icon}
        </div>
      )}
      <h3 className="text-xs sm:text-sm font-semibold text-[var(--foreground)] tracking-tight">
        {title}
      </h3>
      {description && (
        <p className="text-[11px] sm:text-xs text-[var(--muted)] mt-1 max-w-sm mx-auto leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export { EmptyState };
