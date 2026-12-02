import { connectDB } from "@/lib/mongodb";
import AppSettings from "@/models/AppSettings";
import { MLBB_DOUBLE_BONUS_SLUGS, MLBB_BUNDLE_SLUGS, MLBB_DIAMOND_PACK_SLUGS } from "@/config/games";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";

/* ================= AUTH HELPERS ================= */
const requireOwner = (req) => {
    const auth = req.headers.get("authorization");

    if (!auth || !auth.startsWith("Bearer ")) {
        return { error: "Unauthorized", status: 401 };
    }

    try {
        const token = auth.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (decoded.userType !== "owner") {
            return { error: "Forbidden", status: 403 };
        }

        return { decoded };
    } catch {
        return { error: "Invalid token", status: 401 };
    }
};

/* ================= GET SETTINGS ================= */
export async function GET(req) {
    try {
        await connectDB();

        const authCheck = requireOwner(req);
        if (authCheck.error) {
            return NextResponse.json(
                { success: false, message: authCheck.error },
                { status: authCheck.status }
            );
        }

        let settings = await AppSettings.findOne({});
        if (!settings) {
            settings = await AppSettings.create({ 
                maintenanceMode: false, 
                apiServiceEnabled: true, 
                websiteOrdersEnabled: true, 
                memberOnlyOrdersEnabled: false,
                smileDoubleBonusEnabled: true,
                smileDoubleBonusItems: Array.from(MLBB_DOUBLE_BONUS_SLUGS),
                smileBundlesEnabled: true,
                smileBundlesItems: Array.from(MLBB_BUNDLE_SLUGS),
                smileDiamondPacksEnabled: true,
                smileDiamondPacksItems: Array.from(MLBB_DIAMOND_PACK_SLUGS),
            });
        }

        return NextResponse.json({
            success: true,
            data: settings,
        });
    } catch (err) {
        console.error("GET settings error:", err);
        return NextResponse.json(
            { success: false, message: "Server error" },
            { status: 500 }
        );
    }
}

/* ================= UPDATE SETTINGS ================= */
export async function PATCH(req) {
    try {
        await connectDB();

        const authCheck = requireOwner(req);
        if (authCheck.error) {
            return NextResponse.json(
                { success: false, message: authCheck.error },
                { status: authCheck.status }
            );
        }

        const body = await req.json();
        const { 
            maintenanceMode, 
            mlbbWeeklyProvider, 
            apiServiceEnabled, 
            websiteOrdersEnabled, 
            memberOnlyOrdersEnabled,
            smileDoubleBonusEnabled,
            smileDoubleBonusItems,
            smileBundlesEnabled,
            smileBundlesItems,
            smileDiamondPacksEnabled,
            smileDiamondPacksItems,
        } = body;

        let settings = await AppSettings.findOne({});
        if (!settings) {
            settings = new AppSettings({ 
                maintenanceMode: false, 
                mlbbWeeklyProvider: "1game", 
                apiServiceEnabled: true, 
                websiteOrdersEnabled: true, 
                memberOnlyOrdersEnabled: false,
                smileDoubleBonusEnabled: true,
                smileDoubleBonusItems: Array.from(MLBB_DOUBLE_BONUS_SLUGS),
                smileBundlesEnabled: true,
                smileBundlesItems: Array.from(MLBB_BUNDLE_SLUGS),
                smileDiamondPacksEnabled: true,
                smileDiamondPacksItems: Array.from(MLBB_DIAMOND_PACK_SLUGS),
            });
        }

        if (typeof maintenanceMode === "boolean") {
            settings.maintenanceMode = maintenanceMode;
        }

        if (mlbbWeeklyProvider && ["1game", "1gameflashsell", "smileone", "topzy"].includes(mlbbWeeklyProvider)) {
            settings.mlbbWeeklyProvider = mlbbWeeklyProvider;
        }

        if (typeof apiServiceEnabled === "boolean") {
            settings.apiServiceEnabled = apiServiceEnabled;
        }

        if (typeof websiteOrdersEnabled === "boolean") {
            settings.websiteOrdersEnabled = websiteOrdersEnabled;
        }

        if (typeof memberOnlyOrdersEnabled === "boolean") {
            settings.memberOnlyOrdersEnabled = memberOnlyOrdersEnabled;
        }

        if (typeof smileDoubleBonusEnabled === "boolean") {
            settings.smileDoubleBonusEnabled = smileDoubleBonusEnabled;
        }

        if (Array.isArray(smileDoubleBonusItems)) {
            settings.smileDoubleBonusItems = smileDoubleBonusItems;
        }

        if (typeof smileBundlesEnabled === "boolean") {
            settings.smileBundlesEnabled = smileBundlesEnabled;
        }

        if (Array.isArray(smileBundlesItems)) {
            settings.smileBundlesItems = smileBundlesItems;
        }

        if (typeof smileDiamondPacksEnabled === "boolean") {
            settings.smileDiamondPacksEnabled = smileDiamondPacksEnabled;
        }

        if (Array.isArray(smileDiamondPacksItems)) {
            settings.smileDiamondPacksItems = smileDiamondPacksItems;
        }

        await settings.save();
        revalidateTag("app-settings");

        return NextResponse.json({
            success: true,
            message: "Settings updated successfully",
            data: settings,
        });
    } catch (err) {
        console.error("PATCH settings error:", err);
        return NextResponse.json(
            { success: false, message: "Internal server error" },
            { status: 500 }
        );
    }
}
