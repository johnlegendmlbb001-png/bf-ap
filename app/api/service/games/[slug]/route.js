import { GAME_API_ENDPOINTS } from "@/config/api";
import { NextResponse } from "next/server";
import { validateApiKey } from "@/lib/apiKeyAuth";
import { calculateItemPrice } from "@/lib/pricingUtils";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import AppSettings from "@/models/AppSettings";

export async function GET(req, { params }) {
    try {
        const { slug } = await params;
        const auth = await validateApiKey(req);
        if (!auth.success) {
            return NextResponse.json({ success: false, message: auth.message }, { status: 401 });
        }

        await connectDB();
        const user = await User.findById(auth.user.id);
        const settings = await AppSettings.findOne({}).lean();
        const disabledGames = new Set(settings?.disabledGames || []);
        const disabledItems = new Set(settings?.disabledItems || []);

        // Fetch game details from external source
        const response = await fetch(GAME_API_ENDPOINTS.GAME_DETAILS(slug), {
            method: "GET",
            headers: {
                "x-api-key": process.env.API_SECRET_KEY,
            },
            cache: "no-store",
        });

        const data = await response.json();

        if (!data.success) {
            return NextResponse.json({ success: false, message: "Game not found" }, { status: 404 });
        }

        const gameSlug = data.data.gameSlug || slug;
        const isGameDisabled = disabledGames.has(slug) || disabledGames.has(gameSlug);

        // Apply membership pricing to each item so the API user knows what they pay
        const itemsWithPricing = await Promise.all(data.data.itemId.map(async (item) => {
            const pricing = await calculateItemPrice(slug, item.itemSlug, user.userType);
            return {
                ...item,
                sellingPrice: pricing ? pricing.price : item.sellingPrice,
                itemName: pricing ? pricing.itemName : item.itemName
            };
        }));

        const rate = Number(process.env.NEXT_PUBLIC_USD_RATE) || 98;

        return NextResponse.json({
            success: true,
            game: {
                name: data.data.gameName,
                slug: gameSlug,
                publisher: data.data.gameFrom,
                currency: "USD",
                available: isGameDisabled ? false : data.data.gameAvailablity,
                items: itemsWithPricing.map(i => {
                    const isItemDisabled = isGameDisabled || disabledItems.has(`${gameSlug}_${i.itemSlug}`);
                    return {
                        name: i.itemName,
                        slug: i.itemSlug,
                        price: Number((i.sellingPrice / rate).toFixed(2)),
                        available: isItemDisabled ? false : i.itemAvailablity
                    };
                })
            }
        });

    } catch (error) {
        console.error("Service Game Details API Error:", error);
        return NextResponse.json({ success: false, message: "Internal Server Error" }, { status: 500 });
    }
}
