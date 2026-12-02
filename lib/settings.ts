import { unstable_cache } from "next/cache";
import { connectDB } from "./mongodb";
import AppSettings from "@/models/AppSettings";
import { MLBB_DOUBLE_BONUS_SLUGS, MLBB_BUNDLE_SLUGS, MLBB_DIAMOND_PACK_SLUGS } from "@/config/games";

const DEFAULT_BONUS_ITEMS = Array.from(MLBB_DOUBLE_BONUS_SLUGS);
const DEFAULT_BUNDLE_ITEMS = Array.from(MLBB_BUNDLE_SLUGS);
const DEFAULT_DIAMOND_PACK_ITEMS = Array.from(MLBB_DIAMOND_PACK_SLUGS);

export const getAppSettings = unstable_cache(
    async () => {
        try {
            await connectDB();
            const settings: any = await AppSettings.findOne({}).lean();
            if (!settings) {
                return { 
                    maintenanceMode: false, 
                    mlbbWeeklyProvider: "1game",
                    smileDoubleBonusEnabled: true,
                    smileDoubleBonusItems: DEFAULT_BONUS_ITEMS,
                    smileBundlesEnabled: true,
                    smileBundlesItems: DEFAULT_BUNDLE_ITEMS,
                    smileDiamondPacksEnabled: true,
                    smileDiamondPacksItems: DEFAULT_DIAMOND_PACK_ITEMS,
                    apiServiceEnabled: true,
                    websiteOrdersEnabled: true,
                    memberOnlyOrdersEnabled: false,
                    disabledItems: [],
                    disabledGames: []
                };
            }
            return {
                maintenanceMode: !!settings.maintenanceMode,
                mlbbWeeklyProvider: settings.mlbbWeeklyProvider || "1game",
                smileDoubleBonusEnabled: settings.smileDoubleBonusEnabled ?? true,
                smileDoubleBonusItems: settings.smileDoubleBonusItems ?? DEFAULT_BONUS_ITEMS,
                smileBundlesEnabled: settings.smileBundlesEnabled ?? true,
                smileBundlesItems: settings.smileBundlesItems ?? DEFAULT_BUNDLE_ITEMS,
                smileDiamondPacksEnabled: settings.smileDiamondPacksEnabled ?? true,
                smileDiamondPacksItems: settings.smileDiamondPacksItems ?? DEFAULT_DIAMOND_PACK_ITEMS,
                apiServiceEnabled: settings.apiServiceEnabled ?? true,
                websiteOrdersEnabled: settings.websiteOrdersEnabled ?? true,
                memberOnlyOrdersEnabled: settings.memberOnlyOrdersEnabled ?? false,
                disabledItems: settings.disabledItems || [],
                disabledGames: settings.disabledGames || []
            };
        } catch (error) {
            console.error("Error fetching app settings:", error);
            return { 
                maintenanceMode: false, 
                mlbbWeeklyProvider: "1game",
                smileDoubleBonusEnabled: true,
                smileDoubleBonusItems: DEFAULT_BONUS_ITEMS,
                smileBundlesEnabled: true,
                smileBundlesItems: DEFAULT_BUNDLE_ITEMS,
                smileDiamondPacksEnabled: true,
                smileDiamondPacksItems: DEFAULT_DIAMOND_PACK_ITEMS,
                apiServiceEnabled: true,
                websiteOrdersEnabled: true,
                memberOnlyOrdersEnabled: false,
                disabledItems: [],
                disabledGames: []
            };
        }
    },
    ["app-settings"],
    {
        tags: ["app-settings"],
        revalidate: 3600, // Fallback revalidation (1 hour)
    }
);
