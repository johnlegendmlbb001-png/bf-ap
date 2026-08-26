import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import { generateUserId } from "@/lib/generateUserId";
import { hasNoSqlInjection, isSafeString } from "@/lib/mongoSanitize";

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (hasNoSqlInjection(body)) {
      return Response.json(
        { success: false, message: "Invalid characters or payload format" },
        { status: 400 }
      );
    }

    const { token } = body;

    if (!isSafeString(token)) {
      return Response.json(
        { success: false, message: "Token is required" },
        { status: 400 }
      );
    }

    await connectDB();

    const ticket = await client.verifyIdToken({
      idToken: String(token).trim(),
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload?.email) {
      return Response.json(
        { success: false, message: "Invalid Google token" },
        { status: 401 }
      );
    }

    const { sub, email, name, picture } = payload;

    if (!email.toLowerCase().endsWith("@gmail.com")) {
      return Response.json(
        { success: false, message: "Only @gmail.com addresses are allowed to sign in." },
        { status: 403 }
      );
    }

    /* ================= CHECK BLOCKLIST ================= */
    const Blocklist = require("@/models/Blocklist").default;
    const ip = req.headers.get("x-forwarded-for") || "unknown";
    const isBlocked = await Blocklist.findOne({
      $or: [
        { type: "email", value: email.toLowerCase() },
        ...(process.env.NODE_ENV !== "development" && ip !== "unknown" && ip !== "::1" && ip !== "127.0.0.1" ? [{ type: "ip", value: ip }] : [])
      ]
    });

    if (isBlocked) {
      return Response.json(
        { success: false, message: "Something went wrong. Please try again later." },
        { status: 400 }
      );
    }

    let user = await User.findOne({ email });

    /* ================= CREATE USER IF NEW ================= */
    if (!user) {
      if (ip !== "unknown" && process.env.NODE_ENV !== "development" && ip !== "::1" && ip !== "127.0.0.1") {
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

      user = await User.create({
        userId: generateUserId(name || "user", Date.now().toString()),
        name,
        email,
        password: null,         // 🔐 no password
        provider: "google",
        googleId: sub,
        avatar: picture,
        wallet: 0,
        order: 0,
        userType: "user",
        lastLoginIp: ip,
      });
    } else {
      /* ================= UPDATE LAST LOGIN ================= */
      const ip = req.headers.get("x-forwarded-for") || "unknown";
      user.lastLogin = new Date();
      user.lastLoginIp = ip;
      await user.save();
    }

    /* ================= JWT ================= */
    const jwtToken = jwt.sign(
      { userId: user._id, userType: user.userType },
      process.env.JWT_SECRET!,
      { expiresIn: "7d" }
    );

    return Response.json({
      success: true,
      token: jwtToken,
      user: {
        name: user.name,
        email: user.email,
        userId: user.userId,
        userType: user.userType,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error("Google Auth Error:", error);
    return Response.json(
      { success: false, message: "Google authentication failed" },
      { status: 500 }
    );
  }
}
