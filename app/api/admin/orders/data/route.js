import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";
import jwt from "jsonwebtoken";
import { escapeRegex } from "@/utils/regex";

function verifyOwner(req) {
    const auth = req.headers.get("authorization");
    if (!auth?.startsWith("Bearer ")) {
        throw { status: 401, message: "Unauthorized" };
    }

    const token = auth.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.userType !== "owner") {
        throw { status: 403, message: "Forbidden" };
    }

    return decoded;
}

export async function GET(req) {
    try {
        await connectDB();
        verifyOwner(req);

        const { searchParams } = new URL(req.url);
        const page = Math.max(parseInt(searchParams.get("page") || "1"), 1);
        const limit = Math.min(parseInt(searchParams.get("limit") || "10"), 100);
        const search = searchParams.get("search")?.trim();
        const status = searchParams.get("status");
        const gameSlug = searchParams.get("gameSlug");
        const from = searchParams.get("from");
        const to = searchParams.get("to");
        const skip = (page - 1) * limit;

        let filter = {};

        if (search) {
            const safeSearch = escapeRegex(search);
            filter.$or = [
                { orderId: { $regex: safeSearch, $options: "i" } },
                { gameSlug: { $regex: safeSearch, $options: "i" } },
                { itemName: { $regex: safeSearch, $options: "i" } },
                { playerId: { $regex: safeSearch, $options: "i" } },
                { email: { $regex: safeSearch, $options: "i" } },
                { paymentMethod: { $regex: safeSearch, $options: "i" } },
            ];
        }

        if (status) filter.status = status;
        if (gameSlug) filter.gameSlug = gameSlug;

        if (from || to) {
            filter.createdAt = {};
            if (from) filter.createdAt.$gte = new Date(from);
            if (to) {
                const toDate = new Date(to);
                if (!to.includes("T")) {
                    toDate.setHours(23, 59, 59, 999);
                }
                filter.createdAt.$lte = toDate;
            }
        }

        const [orders, statsAgg] = await Promise.all([
            Order.find(filter)
                .select("_id orderId gameSlug itemName playerId zoneId playerName price email phone paymentMethod status paymentStatus topupStatus createdAt")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Order.aggregate([
                { $match: filter },
                {
                    $group: {
                        _id: null,
                        count: { $sum: 1 },
                        totalValue: { $sum: { $ifNull: ["$price", 0] } },
                    }
                }
            ]),
        ]);

        const total = statsAgg?.[0]?.count || 0;
        const totalValue = statsAgg?.[0]?.totalValue || 0;

        return Response.json({
            success: true,
            data: orders,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
            summary: {
                count: total,
                value: totalValue,
            },
            totalValue,
        });

    } catch (err) {
        return Response.json(
            { success: false, message: err.message || "Server error" },
            { status: err.status || 500 }
        );
    }
}
