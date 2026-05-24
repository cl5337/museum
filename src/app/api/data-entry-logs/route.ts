import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tableName = searchParams.get("tableName");
    const operator = searchParams.get("operator");
    const limit = parseInt(searchParams.get("limit") || "50");
    const offset = parseInt(searchParams.get("offset") || "0");

    const where: any = {};
    if (tableName) where.tableName = tableName;
    if (operator) where.operator = { contains: operator };

    const logs = await prisma.dataEntryLog.findMany({
      where,
      orderBy: { operateDate: "desc" },
      take: limit,
      skip: offset,
    });

    const total = await prisma.dataEntryLog.count({ where });

    return NextResponse.json({ logs, total });
  } catch (error: any) {
    console.error("获取数据录入日志错误:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { tableName, recordId, action, oldValue, newValue, operator, ipAddress, remark } = body;

    const log = await prisma.dataEntryLog.create({
      data: {
        tableName,
        recordId,
        action,
        oldValue: oldValue ? JSON.stringify(oldValue) : null,
        newValue: newValue ? JSON.stringify(newValue) : null,
        operator,
        ipAddress,
        remark,
        operateDate: new Date(),
      },
    });

    return NextResponse.json({ success: true, log });
  } catch (error: any) {
    console.error("创建数据录入日志错误:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
