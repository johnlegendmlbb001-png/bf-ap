import { NextResponse } from "next/server";

/* ================= IMAGES ================= */
const MLBB_MAIN_IMAGE = "/game-assets/mlbbindia.jpg";

const MLBB_SMALL_IMAGE = "/game-assets/mlbb-ph-small.jpg";

const MLBB_DOUBLE_IMAGE = "/game-assets/double-dias.jpg";

const MLBB_MY_IMAGE = "/game-assets/all-region.jpg";

const MLBB_RUSSIA_IMAGE = "/game-assets/mlbb-russia.jpg";
const MLBB_INDO_IMAGE = "/game-assets/mlbb-indo.jpg";

const MAGIC_IMAGE = "/game-assets/magicchess.jpg";

const HOK_IMAGE = "/game-assets/hok.jpg";


const GENSIN_IMAGE = "/game-assets/genshin.jpg";
const COC_IMAGE = "/game-assets/coc_logo.png";
const STARLIGHT_IMAGE = "/game-assets/starkight.webp";
const WEEKLY_MONTHLY_IMAGE = "/game-assets/weekly-monthly-bundle.jpg";


/* ================= MEMBERSHIP SECTION ================= */
const MEMBERSHIPS = [
  {
    name: "Silver Membership",
    slug: "silver-membership",
    image: "/membership/silver-m.png",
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
    const response = await fetch("https://game-off-ten.vercel.app/api/v1/game", {
      method: "GET",
      headers: {
        "x-api-key": process.env.API_SECRET_KEY!,
      },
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
      if (updatedGame.gameSlug === "mobile-legends114") {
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
      if (updatedGame.gameName === "SG/MY Mlbb") {
        updatedGame.gameName = "MLBB All Region";
        updatedGame.gameImageId = {
          ...updatedGame.gameImageId,
          image: MLBB_MY_IMAGE,
        };
      }
      if (updatedGame.gameName === "MLBB RUSSIA") {
        updatedGame.gameImageId = {
          ...updatedGame.gameImageId,
          image: MLBB_RUSSIA_IMAGE,
        };
      }
      if (updatedGame.gameName === "MLBB INDO") {
        updatedGame.gameName = "MLBB INDONESIA";
        updatedGame.gameImageId = {
          ...updatedGame.gameImageId,
          image: MLBB_INDO_IMAGE,
        };
      }

      if (updatedGame.gameSlug === "magic-chess-gogo-india924") {
        updatedGame.gameImageId = {
          ...updatedGame.gameImageId,
          image: MAGIC_IMAGE,
        };
      }
      if (updatedGame.gameSlug === "genshin-impact265") {
        updatedGame.gameImageId = {
          ...updatedGame.gameImageId,
          image: GENSIN_IMAGE,
        };
      }
      if (updatedGame.gameSlug === "honor-of-kings57") {
        updatedGame.gameImageId = {
          ...updatedGame.gameImageId,
          image: HOK_IMAGE,
        };
      }
      if (updatedGame.gameSlug === "weeklymonthly-bundle646") {
        updatedGame.gameImageId = {
          ...updatedGame.gameImageId,
          image: WEEKLY_MONTHLY_IMAGE,
        };
      }


      return updatedGame;
    };

    /* ================= FILTER GAMES (WHITELIST) ================= */
    const ALLOWED_SLUGS = [
      "mobile-legends114",
      "mlbb-double332",
      "sgmy-mlbb893",
      "mobile-legends-united-states41",
      "mlbb-russia46",
      // "magic-chess-gogo-india924",
      "mlbb-indo42",
      "mlbbtr112",
      "mlbbglobal202",
      "mlbbbr178",
      // "mlbb-russia953",
      "pubg-mobile138",
      "genshin-impact265",
      "honor-of-kings57",
      "wuthering-of-waves464",
      "where-winds-meet280",
      // "mlbb-smallphp980",
      "weeklymonthly-bundle646",
      "8ballpool498",
      "asphalt9877",
      // "mobile-legends-exclusive952", // Exclusive MLBB
      "bgmi226",
      "mobile-legends-philippines888"

    ];

    // manual games that are handled locally
    const manualGamesLocal: any[] = [
      // {
      //   gameName: "Clash of Clans",
      //   gameSlug: "coc",
      //   gameFrom: "Supercell",
      //   gameAvailablity: true,
      //   gameImageId: { image: COC_IMAGE },
      //   isManual: true,
      //   tagId: {
      //     tagName: "Manual",
      //     tagBackground: "#f59e0b",
      //     tagColor: "#ffffff",
      //   },
      // },
      // {
      //   gameName: "Starlight Card",
      //   gameSlug: "starlight",
      //   gameFrom: "Moonton",
      //   gameAvailablity: true,
      //   gameImageId: { image: STARLIGHT_IMAGE },
      //   isManual: true,
      //   tagId: {
      //     tagName: "Manual",
      //     tagBackground: "#f59e0b",
      //     tagColor: "#ffffff",
      //   },
      // },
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
      ["mobile-legends114", "genshin-impact265"].includes(
        g.gameSlug
      )
    );

    // MLBB family
    const mlbbVariants = filteredGames.filter(
      (g: any) =>
        // g.gameSlug.includes("mlbb") ||
        g.gameName.toLowerCase().includes("mobile-legends-exclusive952") ||
        g.gameSlug.toLowerCase().includes("sgmy-mlbb893") ||

                g.gameSlug.toLowerCase().includes("legends270") ||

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
        'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=59'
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
          'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=59'
        }
      }
    );
  }
}
