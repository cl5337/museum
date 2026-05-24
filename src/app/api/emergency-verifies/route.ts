import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createEmergencyVerify, getEmergencyStats, evaluateEmergency } from "@/lib/engines/emergency-verify";

export async function GET() {
  try {
    const records = await prisma.emergencyVerify.findMany({ orderBy: { verifyDate: "desc" } });
    const stats = await getEmergencyStats();
    return NextResponse.json({ records, stats });
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { drillId, verifyType, confirmTime, responseTime, evacuationFirst } = body;
    
    if (!verifyType || confirmTime === undefined || responseTime === undefined || evacuationFirst === undefined) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    
    const result = await createEmergencyVerify({
      drillId,
      verifyType,
      confirmTime: Number(confirmTime),
      responseTime: Number(responseTime),
      evacuationFirst: Boolean(evacuationFirst),
    });
    
    return NextResponse.json(result);
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
