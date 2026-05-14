import { connectDB } from "@/lib/db";
import Employee from "@/models/Employee";
import { NextRequest, NextResponse } from "next/server";

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await connectDB();
  const { id } = await params;
  const employee = await Employee.findById(id).populate("department", "name");
  if (!employee) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(employee);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await connectDB();
  const { id } = await params;
  const body = await req.json();
  const employee = await Employee.findByIdAndUpdate(id, body, { new: true });
  return NextResponse.json(employee);
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await connectDB();
  const { id } = await params;
  await Employee.findByIdAndDelete(id);
  return NextResponse.json({ message: "Deleted" });
}
