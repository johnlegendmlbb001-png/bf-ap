import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Order from "@/models/Order";
import SupportQuery from "@/models/SupportQuery";
import ApiKey from "@/models/ApiKey";
import jwt from "jsonwebtoken";

export const dynamic = "force-dynamic";

export async function GET(req) {
    try {
        await connectDB();

        /* ================= AUTH ================= */
        const auth = req.headers.get("authorization");
        if (!auth?.startsWith("Bearer "))
            return Response.json({ message: "Unauthorized" }, { status: 401 });

        const token = auth.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (decoded.userType !== "owner")
            return Response.json({ message: "Forbidden" }, { status: 403 });

        /* ================= PARSE PARAMS ================= */
        const url = new URL(req.url);
        const daysParam = url.searchParams.get("days") || "1";
        const fromParam = url.searchParams.get("from");
        const toParam = url.searchParams.get("to");
        const isAllTime = daysParam === "all" || daysParam === "0";
        const days = parseInt(daysParam, 10);
        
        // Calculate date filter
        const dateMatch = {};
        if (fromParam || toParam) {
            if (fromParam) {
                const fromDate = new Date(fromParam);
                fromDate.setHours(0, 0, 0, 0);
                dateMatch.$gte = fromDate;
            }
            if (toParam) {
                const toDate = new Date(toParam);
                toDate.setHours(23, 59, 59, 999);
                dateMatch.$lte = toDate;
            }
        } else if (isAllTime) {
            dateMatch.$gte = new Date(0); // All time
        } else {
            const sDate = new Date();
            sDate.setDate(sDate.getDate() - (isNaN(days) ? 1 : days));
            sDate.setHours(0, 0, 0, 0);
            dateMatch.$gte = sDate;
        }

        const successStatuses = ["success", "SUCCESS", "completed", "COMPLETED"];

        /* ================= FETCH AGGREGATIONS ================= */
        const [
            walletStats,
            totalSalesAggregation,
            topCustomers,
            topProducts,
            totalUsersCount,
            totalOrdersCount,
            newUsersCount,
            activeUsersCount,
            totalQueriesCount,
            pendingQueriesCount,
            apiUsersCount,
            peakHourAgg,
            paymentMethodsAgg,
            gameBreakdownAgg
        ] = await Promise.all([
            // 1. Total User Wallet Balance (Current snapshot, ignores date)
            User.aggregate([
                { $match: { wallet: { $gt: 0 } } },
                { $group: { _id: null, totalBalance: { $sum: "$wallet" }, activeWalletsCount: { $sum: 1 } } }
            ]),

            // 2. Total Sell Revenue in timeframe grouped by status
            Order.aggregate([
                { 
                    $match: { 
                        createdAt: dateMatch
                    } 
                },
                { 
                    $group: { 
                        _id: { $toLower: "$paymentStatus" }, 
                        totalRevenue: { $sum: "$price" }, 
                        orderCount: { $sum: 1 } 
                    } 
                }
            ]),

            // 3. Top Customers in timeframe
            Order.aggregate([
                { 
                    $match: { 
                        paymentStatus: { $in: successStatuses },
                        createdAt: dateMatch
                    } 
                },
                { 
                    $group: { 
                        _id: "$email", // Group by email
                        userId: { $first: "$userId" },
                        totalSpent: { $sum: "$price" },
                        ordersCount: { $sum: 1 }
                    } 
                },
                { $sort: { totalSpent: -1 } },
                { $limit: 10 }
            ]),

            // 4. Top Selling Products in timeframe
            Order.aggregate([
                { 
                    $match: { 
                        paymentStatus: { $in: successStatuses },
                        createdAt: dateMatch
                    } 
                },
                { 
                    $group: { 
                        _id: { gameSlug: "$gameSlug", itemName: "$itemName" },
                        totalRevenue: { $sum: "$price" },
                        unitsSold: { $sum: 1 }
                    } 
                },
                { $sort: { unitsSold: -1 } },
                { $limit: 6 },
                { 
                    $project: {
                        _id: 0,
                        gameSlug: "$_id.gameSlug",
                        itemName: "$_id.itemName",
                        totalRevenue: 1,
                        unitsSold: 1
                    }
                }
            ]),
            
            // 5. Total Users Count
            User.countDocuments({}),

            // 6. Total Orders Count (All Time)
            Order.countDocuments({}),

            // 7. New Users Count in timeframe
            User.countDocuments({ createdAt: dateMatch }),

            // 8. Active Users Count in timeframe
            User.countDocuments({ lastLogin: dateMatch }),

            // 9. Total Queries in timeframe
            SupportQuery.countDocuments({ createdAt: dateMatch }),

            // 10. Pending Queries in timeframe
            SupportQuery.countDocuments({ 
                createdAt: dateMatch, 
                status: { $in: ["open", "in_progress"] } 
            }),
            
            // 11. API Key Users
            ApiKey.distinct("userId").then(users => users.length),

            // 12. Full 24-Hour Peak Traffic Aggregation (IST +05:30)
            Order.aggregate([
                { 
                    $match: { 
                        paymentStatus: { $in: successStatuses },
                        createdAt: dateMatch
                    } 
                },
                { 
                    $group: { 
                        _id: { $hour: { date: "$createdAt", timezone: "+05:30" } },
                        orders: { $sum: 1 },
                        revenue: { $sum: "$price" }
                    } 
                },
                { $sort: { "_id": 1 } }
            ]),

            // 13. Payment Methods Breakdown
            Order.aggregate([
                {
                    $match: {
                        paymentStatus: { $in: successStatuses },
                        createdAt: dateMatch
                    }
                },
                {
                    $group: {
                        _id: { $ifNull: ["$paymentMethod", "WALLET"] },
                        totalRevenue: { $sum: "$price" },
                        count: { $sum: 1 }
                    }
                },
                { $sort: { totalRevenue: -1 } },
                { $limit: 5 }
            ]),

            // 14. Game / Brand Breakdown
            Order.aggregate([
                {
                    $match: {
                        paymentStatus: { $in: successStatuses },
                        createdAt: dateMatch
                    }
                },
                {
                    $group: {
                        _id: "$gameSlug",
                        totalRevenue: { $sum: "$price" },
                        ordersCount: { $sum: 1 }
                    }
                },
                { $sort: { totalRevenue: -1 } },
                { $limit: 6 }
            ])
        ]);

        const hourlyMap = {};
        if (Array.isArray(peakHourAgg)) {
            for (const h of peakHourAgg) {
                hourlyMap[h._id] = { orders: h.orders, revenue: h.revenue };
            }
        }

        const hourlyTraffic = [];
        let peakHour = 0;
        let peakOrders = 0;
        let peakRevenue = 0;

        for (let i = 0; i < 24; i++) {
            const hourLabel = `${String(i).padStart(2, "0")}:00`;
            const orders = hourlyMap[i]?.orders || 0;
            const revenue = hourlyMap[i]?.revenue || 0;
            
            if (orders > peakOrders) {
                peakOrders = orders;
                peakHour = i;
                peakRevenue = revenue;
            }

            hourlyTraffic.push({
                hour: hourLabel,
                hourNum: i,
                orders,
                revenue
            });
        }

        const nextHour = (peakHour + 1) % 24;
        const peakHourInfo = {
            peakHour,
            orders: peakOrders,
            revenue: peakRevenue,
            peakHourLabel: peakOrders > 0 
                ? `${String(peakHour).padStart(2, "0")}:00 - ${String(nextHour).padStart(2, "0")}:00 (${peakOrders} orders)`
                : null
        };

        const successRev = totalSalesAggregation.find(x => ["success", "completed"].includes(x._id))?.totalRevenue || 0;
        const successOrd = totalSalesAggregation.find(x => ["success", "completed"].includes(x._id))?.orderCount || 0;
        const failedOrd  = totalSalesAggregation.find(x => ["failed"].includes(x._id))?.orderCount || 0;
        const pendingOrd = totalSalesAggregation.find(x => ["pending"].includes(x._id))?.orderCount || 0;
        const refundOrd  = totalSalesAggregation.find(x => ["refund"].includes(x._id))?.orderCount || 0;
        const overallOrders = totalSalesAggregation.reduce((acc, x) => acc + (x.orderCount || 0), 0);
        const overallRevenue = totalSalesAggregation.reduce((acc, x) => acc + (x.totalRevenue || 0), 0);
        const aov = successOrd > 0 ? (successRev / successOrd) : 0;
        const successRate = overallOrders > 0 ? Math.round((successOrd / overallOrders) * 100) : 100;
        const totalUnitsSold = topProducts.reduce((acc, p) => acc + (p.unitsSold || 0), 0);

        const enhancedTopProducts = topProducts.map((p, idx) => ({
            ...p,
            rank: idx + 1,
            sharePct: totalUnitsSold > 0 ? Math.round((p.unitsSold / totalUnitsSold) * 100) : 0
        }));

        /* ================= FORMAT RESPONSE ================= */
        return Response.json({
            success: true,
            data: {
                totalWalletBalance: walletStats[0]?.totalBalance || 0,
                activeWalletsCount: walletStats[0]?.activeWalletsCount || 0,
                totalUsers: totalUsersCount || 0,
                newUsers: newUsersCount || 0,
                activeUsers: activeUsersCount || 0,
                apiUsers: apiUsersCount || 0,
                totalQueries: totalQueriesCount || 0,
                pendingQueries: pendingQueriesCount || 0,
                totalTransactions: totalOrdersCount || 0,
                walletTotalUsers: walletStats[0]?.totalBalance || 0,
                
                // Aggregated stats from totalSalesAggregation
                totalRevenue: successRev,
                totalOrders: successOrd,
                failedOrders: failedOrd,
                pendingOrders: pendingOrd,
                successRate: successRate,
                aov: aov,
                
                peakHour: peakHourInfo,
                peakHourInfo: peakHourInfo,
                hourlyTraffic: hourlyTraffic,

                refundRevenue: totalSalesAggregation.find(x => x._id === "refund")?.totalRevenue || 0,
                refundOrders: refundOrd,
                
                overallRevenue,
                overallOrders,

                paymentMethods: (paymentMethodsAgg || []).map(m => ({
                    method: m._id || "WALLET",
                    revenue: m.totalRevenue || 0,
                    count: m.count || 0
                })),

                topGames: (gameBreakdownAgg || []).map(g => ({
                    gameSlug: g._id || "Unknown",
                    revenue: g.totalRevenue || 0,
                    ordersCount: g.ordersCount || 0
                })),

                topCustomers: topCustomers.map(c => ({
                    email: c._id || c.userId || "Unknown",
                    totalSpent: c.totalSpent,
                    ordersCount: c.ordersCount
                })),
                topProducts: enhancedTopProducts,
                highestSoldItem: enhancedTopProducts[0] || null
            },
        });
    } catch (err) {
        console.error("Dashboard Stats fetch failed", err);
        return Response.json(
            { success: false, message: "Server error" },
            { status: 500 }
        );
    }
}
