import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";

export async function GET(request: NextRequest) {
  const supabase = createServiceClient();
  const { searchParams } = new URL(request.url);
  const year = searchParams.get("year");
  const month = searchParams.get("month");

  let query = supabase.from("appointment_slots").select("*").order("date").order("start_time");
  if (year && month) {
    const start = `${year}-${month.padStart(2, "0")}-01`;
    const end = `${year}-${month.padStart(2, "0")}-31`;
    query = query.gte("date", start).lte("date", end);
  }
  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const supabase = createServiceClient();
  const body = await request.json();
  const { dates, start_time, end_time } = body;

  if (!dates || !start_time || !end_time) {
    return NextResponse.json({ error: "Faltan campos" }, { status: 400 });
  }

  // Para cada fecha, sobrescribir: eliminar slots existentes en ese día y horario, luego insertar nuevo.
  for (const date of dates) {
    await supabase
      .from("appointment_slots")
      .delete()
      .eq("date", date)
      .eq("start_time", start_time)
      .eq("end_time", end_time);
  }

  const inserts = dates.map((date: string) => ({ date, start_time, end_time, is_active: true }));
  const { error } = await supabase.from("appointment_slots").insert(inserts);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true }, { status: 201 });
}

export async function PUT(request: NextRequest) {
  const supabase = createServiceClient();
  const { id, is_active } = await request.json();
  const { error } = await supabase.from("appointment_slots").update({ is_active }).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}