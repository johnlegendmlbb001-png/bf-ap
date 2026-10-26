import { NextResponse } from "next/server";
import { getSmileBalance } from "@/lib/smileOne";
import { getTopzyBalance } from "@/lib/topzy";

export async function GET() {
  try {
    // 1. Fetch 1Game, Smile One, and Topzy balances concurrently
    const [oneGameRes, smileRes, topzyRes] = await Promise.allSettled([
      // 1Game Balance
      (async () => {
        const url = `${process.env.NEXT_PUBLIC_API_BASE}/api-service/balance?currency=USD`;
        const resp = await fetch(url, {
          method: "GET",
          headers: {
            "x-api-key": process.env.API_SECRET_KEY!,
          },
        });
        return await resp.json();
      })(),

      // Smile One Balance
      (async () => {
        return await getSmileBalance();
      })(),

      // Topzy Balance
      (async () => {
        return await getTopzyBalance();
      })(),
    ]);

    // Parse 1Game response
    let oneGameBalance: any = null;
    let oneGameSuccess = false;
    if (oneGameRes.status === "fulfilled") {
      const data = oneGameRes.value as any;
      oneGameBalance = data?.balance?.data?.balance ?? data?.data?.balance ?? data?.balance ?? data?.result?.balance ?? null;
      oneGameSuccess = data?.success === true || data?.status === "SUCCESS" || oneGameBalance !== null;
    }

    // Parse Smile One response
    let smileBalance: any = null;
    let smileSuccess = false;
    if (smileRes.status === "fulfilled") {
      const data = smileRes.value as any;
      smileBalance = data?.data?.balance ?? data?.data?.coin ?? data?.balance ?? (typeof data?.data === "number" || typeof data?.data === "string" ? data.data : null);
      smileSuccess = data?.status === 200 || data?.success === true || smileBalance !== null;
    }

    // Parse Topzy response
    let topzyBalance: any = null;
    let topzySuccess = false;
    let topzyCurrency = "INR";
    if (topzyRes.status === "fulfilled") {
      const data = topzyRes.value as any;
      topzyBalance = data?.balance !== undefined ? data.balance : null;
      topzyCurrency = data?.currency || "USD";
      topzySuccess = data?.success === true;
    }

    return NextResponse.json({
      success: true,
      balance: oneGameBalance, // Legacy backwards compatibility
      providers: {
        oneGame: {
          name: "1Game",
          balance: oneGameBalance,
          currency: "USD",
          success: oneGameSuccess,
        },
        smileOne: {
          name: "Smile One",
          balance: smileBalance,
          currency: "Coins",
          success: smileSuccess,
        },
        topzy: {
          name: "Topzy",
          balance: topzyBalance,
          currency: topzyCurrency,
          success: topzySuccess,
        },
      },
    });
  } catch (error: any) {
    console.error("BALANCE CHECK ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Error checking balance", error: error.message },
      { status: 500 }
    );
  }
}
