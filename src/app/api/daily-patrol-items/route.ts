import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const keyAreaId = searchParams.get("keyAreaId");
    
    const where: any = {};
    if (keyAreaId) where.keyAreaId = parseInt(keyAreaId);

    const data = await prisma.dailyPatrolItem.findMany({
      where,
      include: { keyArea: true },
      orderBy: [{ keyAreaId: 'asc' }, { sortOrder: 'asc' }]
    });
    return NextResponse.json(data);
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { keyAreaId, category, content, standard, sortOrder } = body;

    if (!keyAreaId || !content) {
      return NextResponse.json({ error: "缺少必填字段" }, { status: 400 });
    }

    const item = await prisma.dailyPatrolItem.create({
      data: { keyAreaId, category, content, standard, sortOrder: sortOrder || 0 }
    });

    await prisma.dataEntryLog.create({
      data: { tableName: "dailyPatrolItem", recordId: item.id, action: "create", newValue: JSON.stringify(body), operateDate: new Date() }
    });

    return NextResponse.json({ success: true, data: item });
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...data } = body;

    if (!id) { return NextResponse.json({ error: "缺少记录ID" }, { status: 400 }); }

    const oldRecord = await prisma.dailyPatrolItem.findUnique({ where: { id } });

    const item = await prisma.dailyPatrolItem.update({
      where: { id },
      data
    });

    await prisma.dataEntryLog.create({
      data: { tableName: "dailyPatrolItem", recordId: id, action: "update", oldValue: JSON.stringify(oldRecord), newValue: JSON.stringify(data), operateDate: new Date() }
    });

    return NextResponse.json({ success: true, data: item });
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = parseInt(searchParams.get("id") || "0");

    if (!id) { return NextResponse.json({ error: "缺少记录ID" }, { status: 400 }); }

    await prisma.dailyPatrolItem.delete({ where: { id } });

    await prisma.dataEntryLog.create({
      data: { tableName: "dailyPatrolItem", recordId: id, action: "delete", operateDate: new Date() }
    });

    return NextResponse.json({ success: true });
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
