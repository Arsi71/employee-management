import { connectDB } from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

export async function POST() {
  await connectDB();
  const existing = await User.findOne({ email: "admin@company.com" });
  if (existing) return NextResponse.json({ message: "Admin already exists" });
  const hashed = await bcrypt.hash("admin123", 10);
  await User.create({ name: "Admin", email: "admin@company.com", password: hashed, role: "admin" });
  return NextResponse.json({ message: "Admin created: admin@company.com / admin123" });
}
