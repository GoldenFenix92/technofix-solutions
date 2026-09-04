import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAccess } from "@/lib/api-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { timingSafeEqual } from "crypto";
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

  const masterPassword = process.env.MASTER_ADMIN_PASSWORD;

  // Fail-closed: si no está configurada, denegar acceso
  if (!masterPassword) {
    console.warn("[verify-master-password] MASTER_ADMIN_PASSWORD no configurada — denegando acceso");
    return NextResponse.json({ error: "Acceso denegado" }, { status: 403 });
  }

  const { password } = await request.json();

  if (typeof password !== "string") {
    return NextResponse.json({ valid: false }, { status: 403 });
  }

  // Comparación en tiempo constante para evitar timing attacks
  const valid =
    password.length === masterPassword.length &&
    timingSafeEqual(Buffer.from(password), Buffer.from(masterPassword));

  if (valid) {
    return NextResponse.json({ valid: true });
  }

  return NextResponse.json({ valid: false }, { status: 403 });
}
