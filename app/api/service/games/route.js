import { GAME_API_ENDPOINTS } from "@/config/api";
import { NextResponse } from "next/server";
import { validateApiKey } from "@/lib/apiKeyAuth";
import { connectDB } from "@/lib/mongodb";
import AppSettings from "@/models/AppSettings";

export async function GET(req) {
    try {
        const auth = await validateApiKey(req);
        if (!auth.success) {
            return NextResponse.json({ success: false, message: auth.message }, { status: 401 });
        }

        await connectDB();
        const settings = await AppSettings.findOne({}).lean();
        const disabledGames = new Set(settings?.disabledGames || []);

        // Fetching games directly from the external source as requested
        const response = await fetch(GAME_API_ENDPOINTS.GAMES, {
            method: "GET",
            headers: {
                "x-api-key": process.env.API_SECRET_KEY,
            },
            cache: "no-store",
        });

        const data = await response.json();

        if (!data.success) {
            return NextResponse.json({ success: false, message: "Failed to fetch source games" }, { status: 500 });
        }

        // Normalize and send the games list
        const internalGames = data.data.games.map((g) => ({
            name: g.gameName,
            slug: g.gameSlug,
            publisher: g.gameFrom,
            available: disabledGames.has(g.gameSlug) ? false : g.gameAvailablity
        }));


        return NextResponse.json({
            success: true,
            games: internalGames
        });

    } catch (error) {
        console.error("Service Games API Error:", error);
        return NextResponse.json({ success: false, message: "Internal Server Error" }, { status: 500 });
    }
}
