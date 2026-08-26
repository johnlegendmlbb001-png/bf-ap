import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import jwt from "jsonwebtoken";
import { hasNoSqlInjection, isSafeString } from "@/lib/mongoSanitize";

export async function POST(request: Request) {
    try {
        const body = await request.json();

        if (hasNoSqlInjection(body)) {
            return Response.json({ success: false, message: "Invalid characters or payload format" }, { status: 400 });
        }

        const { email, otp } = body;

        if (!isSafeString(email) || !isSafeString(otp)) {
            return Response.json({ success: false, message: "Email and OTP are required" }, { status: 400 });
        }

        await connectDB();

        const cleanEmail = String(email).toLowerCase().trim();
        const cleanOtp = String(otp).trim();

        const user = await User.findOne({
            email: cleanEmail,
            resetOtp: cleanOtp,
            resetOtpExpiry: { $gt: new Date() }
        });

        if (!user) {
            return Response.json({ success: false, message: "Invalid or expired OTP" }, { status: 401 });
        }

        // Clear OTP after success
        const ip = request.headers.get("x-forwarded-for") || "unknown";
        user.resetOtp = null;
        user.resetOtpExpiry = null;
        user.lastLogin = new Date();
        user.lastLoginIp = ip;
        await user.save();

        const token = jwt.sign(
            { userId: user._id, userType: user.userType },
            process.env.JWT_SECRET!,
            { expiresIn: "7d" }
        );

        return Response.json({
            success: true,
            token,
            user: {
                name: user.name,
                email: user.email,
                userId: user.userId,
                userType: user.userType,
                avatar: user.avatar,
            }
        });
    } catch (error) {
        console.error("OTP Verify Error:", error);
        return Response.json({ success: false, message: "Encryption failure" }, { status: 500 });
    }
}
