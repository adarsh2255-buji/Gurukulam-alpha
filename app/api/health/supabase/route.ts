import { NextResponse } from "next/server";
import { checkSupabaseConnection } from "@/lib/supabase/health";

export async function GET() {
  const status = await checkSupabaseConnection();
  return NextResponse.json(status, {
    status: status.connected ? 200 : status.configured ? 502 : 503,
  });
}
