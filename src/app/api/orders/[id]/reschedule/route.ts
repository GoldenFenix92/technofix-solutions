import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { apiError } from "@/lib/api-error";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // Rate limiting: 10 peticiones por minuto
  const rateLimit = await checkRateLimit(
    request.headers.get("x-forwarded-for") || "unknown",
    10,
    60000
  );
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Demasiadas peticiones", errorKey: "admin.errors.tooManyRequests" }, { status: 429 });
  }

  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "No autorizado", errorKey: "admin.errors.unauthorized" }, { status: 401 });
  }

  const orderId = parseInt(id);
  const { date, time, slot_id, phone, address, city, state, zip } = await request.json();

  // Verificar propiedad de la orden + bandera de reagendamiento
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("user_id, status, shipping_address, rescheduled, appointment_date, appointment_time")
    .eq("id", orderId)
    .single();

  if (orderError || !order || order.user_id !== user.id) {
    return NextResponse.json({ error: "Orden no encontrada", errorKey: "admin.errors.orderNotFound" }, { status: 404 });
  }

  // Verificar que no haya sido reagendada previamente
  if (order.rescheduled) {
    return NextResponse.json(
      { error: "Esta cita ya fue reagendada anteriormente. No se permiten más cambios.", errorKey: "admin.errors.alreadyRescheduled" },
      { status: 400 }
    );
  }

  // Solo permitir cambios en estados activos
  if (!["pending", "processing", "shipped"].includes(order.status)) {
    return NextResponse.json(
      { error: "No se puede modificar una cita finalizada", errorKey: "admin.errors.cannotModifyFinalized" },
      { status: 400 }
    );
  }

  // Guardar fecha/hora anterior para el response
  const previousDate = order.appointment_date;
  const previousTime = order.appointment_time;

  // Construir nuevo shipping_address
  const currentShipping = (order.shipping_address as Record<string, any>) || {};
  const updatedShipping = {
    ...currentShipping,
    phone: phone !== undefined ? phone : currentShipping.phone,
    address: address !== undefined ? address : currentShipping.address,
    city: city !== undefined ? city : currentShipping.city,
    state: state !== undefined ? state : currentShipping.state,
    zip: zip !== undefined ? zip : currentShipping.zip,
  };

  // Actualizar campos
  const updateData: Record<string, any> = {
    shipping_address: updatedShipping,
    rescheduled: true, // Marcar como reagendada
  };
  if (date) updateData.appointment_date = date;
  if (time) updateData.appointment_time = time;
  if (slot_id !== undefined) updateData.appointment_slot_id = slot_id;

  const { error: updateError } = await supabase
    .from("orders")
    .update(updateData)
    .eq("id", orderId);

  if (updateError) {
    return apiError(updateError, "Reschedule PUT", 500, "admin.errors.internalServerError");
  }

  return NextResponse.json({
    success: true,
    previousDate,
    previousTime,
    newDate: date || previousDate,
    newTime: time || previousTime,
  });
}
