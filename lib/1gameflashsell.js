import { MLBB, WEEKLY_PASS_ITEM_SLUG } from "@/config/games";

/* ============================================================
   1GAME FLASH SALE (ALTERNATIVE) PRODUCT REGISTRY & API CLIENT
   ─────────────────────────────────────────────────────────
   Alternative provider from 1Game for MLBB Weekly Pass:
   gameSlug = "mlbbindia929"
   itemSlug = "mlbbindiaweekly183"
   ============================================================ */

export const FLASH_SALE_PRODUCT_MAPPING = {
    [`${MLBB}_${WEEKLY_PASS_ITEM_SLUG}`]: "mlbbindia929_mlbbindiaweekly183",
    [`mlbbindia929_mlbbindiaweekly183`]: "mlbbindia929_mlbbindiaweekly183",
};

export const FLASH_SALE_ACTIVE_ITEMS = new Set([
    `${MLBB}_${WEEKLY_PASS_ITEM_SLUG}`,
    `mlbbindia929_mlbbindiaweekly183`,
]);

/**
 * Returns true if this specific item can be fulfilled with 1Game Flash Sale.
 * @param {string} gameSlug
 * @param {string} itemSlug
 * @returns {boolean}
 */
export function canFulfillWith1GameFlashSale(gameSlug, itemSlug) {
    return FLASH_SALE_ACTIVE_ITEMS.has(`${gameSlug}_${itemSlug}`);
}

/**
 * Places an order using 1Game Flash Sale alternative product
 * @param {Object} orderData
 * @returns {Promise<{success: boolean, data?: any}>}
 */
export async function place1GameFlashSaleOrder(orderData) {
    const { playerId, zoneId, gameSlug, itemSlug } = orderData;
    const productKey = `${gameSlug}_${itemSlug}`;
    const productId = FLASH_SALE_PRODUCT_MAPPING[productKey] || "mlbbindia929_mlbbindiaweekly183";

    try {
        const resp = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api-service/order`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-api-key": process.env.API_SECRET_KEY,
            },
            body: JSON.stringify({
                playerId: String(playerId),
                zoneId: String(zoneId || ""),
                productId: productId,
                currency: "USD",
            }),
        });

        const data = await resp.json();
        const success = resp.ok && (
            data?.success === true ||
            data?.status === true ||
            data?.result?.status === "SUCCESS"
        );

        return {
            success,
            data,
        };
    } catch (err) {
        console.error("[1gameflashsale] Order error:", err?.message || err);
        return {
            success: false,
            data: { error: true, message: err?.message || "Order failed" },
        };
    }
}
