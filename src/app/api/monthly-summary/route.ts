import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const summaries = await prisma.monthlySummary.findMany({ orderBy: { yearMonth: "desc" } });
    
    if (summaries.length === 0) {
      const now = new Date();
      const yearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
      const summary = await computeMonthlySummary(yearMonth);
      return NextResponse.json([summary]);
    }
    
    return NextResponse.json(summaries);
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

async function computeMonthlySummary(yearMonth: string) {
  const inspections = await prisma.monthlyInspection.findMany({ where: { yearMonth } });
  
  const totalItems = inspections.length;
  const passItems = inspections.filter(i => i.result === "合格").length;
  const failItems = totalItems - passItems;
  const passRate = totalItems > 0 ? Math.round(passItems / totalItems * 100) : 0;
  
  const rectifiedItems = inspections.filter(i => i.result === "不合格" && i.rectifyStatus === "已整改").length;
  const rectifyingItems = inspections.filter(i => i.result === "不合格" && i.rectifyStatus === "整改中").length;
  const rectifyRate = failItems > 0 ? Math.round(rectifiedItems / failItems * 100) : 100;
  
  const maintenanceRate = 100;
  const patrolRate = 0;
  
  const existing = await prisma.monthlySummary.findFirst({ where: { yearMonth } });
  
  if (existing) {
    return await prisma.monthlySummary.update({
      where: { id: existing.id },
      data: { totalItems, passItems, failItems, rectifiedItems, rectifyingItems, passRate, rectifyRate, maintenanceRate, patrolRate }
    });
  }
  
  return await prisma.monthlySummary.create({
    data: { yearMonth, totalItems, passItems, failItems, rectifiedItems, rectifyingItems, passRate, rectifyRate, maintenanceRate, patrolRate }
  });
}
