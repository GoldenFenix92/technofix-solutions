import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const orderId = parseInt(id);
  const { date, time, slot_id } = await request.json();

  // Verificar propiedad de la orden
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("user_id, status")
    .eq("id", orderId)
    .single();

  if (orderError || !order || order.user_id !== user.id) {
    return NextResponse.json({ error: "Orden no encontrada" }, { status: 404 });
  }

  // Solo permitir cambios en estados activos
  if (!["pending", "processing", "shipped"].includes(order.status)) {
    return NextResponse.json(
      { error: "No se puede modificar una cita finalizada" },
      { status: 400 }
    );
  }

  const { error: updateError } = await supabase
    .from("orders")
    .update({
      appointment_date: date,
      appointment_time: time,
      appointment_slot_id: slot_id || null,
    })
    .eq("id", orderId);

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}