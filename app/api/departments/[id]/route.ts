import { connectDB } from "@/lib/db";
import Department from "@/models/Department";
import { NextRequest, NextResponse } from "next/server";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  await connectDB();
  const body = await req.json();
  const dept = await Department.findByIdAndUpdate(params.id, body, { new: true });
  return NextResponse.json(dept);
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  await connectDB();
  await Department.findByIdAndDelete(params.id);
  return NextResponse.json({ message: "Deleted" });
}
