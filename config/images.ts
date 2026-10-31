/**
 * Image & Media Asset Configuration
 * Centralized paths for game assets, memberships, OTT platforms, and branding
 */

// 🎮 Game Banners & Thumbnail Assets
export const GAME_ASSET_IMAGES = {
  MLBB_MAIN: "/game-assets/mlbbindia.jpg",
  MLBB_SMALL: "/game-assets/mlbb-ph-small.jpg",
  MLBB_DOUBLE: "/game-assets/double-dias.jpg",
  MLBB_MY: "/game-assets/all-region.jpg",
  MLBB_RUSSIA: "/game-assets/mlbb-russia.jpg",
  MLBB_INDO: "/game-assets/mlbb-indo.jpg",
  MAGIC_CHESS: "/game-assets/magicchess.jpg",
  HOK: "/game-assets/hok.jpg",
  GENSHIN: "/game-assets/genshin.jpg",
  COC: "/game-assets/coc_logo.png",
  STARLIGHT: "/game-assets/starkight.webp",
  WEEKLY_MONTHLY_BUNDLE: "/game-assets/weekly-monthly-bundle.jpg",
  WEEKLY_PASS: "/game-assets/weeklypass.jpg",
  BGMI: "/game-assets/bgmi-logo.webp",
  WUTHERING_WAVES: "/game-assets/ww.jpg",
  SG_MY: "/game-assets/sg-my.jpg",
} as const;

// 👑 Membership Assets
export const MEMBERSHIP_IMAGES = {
  SILVER: "/membership/silver-m.png",
  RESELLER: "/membership/reseller-m.png",
} as const;

// 📺 OTT Subscriptions Assets
export const OTT_IMAGES = {
  NETFLIX: "/ott/netflix.webp",
  SPOTIFY: "/ott/spotify.webp",
  YOUTUBE: "/ott/youtube.webp",
} as const;

// 💎 Brand & Logos
export const BRAND_IMAGES = {
  LOGO: "/logo.png",
  LOGO_BB: "/logoBB.png",
  API_LOGO: "/bb-api-logo.png",
  API_LOGO_DARK: "/bb-api-logo-dark.png",
  API_LOGO_LIGHT: "/bb-api-logo-light.png",
} as const;

// Individual image exports for direct use
export const {
  MLBB_MAIN: MLBB_MAIN_IMAGE,
  MLBB_SMALL: MLBB_SMALL_IMAGE,
  MLBB_DOUBLE: MLBB_DOUBLE_IMAGE,
  MLBB_MY: MLBB_MY_IMAGE,
  MLBB_RUSSIA: MLBB_RUSSIA_IMAGE,
  MLBB_INDO: MLBB_INDO_IMAGE,
  MAGIC_CHESS: MAGIC_IMAGE,
  HOK: HOK_IMAGE,
  GENSHIN: GENSIN_IMAGE,
  COC: COC_IMAGE,
  STARLIGHT: STARLIGHT_IMAGE,
  WEEKLY_MONTHLY_BUNDLE: WEEKLY_MONTHLY_IMAGE,
  WEEKLY_PASS: WEEKLY_PASS_IMAGE,
  SG_MY: SG_MY_IMAGE,
} = GAME_ASSET_IMAGES;

export const IMAGES = {
  games: GAME_ASSET_IMAGES,
  memberships: MEMBERSHIP_IMAGES,
  ott: OTT_IMAGES,
  brand: BRAND_IMAGES,
} as const;

export default IMAGES;
