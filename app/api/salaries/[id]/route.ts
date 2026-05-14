import { connectDB } from "@/lib/db";
import Salary from "@/models/Salary";
import { NextRequest, NextResponse } from "next/server";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await connectDB();
  const { id } = await params;
  const body = await req.json();
  const salary = await Salary.findByIdAndUpdate(id, body, { new: true });
  return NextResponse.json(salary);
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await connectDB();
  const { id } = await params;
  await Salary.findByIdAndDelete(id);
  return NextResponse.json({ message: "Deleted" });
}
