import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDashboardFullChain } from "@/lib/engines/assessment-engine";
import { analyzeCoupling } from "@/lib/engines/risk-coupling";
import { getEmergencyStats } from "@/lib/engines/emergency-verify";
import { getHazardTraceSummary } from "@/lib/engines/hazard-trace";

export async function GET() {
  try {
    // 基础统计
    const [deptCount, regCount, procCount, areaCount, itemCount, personnelCount] = await Promise.all([
      prisma.department.count(), prisma.regulation.count(), prisma.procedure.count(),
      prisma.keyArea.count(), prisma.monthlyCheckItem.count(), prisma.personnel.count(),
    ]);

    // 检查统计
    const inspections = await prisma.monthlyInspection.findMany();
    const qualified = inspections.filter(i => i.result === "合格").length;
    const passRate = inspections.length ? Math.round(qualified / inspections.length * 100) : 0;
    const rectified = inspections.filter(i => i.rectifyStatus === "已整改").length;
    const hazards = inspections.filter(i => i.result === "不合格").length;
    const rectifyRate = hazards ? Math.round(rectified / hazards * 100) : 100;

    // 三件套完整率
    const areas = await prisma.keyArea.findMany();
    const threeInOneRate = areas.length ? Math.round(areas.filter(a => a.threeInOneComplete).length / areas.length * 100) : 0;

    // 一用一备率
    const facilities = await prisma.fireFacility.count();
    const backupOk = await prisma.fireFacility.count({ where: { hasBackup: true, backupStatus: "正常" } });
    const backupRate = facilities ? Math.round(backupOk / facilities * 100) : 0;

    // 全链路数据（物理底座→管理文化）
    const fullChain = await getDashboardFullChain();

    // 耦合分析
    const coupling = await analyzeCoupling();

    // 应急验证统计
    const emergencyStats = await getEmergencyStats();

    // 隐患溯源
    const hazardTrace = await getHazardTraceSummary();

    // 安全文化趋势
    const cultureIndices = await prisma.cultureIndex.findMany({ orderBy: { yearMonth: "asc" } });

    return NextResponse.json({
      overview: { deptCount, regCount, procCount, areaCount, itemCount, personnelCount, passRate, rectifyRate, threeInOneRate, backupRate, facilityCount: facilities },
      fullChain,
      coupling,
      emergencyStats,
      hazardTrace: { totalHazards: hazardTrace.totalHazards, unrectified: hazardTrace.unrectified, topRiskDept: hazardTrace.topRiskDept },
      cultureTrend: {
        periods: cultureIndices.map(c => c.yearMonth),
        compositeIndices: cultureIndices.map(c => Math.round(c.compositeIndex * 100)),
        trend: cultureIndices.length > 0 ? cultureIndices[cultureIndices.length - 1].trend : "-",
      }
    });
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
