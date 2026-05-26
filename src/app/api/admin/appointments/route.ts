import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyAdminAccess } from "@/lib/api-auth";

export async function GET(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();
  const { searchParams } = new URL(request.url);
  const year = searchParams.get("year");
  const month = searchParams.get("month");
  const startDate = searchParams.get("start_date");
  const endDate = searchParams.get("end_date");
  const source = searchParams.get("source");

  let query = supabase.from("appointment_slots").select("*").order("date").order("start_time");

  if (startDate && endDate) {
    query = query.gte("date", startDate).lte("date", endDate);
  } else if (year && month) {
    query = query.gte("date", `${year}-${month.padStart(2, "0")}-01`)
                 .lte("date", `${year}-${month.padStart(2, "0")}-31`);
  }

  if (source) {
    query = query.eq("source", source);
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();
  const body = await request.json();
  const { dates, start_time, end_time, source } = body;

  if (!dates || !start_time || !end_time) {
    return NextResponse.json({ error: "Faltan campos" }, { status: 400 });
  }

  // Eliminar slots existentes en las mismas fechas y horario antes de insertar
  for (const date of dates) {
    await supabase.from("appointment_slots").delete()
      .eq("date", date)
      .eq("start_time", start_time)
      .eq("end_time", end_time);
  }

  const inserts = dates.map((date: string) => ({
    date,
    start_time,
    end_time,
    is_active: true,
    source: source || "manual",
  }));

  const { error } = await supabase.from("appointment_slots").insert(inserts);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true }, { status: 201 });
}

export async function PUT(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();
  const { id, is_active } = await request.json();
  if (!id) {
    return NextResponse.json({ error: "ID de slot requerido" }, { status: 400 });
  }
  const { error } = await supabase.from("appointment_slots").update({ is_active }).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}

export async function DELETE(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();
  const { id } = await request.json();
  if (!id) {
    return NextResponse.json({ error: "ID de slot requerido" }, { status: 400 });
  }
  const { error } = await supabase.from("appointment_slots").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}