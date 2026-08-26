import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { generateUserId } from "@/lib/generateUserId";
import { sendOtpMail } from "@/lib/sendOtpMail";
import { hasNoSqlInjection, isSafeString } from "@/lib/mongoSanitize";

export async function POST(request: Request) {
    try {
        const body = await request.json();

        if (hasNoSqlInjection(body)) {
            return Response.json({ success: false, message: "Invalid characters or payload format" }, { status: 400 });
        }

        const { email } = body;

        if (!isSafeString(email)) {
            return Response.json({ success: false, message: "Email is required" }, { status: 400 });
        }

        const normalizedEmail = String(email).toLowerCase().trim();
        if (!normalizedEmail.endsWith("@gmail.com")) {
            return Response.json({ success: false, message: "Only @gmail.com addresses are allowed." }, { status: 403 });
        }

        await connectDB();

        const ip = request.headers.get("x-forwarded-for") || "unknown";

        /* ================= CHECK BLOCKLIST ================= */
        const Blocklist = require("@/models/Blocklist").default;
        const isBlocked = await Blocklist.findOne({
          $or: [
            { type: "email", value: normalizedEmail },
            { type: "ip", value: ip !== "unknown" ? ip : "null" }
          ]
        });

        if (isBlocked) {
          return Response.json({ success: false, message: "Something went wrong. Please try again later." }, { status: 400 });
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        let user = await User.findOne({ email: normalizedEmail });

        if (!user) {
            if (ip !== "unknown") {
                const ipCount = await User.countDocuments({ lastLoginIp: ip });
                if (ipCount >= 2) {
                   await Blocklist.updateOne(
                     { type: "ip", value: ip },
                     { $setOnInsert: { type: "ip", value: ip, reason: "Auto-blocked: Multiple account creation" } },
                     { upsert: true }
                   );
                   return Response.json(
                     { success: false, message: "Something went wrong. Please try again later." },
                     { status: 400 }
                   );
                }
            }
            // Auto-register if not exists
            const name = normalizedEmail.split("@")[0];
            const dummyPhone = Math.floor(1000000000 + Math.random() * 9000000000).toString();
            const userId = generateUserId(name, dummyPhone);

            user = await User.create({
                userId,
                name,
                email: normalizedEmail,
                provider: "local",
                wallet: 0,
                order: 0,
                userType: "user",
                resetOtp: otp,
                resetOtpExpiry: expiry
            });
        } else {
            user.resetOtp = otp;
            user.resetOtpExpiry = expiry;
            await user.save();
        }

        await sendOtpMail(normalizedEmail, otp);

        return Response.json({ success: true, message: "OTP sent to your email" });
    } catch (error) {
        console.error("STP Send Error:", error);
        return Response.json({ success: false, message: "Failed to send OTP" }, { status: 500 });
    }
}
