import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import WalletTransaction from "@/models/WalletTransaction";
import Order from "@/models/Order";
import User from "@/models/User";
import jwt from "jsonwebtoken";

export async function GET(req) {
    try {
        await connectDB();

        /* ================= AUTH ================= */
        const auth = req.headers.get("authorization");
        if (!auth?.startsWith("Bearer ")) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        let decoded;
        try {
            const token = auth.split(" ")[1];
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (err) {
            return NextResponse.json({ message: "Invalid token" }, { status: 401 });
        }

        const { userId: decodedUserId } = decoded;

        // Fetch user data to cross-reference transactions and orders accurately
        const user = await User.findById(decodedUserId).select("userId email _id").lean();
        if (!user) {
            return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
        }

        /* ================= PARAMS ================= */
        const { searchParams } = new URL(req.url);
        const range = searchParams.get("range") || "1d"; // "1d", "7d", "30d", "90d"
        const fromDate = searchParams.get("from");
        const toDate = searchParams.get("to");
        const game = searchParams.get("game"); // filter by gameSlug if provided

        let chartData = [];
        let totalCredit = 0;
        let totalDebit = 0;
        const lastUpdated = new Date().toISOString();

        let start;
        let end;

        if (fromDate && toDate) {
            // CUSTOM DATE RANGE (Explicit IST boundaries +05:30)
            start = new Date(`${fromDate}T00:00:00+05:30`);
            end = new Date(`${toDate}T23:59:59.999+05:30`);

            // Limit custom queries to 180 days (6 months)
            const diffDays = Math.ceil(Math.abs(end - start) / (1000 * 60 * 60 * 24));
            if (diffDays > 180) {
                return NextResponse.json({ success: false, message: "Date range exceeds 6 months maximum" }, { status: 400 });
            }
        } else {
            // PRESET RANGE (Exact IST Calendar boundaries)
            let days = 1;
            if (range === "7d") days = 7;
            if (range === "30d") days = 30;
            if (range === "90d") days = 90;

            const now = new Date();
            const istDateStr = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(now);
            const todayStartIST = new Date(`${istDateStr}T00:00:00+05:30`);

            if (range === "1d") {
                start = todayStartIST;
                end = now;
            } else {
                start = new Date(todayStartIST.getTime() - (days - 1) * 24 * 60 * 60 * 1000);
                end = now;
            }
        }

        /* ================= USER QUERY MATCHERS ================= */
        // Orders can be linked via userId, user._id, or email
        const userConditions = [];
        if (user.userId) userConditions.push({ userId: user.userId });
        if (user.email) userConditions.push({ email: user.email });
        if (user._id) userConditions.push({ userId: String(user._id) });
        const baseUserMatch = userConditions.length > 1 ? { $or: userConditions } : (userConditions[0] || { userId: user.userId });

        // Wallet transactions can be linked via userId or userObjectId
        const walletUserConditions = [];
        if (user.userId) walletUserConditions.push({ userId: user.userId });
        if (user._id) walletUserConditions.push({ userObjectId: user._id });
        const baseWalletUserMatch = walletUserConditions.length > 1 ? { $or: walletUserConditions } : (walletUserConditions[0] || { userId: user.userId });

        /* ================= WALLET MATCH CRITERIA ================= */
        const walletMatch = {
            ...baseWalletUserMatch,
            status: "success",
            createdAt: { $gte: start, $lte: end }
        };

        // If a specific game is filtered, filter wallet debits by orders for that game
        if (game && game !== "all") {
            const gameOrders = await Order.find({
                ...baseUserMatch,
                gameSlug: game,
                createdAt: { $gte: start, $lte: end }
            }).select("orderId").lean();

            const orderIds = gameOrders.map(o => o.orderId);
            walletMatch.referenceId = { $in: orderIds };
        }

        /* ================= 1. ACTIVITY CHART AGGREGATION ================= */
        if (!fromDate && range === "1d") {
            // For "Today", provide 24-hour breakdown for granular timeline insight
            const hourlyTxns = await WalletTransaction.aggregate([
                { $match: walletMatch },
                {
                    $group: {
                        _id: { $hour: { date: "$createdAt", timezone: "+05:30" } },
                        credit: { $sum: { $cond: [{ $eq: ["$type", "credit"] }, "$amount", 0] } },
                        debit: { $sum: { $cond: [{ $eq: ["$type", "debit"] }, "$amount", 0] } }
                    }
                },
                { $sort: { "_id": 1 } }
            ]);

            const hourMap = {};
            for (const h of hourlyTxns) {
                hourMap[h._id] = h;
                totalCredit += h.credit;
                totalDebit += h.debit;
            }

            for (let i = 0; i < 24; i++) {
                const label = `${String(i).padStart(2, "0")}:00`;
                chartData.push({
                    date: label,
                    credit: hourMap[i]?.credit || 0,
                    debit: hourMap[i]?.debit || 0
                });
            }
        } else {
            // Multi-day aggregation (grouped by IST date)
            const txns = await WalletTransaction.aggregate([
                { $match: walletMatch },
                {
                    $group: {
                        _id: {
                            $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "+05:30" }
                        },
                        credit: { $sum: { $cond: [{ $eq: ["$type", "credit"] }, "$amount", 0] } },
                        debit: { $sum: { $cond: [{ $eq: ["$type", "debit"] }, "$amount", 0] } }
                    }
                },
                { $sort: { "_id": 1 } }
            ]);

            const dateMap = {};
            for (const day of txns) {
                dateMap[day._id] = day;
                totalCredit += day.credit;
                totalDebit += day.debit;
            }

            // Build continuous daily sequence in IST
            const dayCursor = new Date(start);
            const endDateStr = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(end);

            while (true) {
                const dStr = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(dayCursor);
                const dayRecord = dateMap[dStr] || { credit: 0, debit: 0 };
                chartData.push({
                    date: dStr,
                    credit: dayRecord.credit || 0,
                    debit: dayRecord.debit || 0
                });
                if (dStr >= endDateStr) break;
                dayCursor.setTime(dayCursor.getTime() + 24 * 60 * 60 * 1000);
            }
        }

        /* ================= 2. ORDER AGGREGATIONS ================= */
        const baseOrderMatch = {
            ...baseUserMatch,
            status: { $in: ["success", "SUCCESS"] },
            createdAt: { $gte: start, $lte: end }
        };

        const orderMatch = { ...baseOrderMatch };
        if (game && game !== "all") {
            orderMatch.gameSlug = game;
        }

        // Summary of orders & spend
        const orderSummary = await Order.aggregate([
            { $match: orderMatch },
            {
                $group: {
                    _id: null,
                    totalOrders: { $sum: 1 },
                    totalSpend: { $sum: "$price" }
                }
            }
        ]);

        const totalOrders = orderSummary[0]?.totalOrders || 0;
        const totalOrderSpend = orderSummary[0]?.totalSpend || 0;

        // User's Top Purchased Items
        const topSoldItems = await Order.aggregate([
            { $match: orderMatch },
            {
                $group: {
                    _id: { item: "$itemName", game: "$gameSlug" },
                    count: { $sum: 1 },
                    revenue: { $sum: "$price" }
                }
            },
            { $sort: { count: -1 } },
            { $limit: 8 }
        ]);

        const topItems = topSoldItems.map(item => ({
            name: item._id.item || "Unknown Item",
            game: item._id.game || "Unknown Game",
            sold: item.count,
            revenue: item.revenue || 0,
            sharePct: totalOrders > 0 ? Math.round((item.count / totalOrders) * 100) : 0
        }));

        // Hourly 24-Hour Peak Traffic Aggregation (IST +05:30)
        const hourlyTrafficAgg = await Order.aggregate([
            { $match: orderMatch },
            {
                $group: {
                    _id: { $hour: { date: "$createdAt", timezone: "+05:30" } },
                    orders: { $sum: 1 },
                    revenue: { $sum: "$price" }
                }
            },
            { $sort: { "_id": 1 } }
        ]);

        const hourlyMap = {};
        for (const h of hourlyTrafficAgg) {
            hourlyMap[h._id] = { orders: h.orders, revenue: h.revenue };
        }

        const hourlyTraffic = [];
        let peakHour = 0;
        let peakOrders = 0;

        for (let i = 0; i < 24; i++) {
            const hourLabel = `${String(i).padStart(2, "0")}:00`;
            const orders = hourlyMap[i]?.orders || 0;
            const revenue = hourlyMap[i]?.revenue || 0;

            if (orders > peakOrders) {
                peakOrders = orders;
                peakHour = i;
            }

            hourlyTraffic.push({
                hour: hourLabel,
                hourNum: i,
                orders,
                revenue
            });
        }

        // Spend Distribution by Game (across all user orders in the period)
        const spendByGameAgg = await Order.aggregate([
            { $match: baseOrderMatch },
            {
                $group: {
                    _id: "$gameSlug",
                    spend: { $sum: "$price" }
                }
            },
            { $sort: { spend: -1 } }
        ]);

        const spendByGame = spendByGameAgg.map(item => ({
            name: item._id || "Unknown",
            value: item.spend
        }));

        return NextResponse.json({
            success: true,
            totalCredit,
            totalDebit,
            totalOrders,
            totalOrderSpend,
            chartData,
            topItems,
            spendByGame,
            hourlyTraffic,
            peakHourInfo: {
                peakHour,
                peakHourLabel: `${String(peakHour).padStart(2, "0")}:00 - ${String((peakHour + 1) % 24).padStart(2, "0")}:00`,
                peakOrders,
                orders: peakOrders
            },
            lastUpdated
        });

    } catch (error) {
        console.error("Analytics Error:", error);
        return NextResponse.json(
            { success: false, message: "Server error fetching analytics", error: error.message },
            { status: 500 }
        );
    }
}
