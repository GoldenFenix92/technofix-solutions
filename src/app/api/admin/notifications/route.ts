import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyAdminAccess } from "@/lib/api-auth";

export async function POST(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();
  let body;
  try {
    body = await request.json();
  } catch (err) {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const { title, message, link, user_id, type } = body;

  if (!title || !message) {
    return NextResponse.json({ error: "Título y mensaje son requeridos" }, { status: 400 });
  }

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
    return NextResponse.json(
      { error: error.message, code: error.code, details: error.details },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true, notification: data }, { status: 201 });
}