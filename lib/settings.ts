import { unstable_cache } from "next/cache";
import { connectDB } from "./mongodb";
import AppSettings from "@/models/AppSettings";

export const getAppSettings = unstable_cache(
    async () => {
        try {
            await connectDB();
            const settings = await AppSettings.findOne({}).lean();
            if (!settings) {
                return { 
                    maintenanceMode: false, 
                    mlbbWeeklyProvider: "1game",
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
