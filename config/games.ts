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
  MLBB_EXCLUSIVE: "mobile-legends-exclusive952",
  MLBB_PH: "mobile-legends-philippines888",
  MLBB_PH_ALT: "mlbbph643",
  MLBB_ID: "mlbbid35",
  MLBB_SGMY_ALT: "mlbbsgmy885",
  MLBB_VALUE_PASS: "value-pass-ml838",
  MLBB_WEEKLY_BUNDLE: "weeklymonthly-bundle646",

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
  MLBB_EXCLUSIVE,
  MLBB_PH,
  MLBB_PH_ALT,
  MLBB_ID,
  MLBB_SGMY_ALT,
  MLBB_VALUE_PASS,
  MLBB_WEEKLY_BUNDLE,
  PUBG_MOBILE,
  GENSHIN_IMPACT,
  HONOR_OF_KINGS,
  WUTHERING_WAVES,
  WHERE_WINDS_MEET,
  EIGHT_BALL_POOL,
  ASPHALT_9,
  BGMI,
  ROBLOX,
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
  // MLBB Double / First-Time Bonus Denominations
  MLBB_DOUBLE_50: "55--first-time-5050-else-55601",
  MLBB_DOUBLE_150: "165-first-time-150150-else-165242",
  MLBB_DOUBLE_250: "275-first-time-250250-else-275322",
  MLBB_DOUBLE_500: "565-first-time-500500-else-565749",
  // MLBB Weekly / Monthly Bundles
  MLBB_WEEKLY_BUNDLE_ITEM: "weekly-bundle434",
  MLBB_MONTHLY_BUNDLE_ITEM: "monthly-bundle570",
  // MLBB Main Diamond Packs (SmileOne)
  MLBB_DIAMOND_86: "86990",
  MLBB_DIAMOND_172: "172216",
  MLBB_DIAMOND_257: "257547",
} as const;

export const WEEKLY_PASS_ITEM_SLUG = ITEM_SLUGS.WEEKLY_PASS;
export const WEEKLY_PASS_SLUG = ITEM_SLUGS.WEEKLY_PASS;

export const {
  MLBB_DOUBLE_50,
  MLBB_DOUBLE_150,
  MLBB_DOUBLE_250,
  MLBB_DOUBLE_500,
  MLBB_WEEKLY_BUNDLE_ITEM,
  MLBB_MONTHLY_BUNDLE_ITEM,
  MLBB_DIAMOND_86,
  MLBB_DIAMOND_172,
  MLBB_DIAMOND_257,
} = ITEM_SLUGS;

export const MLBB_DOUBLE_BONUS_SLUGS = [
  ITEM_SLUGS.MLBB_DOUBLE_50,
  ITEM_SLUGS.MLBB_DOUBLE_150,
  ITEM_SLUGS.MLBB_DOUBLE_250,
  ITEM_SLUGS.MLBB_DOUBLE_500,
] as const;

export const MLBB_BUNDLE_SLUGS = [
  ITEM_SLUGS.MLBB_WEEKLY_BUNDLE_ITEM,
  ITEM_SLUGS.MLBB_MONTHLY_BUNDLE_ITEM,
] as const;

export const MLBB_DIAMOND_PACK_SLUGS = [
  ITEM_SLUGS.MLBB_DIAMOND_86,
  ITEM_SLUGS.MLBB_DIAMOND_172,
  ITEM_SLUGS.MLBB_DIAMOND_257,
] as const;

export interface BundlePackConfig {
  gameSlug: string;
  itemSlug: string;
  smileId: string;
  label: string;
}

export const MLBB_BUNDLE_CONFIG: BundlePackConfig[] = [
  {
    gameSlug: GAME_SLUGS.MLBB_WEEKLY_BUNDLE,
    itemSlug: ITEM_SLUGS.MLBB_WEEKLY_BUNDLE_ITEM,
    smileId: "26555",
    label: "Weekly Elite Bundle",
  },
  {
    gameSlug: GAME_SLUGS.MLBB_WEEKLY_BUNDLE,
    itemSlug: ITEM_SLUGS.MLBB_MONTHLY_BUNDLE_ITEM,
    smileId: "26556",
    label: "Monthly Epic Bundle",
  },
];

export interface DoubleBonusPackConfig {
  gameSlug: string;
  itemSlug: string;
  smileId: string;
  label: string;
}

export interface DiamondPackConfig {
  gameSlug: string;
  itemSlug: string;
  smileId: string;
  label: string;
}

export type SmileProductConfig = DoubleBonusPackConfig | BundlePackConfig | DiamondPackConfig;

export const MLBB_DIAMOND_PACK_CONFIG: DiamondPackConfig[] = [
  {
    gameSlug: GAME_SLUGS.MLBB,
    itemSlug: ITEM_SLUGS.MLBB_DIAMOND_86,
    smileId: "13",
    label: "78+8 Diamonds",
  },
  {
    gameSlug: GAME_SLUGS.MLBB,
    itemSlug: ITEM_SLUGS.MLBB_DIAMOND_172,
    smileId: "23",
    label: "156+16 Diamonds",
  },
  {
    gameSlug: GAME_SLUGS.MLBB,
    itemSlug: ITEM_SLUGS.MLBB_DIAMOND_257,
    smileId: "25",
    label: "234+23 Diamonds",
  },
];

export const MLBB_DOUBLE_BONUS_CONFIG: DoubleBonusPackConfig[] = [
  {
    gameSlug: GAME_SLUGS.MLBB_DOUBLE,
    itemSlug: ITEM_SLUGS.MLBB_DOUBLE_50,
    smileId: "22590",
    label: "50 Bonus Dias",
  },
  {
    gameSlug: GAME_SLUGS.MLBB_DOUBLE,
    itemSlug: ITEM_SLUGS.MLBB_DOUBLE_150,
    smileId: "22591",
    label: "150 Bonus Dias",
  },
  {
    gameSlug: GAME_SLUGS.MLBB_DOUBLE,
    itemSlug: ITEM_SLUGS.MLBB_DOUBLE_250,
    smileId: "22592",
    label: "250 Bonus Dias",
  },
  {
    gameSlug: GAME_SLUGS.MLBB_DOUBLE,
    itemSlug: ITEM_SLUGS.MLBB_DOUBLE_500,
    smileId: "22593",
    label: "500 Bonus Dias",
  },
];

// Re-export images from dedicated image config
export * from "./images";

// Whitelisted allowed slugs for game catalog
export const ALLOWED_SLUGS: string[] = [
  GAME_SLUGS.MLBB,
  GAME_SLUGS.MLBB_DOUBLE,
  GAME_SLUGS.SGMY_MLBB,
  GAME_SLUGS.MLBB_US,
  GAME_SLUGS.MLBB_RUSSIA,
  GAME_SLUGS.MLBB_TR,
  GAME_SLUGS.MLBB_GLOBAL,
  GAME_SLUGS.PUBG_MOBILE,
  GAME_SLUGS.GENSHIN_IMPACT,
  GAME_SLUGS.HONOR_OF_KINGS,
  GAME_SLUGS.WUTHERING_WAVES,
  GAME_SLUGS.WHERE_WINDS_MEET,
  GAME_SLUGS.MLBB_WEEKLY_BUNDLE,
  GAME_SLUGS.EIGHT_BALL_POOL,
  GAME_SLUGS.ASPHALT_9,
  GAME_SLUGS.MLBB_EXCLUSIVE,
  GAME_SLUGS.BGMI,
  GAME_SLUGS.MLBB_PH,
  GAME_SLUGS.MLBB_VALUE_PASS,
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

// 🌟 MLBB Special section slugs (Top regional: All Region, Indo, SG/MY)
export const MLBB_SPECIAL_SECTION_SLUGS: string[] = [
  GAME_SLUGS.SGMY_MLBB, // "sgmy-mlbb893"
  GAME_SLUGS.MLBB_ID, // "mlbbid35"
  GAME_SLUGS.MLBB_SGMY_ALT, // "mlbbsgmy885"
];

// 🌟 MLBB Philippines section slugs (All 3 Philippines games in one section)
export const MLBB_PHILIPPINES_SECTION_SLUGS: string[] = [
  GAME_SLUGS.MLBB_EXCLUSIVE, // "mobile-legends-exclusive952"
  GAME_SLUGS.MLBB_PH_ALT, // "mlbbph643"
  GAME_SLUGS.MLBB_PH, // "mobile-legends-philippines888"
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
];

export default GAME_SLUGS;