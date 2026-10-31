import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { getAppSettings } from "@/lib/settings";
import { connectDB } from "@/lib/mongodb";
import { getCachedPricingConfig } from "@/lib/pricingUtils";
import Order from "@/models/Order";
import User from "@/models/User";
import PricingConfig from "@/models/PricingConfig";
import AppSettings from "@/models/AppSettings";
import crypto from "crypto";
import { hasNoSqlInjection, isSafeString } from "@/lib/mongoSanitize";
import { GAME_API_ENDPOINTS, GATEWAY_API_ENDPOINTS } from "@/config/api";

/* =====================================================
   TYPES
===================================================== */

type MembershipConfig = {
  items: Record<string, number>;
};

type OTTConfig = Record<string, number>;

/* =====================================================
   STATIC PRICING (SERVER TRUSTED)
===================================================== */

const MEMBERSHIPS: Record<string, MembershipConfig> = {
  "silver-membership": {
    items: {
      "silver-1m": 29,
      "silver-3m": 100,
      "silver-6m": 150,
      "silver-12m": 300,
    },
  },
  "reseller-membership": {
    items: {
      "reseller-1m": 29,
      "reseller-3m": 100,
      "reseller-6m": 150,
      "reseller-12m": 300,
    },
  },
};

const OTTS: Record<string, OTTConfig> = {
  "youtube-premium": {
    "yt-1m": 25,
  },
  netflix: {
    "nf-1m": 110,
  },
  spotify: {
    "spot-1m": 30,
  },
};

const MANUAL_GAMES: Record<string, MembershipConfig> = {
  "starlight-card-manual": {
    items: {
      "starlight-normal": 230,
      "starlight-premium": 500,
    },
  },
};

/* =====================================================
   PRICE RESOLVER
===================================================== */

async function resolvePrice(
  gameSlug: string,
  itemSlug: string,
  userType: string
): Promise<number> {
  // MEMBERSHIPS
  if (MEMBERSHIPS[gameSlug]) {
    const price = MEMBERSHIPS[gameSlug].items[itemSlug];
    if (!price) throw new Error("Invalid membership item");
    return price;
  }

  // OTTS
  if (OTTS[gameSlug]) {
    const price = OTTS[gameSlug][itemSlug];
    if (!price) throw new Error("Invalid OTT item");
    return price;
  }

  // MANUAL GAMES
  if (MANUAL_GAMES[gameSlug]) {
    const price = MANUAL_GAMES[gameSlug].items[itemSlug];
    if (!price) throw new Error("Invalid manual game item");
    return price;
  }

  // GAMES
  const resp = await fetch(
    GAME_API_ENDPOINTS.GAME_DETAILS(gameSlug),
    {
      headers: {
        "x-api-key": process.env.API_SECRET_KEY!,
      },
    }
  );

  const data = await resp.json();
  if (!data?.data?.itemId) throw new Error("Game not found");

  let baseItem = data.data.itemId.find(
    (i: any) => i.itemSlug === itemSlug
  );

  if (!baseItem) throw new Error("Invalid game item");

  let price = Number(baseItem.sellingPrice);

  if (userType !== "owner") {
    await connectDB();
    const pricingConfig: any = await getCachedPricingConfig(userType);

    if (pricingConfig) {
      const fixed = pricingConfig.overrides?.find(
        (o: any) =>
          o.gameSlug === gameSlug && o.itemSlug === itemSlug
      );

      if (fixed?.fixedPrice != null && fixed.useOverride) {
        return Number(fixed.fixedPrice);
      } else if (pricingConfig.slabs?.length) {
        const slab = pricingConfig.slabs.find(
          (s: any) => price >= s.min && price < s.max
        );
        if (slab) price = price * (1 + slab.percent / 100);
      }
    }
  }

  return Math.ceil(price);
}

/* =====================================================
   CREATE ORDER API
===================================================== */

export async function POST(req: Request) {
  try {
    await connectDB();

    /* ---------- AUTH (JWT) ---------- */
    const authHeader = req.headers.get("authorization");

    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    let decoded: any;
    try {
      decoded = jwt.verify(
        authHeader.split(" ")[1],
        process.env.JWT_SECRET!
      );
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid token" },
        { status: 401 }
      );
    }

    const userId = decoded.userId || null;
    const userType = decoded.userType || "user";

    const settings = await getAppSettings();
    if (settings && settings.websiteOrdersEnabled === false) {
      return NextResponse.json({
        success: false,
        message: "Website orders are temporarily disabled. Please try again later.",
      }, { status: 503 });
    }

    if (settings && settings.memberOnlyOrdersEnabled && userType === "user") {
      return NextResponse.json({
        success: false,
        message: "Website orders are currently restricted",
      }, { status: 403 });
    }

    /* ---------- BODY ---------- */
    const body = await req.json();

    if (hasNoSqlInjection(body)) {
      return NextResponse.json({
        success: false,
        message: "Invalid characters or payload format",
      }, { status: 400 });
    }

    const {
      gameSlug,
      itemSlug,
      itemName,
      playerName,
      playerId,
      zoneId,
      paymentMethod,
      email,
      phone,
      currency = "INR",
    } = body;

    if (
      !isSafeString(gameSlug) ||
      !isSafeString(itemSlug) ||
      !isSafeString(playerId) ||
      !isSafeString(zoneId) ||
      !isSafeString(paymentMethod)
    ) {
      return NextResponse.json({
        success: false,
        message: "Missing or invalid required fields",
      });
    }

    if (!isSafeString(email)) {
      return NextResponse.json({
        success: false,
        message: "Email is required for order confirmation",
      });
    }

    const cleanEmail = String(email).toLowerCase().trim();
    if (!cleanEmail.endsWith("@gmail.com")) {
      return NextResponse.json({
        success: false,
        message: "Only @gmail.com emails are allowed to place orders.",
      });
    }

    // 🔒 DISABLED ITEM & GAME CHECK
    let appSettingsDoc = null;
    try {
      appSettingsDoc = await AppSettings.findOne({}).lean();
    } catch {}
    const disabledItems: string[] = appSettingsDoc?.disabledItems || settings?.disabledItems || [];
    const disabledGames: string[] = appSettingsDoc?.disabledGames || settings?.disabledGames || [];
    const orderedKey = `${gameSlug}_${itemSlug}`;

    if (disabledGames.includes(gameSlug) || disabledItems.includes(orderedKey)) {
      return NextResponse.json({
        success: false,
        message: disabledGames.includes(gameSlug)
          ? "This game is currently out of stock. Orders cannot be placed."
          : "This item is currently out of stock. Orders cannot be placed.",
      }, { status: 400 });
    }

    // Allow UPI only for regular users and owners
    const isUpiAllowed = paymentMethod === "upi" && (userType === "user" || userType === "owner");

    if (paymentMethod !== "wallet" && !isUpiAllowed) {
      const ip = req.headers.get("x-forwarded-for") || "unknown";
      const Blocklist = require("@/models/Blocklist").default;
      if (ip !== "unknown") {
        await Blocklist.updateOne(
          { type: "ip", value: ip },
          { $setOnInsert: { type: "ip", value: ip, reason: "Auto-blocked: Invalid payment method bypass attempt" } },
          { upsert: true }
        );
      }
      return NextResponse.json({
        success: false,
        message: "Something went wrong with this transaction.",
      }, { status: 400 });
    }

    /* ---------- CHECK PENDING ORDERS LIMIT ---------- */
    const pendingOrdersCount = await Order.countDocuments({ userId, status: "pending" });
    if (pendingOrdersCount >= 3) {
      const ip = req.headers.get("x-forwarded-for") || "unknown";
      const Blocklist = require("@/models/Blocklist").default;
      if (ip !== "unknown") {
        await Blocklist.updateOne(
          { type: "ip", value: ip },
          { $setOnInsert: { type: "ip", value: ip, reason: "Auto-blocked: Spammed 3 or more pending orders" } },
          { upsert: true }
        );
      }
      if (email) {
        await Blocklist.updateOne(
          { type: "email", value: email.toLowerCase() },
          { $setOnInsert: { type: "email", value: email.toLowerCase(), reason: "Auto-blocked: Spammed 3 or more pending orders" } },
          { upsert: true }
        );
      }
      return NextResponse.json({
        success: false,
        message: "Something went wrong with this transaction.",
      }, { status: 400 });
    }

    /* ---------- CHECK BLOCKLIST ---------- */
    const Blocklist = require("@/models/Blocklist").default;
    const isBlocked = await Blocklist.findOne({
      type: "gameId",
      value: playerId
    });

    if (isBlocked) {
      return NextResponse.json({
        success: false,
        message: "Something went wrong with this transaction.",
      }, { status: 400 });
    }

    /* ---------- SERVER PRICE ---------- */
    const price = await resolvePrice(gameSlug, itemSlug, userType);

    // 🛡️ CRITICAL HARD CHECK: Prevent negative or zero prices
    if (!price || isNaN(price) || price <= 0) {
      const ip = req.headers.get("x-forwarded-for") || "unknown";
      const Blocklist = require("@/models/Blocklist").default;
      if (ip !== "unknown") {
        await Blocklist.updateOne(
          { type: "ip", value: ip },
          { $setOnInsert: { type: "ip", value: ip, reason: "Auto-blocked: Negative or zero price exploit attempt" } },
          { upsert: true }
        );
      }
      if (email) {
        await Blocklist.updateOne(
          { type: "email", value: email.toLowerCase() },
          { $setOnInsert: { type: "email", value: email.toLowerCase(), reason: "Auto-blocked: Negative or zero price exploit attempt" } },
          { upsert: true }
        );
      }
      return NextResponse.json({
        success: false,
        message: "Something went wrong with this transaction.",
      }, { status: 400 });
    }

    /* ---------- ORDER ID ---------- */
    const orderId =
      "TKMLBB" +
      Date.now().toString(36).toUpperCase() +
      crypto.randomBytes(6).toString("hex").toUpperCase();

    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    /* ---------- CREATE ORDER ---------- */
    const newOrder = await Order.create({
      orderId,
      userId,
      gameSlug,
      itemSlug,
      itemName,
      playerName,
      playerId,
      zoneId,
      paymentMethod,
      price,
      email: email || null,
      phone: phone || null,
      currency,
      status: "pending",
      paymentStatus: "pending",
      topupStatus: "pending",
      expiresAt,
    });

    /* ---------- WALLET PAYMENT ---------- */
    if (paymentMethod === "wallet") {
      // Find user - Try by MongoDB _id first, then by custom userId
      let user = await User.findById(userId);
      if (!user) {
        user = await User.findOne({ userId });
      }

      if (!user) {
        return NextResponse.json({
          success: false,
          message: `User not found for ID: ${userId}`,
        }, { status: 404 });
      }

      // Check wallet balance
      // 🔒 ATOMIC TRANSACTION: Prevent race conditions (Double Spend)
      // Use findOneAndUpdate with $inc to atomically check balance and deduct
      const updatedUser = await User.findOneAndUpdate(
        {
          _id: user._id,
          wallet: { $gte: price } // Condition: Wallet must be >= price
        },
        {
          $inc: {
            wallet: -price,
            order: 1
          }
        },
        { new: true } // Return the updated document
      );

      if (!updatedUser) {
        return NextResponse.json({
          success: false,
          message: "Insufficient wallet balance or transaction failed.",
        }, { status: 400 });
      }

      // 📝 LOG TRANSACTION (Debit)
      // Now we have a record of money leaving the wallet
      const WalletTransaction = require("@/models/WalletTransaction").default;
      await WalletTransaction.create({
        transactionId: `DEBIT${Date.now()}${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
        userId: user.userId,
        userObjectId: user._id,
        type: "debit",
        amount: price,
        balanceBefore: updatedUser.wallet + price, // Calculate roughly
        balanceAfter: updatedUser.wallet,
        description: `Purchase: ${itemName} (${gameSlug})`,
        status: "success",
        referenceId: orderId,
        performedBy: "user",
      });

      // Update order status
      newOrder.status = "pending";
      newOrder.paymentStatus = "success";
      newOrder.topupStatus = "pending"; // Must be pending so fulfillment system can lock and process it
      await newOrder.save();

      return NextResponse.json({
        success: true,
        orderId,
        paymentMethod: "wallet",
        walletPayment: true,
        newWalletBalance: updatedUser.wallet,
        message: "Order placed successfully using wallet balance",
      });
    }

    /* ---------- PAYMENT GATEWAY ---------- */
    const formData = new URLSearchParams();
    if (phone) formData.append("customer_mobile", phone);
    formData.append("user_token", process.env.XTRA_USER_TOKEN!);
    formData.append("amount", String(price));
    formData.append("order_id", orderId);
    console.log('orderId:', orderId);
    formData.append(
      "redirect_url",
      `${process.env.NEXT_PUBLIC_BASE_URLU}/payment/topup-complete`
    );

    const resp = await fetch(GATEWAY_API_ENDPOINTS.CREATE_ORDER, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formData.toString(),
    });

    const data = await resp.json();

    if (!data?.status) {
      return NextResponse.json({
        success: false,
        message: "Payment gateway error",
      });
    }

    newOrder.gatewayOrderId = data.result.orderId;
    await newOrder.save();

    return NextResponse.json({
      success: true,
      orderId,
      paymentUrl: data.result.payment_url,
    });
  } catch (err: any) {
    console.error("CREATE ORDER ERROR:", err);
    return NextResponse.json(
      { success: false, message: err.message },
      { status: 500 }
    );
  }
}
