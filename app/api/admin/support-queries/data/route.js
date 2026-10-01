import { connectDB } from "@/lib/mongodb";
import SupportQuery from "@/models/SupportQuery";
import jwt from "jsonwebtoken";
import { escapeRegex } from "@/utils/regex";

/* ================= AUTH (ADMIN ONLY) ================= */
function verifyAdmin(req) {
    const auth = req.headers.get("authorization");
    if (!auth?.startsWith("Bearer ")) {
        throw { status: 401, message: "Unauthorized" };
    }

    const token = auth.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.userType !== "admin" && decoded.userType !== "owner") {
        throw { status: 403, message: "Forbidden" };
    }

    return decoded;
}

/* ================= GET QUERIES DATA ================= */
export async function GET(req) {
    try {
        await connectDB();
        verifyAdmin(req);

        const { searchParams } = new URL(req.url);

        const page = parseInt(searchParams.get("page")) || 1;
        const limit = parseInt(searchParams.get("limit")) || 10;
        const search = searchParams.get("search");

        const query = {};

        // -------- SEARCH (optional) --------
        if (search) {
            const safeSearch = escapeRegex(search);
            query.$or = [
                { email: { $regex: safeSearch, $options: "i" } },
                { phone: { $regex: safeSearch, $options: "i" } },
                { message: { $regex: safeSearch, $options: "i" } },
                { type: { $regex: safeSearch, $options: "i" } },
            ];
        }

        const [data, total] = await Promise.all([
            SupportQuery.find(query)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),
            SupportQuery.countDocuments(query),
        ]);

        return Response.json({
            success: true,
            data,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (err) {
        return Response.json(
            { success: false, message: err.message || "Server error" },
            { status: err.status || 500 }
        );
    }
}
