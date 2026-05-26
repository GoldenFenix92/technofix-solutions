import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import crypto from "crypto";
import { verifyAdminAccess } from "@/lib/api-auth";

export async function POST(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const { key } = await request.json();
  if (!key) return NextResponse.json({ valid: false }, { status: 400 });

  const supabase = createServiceClient();
  const hash = crypto.createHash("sha256").update(key).digest("hex");

  const { data, error } = await supabase
    .from("admin_keys")
    .select("id, expires_at")
    .eq("key_hash", hash)
    .eq("is_active", true)
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json({ valid: false, error: "Clave inválida" });
  }

  // Verificar expiración
  if (data.expires_at && new Date(data.expires_at) < new Date()) {
    return NextResponse.json({ valid: false, error: "Clave expirada" });
  }

  return NextResponse.json({ valid: true });
}