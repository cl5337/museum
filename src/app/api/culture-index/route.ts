import { NextResponse } from "next/server";
import { getCultureTrend } from "@/lib/engines/assessment-engine";

export async function GET() {
  try {
    const trend = await getCultureTrend();
    return NextResponse.json(trend);
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
