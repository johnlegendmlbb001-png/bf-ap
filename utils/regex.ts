/**
 * Escapes characters with special meaning in regular expressions.
 * Prevents ReDoS attacks and MongoDB syntax errors when searching with
 * unescaped input containing characters like '+', '*', '(', '[', etc.
 */
export function escapeRegex(string: string | null | undefined): string {
  if (!string || typeof string !== "string") return "";
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export default escapeRegex;
