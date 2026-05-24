import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export async function GET() {
  try {
    const data = await prisma.deptResponsibility.findMany({ include: { department: true }, orderBy: [{ departmentId: "asc" }, { sortOrder: "asc" }] });
    return NextResponse.json(data);
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}