import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";
import jwt from "jsonwebtoken";
import { escapeRegex } from "@/utils/regex";

export async function GET(req) {
    try {
        await connectDB();

        /* ================= AUTH ================= */
        const auth = req.headers.get("authorization");
        if (!auth?.startsWith("Bearer ")) {
            return Response.json({ message: "Unauthorized" }, { status: 401 });
        }

        const token = auth.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (decoded.userType !== "owner") {
            return Response.json({ message: "Forbidden" }, { status: 403 });
        }

        /* ================= QUERY PARAMS ================= */
        const { searchParams } = new URL(req.url);

        const page = Math.max(parseInt(searchParams.get("page") || "1"), 1);
        const limit = Math.min(parseInt(searchParams.get("limit") || "10"), 100);
        const search = searchParams.get("search")?.trim();

        const skip = (page - 1) * limit;

        /* ================= BASE FILTER ================= */
        let filter = {
            paymentStatus: { $in: ["success", "completed", "paid"] },
        };

        /* ================= SEARCH FILTER ================= */
        if (search) {
            const safeSearch = escapeRegex(search);
            filter.$or = [
                { orderId: { $regex: safeSearch, $options: "i" } },
                { gameSlug: { $regex: safeSearch, $options: "i" } },
                { itemName: { $regex: safeSearch, $options: "i" } },
                { playerId: { $regex: safeSearch, $options: "i" } },
                { paymentMethod: { $regex: safeSearch, $options: "i" } },
                { email: { $regex: safeSearch, $options: "i" } },
            ];
        }

        /* ================= QUERY ================= */
        const [transactions, total] = await Promise.all([
            Order.find(filter)
                .select("_id orderId gameSlug itemName itemSlug playerId zoneId playerName price email phone paymentMethod status paymentStatus topupStatus createdAt")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Object.keys(filter).length === 0
                ? Order.estimatedDocumentCount()
                : Order.countDocuments(filter),
        ]);

        return Response.json({
            success: true,
            data: transactions,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (err) {
        console.error("Transaction Data API Error:", err);
        return Response.json(
            { success: false, message: "Server error" },
            { status: 500 }
        );
    }
}
