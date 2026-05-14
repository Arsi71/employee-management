import { connectDB } from "@/lib/db";
import Employee from "@/models/Employee";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "10");
  const search = searchParams.get("search") || "";
  const department = searchParams.get("department") || "";
  const status = searchParams.get("status") || "";

  const query: any = {};
  if (search) query.name = { $regex: search, $options: "i" };
  if (department) query.department = department;
  if (status) query.status = status;

  const total = await Employee.countDocuments(query);
  const employees = await Employee.find(query)
    .populate("department", "name")
    .skip((page - 1) * limit)
    .limit(limit)
    .sort({ createdAt: -1 });

  return NextResponse.json({ employees, total, page, totalPages: Math.ceil(total / limit) });
}

export async function POST(req: NextRequest) {
  await connectDB();
  const body = await req.json();
  const employee = await Employee.create(body);
  return NextResponse.json(employee, { status: 201 });
}
