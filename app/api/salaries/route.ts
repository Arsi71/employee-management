import { connectDB } from "@/lib/db";
import Salary from "@/models/Salary";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const employeeId = searchParams.get("employee");
  const query: any = {};
  if (employeeId) query.employee = employeeId;
  const salaries = await Salary.find(query).populate("employee", "name position").sort({ year: -1, month: -1 });
  return NextResponse.json(salaries);
}

export async function POST(req: NextRequest) {
  await connectDB();
  const body = await req.json();
  const salary = await Salary.create(body);
  return NextResponse.json(salary, { status: 201 });
}
