import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

export async function POST(req: NextRequest) {
  const { email } = await req.json();
  if (!email) return NextResponse.json({ error: "Email is required" }, { status: 400 });

  await connectDB();
  const user = await User.findOne({ email });

  // Always return success to prevent email enumeration
  if (!user) return NextResponse.json({ message: "If that email exists, a reset token has been generated." });

  const token = crypto.randomBytes(32).toString("hex");
  user.resetToken = token;
  user.resetTokenExpiry = new Date(Date.now() + 1000 * 60 * 60); // 1 hour
  await user.save();

  // In production, send token via email. For dev, return it directly.
  return NextResponse.json({ message: "Reset token generated.", token });
}
