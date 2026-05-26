import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyAdminAccess } from "@/lib/api-auth";

export async function POST(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  console.log("📥 POST /api/admin/notifications recibido");

  const supabase = createServiceClient();
  let body;
  try {
    body = await request.json();
    console.log("📦 Body:", body);
  } catch (err) {
    console.error("❌ Error parseando JSON:", err);
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const { title, message, link, user_id, type } = body;

  if (!title || !message) {
    return NextResponse.json({ error: "Título y mensaje son requeridos" }, { status: 400 });
  }

  console.log("💾 Intentando insertar notificación...");
  const { data, error } = await supabase
    .from("notifications")
    .insert({
      user_id: user_id || null,
      type: type || "general",
      title_es: title,
      title_en: title,        // mismo texto, luego se puede traducir
      body_es: message,
      body_en: message,
      link: link || null,
      read: false,
    })
    .select()
    .single();

  if (error) {
    console.error("❌ Error de Supabase:", error);
    return NextResponse.json(
      { error: error.message, code: error.code, details: error.details },
      { status: 500 }
    );
  }

  console.log("✅ Notificación creada:", data.id);
  return NextResponse.json({ success: true, notification: data }, { status: 201 });
}