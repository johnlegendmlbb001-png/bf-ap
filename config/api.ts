/**
 * External API & Payment Gateway Configuration
 * Centralized base URLs and endpoints for all upstream services
 */

// Upstream Game Provider API
export const UPSTREAM_GAME_API_BASE =
  process.env.GAME_API_BASE ||
  process.env.UPSTREAM_GAME_API_BASE ||
  "https://game-off-ten.vercel.app/api/v1";

export const GAME_API_ENDPOINTS = {
  GAMES: `${UPSTREAM_GAME_API_BASE}/game`,
  GAME_DETAILS: (slug: string) => `${UPSTREAM_GAME_API_BASE}/game/${slug}`,
  CHECK_REGION: `${UPSTREAM_GAME_API_BASE}/check-region`,
  NAME_CHECK: `${UPSTREAM_GAME_API_BASE}/check-region/namecheck`,
} as const;

// Payment Gateway (XYZPay)
export const GATEWAY_API_BASE =
  process.env.GATEWAY_API_BASE || "https://xyzpay.site/api";

export const GATEWAY_API_ENDPOINTS = {
  CREATE_ORDER: `${GATEWAY_API_BASE}/create-order`,
  CHECK_STATUS: `${GATEWAY_API_BASE}/check-order-status`,
} as const;

// Topzy API
export const TOPZY_API_BASE =
  process.env.TOPZY_API_BASE || "https://api.topzy.in";
export const TOPZY_CREATE_ORDER_ENDPOINT = `${TOPZY_API_BASE}/api/partner/createorder`;
