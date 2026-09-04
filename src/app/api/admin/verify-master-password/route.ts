import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAccess } from "@/lib/api-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { createServiceClient } from "@/lib/supabase/service";

export async function POST(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  // Rate limiting: máximo 5 intentos por minuto por IP
  const rateLimit = await checkRateLimit(
    request.headers.get("x-forwarded-for") || "admin-master-password",
    5,
    60000
  );
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Demasiados intentos" }, { status: 429 });
  }

  const serviceClient = createServiceClient();
  const { count, error: countError } = await serviceClient
    .from("admin_keys")
    .select("*", { count: "exact", head: true })
    .eq("is_active", true);

  const hasActiveKeys = count !== null && count > 0 && !countError;

  if (hasActiveKeys) {
    console.warn("[verify-master-password] Uso de clave maestra deshabilitado porque ya existen claves dinámicas activas.");
    return NextResponse.json({ error: "Deshabilitado: Ya existen claves generadas" }, { status: 403 });
  }

  const { password } = await request.json();

  if (typeof password !== "string") {
    return NextResponse.json({ valid: false }, { status: 403 });
  }

  // Llamada al RPC seguro para validar la contraseña maestra
  const { data: isValid, error: rpcError } = await serviceClient.rpc("verify_master_key", {
    plain_password: password
  });

  if (rpcError) {
    console.error("[verify-master-password] Error en RPC verify_master_key:", rpcError);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }

  // Fail-closed: si no está configurada o es inválida, denegar acceso
  if (!isValid) {
    return NextResponse.json({ valid: false }, { status: 403 });
  }

  return NextResponse.json({ valid: true });
}
