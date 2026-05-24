import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const yearMonth = searchParams.get("yearMonth");
    
    const where: any = {};
    if (yearMonth) where.yearMonth = yearMonth;

    const data = await prisma.monthlyInspection.findMany({
      where,
      include: { checkItem: true },
      orderBy: { inspectDate: 'desc' }
    });
    return NextResponse.json(data);
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { yearMonth, checkItemId, result, hazardDesc, rectifyMeasure, rectifyStatus, inspector, inspectDate } = body;

    if (!yearMonth || !checkItemId) {
      return NextResponse.json({ error: "缺少必填字段" }, { status: 400 });
    }

    const inspection = await prisma.monthlyInspection.create({
      data: { yearMonth, checkItemId, result, hazardDesc, rectifyMeasure, rectifyStatus: rectifyStatus || "待整改", inspector, inspectDate: inspectDate ? new Date(inspectDate) : new Date() }
    });

    await prisma.dataEntryLog.create({
      data: { tableName: "monthlyInspection", recordId: inspection.id, action: "create", newValue: JSON.stringify(body), operateDate: new Date() }
    });

    return NextResponse.json({ success: true, data: inspection });
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...data } = body;

    if (!id) { return NextResponse.json({ error: "缺少记录ID" }, { status: 400 }); }

    const oldRecord = await prisma.monthlyInspection.findUnique({ where: { id } });

    const inspection = await prisma.monthlyInspection.update({
      where: { id },
      data
    });

    await prisma.dataEntryLog.create({
      data: { tableName: "monthlyInspection", recordId: id, action: "update", oldValue: JSON.stringify(oldRecord), newValue: JSON.stringify(data), operateDate: new Date() }
    });

    return NextResponse.json({ success: true, data: inspection });
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = parseInt(searchParams.get("id") || "0");

    if (!id) { return NextResponse.json({ error: "缺少记录ID" }, { status: 400 }); }

    await prisma.monthlyInspection.delete({ where: { id } });

    await prisma.dataEntryLog.create({
      data: { tableName: "monthlyInspection", recordId: id, action: "delete", operateDate: new Date() }
    });

    return NextResponse.json({ success: true });
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
