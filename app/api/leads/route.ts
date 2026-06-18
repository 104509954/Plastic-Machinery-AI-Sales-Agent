import { NextResponse } from "next/server";
import { listLeadsFromSupabase, saveOrUpdateLead } from "@/lib/supabase-data";

export async function GET() {
  return NextResponse.json({ leads: await listLeadsFromSupabase() });
}

export async function POST(request: Request) {
  try {
    const lead = await request.json();
    const id = await saveOrUpdateLead(lead);
    return NextResponse.json({ id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown lead error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
