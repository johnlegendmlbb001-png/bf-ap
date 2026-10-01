/**
 * Universal Date and Time formatting utility for consistent timestamps across all tabs
 */

export function toValidDate(date: string | number | Date | null | undefined): Date | null {
  if (!date) return null;
  const d = date instanceof Date ? date : new Date(date);
  return isNaN(d.getTime()) ? null : d;
}

/**
 * Formats date to a compact string (e.g., "02 Oct" or "02 Oct 2026")
 */
export function formatDate(
  date: string | number | Date | null | undefined,
  includeYear: boolean = false
): string {
  const d = toValidDate(date);
  if (!d) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    ...(includeYear ? { year: "numeric" } : {}),
  });
}

/**
 * Formats time to 12-hour format with AM/PM (e.g., "01:25 AM")
 */
export function formatTime(date: string | number | Date | null | undefined): string {
  const d = toValidDate(date);
  if (!d) return "";
  return d.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

/**
 * Formats date and time into a single readable string (e.g., "02 Oct 2026, 01:25 AM")
 */
export function formatDateTime(
  date: string | number | Date | null | undefined,
  includeYear: boolean = true
): string {
  const d = toValidDate(date);
  if (!d) return "—";
  const datePart = formatDate(d, includeYear);
  const timePart = formatTime(d);
  return timePart ? `${datePart}, ${timePart}` : datePart;
}

/**
 * Helper returning { dateStr, timeStr } for two-line UI cells
 */
export function splitDateTime(
  date: string | number | Date | null | undefined,
  includeYear: boolean = false
): { dateStr: string; timeStr: string } {
  return {
    dateStr: formatDate(date, includeYear),
    timeStr: formatTime(date),
  };
}
