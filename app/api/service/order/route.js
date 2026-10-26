import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";
import User from "@/models/User";
import ApiKey from "@/models/ApiKey";
import WalletTransaction from "@/models/WalletTransaction";
import AppSettings from "@/models/AppSettings";
import { validateApiKey } from "@/lib/apiKeyAuth";
import { ensureDailyReset } from "@/lib/apiKeyUtils";
import { calculateItemPrice } from "@/lib/pricingUtils";
import { getAppSettings } from "@/lib/settings";
import { placeSmileOrder, canFulfillWithSmile } from "@/lib/smileOne";
import { placeTopzyOrder, canFulfillWithTopzy } from "@/lib/topzy";
import { hasNoSqlInjection, isSafeString } from "@/lib/mongoSanitize";

export async function POST(req) {
    try {
        const body = await req.json();

        if (hasNoSqlInjection(body)) {
            return NextResponse.json({ success: false, status: "failed", message: "Invalid characters or payload format" }, { status: 400 });
        }

        const auth = await validateApiKey(req);
        if (!auth.success) {
            return NextResponse.json({ success: false, status: "failed", message: auth.message }, { status: 401 });
        }

        // 🛡️ API Spend Limit Calculation (Non-blocking)
        const keyDocRaw = await ApiKey.findById(auth.key.id).lean();
        const keyDoc = await ensureDailyReset(keyDocRaw);
        const usedToday = keyDoc?.usedToday || 0;
        const dailyLimit = keyDoc?.dailyLimit || 0;

        const settings = await getAppSettings();
        if (settings && settings.apiServiceEnabled === false) {
            return NextResponse.json({
                success: false,
                status: "failed",
                message: "API service is temporarily down for maintenance. No order was processed."
            }, { status: 503 });
        }

        const { gameSlug, itemSlug, playerId, zoneId, playerName } = body;

        if (!isSafeString(gameSlug) || !isSafeString(itemSlug) || !isSafeString(playerId)) {
            return NextResponse.json({ success: false, status: "failed", message: "Missing or invalid required fields (gameSlug, itemSlug, playerId)" }, { status: 400 });
        }

        // 🔒 DISABLED ITEM & GAME CHECK — block immediately before player checks or deductions
        await connectDB();
        let appSettingsDoc = null;
        try {
            appSettingsDoc = await AppSettings.findOne({}).lean();
        } catch (e) {
            console.error("AppSettings fetch error in service order:", e);
        }
        const disabledItems = appSettingsDoc?.disabledItems || settings?.disabledItems || [];
        const disabledGames = appSettingsDoc?.disabledGames || settings?.disabledGames || [];
        const itemKey = `${gameSlug}_${itemSlug}`;

        if (disabledGames.includes(gameSlug) || disabledItems.includes(itemKey)) {
            return NextResponse.json({
                success: false,
                status: "failed",
                message: disabledGames.includes(gameSlug)
                    ? "This game is currently out of stock. API orders are disabled."
                    : "This item is currently out of stock. API orders are disabled.",
            }, { status: 503 });
        }

        // ⚡ PLAYER VALIDATION CHECK (Dual check: namecheck + region check)
        const isMLBB = gameSlug.includes("mlbb") || gameSlug.includes("legends988") || gameSlug.includes("weeklymonthly-bundle");
        let isValidPlayer = false;
        let playerRegion = "Global";
        let fetchedPlayerName = "";

        try {
            // 1. Always check name for ALL games (Universal validator)
            const nameCheckResp = await fetch("https://game-off-ten.vercel.app/api/v1/check-region/namecheck", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-api-key": process.env.API_SECRET_KEY,
                },
                body: JSON.stringify({
                    productId: `${gameSlug}_${itemSlug}`,
                    playerId: String(playerId),
                    zoneId: String(zoneId || "NA"),
                }),
            });

            const nameData = await nameCheckResp.json();
            if ((nameData?.success === 200 || nameData?.success === true) && (nameData?.data?.username || nameData?.data?.name) && nameData?.data?.valid !== false) {
                playerRegion = nameData?.data?.region || "Global";
                fetchedPlayerName = nameData?.data?.username || nameData?.data?.name || "";
                isValidPlayer = true;
            }

            // 2. Special check for MLBB to verify region
            if (isMLBB) {
                const regionCheckResp = await fetch("https://game-off-ten.vercel.app/api/v1/check-region", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "x-api-key": process.env.API_SECRET_KEY,
                    },
                    body: JSON.stringify({ id: String(playerId), zone: String(zoneId || "") }),
                });

                const regionData = await regionCheckResp.json();
                if (regionData?.success === 200 && (regionData?.data?.username || regionData?.data?.region)) {
                    playerRegion = regionData.data.region || playerRegion;
                    if (!fetchedPlayerName) fetchedPlayerName = regionData.data.username || "";
                    isValidPlayer = true;
                }

                // ⚡ REGION RESTRICTION CHECK (Only for specific MLBB slugs)
                const restrictedSlugs = ["mobile-legends114", "mlbb-double332", "weeklymonthly-bundle646"];
                if (isValidPlayer && restrictedSlugs.includes(gameSlug)) {
                    const finalRegion = playerRegion.toUpperCase();
                    const restrictedRegions = ["INDO", "ID", "PH", "SG", "RU", "MY", "MM"];
                    if (restrictedRegions.includes(finalRegion)) {
                        return NextResponse.json({
                            success: false,
                            status: "failed",
                            message: `Orders from ${finalRegion} region are not allowed for this product.`
                        }, { status: 400 });
                    }
                }
            }

            // Optional: Block if validation failed for games where validation is considered mandatory
            // For now, if both fail and it's MLBB, we block. For other games, we might proceed 
            // but the user logic implies "Always check name".
            if (!isValidPlayer && isMLBB) {
                return NextResponse.json({
                    success: false,
                    status: "failed",
                    message: "Player identification failed. Please verify your Player ID and Zone ID."
                }, { status: 400 });
            }

        } catch (valErr) {
            console.error("Player validation failed during order:", valErr);
            // On catastrophic failure of validation services, we might still allow the order 
            // unless strictness is required. For MLBB, we usually want to be strict.
        }

        await connectDB();
        const user = await User.findById(auth.user.id).lean();

        const priceData = await calculateItemPrice(gameSlug, itemSlug, user.userType);
        if (!priceData) {
            return NextResponse.json({
                success: false,
                status: "failed",
                message: "Invalid game or item slug"
            }, { status: 404 });
        }

        const { price, itemName } = priceData;

        // 🛡️ CRITICAL HARD CHECK: Prevent negative or zero prices
        if (!price || isNaN(price) || price <= 0) {
            return NextResponse.json({
                success: false,
                status: "failed",
                message: "Invalid item price detected"
            }, { status: 400 });
        }

        // 🔒 DISABLED ITEM & GAME CHECK — block before any wallet deduction
        const disabledItems = settings.disabledItems || [];
        const disabledGames = settings.disabledGames || [];
        if (disabledGames.includes(gameSlug) || disabledItems.includes(`${gameSlug}_${itemSlug}`)) {
            return NextResponse.json({
                success: false,
                status: "failed",
                message: disabledGames.includes(gameSlug)
                    ? "This game is currently out of stock. Please try again later."
                    : "This item is currently out of service. Please try again later.",
            }, { status: 503 });
        }

        const orderId = `APIBB-2026-${Math.random().toString(36).substring(2, 11).toUpperCase().padStart(9, '0')}`;


        // ⚡ ATOMIC WALLET DEDUCTION
        const updatedUser = await User.findOneAndUpdate(
            { _id: auth.user.id, wallet: { $gte: price } },
            { $inc: { wallet: -price } },
            { new: true }
        );

        if (!updatedUser) {
            return NextResponse.json({
                success: false,
                status: "failed",
                message: `Insufficient wallet balance. Required: $${(price / (Number(process.env.NEXT_PUBLIC_USD_RATE) || 98)).toFixed(2)}`
            }, { status: 403 });
        }

        // 🛡️ Record Wallet Transaction (Debit)
        const txnId = `TXN${Date.now()}${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
        await WalletTransaction.create({
            transactionId: txnId,
            userId: user.userId,
            userObjectId: user._id,
            type: "debit",
            amount: price,
            balanceBefore: updatedUser.wallet + price,
            balanceAfter: updatedUser.wallet,
            description: `Order: ${itemName}`,
            status: "success",
            referenceId: orderId,
            performedBy: "user",
        });


        let newOrder;

        try {
            // 🛡️ Create Order Record
            newOrder = await Order.create({
                orderId,
                userId: updatedUser.userId,
                gameSlug,
                itemSlug,
                itemName,
                playerName: fetchedPlayerName || playerName || "",
                playerId,
                zoneId: zoneId || "",
                price,
                email: updatedUser.email,
                phone: updatedUser.phone || "",
                status: "pending",
                paymentStatus: "success",
                topupStatus: "pending",
                paymentMethod: "API_WALLET"
            });

            /* ========================================
               AUTO-EXECUTION (FULFILLMENT)
            ======================================== */
            console.log(`[Service API] Auto-executing Order: ${orderId}`);

            // 1. Mark as processing
            newOrder.topupStatus = "processing";
            await newOrder.save();

            // 2. Call external fulfillment service
            const settings = await getAppSettings();
            const provider = settings.mlbbWeeklyProvider;
            const useSmileOne = provider === "smileone";
            const useTopzy = provider === "topzy";

            // Check if SmileOne or Topzy has a registered mapping for this item
            let gameData;
            let isSuccess = false;

            if (useSmileOne && canFulfillWithSmile(gameSlug, itemSlug)) {
                const smileResp = await placeSmileOrder({
                    playerId: String(playerId),
                    zoneId: String(zoneId || ""),
                    gameSlug: gameSlug,
                    itemSlug: itemSlug,
                    orderId: orderId
                });
                gameData = smileResp.data;
                isSuccess = smileResp.success;
            } else if (useTopzy && canFulfillWithTopzy(gameSlug, itemSlug)) {
                const topzyResp = await placeTopzyOrder({
                    playerId: String(playerId),
                    zoneId: String(zoneId || ""),
                    gameSlug: gameSlug,
                    itemSlug: itemSlug,
                    orderId: orderId,
                    email: updatedUser.email,
                    mobile: updatedUser.phone
                });
                gameData = topzyResp.data;
                isSuccess = topzyResp.success;
            } else {
                const gameResp = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api-service/order`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "x-api-key": process.env.API_SECRET_KEY,
                    },
                    body: JSON.stringify({
                        playerId: String(playerId),
                        zoneId: String(zoneId || ""),
                        productId: `${gameSlug}_${itemSlug}`,
                        currency: "USD",
                    }),
                });

                gameData = await gameResp.json();
                isSuccess = gameResp.ok &&
                    (gameData?.success === true || gameData?.status === true || gameData?.result?.status === "SUCCESS");
            }

            // 3. Update Order based on response
            if (isSuccess) {
                newOrder.status = "success";
                newOrder.topupStatus = "success";

                // ⚡ Record usage (Calculate usage but do not validate/block)
                await ApiKey.findByIdAndUpdate(auth.key.id, { $inc: { usedToday: price } });
            } else {
                newOrder.status = "failed";
                newOrder.topupStatus = "failed";
                newOrder.paymentStatus = "failed"; // Money is being returned

                // ⚡ AUTOMATIC REFUND: Fulfillment failed
                const refundedUser = await User.findByIdAndUpdate(auth.user.id, { $inc: { wallet: price } }, { new: true });
                console.log(`[Service API] Order ${orderId} failed. Automatically refunded $${(price / (Number(process.env.NEXT_PUBLIC_USD_RATE) || 98)).toFixed(2)}.`);

                // 🛡️ Record Wallet Transaction (Refund)
                const refundTxId = `TXN${Date.now()}${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
                await WalletTransaction.create({
                    transactionId: refundTxId,
                    userId: user.userId,
                    userObjectId: user._id,
                    type: "credit",
                    amount: price,
                    balanceBefore: refundedUser.wallet - price,
                    balanceAfter: refundedUser.wallet,
                    description: `Refund (Order ${orderId} Failed)`,
                    status: "success",
                    referenceId: orderId,
                    performedBy: "system",
                });
            }

            newOrder.externalResponse = [gameData];
            await newOrder.save();

            const rate = Number(process.env.NEXT_PUBLIC_USD_RATE) || 98;

            if (isSuccess) {
                return NextResponse.json({
                    success: true,
                    status: "success",
                    message: "Order fulfilled successfully",
                    order: {
                        orderId: newOrder.orderId,
                        itemName,
                        price: Number((price / rate).toFixed(2)),
                        currency: "USD",
                        status: "success",
                        topupStatus: "success",
                    },
                    usage: {
                        usedToday: Number(((usedToday + price) / rate).toFixed(2)),
                        dailyLimit: Number((dailyLimit / rate).toFixed(2)),
                        remaining: Number((Math.max(0, dailyLimit - (usedToday + price)) / rate).toFixed(2)),
                        isLimitReached: (usedToday + price) >= dailyLimit
                    }
                });
            } else {
                return NextResponse.json({
                    success: false,
                    status: "failed",
                    message: "Order failed. Wallet balance has been preserved.",
                    order: {
                        orderId: newOrder.orderId,
                        itemName,
                        price: Number((price / rate).toFixed(2)),
                        currency: "USD",
                        status: "failed",
                        topupStatus: "failed",
                        description: gameData?.message || gameData?.data?.message || "Order could not be fulfilled",
                    }
                });
            }

        } catch (error) {
            console.error("Internal Order Processing Error:", error);

            // ⚡ EMERGENCY AUTOMATIC REFUND: Technical crash during processing
            const crashRefundUser = await User.findByIdAndUpdate(auth.user.id, { $inc: { wallet: price } }, { new: true });

            // 🛡️ Record Wallet Transaction (Emergency Refund)
            const crashRefundId = `TXN${Date.now()}${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
            await WalletTransaction.create({
                transactionId: crashRefundId,
                userId: user.userId,
                userObjectId: user._id,
                type: "credit",
                amount: price,
                balanceBefore: crashRefundUser.wallet - price,
                balanceAfter: crashRefundUser.wallet,
                description: `Emergency Refund (Error: ${orderId})`,
                status: "success",
                referenceId: orderId,
                performedBy: "system",
            });

            if (newOrder) {
                newOrder.status = "failed";
                newOrder.topupStatus = "failed";
                newOrder.paymentStatus = "failed";
                newOrder.externalResponse = [{ error: error.message || "Unknown error during fulfillment" }];
                await newOrder.save();
            }

            return NextResponse.json({
                success: false,
                status: "failed",
                message: "A technical error occurred. Your wallet balance has been automatically restored.",
                error: error.message
            }, { status: 500 });
        }

    } catch (outerError) {
        console.error("Critical API Error:", outerError);
        return NextResponse.json({
            success: false,
            status: "failed",
            message: "Internal Server Error"
        }, { status: 500 });
    }
}
