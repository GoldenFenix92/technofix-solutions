import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { checkRateLimit } from "@/lib/rate-limit";
import { apiError } from "@/lib/api-error";

export async function GET(request: NextRequest) {
  // Rate limiting: 30 peticiones por minuto
  const rateLimit = await checkRateLimit(
    request.headers.get("x-forwarded-for") || "unknown",
    30,
    60000
  );
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Demasiadas peticiones" }, { status: 429 });
  }

  const supabase = createServiceClient();
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");
  if (!date) return NextResponse.json({ error: "Fecha requerida" }, { status: 400 });

  const excludeOrderId = searchParams.get("exclude_order_id");

  let query = supabase
    .from("orders")
    .select("appointment_slot_id")
    .eq("appointment_date", date)
    .not("status", "in", "('cancelled')")
    .not("appointment_slot_id", "is", null);

  // Excluir la orden actual para que su slot no aparezca como ocupado al reagendar
  if (excludeOrderId) {
    query = query.neq("id", parseInt(excludeOrderId));
  }

  const { data: orders, error } = await query;

  if (error) return apiError(error, "Occupied Slots GET");

  const occupiedIds = orders.map((o: any) => o.appointment_slot_id);
  return NextResponse.json(occupiedIds);
}