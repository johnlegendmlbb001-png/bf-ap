import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import WalletTransaction from "@/models/WalletTransaction";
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

        /* ================= STATS ================= */
        const now = new Date();
        const startOfDay = new Date(new Date().setHours(0, 0, 0, 0));
        const startOfWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const startOfMonth = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

        const [walletStats, txStats] = await Promise.all([
            // User Wallet Stats (calculates both total balance and active wallets in 1 pass)
            User.aggregate([
                { $match: { wallet: { $gt: 0 } } },
                { $group: { _id: null, totalBalance: { $sum: "$wallet" }, activeWallets: { $sum: 1 } } }
            ]),
            // Transaction Aggregates grouped by time facets (bounded to 30 days to hit compound index)
            WalletTransaction.aggregate([
                {
                    $facet: {
                        "deposits": [
                            { $match: { type: "credit", status: "success", createdAt: { $gte: startOfMonth } } },
                            {
                                $group: {
                                    _id: null,
                                    day: { $sum: { $cond: [{ $gte: ["$createdAt", startOfDay] }, "$amount", 0] } },
                                    week: { $sum: { $cond: [{ $gte: ["$createdAt", startOfWeek] }, "$amount", 0] } },
                                    month: { $sum: "$amount" }
                                }
                            }
                        ],
                        "usage": [
                            { $match: { type: "debit", status: "success", createdAt: { $gte: startOfMonth } } },
                            {
                                $group: {
                                    _id: null,
                                    day: { $sum: { $cond: [{ $gte: ["$createdAt", startOfDay] }, "$amount", 0] } },
                                    week: { $sum: { $cond: [{ $gte: ["$createdAt", startOfWeek] }, "$amount", 0] } },
                                    month: { $sum: "$amount" }
                                }
                            }
                        ]
                    }
                }
            ])
        ]);

        const txData = txStats[0];

        /* ================= RESPONSE ================= */
        return Response.json({
            success: true,
            data: {
                totalBalance: walletStats[0]?.totalBalance || 0,
                activeWallets: walletStats[0]?.activeWallets || 0,
                deposits: {
                    day: txData.deposits[0]?.day || 0,
                    week: txData.deposits[0]?.week || 0,
                    month: txData.deposits[0]?.month || 0,
                },
                usage: {
                    day: txData.usage[0]?.day || 0,
                    week: txData.usage[0]?.week || 0,
                    month: txData.usage[0]?.month || 0,
                }
            },
        });
    } catch (err) {
        console.error("Stats fetch failed", err);
        return Response.json(
            { success: false, message: "Server error" },
            { status: 500 }
        );
    }
}
