import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import jwt from "jsonwebtoken";
import { escapeRegex } from "@/utils/regex";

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

        /* ================= QUERY PARAMS ================= */
        const { searchParams } = new URL(req.url);

        const page = Math.max(parseInt(searchParams.get("page") || "1"), 1);
        const limit = Math.min(parseInt(searchParams.get("limit") || "10"), 10000);
        const search = searchParams.get("search")?.trim();
        const userType = searchParams.get("userType")?.trim() || searchParams.get("role")?.trim();
        const tag = searchParams.get("tag")?.trim();

        const from = searchParams.get("from");
        const to = searchParams.get("to");

        const skip = (page - 1) * limit;

        /* ================= SORTING ================= */
        const sortBy = searchParams.get("sortBy") || "lastLogin";
        const order = searchParams.get("order") === "asc" ? 1 : -1;

        const sortMap = {
            name: { name: order },
            joinDate: { createdAt: order },
            lastLogin: { lastLogin: order },
            totalOrders: { totalOrders: order }
        };

        const currentSort = sortMap[sortBy] || { lastLogin: -1 };

        /* ================= FILTER ================= */
        let filter = {};

        // 🔍 Text search
        if (search) {
            const safeSearch = escapeRegex(search);
            filter.$or = [
                { name: { $regex: safeSearch, $options: "i" } },
                { email: { $regex: safeSearch, $options: "i" } },
                { phone: { $regex: safeSearch, $options: "i" } },
                { userId: { $regex: safeSearch, $options: "i" } },
                { lastLoginIp: { $regex: safeSearch, $options: "i" } },
            ];
        }

        // 👤 Filter by role
        if (userType && userType !== 'all') {
            filter.userType = userType;
        }

        // 🏷️ Filter by tag
        if (tag) {
            filter.tags = tag;
        }

        // 📅 Filter by createdAt date range
        if (from || to) {
            filter.createdAt = {};
            if (from) filter.createdAt.$gte = new Date(from);
            if (to) filter.createdAt.$lte = new Date(to);
        }

        /* ================= PIPELINE OPTIMIZATION ================= */
        const orderLookupStage = {
            $lookup: {
                from: "orders",
                let: {
                    customId: "$userId",
                    objectIdStr: { $toString: "$_id" }
                },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $and: [
                                    {
                                        $or: [
                                            { $eq: ["$userId", "$$customId"] },
                                            { $eq: ["$userId", "$$objectIdStr"] }
                                        ]
                                    },
                                    { $in: ["$status", ["success", "SUCCESS"]] }
                                ]
                            }
                        }
                    },
                    { $count: "count" }
                ],
                as: "orderStats"
            }
        };

        const addFieldsStage = {
            $addFields: {
                tags: { $ifNull: ["$tags", ["new"]] },
                totalOrders: { $ifNull: [{ $arrayElemAt: ["$orderStats.count", 0] }, 0] }
            }
        };

        const projectStage = {
            $project: {
                password: 0,
                orderStats: 0
            }
        };

        // When sorting by totalOrders, the lookup must run before sorting.
        // Otherwise (default lastLogin, joinDate, name), slice first so $lookup only joins the 10 paginated users!
        const pipeline = sortBy === "totalOrders"
            ? [
                { $match: filter },
                orderLookupStage,
                addFieldsStage,
                { $sort: currentSort },
                { $skip: skip },
                { $limit: limit },
                projectStage
            ]
            : [
                { $match: filter },
                { $sort: currentSort },
                { $skip: skip },
                { $limit: limit },
                orderLookupStage,
                addFieldsStage,
                projectStage
            ];

        const [users, total] = await Promise.all([
            User.aggregate(pipeline),
            Object.keys(filter).length === 0
                ? User.estimatedDocumentCount()
                : User.countDocuments(filter),
        ]);

        /* ================= RESPONSE ================= */
        return Response.json({
            success: true,
            data: users,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (err) {
        console.error(err);
        return Response.json(
            { success: false, message: "Server error" },
            { status: 500 }
        );
    }
}
