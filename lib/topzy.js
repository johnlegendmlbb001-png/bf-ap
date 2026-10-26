/* ============================================================
   TOPZY PRODUCT REGISTRY & API CLIENT
   ─────────────────────────────────────────────────────────
   TOPZY_PRODUCT_MAPPING  →  Product mapping to Topzy pack IDs
   TOPZY_ACTIVE_ITEMS     →  Items currently routed to Topzy

   1Game is default. Topzy is used when selected in settings
   for items in TOPZY_ACTIVE_ITEMS (specifically Weekly Pass).
   ============================================================ */

export const TOPZY_PRODUCT_MAPPING = {
    // 🎮 MLBB — Weekly Pass (Pack ID: ZMKjGY7340)
    "mobile-legends114_weekly-pass932":        "ZMKjGY7340",
    "mobile-legends114_weekly-pass":           "ZMKjGY7340",
    "mobile-legends114_weekly-pass-2x":        "ZMKjGY7340",
};

export const TOPZY_ACTIVE_ITEMS = new Set([
    "mobile-legends114_weekly-pass932",
    "mobile-legends114_weekly-pass",
    "mobile-legends114_weekly-pass-2x",
]);

/**
 * Returns true if this specific item is supported and routed to Topzy.
 * @param {string} gameSlug
 * @param {string} itemSlug
 * @returns {boolean}
 */
export function canFulfillWithTopzy(gameSlug, itemSlug) {
    return TOPZY_ACTIVE_ITEMS.has(`${gameSlug}_${itemSlug}`);
}

/**
 * Places an order on Topzy for MLBB or other standard game packs.
 * @param {Object} orderData
 * @returns {Promise<{success: boolean, data?: any, error?: string}>}
 */
export async function placeTopzyOrder(orderData) {
    const TOPZY_API_KEY = process.env.TOPZY_API_KEY;
    const BASE_URL = process.env.TOPZY_API_BASE || "https://api.topzy.in";
    const ENDPOINT = `${BASE_URL}/api/partner/createorder`;

    const productKey = `${orderData.gameSlug}_${orderData.itemSlug}`;
    const packId = TOPZY_PRODUCT_MAPPING[productKey] || orderData.topzyPackId || orderData.packId || "ZMKjGY7340";

    const randomNumericId = Math.floor(1000000000 + Math.random() * 9000000000);
    const partnerOrderId = orderData.parnterOrderId || orderData.partnerOrderId || orderData.orderId || String(randomNumericId);

    const payload = {
        parnterOrderId: String(randomNumericId),
        packId: String(packId),
        userId: String(orderData.playerId || orderData.userId || ""),
        zoneId: orderData.zoneId ? String(orderData.zoneId) : "",
        mobile: String( "6372305866").replace(/\D/g, "").slice(-10) || "6372305866",
        email: String( "aamonvss@gmail.com"),
    };

    console.log(`[Topzy] Placing Order: ${partnerOrderId} (Pack ID: ${packId}) Payload:`, JSON.stringify(payload));

    try {
        const response = await fetch(ENDPOINT, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                // "x-api-key": TOPZY_API_KEY,
                "X-API-KEY": TOPZY_API_KEY,
            },
            body: JSON.stringify(payload),
        });

        const data = await response.json();
        console.log("[Topzy] API Response:", JSON.stringify(data));

        return {
            success: data.success === true,
            data: data,
        };
    } catch (error) {
        console.error("[Topzy] API Error:", error);
        return { success: false, error: error.message };
    }
}

/**
 * Checks partner balance on Topzy.
 * @returns {Promise<Object>}
 */
export async function getTopzyBalance() {
    const TOPZY_API_KEY = process.env.TOPZY_API_KEY;
    const BASE_URL = process.env.TOPZY_API_BASE || "https://api.topzy.in";
    const ENDPOINT = `${BASE_URL}/api/partner/balance`;

    try {
        const response = await fetch(ENDPOINT, {
            method: "GET",
            headers: {
                // "x-api-key": TOPZY_API_KEY,
                "X-API-KEY": TOPZY_API_KEY,
            },
        });

        const data = await response.json();
        console.log("[Topzy] Balance Response:", JSON.stringify(data));
        return data;
    } catch (error) {
        console.error("[Topzy] Balance Error:", error);
        return { success: false, message: error.message };
    }
}

/**
 * Checks order status on Topzy by orderId.
 * @param {string} orderId
 * @returns {Promise<Object>}
 */
export async function getTopzyOrderStatus(orderId) {
    const TOPZY_API_KEY = process.env.TOPZY_API_KEY;
    const BASE_URL = process.env.TOPZY_API_BASE || "https://api.topzy.in";
    const ENDPOINT = `${BASE_URL}/api/partner/order/${orderId}`;

    try {
        const response = await fetch(ENDPOINT, {
            method: "GET",
            headers: {
                // "x-api-key": TOPZY_API_KEY,
                "X-API-KEY": TOPZY_API_KEY,
            },
        });

        const data = await response.json();
        return data;
    } catch (error) {
        console.error("[Topzy] Order Status Error:", error);
        return { success: false, message: error.message };
    }
}

/**
 * Places BGMI Order on Topzy.
 * @param {Object} orderData
 * @returns {Promise<{success: boolean, data?: any, error?: string}>}
 */
export async function placeTopzyBgmiOrder(orderData) {
    const TOPZY_API_KEY = process.env.TOPZY_API_KEY;
    const BASE_URL = process.env.TOPZY_API_BASE || "https://api.topzy.in";
    const ENDPOINT = `${BASE_URL}/api/partner/bgmi`;

    const payload = {
        partnerOrderId: String(orderData.orderId || orderData.partnerOrderId),
        userid: String(orderData.playerId || orderData.userid),
        packname: String(orderData.packname),
        packValue: Number(orderData.packValue),
        unipin_email: String(orderData.unipin_email),
        unipin_password: String(orderData.unipin_password),
        unipin_security_pin: String(orderData.unipin_security_pin),
    };

    try {
        const response = await fetch(ENDPOINT, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-API-KEY": TOPZY_API_KEY,
            },
            body: JSON.stringify(payload),
        });

        const data = await response.json();
        return {
            success: data.success === true,
            data: data,
        };
    } catch (error) {
        console.error("[Topzy BGMI] Order Error:", error);
        return { success: false, error: error.message };
    }
}

/**
 * Checks BGMI order status on Topzy.
 * @param {string} orderId
 * @returns {Promise<Object>}
 */
export async function getTopzyBgmiOrderStatus(orderId) {
    const TOPZY_API_KEY = process.env.TOPZY_API_KEY;
    const BASE_URL = process.env.TOPZY_API_BASE || "https://api.topzy.in";
    const ENDPOINT = `${BASE_URL}/api/partner/bgmi/${orderId}`;

    try {
        const response = await fetch(ENDPOINT, {
            method: "GET",
            headers: {
                "X-API-KEY": TOPZY_API_KEY,
            },
        });

        const data = await response.json();
        return data;
    } catch (error) {
        console.error("[Topzy BGMI] Status Error:", error);
        return { success: false, message: error.message };
    }
}
