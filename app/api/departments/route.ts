import { connectDB } from "@/lib/db";
import Department from "@/models/Department";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  await connectDB();
  const departments = await Department.find().sort({ name: 1 });
  return NextResponse.json(departments);
}

export async function POST(req: NextRequest) {
  await connectDB();
  const body = await req.json();
  const department = await Department.create(body);
  return NextResponse.json(department, { status: 201 });
}
