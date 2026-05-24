import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateAnnualAssessment } from "@/lib/engines/assessment-engine";

export async function GET() {
  try {
    const assessments = await prisma.annualAssessment.findMany({
      include: { module: true, assessmentItems: { include: { regulation: true } } },
      orderBy: { assessYear: "desc" }
    });

    // 如果没有评估数据，自动计算
    if (assessments.length === 0) {
      const now = new Date();
      const year = String(now.getFullYear());
      const result = await calculateAnnualAssessment(year);
      const refreshed = await prisma.annualAssessment.findMany({
        include: { module: true, assessmentItems: { include: { regulation: true } } },
        orderBy: { assessYear: "desc" }
      });
      return NextResponse.json({ assessments: refreshed, calculated: result });
    }

    return NextResponse.json({ assessments });
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { assessYear, action } = body;

    if (action === "calculate" && assessYear) {
      const result = await calculateAnnualAssessment(assessYear);
      return NextResponse.json({ success: true, result });
    }

    if (action === "updateItem" && body.itemId && body.score !== undefined) {
      await prisma.assessmentRegulationItem.update({
        where: { id: body.itemId },
        data: { score: Number(body.score), remarks: body.remarks }
      });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
