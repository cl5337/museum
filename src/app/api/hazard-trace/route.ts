import { NextResponse } from "next/server";
import { getHazardTraceSummary } from "@/lib/engines/hazard-trace";

export async function GET() {
  try {
    const summary = await getHazardTraceSummary();
    return NextResponse.json(summary);
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
