import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import jwt from "jsonwebtoken";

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

    /* ================= STATS (ACTIVE & NEW USERS - INDEXED) ================= */
    const now = new Date();
    const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    /* ================= SUB-MILLISECOND B-TREE INDEXED COUNTS ================= */
    const [activeDay, newDay, totalUsers] = await Promise.all([
      User.countDocuments({ lastLogin: { $gte: last24h } }),
      User.countDocuments({ createdAt: { $gte: last24h } }),
      User.estimatedDocumentCount(),
    ]);

    /* ================= RESPONSE ================= */
    return Response.json({
      success: true,
      total: totalUsers,
      activeStats: {
        day: activeDay,
      },
      newStats: {
        day: newDay,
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
