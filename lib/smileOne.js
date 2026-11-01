import crypto from "crypto";
import { 
    MLBB, 
    MLBB_DOUBLE, 
    MLBB_WEEKLY_BUNDLE, 
    HONOR_OF_KINGS, 
    WEEKLY_PASS_ITEM_SLUG,
    MLBB_DOUBLE_50,
    MLBB_DOUBLE_150,
    MLBB_DOUBLE_250,
    MLBB_DOUBLE_500,
    MLBB_DOUBLE_BONUS_CONFIG,
    MLBB_DOUBLE_BONUS_SLUGS,
    MLBB_WEEKLY_BUNDLE_ITEM,
    MLBB_MONTHLY_BUNDLE_ITEM,
    MLBB_BUNDLE_CONFIG,
    MLBB_BUNDLE_SLUGS,
} from "@/config/games";

export function generateSmileSign(params, secretKey) {
    // 1. Sort keys alphabetically
    const sortedKeys = Object.keys(params).sort();

    // 2. Build query string: "key1=val1&key2=val2..."
    const queryString = sortedKeys
        .map(key => `${key}=${params[key]}`)
        .join("&");

    // 3. Append Secret Key (with &) and Double MD5
    const firstHash = crypto.createHash("md5").update(queryString + "&" + secretKey).digest("hex");
    const finalSign = crypto.createHash("md5").update(firstHash).digest("hex");

    return finalSign;
}

/* ============================================================
   SMILE ONE PRODUCT REGISTRY
   ─────────────────────────────────────────────────────────
   SMILE_PRODUCT_MAPPING  →  what SmileOne CAN handle (numeric IDs)
   SMILE_ACTIVE_ITEMS     →  what is CURRENTLY routed to SmileOne

   1Game is always the default for everything.
   SmileOne is only used for items listed in SMILE_ACTIVE_ITEMS.

   ► TO SUPPORT A NEW PRODUCT ON SMILE ONE:
       1. Add its entry to SMILE_PRODUCT_MAPPING (get numeric ID from SmileOne)
       2. Add its key to SMILE_ACTIVE_ITEMS to activate it

   ► TO ROUTE AN ITEM TO SMILE ONE:
       Add the key to SMILE_ACTIVE_ITEMS  →  "gameSlug_itemSlug"

   ► TO STOP ROUTING AN ITEM TO SMILE ONE:
       Remove the key from SMILE_ACTIVE_ITEMS  →  back to 1Game

   ► EMERGENCY KILL SWITCH:
       Toggle OFF in Owner Panel → Settings → MLBB Weekly Pass Provider
       (sets mlbbWeeklyProvider = "1game", overrides everything)
   ============================================================ */

export const SMILE_PRODUCT_MAPPING = {
    // 🎮 MLBB — Main Diamond Packs
    [`${MLBB}_${WEEKLY_PASS_ITEM_SLUG}`]:        "16642",
    [`${MLBB}_twilight-pass663`]:      "33",
    [`${MLBB}_86990`]:                 "13",
    [`${MLBB}_172216`]:                "23",
    [`${MLBB}_257547`]:                "25",
    [`${MLBB}_706359`]:                "26",
    [`${MLBB}_2195687`]:               "27",
    [`${MLBB}_3688967`]:               "28",
    [`${MLBB}_5532521`]:               "29",
    [`${MLBB}_9288716`]:               "30",

    // 💎 MLBB — Double Denominations
    [`${MLBB_DOUBLE}_${MLBB_DOUBLE_50}`]:     "22590",
    [`${MLBB_DOUBLE}_${MLBB_DOUBLE_150}`]:    "22591",
    [`${MLBB_DOUBLE}_${MLBB_DOUBLE_250}`]:    "22592",
    [`${MLBB_DOUBLE}_${MLBB_DOUBLE_500}`]:    "22593",

    // 📦 MLBB — Weekly / Monthly Bundles
    [`${MLBB_WEEKLY_BUNDLE}_${MLBB_WEEKLY_BUNDLE_ITEM}`]:  "26555",
    [`${MLBB_WEEKLY_BUNDLE}_${MLBB_MONTHLY_BUNDLE_ITEM}`]: "26556",

    // 👑 Honor of Kings (HoK)
    [`${HONOR_OF_KINGS}_16227`]:   "16643",
    [`${HONOR_OF_KINGS}_80146`]:   "16644",
    [`${HONOR_OF_KINGS}_240433`]:  "16645",
    [`${HONOR_OF_KINGS}_40046`]:   "16646",
    [`${HONOR_OF_KINGS}_560618`]:  "16647",
    [`${HONOR_OF_KINGS}_83050`]:   "16648",
    [`${HONOR_OF_KINGS}_1245227`]: "16649",
    [`${HONOR_OF_KINGS}_2508329`]: "16650",
    [`${HONOR_OF_KINGS}_4180735`]: "16651",
    [`${HONOR_OF_KINGS}_8360323`]: "16652",

};

export const MLBB_DOUBLE_BONUS_ITEMS = MLBB_DOUBLE_BONUS_CONFIG;

/* ============================================================
   SMILE ONE ACTIVE ITEMS
   ─────────────────────────────────────────────────────────
   Only items listed here are actually ROUTED to SmileOne.
   Everything NOT in this Set goes to 1Game automatically.
   ============================================================ */

export const SMILE_ACTIVE_ITEMS = new Set([
    // ─── MLBB — Weekly Pass ───────────────────────────────
    `${MLBB}_${WEEKLY_PASS_ITEM_SLUG}`,

    // ─── MLBB — Double Denominations ──────────────────────
    `${MLBB_DOUBLE}_${MLBB_DOUBLE_50}`,
    `${MLBB_DOUBLE}_${MLBB_DOUBLE_150}`,
    `${MLBB_DOUBLE}_${MLBB_DOUBLE_250}`,
    `${MLBB_DOUBLE}_${MLBB_DOUBLE_500}`,

    // ─── MLBB — Weekly / Monthly Bundles ──────────────────
    `${MLBB_WEEKLY_BUNDLE}_${MLBB_WEEKLY_BUNDLE_ITEM}`,
    `${MLBB_WEEKLY_BUNDLE}_${MLBB_MONTHLY_BUNDLE_ITEM}`,

    // ─── MLBB — Diamond Packs ─────────────────────────────
    // `${MLBB}_86990`,
    // `${MLBB}_172216`,
    // `${MLBB}_257547`,
    // `${MLBB}_706359`,
    // `${MLBB}_2195687`,
    // `${MLBB}_3688967`,
    // `${MLBB}_5532521`,
    // `${MLBB}_9288716`,

    // ─── MLBB — Weekly / Monthly Bundles ──────────────────
    // "weeklymonthly-bundle646_weekly-bundle434",
    // "weeklymonthly-bundle646_monthly-bundle570",

    // ─── Honor of Kings ───────────────────────────────────
    // "honor-of-kings57_16227",
    // "honor-of-kings57_80146",
    // "honor-of-kings57_240433",
    // "honor-of-kings57_40046",
    // "honor-of-kings57_560618",
    // "honor-of-kings57_83050",
    // "honor-of-kings57_1245227",
    // "honor-of-kings57_2508329",
    // "honor-of-kings57_4180735",
    // "honor-of-kings57_8360323",
]);

/** Maps gameSlug → SmileOne 'product' field name */
export const SMILE_GAME_TYPE_MAPPING = {
    [MLBB]:               "mobilelegends",
    [MLBB_DOUBLE]:        "mobilelegends",
    [MLBB_WEEKLY_BUNDLE]: "mobilelegends",
    [HONOR_OF_KINGS]:     "hok",
};

/**
 * Returns true if this specific item is opted-in to SmileOne routing.
 *
 * For MLBB Double / Bonus Diamonds (50, 150, 250, 500):
 *   - Checked against settings.smileDoubleBonusEnabled (master toggle)
 *   - AND settings.smileDoubleBonusItems (individual pack toggle)
 *
 * For MLBB Weekly Pass & general items:
 *   - Checked against settings.mlbbWeeklyProvider === "smileone"
 *
 * @param {string} gameSlug
 * @param {string} itemSlug
 * @param {Object} [settings] - AppSettings document
 * @returns {boolean}
 */
export function canFulfillWithSmile(gameSlug, itemSlug, settings = null) {
    const isDoubleBonusItem = gameSlug === MLBB_DOUBLE || MLBB_DOUBLE_BONUS_ITEMS.some(i => i.itemSlug === itemSlug);

    if (isDoubleBonusItem) {
        if (!settings) {
            return SMILE_ACTIVE_ITEMS.has(`${gameSlug}_${itemSlug}`);
        }
        // Master toggle for bonus diamonds (default true if not explicitly false)
        if (settings.smileDoubleBonusEnabled === false) {
            return false;
        }
        // Individual pack toggle list (default all 4 if empty)
        const activeBonusItems = settings.smileDoubleBonusItems && settings.smileDoubleBonusItems.length > 0
            ? settings.smileDoubleBonusItems
            : MLBB_DOUBLE_BONUS_ITEMS.map(i => i.itemSlug);

        return activeBonusItems.includes(itemSlug);
    }

    // MLBB Weekly / Monthly Bundles
    const isBundleItem = gameSlug === MLBB_WEEKLY_BUNDLE || MLBB_BUNDLE_CONFIG.some(i => i.itemSlug === itemSlug);
    if (isBundleItem) {
        if (!settings) {
            return SMILE_ACTIVE_ITEMS.has(`${gameSlug}_${itemSlug}`);
        }
        if (settings.smileBundlesEnabled === false) {
            return false;
        }
        const activeBundleItems = settings.smileBundlesItems && settings.smileBundlesItems.length > 0
            ? settings.smileBundlesItems
            : MLBB_BUNDLE_CONFIG.map(i => i.itemSlug);

        return activeBundleItems.includes(itemSlug);
    }

    // MLBB Weekly Pass and other items in SMILE_ACTIVE_ITEMS
    const isMapped = SMILE_ACTIVE_ITEMS.has(`${gameSlug}_${itemSlug}`);
    if (!isMapped) return false;

    if (!settings) return true;
    return settings.mlbbWeeklyProvider === "smileone";
}

export async function placeSmileOrder(orderData) {
    const isSandbox = process.env.SMILE_MODE === "sandbox";

    const SMILE_UID = isSandbox ? process.env.SMILE_SANDBOX_UID : process.env.SMILE_PRODUCTION_UID;
    const SMILE_EMAIL = isSandbox ? process.env.SMILE_SANDBOX_EMAIL : process.env.SMILE_PRODUCTION_EMAIL;
    const SMILE_SECRET = isSandbox ? process.env.SMILE_SANDBOX_SECRET : process.env.SMILE_PRODUCTION_SECRET;

    // Endpoints from documentation screenshots
    const ENDPOINT = isSandbox
        ? "https://frontsmie.smile.one/smilecoin/api/createorder"
        : "https://www.smile.one/smilecoin/api/createorder";

    console.log(`[SmileOne] Using ${isSandbox ? "SANDBOX" : "PRODUCTION"} Mode`);

    // Resolve numeric product ID and game type from module-level maps
    const productKey = `${orderData.gameSlug}_${orderData.itemSlug}`;
    const numericProductId = SMILE_PRODUCT_MAPPING[productKey] || SMILE_PRODUCT_MAPPING[orderData.itemSlug] || orderData.smileProductId || orderData.productId;
    const smileProductType = SMILE_GAME_TYPE_MAPPING[orderData.gameSlug] || "mobilelegends";

    // fields according to the documentation: email, uid, userid, zoneid, product, productid, time, sign
    const params = {
        email: SMILE_EMAIL,
        uid: SMILE_UID,
        userid: String(orderData.playerId),
        zoneid: orderData.zoneId ? String(orderData.zoneId) : undefined,
        product: smileProductType,
        productid: String(numericProductId),
        time: Math.floor(Date.now() / 1000), // UNIX timestamp (Int)
        orderno: orderData.orderId,
    };

    params.sign = generateSmileSign(params, SMILE_SECRET);

    console.log("[SmileOne] Placing Order (Form Data):", params.orderno);

    try {
        const formData = new URLSearchParams();
        for (const [key, value] of Object.entries(params)) {
            if (value !== undefined) formData.append(key, value);
        }

        const response = await fetch(ENDPOINT, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: formData.toString()
        });

        const data = await response.json();
        console.log("[SmileOne] API Response:", JSON.stringify(data));

        return {
            success: data.status === 200 || data.success === true || data.code === 200,
            data: data
        };
    } catch (error) {
        console.error("[SmileOne] API Error:", error);
        return { success: false, error: error.message };
    }
}

/**
 * Fetches the product list from Smile One API.
 * @param {string} productName - The name of the product (e.g., 'mobilelegends')
 * @returns {Promise<Object>} The API response containing the product list.
 */
export async function getSmileProducts(productName = "mobilelegends") {
    const isSandbox = process.env.SMILE_MODE === "sandbox";

    const SMILE_UID = isSandbox ? process.env.SMILE_SANDBOX_UID : process.env.SMILE_PRODUCTION_UID;
    const SMILE_EMAIL = isSandbox ? process.env.SMILE_SANDBOX_EMAIL : process.env.SMILE_PRODUCTION_EMAIL;
    const SMILE_SECRET = isSandbox ? process.env.SMILE_SANDBOX_SECRET : process.env.SMILE_PRODUCTION_SECRET;

    const ENDPOINT = isSandbox
        ? "https://frontsmie.smile.one/smilecoin/api/productlist"
        : "https://www.smile.one/smilecoin/api/productlist";

    const params = {
        uid: SMILE_UID,
        email: SMILE_EMAIL,
        product: productName,
        time: Math.floor(Date.now() / 1000),
    };

    params.sign = generateSmileSign(params, SMILE_SECRET);

    console.log(`[SmileOne] Fetching Product List for: ${productName} (${isSandbox ? "SANDBOX" : "PRODUCTION"})`);

    try {
        const formData = new URLSearchParams();
        for (const [key, value] of Object.entries(params)) {
            formData.append(key, value);
        }

        const response = await fetch(ENDPOINT, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: formData.toString()
        });

        const data = await response.json();

        if (data.status === 200 && data.data && data.data.product) {
            console.log(`[SmileOne] Successfully fetched ${data.data.product.length} products.`);
        } else {
            console.error("[SmileOne] Product List Response Error:", data);
        }

        return data;
    } catch (error) {
        console.error("[SmileOne] Product List Network Error:", error);
        return { status: 500, message: error.message };
    }
}

/**
 * Validates a user's game ID and zone ID using Smile One API.
 * @param {string} userId - The game user ID
 * @param {string} zoneId - The game zone ID
 * @param {string} productName - The name of the product (default: 'mobilelegends')
 * @returns {Promise<Object>} The API response containing user info (username, etc.)
 */
export async function checkSmileUser(userId, zoneId, productName = "mobilelegends") {
    const isSandbox = process.env.SMILE_MODE === "sandbox";

    const SMILE_UID = isSandbox ? process.env.SMILE_SANDBOX_UID : process.env.SMILE_PRODUCTION_UID;
    const SMILE_EMAIL = isSandbox ? process.env.SMILE_SANDBOX_EMAIL : process.env.SMILE_PRODUCTION_EMAIL;
    const SMILE_SECRET = isSandbox ? process.env.SMILE_SANDBOX_SECRET : process.env.SMILE_PRODUCTION_SECRET;

    const ENDPOINT = isSandbox
        ? "https://frontsmie.smile.one/smilecoin/api/getroleinfo"
        : "https://www.smile.one/smilecoin/api/getroleinfo";

    const params = {
        uid: SMILE_UID,
        email: SMILE_EMAIL,
        product: productName,
        userid: String(userId),
        zoneid: String(zoneId),
        time: Math.floor(Date.now() / 1000),
    };

    params.sign = generateSmileSign(params, SMILE_SECRET);

    console.log(`[SmileOne] Validating user: ${userId} (${zoneId}) on ${productName}`);

    try {
        const formData = new URLSearchParams();
        for (const [key, value] of Object.entries(params)) {
            formData.append(key, value);
        }

        const response = await fetch(ENDPOINT, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: formData.toString()
        });

        const data = await response.json();

        if (data.status === 200 && data.data) {
            console.log(`[SmileOne] User found: ${data.data.username || "Unknown"}`);
        } else {
            console.error("[SmileOne] User Validation Error:", data);
        }

        return data;
    } catch (error) {
        console.error("[SmileOne] User Validation Network Error:", error);
        return { status: 500, message: error.message };
    }
}

/**
 * Checks Smile One account connectivity and available product count.
 *
 * ⚠️  NOTE: Smile One does NOT provide a balance/coin query API.
 *     The official docs.smile.one only documents: productlist, getroleinfo, createorder.
 *     This function uses the `productlist` endpoint to verify authentication and
 *     returns the number of available products as a connectivity indicator.
 *
 * @returns {Promise<Object>} { status, data: { balance: productCount, connected: bool } }
 */
export async function getSmileBalance() {
    const isSandbox = process.env.SMILE_MODE === "sandbox";

    const SMILE_UID = isSandbox ? process.env.SMILE_SANDBOX_UID : process.env.SMILE_PRODUCTION_UID;
    const SMILE_EMAIL = isSandbox ? process.env.SMILE_SANDBOX_EMAIL : process.env.SMILE_PRODUCTION_EMAIL;
    const SMILE_SECRET = isSandbox ? process.env.SMILE_SANDBOX_SECRET : process.env.SMILE_PRODUCTION_SECRET;

    // Smile One has NO getbalance endpoint — it returns 404.
    // We use productlist (the only confirmed working read-only endpoint) to verify connectivity.
    const ENDPOINT = isSandbox
        ? "https://frontsmie.smile.one/smilecoin/api/productlist"
        : "https://www.smile.one/smilecoin/api/productlist";

    const params = {
        uid: SMILE_UID,
        email: SMILE_EMAIL,
        product: "mobilelegends",
        time: Math.floor(Date.now() / 1000),
    };

    params.sign = generateSmileSign(params, SMILE_SECRET);

    console.log(`[SmileOne] Checking connectivity via productlist (${isSandbox ? "SANDBOX" : "PRODUCTION"})`);

    try {
        const formData = new URLSearchParams();
        for (const [key, value] of Object.entries(params)) {
            formData.append(key, value);
        }

        const response = await fetch(ENDPOINT, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: formData.toString()
        });

        const data = await response.json();

        if (data.status === 200 && data.data?.product) {
            const productCount = data.data.product.length;
            console.log(`[SmileOne] Account connected — ${productCount} products available`);
            // Return in a format compatible with the balance route parser
            return {
                status: 200,
                success: true,
                data: {
                    balance: productCount,   // number of available products (proxy for "connected")
                    connected: true,
                },
                _note: "Smile One has no balance API. This shows product count as a connectivity indicator.",
            };
        } else {
            console.error("[SmileOne] Connectivity check failed:", data);
            return {
                status: data.status || 400,
                success: false,
                data: { balance: null, connected: false },
                message: data.message || "Auth failed",
            };
        }
    } catch (error) {
        console.error("[SmileOne] Connectivity check network error:", error);
        return { status: 500, success: false, message: error.message };
    }
}

/**
 * Checks the status of a specific order on Smile One.
 * @param {string} orderNo - The Smile One order number or your internal order number (depending on API)
 * @returns {Promise<Object>} The API response containing order status.
 */
export async function getSmileOrderStatus(orderNo) {
    const isSandbox = process.env.SMILE_MODE === "sandbox";

    const SMILE_UID = isSandbox ? process.env.SMILE_SANDBOX_UID : process.env.SMILE_PRODUCTION_UID;
    const SMILE_EMAIL = isSandbox ? process.env.SMILE_SANDBOX_EMAIL : process.env.SMILE_PRODUCTION_EMAIL;
    const SMILE_SECRET = isSandbox ? process.env.SMILE_SANDBOX_SECRET : process.env.SMILE_PRODUCTION_SECRET;

    const ENDPOINT = isSandbox
        ? "https://frontsmie.smile.one/smilecoin/api/orderquery"
        : "https://www.smile.one/smilecoin/api/orderquery";

    const params = {
        uid: SMILE_UID,
        email: SMILE_EMAIL,
        orderno: orderNo,
        time: Math.floor(Date.now() / 1000),
    };

    params.sign = generateSmileSign(params, SMILE_SECRET);

    console.log(`[SmileOne] Checking Order Status: ${orderNo}`);

    try {
        const formData = new URLSearchParams();
        for (const [key, value] of Object.entries(params)) {
            formData.append(key, value);
        }

        const response = await fetch(ENDPOINT, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: formData.toString()
        });

        const data = await response.json();
        return data;
    } catch (error) {
        console.error("[SmileOne] Order Query Network Error:", error);
        return { status: 500, message: error.message };
    }
}
