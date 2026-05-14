import { connectDB } from "@/lib/db";
import Employee from "@/models/Employee";
import Department from "@/models/Department";
import Salary from "@/models/Salary";
import { NextResponse } from "next/server";

export async function GET() {
  await connectDB();
  const [totalEmployees, totalDepartments, activeEmployees, salaries] = await Promise.all([
    Employee.countDocuments(),
    Department.countDocuments(),
    Employee.countDocuments({ status: "active" }),
    Salary.aggregate([{ $group: { _id: null, total: { $sum: "$amount" } } }]),
  ]);
  return NextResponse.json({
    totalEmployees,
    totalDepartments,
    activeEmployees,
    totalSalaryPaid: salaries[0]?.total || 0,
  });
}
