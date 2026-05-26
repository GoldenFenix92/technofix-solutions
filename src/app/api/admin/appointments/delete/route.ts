import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyAdminAccess } from "@/lib/api-auth";

export async function POST(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();
  const { dates, start_time, end_time } = await request.json();
  if (!dates || !start_time || !end_time) {
    return NextResponse.json({ error: "Faltan campos" }, { status: 400 });
  }
  const { error } = await supabase
    .from("appointment_slots")
    .delete()
    .in("date", dates)
    .eq("start_time", start_time)
    .eq("end_time", end_time);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}