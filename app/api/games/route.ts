import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import AppSettings from "@/models/AppSettings";
import { ALLOWED_SLUGS, FEATURED_GAME_SLUGS, GAME_SLUGS } from "@/config/games";
import {
  MLBB_MAIN_IMAGE,
  MLBB_SMALL_IMAGE,
  MLBB_DOUBLE_IMAGE,
  MLBB_MY_IMAGE,
  MLBB_RUSSIA_IMAGE,
  MLBB_INDO_IMAGE,
  MAGIC_IMAGE,
  HOK_IMAGE,
  GENSIN_IMAGE,
  COC_IMAGE,
  STARLIGHT_IMAGE,
  WEEKLY_MONTHLY_IMAGE,
  MEMBERSHIP_IMAGES,
} from "@/config/images";
import { GAME_API_ENDPOINTS } from "@/config/api";

export const dynamic = "force-dynamic";

/* ================= IMAGES (imported from @/config/games) ================= */


/* ================= MEMBERSHIP SECTION ================= */
const MEMBERSHIPS = [
  {
    name: "Silver Membership",
    slug: "silver-membership",
    image: MEMBERSHIP_IMAGES.SILVER,
    type: "silver",
    category: "Membership",
    available: true,
    isManual: true,
  },
  // {
  //   name: "Reseller Membership",
  //   slug: "reseller-membership",
  //   image: "/membership/reseller-m.png",
  //   type: "reseller",
  //   category: "Membership",
  //   available: true,
  //   isManual: true,
  // },
];


/* ================= API ================= */
export async function GET() {
  try {
    await connectDB();
    const appSettings = await AppSettings.findOne({}).lean();
    const disabledGamesSet = new Set(appSettings?.disabledGames || []);

    const response = await fetch(GAME_API_ENDPOINTS.GAMES, {
      method: "GET",
      headers: {
        "x-api-key": process.env.API_SECRET_KEY!,
      },
      cache: "no-store",
    });

    const data = await response.json();

    /* ================= NORMALIZE GAME ================= */
    const normalizeGame = (game: any) => {
      let updatedGame = { ...game };

      // Rename MLBB SMALL/PHP → MLBB SMALL
      if (updatedGame.gameName === "MLBB SMALL/PHP") {
        updatedGame.gameName = "MLBB SMALL";
      }

      // Fix wrong publisher spelling
      if (updatedGame.gameFrom === "Moneyton") {
        updatedGame.gameFrom = "Moonton";
      }

      // Replace Mobile Legends main image
      if (updatedGame.gameSlug === GAME_SLUGS.MLBB) {
        updatedGame.gameImageId = {
          ...updatedGame.gameImageId,
          image: MLBB_MAIN_IMAGE,
        };
      }

      // Replace MLBB SMALL image
      if (updatedGame.gameName === "MLBB SMALL") {
        updatedGame.gameImageId = {
          ...updatedGame.gameImageId,
          image: MLBB_SMALL_IMAGE,
        };
      }
      if (updatedGame.gameName === "MLBB Double") {
        updatedGame.gameImageId = {
          ...updatedGame.gameImageId,
          image: MLBB_DOUBLE_IMAGE,
        };
      }
      if (
        updatedGame.gameName === "SG/MY Mlbb" ||
        updatedGame.gameSlug === GAME_SLUGS.SGMY_MLBB ||
        updatedGame.gameSlug === GAME_SLUGS.MLBB_SGMY_ALT
      ) {
        updatedGame.gameName = "MLBB All Region";
        updatedGame.gameImageId = {
          ...updatedGame.gameImageId,
          image: MLBB_MY_IMAGE,
        };
      }
      if (updatedGame.gameName === "MLBB RUSSIA" || updatedGame.gameSlug === GAME_SLUGS.MLBB_RUSSIA) {
        updatedGame.gameImageId = {
          ...updatedGame.gameImageId,
          image: MLBB_RUSSIA_IMAGE,
        };
      }
      if (
        updatedGame.gameName === "MLBB INDO" ||
        updatedGame.gameSlug === GAME_SLUGS.MLBB_ID ||
        updatedGame.gameSlug === GAME_SLUGS.MLBB_INDO
      ) {
        updatedGame.gameName = "MLBB INDONESIA";
        updatedGame.gameImageId = {
          ...updatedGame.gameImageId,
          image: MLBB_INDO_IMAGE,
        };
      }

      if (updatedGame.gameSlug === GAME_SLUGS.MAGIC_CHESS) {
        updatedGame.gameImageId = {
          ...updatedGame.gameImageId,
          image: MAGIC_IMAGE,
        };
      }
      if (updatedGame.gameSlug === GAME_SLUGS.GENSHIN_IMPACT) {
        updatedGame.gameImageId = {
          ...updatedGame.gameImageId,
          image: GENSIN_IMAGE,
        };
      }
      if (updatedGame.gameSlug === GAME_SLUGS.HONOR_OF_KINGS) {
        updatedGame.gameImageId = {
          ...updatedGame.gameImageId,
          image: HOK_IMAGE,
        };
      }
      if (updatedGame.gameSlug === GAME_SLUGS.MLBB_WEEKLY_BUNDLE) {
        updatedGame.gameImageId = {
          ...updatedGame.gameImageId,
          image: WEEKLY_MONTHLY_IMAGE,
        };
      }


      if (disabledGamesSet.has(updatedGame.gameSlug)) {
        updatedGame.gameAvailablity = false;
      }

      return updatedGame;
    };

    // manual games that are handled locally
    const manualGamesLocal: any[] = [
     
    ];

    const filteredGames = [
      ...(data?.data?.games
        ?.filter(
          (game: any) => ALLOWED_SLUGS.includes(game.gameSlug) || game.isManual === true
        )
        ?.map(normalizeGame) || []),
      ...manualGamesLocal
    ];


    /* ================= FILTER CATEGORY GAMES ================= */
    const filteredCategories =
      data?.data?.category?.map((cat: any) => ({
        ...cat,
        gameId:
          cat.gameId
            ?.filter((game: any) => ALLOWED_SLUGS.includes(game.gameSlug) || game.isManual === true || game.gameSlug?.includes("manual"))
            ?.map(normalizeGame) || [],
      })) || [];

    /* ================= EXTRA SECTIONS ================= */

    // Featured games
    const featuredGames = filteredGames.filter((g: any) =>
      FEATURED_GAME_SLUGS.includes(g.gameSlug)
    );

    // MLBB family
    const mlbbVariants = filteredGames.filter(
      (g: any) =>
        // g.gameSlug.includes("mlbb") ||
        g.gameName?.toLowerCase().includes(GAME_SLUGS.MLBB_EXCLUSIVE) ||
        g.gameSlug?.toLowerCase().includes(GAME_SLUGS.SGMY_MLBB) ||
        g.gameSlug?.toLowerCase().includes(GAME_SLUGS.MLBB_SGMY_ALT) ||
        g.gameSlug?.toLowerCase().includes(GAME_SLUGS.MLBB_ID) ||
        g.gameSlug?.toLowerCase().includes(GAME_SLUGS.MLBB_LEGENDS_270) ||
        g.gameSlug.toLowerCase().includes("weeklymonthly-bundle")
    );

    // Available only
    const availableGames = filteredGames.filter(
      (g: any) => g.gameAvailablity === true
    );

    // Group by publisher
    const publishers = filteredGames.reduce((acc: any, game: any) => {
      const key = game.gameFrom || "Unknown";
      acc[key] = acc[key] || [];
      acc[key].push(game);
      return acc;
    }, {});

    // Group by region tag
    const regionalGames = filteredGames.reduce((acc: any, game: any) => {
      const region = game.tagId?.tagName || "Global";
      acc[region] = acc[region] || [];
      acc[region].push(game);
      return acc;
    }, {});

    /* ================= RESPONSE ================= */
    return NextResponse.json({
      ...data,
      data: {
        ...data.data,

        games: filteredGames,
        // category: filteredCategories,
        totalGames: filteredGames.length,

        // 🔥 GAME SECTIONS
        featuredGames,
        mlbbVariants,
        // availableGames,
        // publishers,
        // regionalGames,

        // 🔥 OTT SECTION
        // otts: {
        //   title: "OTT Subscriptions",
        //   items: OTTS.filter((o) => o.available),
        //   total: OTTS.filter((o) => o.available).length,
        // },
        // 🔥 MEMBERSHIP SECTION
        // memberships: {
        //   title: "Memberships & Passes",
        //   items: MEMBERSHIPS.filter((m) => m.available),
        //   total: MEMBERSHIPS.filter((m) => m.available).length,
        // },

      },
    }, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate'
      }
    });
  } catch (error) {
    console.error("GAME API ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch game list",
      },
      {
        status: 500,
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate'
        }
      }
    );
  }
}
