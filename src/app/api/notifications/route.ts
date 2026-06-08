import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { apiError } from "@/lib/api-error";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Rate limiting: 60 peticiones por minuto por usuario (o IP si no autenticado)
  const rateLimitKey = user ? `user:${user.id}` : request.headers.get("x-forwarded-for") || "unknown";
  const rateLimit = await checkRateLimit(rateLimitKey, 60, 60000);
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Demasiadas peticiones" }, { status: 429 });
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  // Obtener IDs de notificaciones ya leídas por este usuario
  const { data: readRows, error: readError } = await supabase
    .from("notification_reads")
    .select("notification_id")
    .eq("user_id", user.id);

  if (readError) return apiError(readError, "Notifications GET read");

  const readIds = new Set((readRows || []).map((r: any) => r.notification_id));

  // Obtener todas las notificaciones dirigidas a este usuario o generales
  const { data: allNotifications, error: notifError } = await supabase
    .from("notifications")
    .select("*")
    .or(`user_id.eq.${user.id},user_id.is.null`)
    .order("created_at", { ascending: false })
    .limit(30);

  if (notifError) return apiError(notifError, "Notifications GET list");

  // Filtrar las no leídas
  const unread = (allNotifications || []).filter((n: any) => !readIds.has(n.id));

  return NextResponse.json(unread);
}

export async function PATCH(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const body = await request.json();
  const { id } = body;

  if (id) {
    await supabase.from("notification_reads").upsert({
      user_id: user.id,
      notification_id: id,
      read_at: new Date().toISOString(),
    });
  } else {
    const { data: allNotifications } = await supabase
      .from("notifications")
      .select("id")
      .or(`user_id.eq.${user.id},user_id.is.null`);

    if (allNotifications) {
      const inserts = allNotifications.map((n: any) => ({
        user_id: user.id,
        notification_id: n.id,
        read_at: new Date().toISOString(),
      }));
      await supabase.from("notification_reads").upsert(inserts);
    }
  }

  return NextResponse.json({ success: true });
}