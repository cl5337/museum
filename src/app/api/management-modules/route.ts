import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export async function GET() {
  try {
    const data = await prisma.managementModule.findMany({ include: { regulations: { include: { procedures: { include: { records: true } } } } }, orderBy: { sortOrder: "asc" } });
    return NextResponse.json(data);
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}