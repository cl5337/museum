import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { analyzeCoupling, generateCouplingEvent, resolveCoupling } from "@/lib/engines/risk-coupling";

export async function GET() {
  try {
    // 获取所有致灾因子
    const factors = await prisma.hazardFactor.findMany({ orderBy: [{ category: "asc" }, { id: "asc" }] });
    
    // 执行耦合分析
    const couplingResult = await analyzeCoupling();
    
    // 获取历史耦合事件
    const couplingEvents = await prisma.riskCoupling.findMany({ orderBy: { triggerDate: "desc" } });
    
    // 获取未解除的预警
    const activeWarnings = couplingEvents.filter(e => e.status === "预警中");

    return NextResponse.json({
      factors,
      couplingAnalysis: couplingResult,
      couplingEvents,
      activeWarnings,
      stats: {
        totalFactors: factors.length,
        highRisk: factors.filter(f => f.riskLevel === "高").length,
        activeWarnings: activeWarnings.length,
        totalEvents: couplingEvents.length,
      }
    });
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    if (body.action === "generate") {
      // 生成耦合预警
      const result = await generateCouplingEvent();
      return NextResponse.json(result);
    }
    
    if (body.action === "resolve" && body.couplingId) {
      // 解除预警
      await resolveCoupling(body.couplingId);
      return NextResponse.json({ success: true });
    }
    
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
