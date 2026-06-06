import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/rate-limit";

const ALLOWED_ORIGINS = [
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  "http://localhost:3000",
  "https://web-technofix-solutions.vercel.app",
];

/**
 * Valida la cabecera Origin/Referer contra orígenes permitidos (CSRF).
 */
export function validateOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");

  // Si no hay Origin ni Referer, permitir (requests server-to-server, curl, etc.)
  if (!origin && !referer) return true;

  const source = origin || referer || "";
  return ALLOWED_ORIGINS.some((allowed) => allowed && source.startsWith(allowed));
}

/**
 * Verifica que el usuario sea admin (sesión + rol).
 * Opcionalmente valida CSRF (Origin/Referer) y aplica rate limiting.
 * Retorna `null` si la validación es exitosa, o un NextResponse de error.
 */
export async function verifyAdminAccess(request: NextRequest) {
  const supabase = await createClient();

  // Validar sesión a partir de las cookies de la petición
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  // Verificar si el usuario tiene rol de admin
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    return NextResponse.json({ error: "Acceso denegado" }, { status: 403 });
  }

  // Validación CSRF solo para métodos state-changing
  const method = request.method;
  if (["POST", "PUT", "DELETE", "PATCH"].includes(method)) {
    if (!validateOrigin(request)) {
      console.warn(`[CSRF] Origen rechazado para admin ${user.id}: origin=${request.headers.get("origin")}, referer=${request.headers.get("referer")}`);
      return NextResponse.json({ error: "Origen no permitido" }, { status: 403 });
    }
  }

  // Rate limiting: 120 req/min por admin (best-effort — no bloquea si el RPC no está migrado a producción)
  const rateKey = `admin:${user.id}`;
  const rateLimit = await checkRateLimit(rateKey, 120, 60000);
  if (!rateLimit.allowed) {
    // Si es un error del RPC (no existe en prod), permitimos con advertencia
    // Si es rate limit real, bloqueamos
    if (rateLimit.error) {
      console.warn(`[RateLimit] RPC no disponible para admin ${user.id} — permitiendo operación`);
    } else {
      console.warn(`[RateLimit] Admin ${user.id} excedió límite de peticiones`);
      return NextResponse.json({ error: "Demasiadas peticiones" }, { status: 429 });
    }
  }

  // Retorna null si la validación es exitosa
  return null;
}
