import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";
import User from "@/models/User";
import jwt from "jsonwebtoken";
import { escapeRegex } from "@/utils/regex";

export async function POST(req) {
  try {
    await connectDB();

    /* ================= AUTH ================= */
    const authHeader = req.headers.get("authorization");

    if (!authHeader?.startsWith("Bearer ")) {
      return Response.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const token = authHeader.split(" ")[1];

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return Response.json(
        { success: false, message: "Invalid or expired token" },
        { status: 401 }
      );
    }

    /* ================= USER ================= */
    const user = await User.findById(decoded.userId).lean();

    if (!user || !user.email) {
      return Response.json(
        { success: false, message: "User email not found" },
        { status: 404 }
      );
    }

    /* ================= BODY PARAMS ================= */
    const body = await req.json().catch(() => ({}));

    const page = Math.max(1, Number(body.page) || 1);
    const limit = Math.max(1, Number(body.limit) || 10);
    const search = body.search?.trim();
    const status = body.status?.trim();
    const paymentMethod = body.paymentMethod?.trim();
    const dateRange = body.dateRange?.trim();
    const sortBy = body.sortBy?.trim() || "newest";

    const skip = (page - 1) * limit;

    /* ================= FILTERS ================= */
    let finalFilter = { 
      $and: [{ email: user.email }] 
    };

    if (status && status !== "all") {
      finalFilter.$and.push({ status: status });
    }

    if (paymentMethod && paymentMethod !== "all") {
      finalFilter.$and.push({ paymentMethod: { $regex: new RegExp(`^${escapeRegex(paymentMethod)}$`, "i") } });
    }

    if (dateRange && dateRange !== "all") {
      const now = new Date();
      if (dateRange === "today") {
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        finalFilter.$and.push({ createdAt: { $gte: startOfDay } });
      } else if (dateRange === "7d") {
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        finalFilter.$and.push({ createdAt: { $gte: sevenDaysAgo } });
      } else if (dateRange === "30d") {
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        finalFilter.$and.push({ createdAt: { $gte: thirtyDaysAgo } });
      }
    }

    if (search) {
      const safeSearch = escapeRegex(search);
      finalFilter.$and.push({
        $or: [
          { orderId: { $regex: safeSearch, $options: "i" } },
          { gameSlug: { $regex: safeSearch, $options: "i" } },
          { itemName: { $regex: safeSearch, $options: "i" } },
          { playerId: { $regex: safeSearch, $options: "i" } },
          { status: { $regex: safeSearch, $options: "i" } },
        ],
      });
    }

    let sortOption = { createdAt: -1 };
    if (sortBy === "oldest") sortOption = { createdAt: 1 };
    else if (sortBy === "price_desc") sortOption = { price: -1 };
    else if (sortBy === "price_asc") sortOption = { price: 1 };

    /* ================= FETCH ORDERS (PARALLEL) ================= */
    const [orders, totalCount] = await Promise.all([
      Order.find(finalFilter)
        .select("-externalResponse -gatewayResponse")
        .sort(sortOption)
        .skip(skip)
        .limit(limit)
        .lean(),
      Order.countDocuments(finalFilter),
    ]);

    return Response.json(
      {
        success: true,
        orders,
        page,
        limit,
        count: orders.length,
        totalCount,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Fetch Orders Error:", error);
    return Response.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}
