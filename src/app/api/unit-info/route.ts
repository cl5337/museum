import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const data = await prisma.unitInfo.findMany({
      include: { buildings: true, fireFacilities: true, personnel: true }
    });
    return NextResponse.json(data);
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { unitName, unitCategory, unitAddress, legalPerson, fireOfficer, fireLevel, contactPhone } = body;

    if (!unitName || !unitCategory || !unitAddress) {
      return NextResponse.json({ error: "缺少必填字段" }, { status: 400 });
    }

    const unit = await prisma.unitInfo.create({
      data: { unitName, unitCategory, unitAddress, legalPerson, fireOfficer, fireLevel, contactPhone }
    });

    await prisma.dataEntryLog.create({
      data: { tableName: "unitInfo", recordId: unit.id, action: "create", newValue: JSON.stringify(body), operateDate: new Date() }
    });

    return NextResponse.json({ success: true, data: unit });
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...data } = body;

    if (!id) { return NextResponse.json({ error: "缺少记录ID" }, { status: 400 }); }

    const oldRecord = await prisma.unitInfo.findUnique({ where: { id } });

    const unit = await prisma.unitInfo.update({
      where: { id },
      data
    });

    await prisma.dataEntryLog.create({
      data: { tableName: "unitInfo", recordId: id, action: "update", oldValue: JSON.stringify(oldRecord), newValue: JSON.stringify(data), operateDate: new Date() }
    });

    return NextResponse.json({ success: true, data: unit });
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = parseInt(searchParams.get("id") || "0");

    if (!id) { return NextResponse.json({ error: "缺少记录ID" }, { status: 400 }); }

    await prisma.unitInfo.delete({ where: { id } });

    await prisma.dataEntryLog.create({
      data: { tableName: "unitInfo", recordId: id, action: "delete", operateDate: new Date() }
    });

    return NextResponse.json({ success: true });
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
