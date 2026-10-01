import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

export async function POST(req: Request) {
  try {
    await connectDB();

    const authHeader = req.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.split(" ")[1];
    let decoded: any;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET!);
    } catch {
      return NextResponse.json({ success: false, message: "Invalid session" }, { status: 401 });
    }

    const body = await req.json();
    const { phone } = body;

    if (!phone || typeof phone !== "string") {
      return NextResponse.json({ success: false, message: "Phone number is required" }, { status: 400 });
    }

    // Clean phone: remove spaces, dashes, parentheses
    const cleaned = phone.trim().replace(/[\s\-\(\)]/g, "");

    // Basic validation: 10 to 15 digits (optionally leading +)
    const phoneRegex = /^(\+?[0-9]{10,15})$/;
    if (!phoneRegex.test(cleaned)) {
      return NextResponse.json({
        success: false,
        message: "Please enter a valid 10-digit mobile number"
      }, { status: 400 });
    }

    // Check if phone number is already registered to another user
    const existing = await User.findOne({
      phone: cleaned,
      _id: { $ne: decoded.userId }
    });

    if (existing) {
      return NextResponse.json({
        success: false,
        message: "This phone number is already registered to another account"
      }, { status: 400 });
    }

    const updatedUser = await User.findByIdAndUpdate(
      decoded.userId,
      { phone: cleaned },
      { new: true }
    );

    if (!updatedUser) {
      return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "Phone number updated successfully",
      phone: cleaned
    });
  } catch (error: any) {
    console.error("Update Phone Error:", error);
    return NextResponse.json({
      success: false,
      message: "Failed to update phone number. Please try again."
    }, { status: 500 });
  }
}
