import { connectDB } from "@/lib/db";
import Department from "@/models/Department";
import { NextRequest, NextResponse } from "next/server";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await connectDB();
  const { id } = await params;
  const body = await req.json();
  const dept = await Department.findByIdAndUpdate(id, body, { new: true });
  return NextResponse.json(dept);
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await connectDB();
  const { id } = await params;
  await Department.findByIdAndDelete(id);
  return NextResponse.json({ message: "Deleted" });
}
