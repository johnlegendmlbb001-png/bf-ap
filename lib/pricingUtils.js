import { GAME_API_ENDPOINTS } from "@/config/api";
import PricingConfig from "@/models/PricingConfig";

/* ================= STATIC CONFIGS ================= */





const PRICING_CACHE_TTL_MS = 60 * 1000; // 60 seconds
const pricingCache = new Map();

export async function getCachedPricingConfig(userType) {
    if (!userType) return null;
    const cached = pricingCache.get(userType);
    const now = Date.now();
    if (cached && now - cached.timestamp < PRICING_CACHE_TTL_MS) {
        return cached.data;
    }
    const data = await PricingConfig.findOne({ userType }).lean();
    pricingCache.set(userType, { data, timestamp: now });
    return data;
}

const resolvePricingRole = (role) => {
    if (["user", "member"].includes(role)) return role;
    return null; // owner → base price
};

export async function calculateItemPrice(gameSlug, itemSlug, userType) {
    let baseItem = null;
    let itemName = "";

    // 1. Check local static configs

    // 2. If not found locally, fetch from external API
    if (!baseItem) {
        try {
            const response = await fetch(
                GAME_API_ENDPOINTS.GAME_DETAILS(gameSlug),
                {
                    headers: { "x-api-key": process.env.API_SECRET_KEY },
                }
            );
            const data = await response.json();
            if (data?.success && data.data?.itemId) {
                baseItem = data.data.itemId.find((i) => i.itemSlug === itemSlug);
            }
        } catch (error) {
            console.error("External API Price Fetch Error:", error);
        }
    }

    if (!baseItem) return null;

    itemName = baseItem.itemName || itemSlug;
    const basePrice = Number(baseItem.sellingPrice);

    // 3. Apply Markup/Overrides based on User Type
    const pricingRole = resolvePricingRole(userType);
    if (!pricingRole) return { price: Math.ceil(basePrice), itemName }; // Owner or base

    const pricingConfig = await getCachedPricingConfig(pricingRole);

    let finalPrice = basePrice;
    const override = pricingConfig?.overrides?.find(
        (o) => o.gameSlug === gameSlug && o.itemSlug === itemSlug
    );

    if (override?.fixedPrice != null && override.useOverride) {
        return { price: Number(override.fixedPrice), itemName };
    }

    const slab = pricingConfig?.slabs?.find(
        (s) => basePrice >= s.min && basePrice < s.max
    );
    if (slab) {
        finalPrice = basePrice * (1 + slab.percent / 100);
    }

    return { price: Math.ceil(finalPrice), itemName };
}

export function applyPricingToItems(items, gameSlug, pricingConfig) {
    return items.map((item) => {
        const basePrice = Number(item.sellingPrice);
        let finalPrice = basePrice;

        const override = pricingConfig?.overrides?.find(
            (o) => o.gameSlug === gameSlug && o.itemSlug === item.itemSlug
        );

        if (override?.fixedPrice != null && override.useOverride) {
            return {
                ...item,
                sellingPrice: Number(override.fixedPrice),
            };
        }

        const slab = pricingConfig?.slabs?.find(
            (s) => basePrice >= s.min && basePrice < s.max
        );
        if (slab) {
            finalPrice = basePrice * (1 + slab.percent / 100);
        }

        return {
            ...item,
            sellingPrice: Math.ceil(finalPrice),
        };
    });
}
