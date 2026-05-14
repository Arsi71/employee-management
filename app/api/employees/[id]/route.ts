import { connectDB } from "@/lib/db";
import Employee from "@/models/Employee";
import { NextRequest, NextResponse } from "next/server";

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  await connectDB();
  const employee = await Employee.findById(params.id).populate("department", "name");
  if (!employee) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(employee);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  await connectDB();
  const body = await req.json();
  const employee = await Employee.findByIdAndUpdate(params.id, body, { new: true });
  return NextResponse.json(employee);
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  await connectDB();
  await Employee.findByIdAndDelete(params.id);
  return NextResponse.json({ message: "Deleted" });
}
