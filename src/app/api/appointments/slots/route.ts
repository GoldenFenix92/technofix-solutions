import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { apiError } from "@/lib/api-error";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { searchParams } = new URL(request.url);
  const year = searchParams.get("year");
  const month = searchParams.get("month");

  let query = supabase
    .from("appointment_slots")
    .select("*")
    .eq("is_active", true)
    .order("date")
    .order("start_time");

  if (year && month) {
    query = query
      .gte("date", `${year}-${month.padStart(2, "0")}-01`)
      .lte("date", `${year}-${month.padStart(2, "0")}-31`);
  }

  const { data, error } = await query;
  if (error) return apiError(error, "PublicAppointmentsSlots GET");
  return NextResponse.json(data);
}
