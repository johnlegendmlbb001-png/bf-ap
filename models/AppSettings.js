import mongoose from "mongoose";
import { MLBB_DOUBLE_BONUS_SLUGS, MLBB_BUNDLE_SLUGS, MLBB_DIAMOND_PACK_SLUGS } from "@/config/games";

const AppSettingsSchema = new mongoose.Schema(
    {
        maintenanceMode: {
            type: Boolean,
            default: false,
        },
        mlbbWeeklyProvider: {
            type: String,
            enum: ["1game", "1gameflashsell", "smileone", "topzy"],
            default: "1game",
        },
        smileDoubleBonusEnabled: {
            type: Boolean,
            default: true,
        },
        smileDoubleBonusItems: {
            type: [String],
            default: () => Array.from(MLBB_DOUBLE_BONUS_SLUGS),
        },
        smileBundlesEnabled: {
            type: Boolean,
            default: true,
        },
        smileBundlesItems: {
            type: [String],
            default: () => Array.from(MLBB_BUNDLE_SLUGS),
        },
        smileDiamondPacksEnabled: {
            type: Boolean,
            default: true,
        },
        smileDiamondPacksItems: {
            type: [String],
            default: () => Array.from(MLBB_DIAMOND_PACK_SLUGS),
        },
        apiServiceEnabled: {
            type: Boolean,
            default: true,
        },
        websiteOrdersEnabled: {
            type: Boolean,
            default: true,
        },
        memberOnlyOrdersEnabled: {
            type: Boolean,
            default: false,
        },
        disabledItems: {
            type: [String],
            default: [],
        },
        disabledGames: {
            type: [String],
            default: [],
        },
        // We can add more settings here in the future
    },
    { timestamps: true }
);

// We only want one settings document
if (mongoose.models.AppSettings) {
    delete mongoose.models.AppSettings;
}

export default mongoose.model("AppSettings", AppSettingsSchema);
