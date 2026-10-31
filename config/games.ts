/**
 * Game Configuration
 * Individual game slugs, whitelists, regional restrictions, and collections
 *
 * Usage:
 *   import { GAME_SLUGS, RESTRICTED_SLUGS, RESTRICTED_REGIONS } from "@/config/games";
 *   const slug = GAME_SLUGS.MLBB;
 *
 * Or import individual slugs directly:
 *   import { MLBB, PUBG_MOBILE, GENSHIN_IMPACT } from "@/config/games";
 */

export const GAME_SLUGS = {
  // Mobile Legends / MLBB
  MLBB: "mobile-legends114",
  MLBB_DOUBLE: "mlbb-double332",
  SGMY_MLBB: "sgmy-mlbb893",
  MLBB_US: "mobile-legends-united-states41",
  MLBB_RUSSIA: "mlbb-russia46",
  MLBB_TR: "mlbbtr112",
  MLBB_GLOBAL: "mlbbglobal202",
  MLBB_BR: "mlbbbr178",
  MLBB_EXCLUSIVE: "mobile-legends-exclusive952",
  MLBB_PH: "mobile-legends-philippines888",
  MLBB_PH_ALT: "mlbbph643",
  MLBB_ID: "mlbbid35",
  MLBB_SGMY_ALT: "mlbbsgmy885",
  // MLBB_VALUE_PASS: "value-pass-ml838",
  MLBB_WEEKLY_BUNDLE: "weeklymonthly-bundle646",
  MLBB_LEGENDS_270: "legends270",

  // Inactive / Alternative MLBB Slugs
  MAGIC_CHESS: "magic-chess-gogo-india924",
  MLBB_INDO: "mlbb-indo42",
  MLBB_RUSSIA_953: "mlbb-russia953",
  MLBB_SMALL_PHP: "mlbb-smallphp980",

  // Other Games
  PUBG_MOBILE: "pubg-mobile138",
  GENSHIN_IMPACT: "genshin-impact265",
  HONOR_OF_KINGS: "honor-of-kings57",
  WUTHERING_WAVES: "wuthering-of-waves464",
  WHERE_WINDS_MEET: "where-winds-meet280",
  EIGHT_BALL_POOL: "8ballpool498",
  ASPHALT_9: "asphalt9877",
  BGMI: "bgmi226",
  ROBLOX: "roblox7",
  FREE_FIRE: "free-fire128",
  POINT_BLANK: "point-blank199",
} as const;

export type GameSlugKey = keyof typeof GAME_SLUGS;
export type GameSlug = (typeof GAME_SLUGS)[GameSlugKey];

// Individual named exports for quick direct import anywhere
export const {
  MLBB,
  MLBB_DOUBLE,
  SGMY_MLBB,
  MLBB_US,
  MLBB_RUSSIA,
  MLBB_TR,
  MLBB_GLOBAL,
  MLBB_BR,
  MLBB_EXCLUSIVE,
  MLBB_PH,
  MLBB_PH_ALT,
  MLBB_ID,
  MLBB_SGMY_ALT,
  // MLBB_VALUE_PASS,

  MLBB_WEEKLY_BUNDLE,
  MLBB_LEGENDS_270,
  MAGIC_CHESS,
  MLBB_INDO,
  MLBB_RUSSIA_953,
  MLBB_SMALL_PHP,
  PUBG_MOBILE,
  GENSHIN_IMPACT,
  HONOR_OF_KINGS,
  WUTHERING_WAVES,
  WHERE_WINDS_MEET,
  EIGHT_BALL_POOL,
  ASPHALT_9,
  BGMI,
  ROBLOX,
  FREE_FIRE,
  POINT_BLANK,
} = GAME_SLUGS;

// Convenient aliases
export const MOBILE_LEGENDS = MLBB;
export const HOK = HONOR_OF_KINGS;
export const WEEKLY_MONTHLY_BUNDLE = MLBB_WEEKLY_BUNDLE;
export const MLBB_INDO_ALT = MLBB_ID;
export const MLBB_SGMY = MLBB_SGMY_ALT;

// Canonical Item Slugs
export const ITEM_SLUGS = {
  WEEKLY_PASS: "weekly-pass932",
} as const;

export const WEEKLY_PASS_ITEM_SLUG = ITEM_SLUGS.WEEKLY_PASS;
export const WEEKLY_PASS_SLUG = ITEM_SLUGS.WEEKLY_PASS;

// Re-export images from dedicated image config
export * from "./images";

// Whitelisted allowed slugs for game catalog
export const ALLOWED_SLUGS: string[] = [
  GAME_SLUGS.MLBB,
  GAME_SLUGS.MLBB_DOUBLE,
  GAME_SLUGS.SGMY_MLBB,
  GAME_SLUGS.MLBB_US,
  GAME_SLUGS.MLBB_RUSSIA,
  // GAME_SLUGS.MAGIC_CHESS,
  // GAME_SLUGS.MLBB_INDO,
  GAME_SLUGS.MLBB_TR,
  GAME_SLUGS.MLBB_GLOBAL,
  GAME_SLUGS.MLBB_BR,
  // GAME_SLUGS.MLBB_RUSSIA_953,
  GAME_SLUGS.PUBG_MOBILE,
  GAME_SLUGS.GENSHIN_IMPACT,
  GAME_SLUGS.HONOR_OF_KINGS,
  GAME_SLUGS.WUTHERING_WAVES,
  GAME_SLUGS.WHERE_WINDS_MEET,
  // GAME_SLUGS.MLBB_SMALL_PHP,
  GAME_SLUGS.MLBB_WEEKLY_BUNDLE,
  GAME_SLUGS.EIGHT_BALL_POOL,
  GAME_SLUGS.ASPHALT_9,
  GAME_SLUGS.MLBB_EXCLUSIVE,
  GAME_SLUGS.BGMI,
  GAME_SLUGS.MLBB_PH,
  // GAME_SLUGS.MLBB_VALUE_PASS,
  GAME_SLUGS.ROBLOX,
  GAME_SLUGS.MLBB_PH_ALT,
  GAME_SLUGS.MLBB_ID,
  GAME_SLUGS.MLBB_SGMY_ALT,
 
];

export const ALLOWED_GAME_SLUGS = ALLOWED_SLUGS;
export const ALLOWED_SLUGS_SET = new Set(ALLOWED_SLUGS);

// Featured games
export const FEATURED_GAME_SLUGS: string[] = [
  GAME_SLUGS.MLBB,
  GAME_SLUGS.GENSHIN_IMPACT,
];

// MLBB Variants / Family
export const MLBB_VARIANT_SLUGS: string[] = [
  GAME_SLUGS.MLBB_EXCLUSIVE,
  GAME_SLUGS.SGMY_MLBB,
  GAME_SLUGS.MLBB_LEGENDS_270,
  GAME_SLUGS.MLBB_WEEKLY_BUNDLE,
];

// ⚡ Region restriction check slugs & regions
export const RESTRICTED_SLUGS: string[] = [
  GAME_SLUGS.MLBB,
  GAME_SLUGS.MLBB_DOUBLE,
  GAME_SLUGS.MLBB_WEEKLY_BUNDLE,
];

export const REGION_RESTRICTED_SLUGS = RESTRICTED_SLUGS;
export const MLBB_SPECIAL_SLUGS = RESTRICTED_SLUGS;

// 🌟 MLBB Special section slugs
export const MLBB_SPECIAL_SECTION_SLUGS: string[] = [
  GAME_SLUGS.MLBB_PH_ALT,
  GAME_SLUGS.MLBB_ID,
  GAME_SLUGS.MLBB_SGMY_ALT,
  GAME_SLUGS.MLBB_EXCLUSIVE,
  GAME_SLUGS.SGMY_MLBB,
  GAME_SLUGS.MLBB_GLOBAL,
];

export const RESTRICTED_REGIONS: string[] = [
  "INDO",
  "ID",
  "PH",
  "SG",
  "RU",
  "MY",
  "MM",
];

// Priority games for top shelf
export const PRIORITY_SLUGS: string[] = [
  GAME_SLUGS.PUBG_MOBILE,
  GAME_SLUGS.GENSHIN_IMPACT,
  GAME_SLUGS.HONOR_OF_KINGS,
  GAME_SLUGS.WHERE_WINDS_MEET,
  GAME_SLUGS.MLBB,
  GAME_SLUGS.WUTHERING_WAVES,
  GAME_SLUGS.FREE_FIRE,
  GAME_SLUGS.POINT_BLANK,
];

export default GAME_SLUGS;
