import { connectDB } from "@/lib/db";
import Salary from "@/models/Salary";
import { NextRequest, NextResponse } from "next/server";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  await connectDB();
  const body = await req.json();
  const salary = await Salary.findByIdAndUpdate(params.id, body, { new: true });
  return NextResponse.json(salary);
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  await connectDB();
  await Salary.findByIdAndDelete(params.id);
  return NextResponse.json({ message: "Deleted" });
}
