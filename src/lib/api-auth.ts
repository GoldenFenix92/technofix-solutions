import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { checkRateLimit } from "@/lib/rate-limit";

const ALLOWED_ORIGINS = [
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  "http://localhost:3000",
  "https://web-technofix-solutions.vercel.app",
];

export function validateOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  if (!origin && !referer) return true;
  const source = origin || referer || "";
  return ALLOWED_ORIGINS.some((allowed) => allowed && source.startsWith(allowed));
}

/**
 * Extrae el user ID (sub) del JWT de acceso almacenado en la cookie de sesión de Supabase.
 * No depende de @supabase/ssr ni hace llamadas a la Auth API.
 */
function getUserIdFromCookies(request: NextRequest): string | null {
  const cookies = request.cookies.getAll();
  const AUTH_TOKEN_KEY = cookies
    .map((c) => c.name)
    .find((name) => name.startsWith("sb-") && name.includes("-auth-token"));

  if (!AUTH_TOKEN_KEY) return null;

  const getCookieValue = (name: string): string | undefined =>
    cookies.find((c) => c.name === name)?.value;

  let raw = getCookieValue(AUTH_TOKEN_KEY);
  if (!raw) return null;

  // Combinar chunks (.0, .1, ...) si existen
  for (let i = 0; ; i++) {
    const chunk = getCookieValue(`${AUTH_TOKEN_KEY}.${i}`);
    if (!chunk) break;
    raw += chunk;
  }

  // Decodificar base64url si tiene prefijo
  if (raw.startsWith("base64-")) {
    try {
      raw = atob(raw.slice(7).replace(/-/g, "+").replace(/_/g, "/"));
    } catch {
      return null;
    }
  }

  // Parsear JSON del session object de Supabase
  let session: Record<string, any>;
  try {
    session = JSON.parse(raw);
  } catch {
    return null;
  }

  const accessToken: string | undefined = session.access_token;
  if (!accessToken) return null;

  // Decodocar payload del JWT (segunda parte separada por puntos)
  try {
    const payload = accessToken.split(".")[1];
    if (!payload) return null;
    const decoded = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
    return decoded.sub || null;
  } catch {
    return null;
  }
}

export async function verifyAdminAccess(request: NextRequest) {
  const userId = getUserIdFromCookies(request);

  if (!userId) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const supabase = createServiceClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .single();

  if (!profile || profile.role !== "admin") {
    return NextResponse.json({ error: "Acceso denegado" }, { status: 403 });
  }

  const method = request.method;
  if (["POST", "PUT", "DELETE", "PATCH"].includes(method)) {
    if (!validateOrigin(request)) {
      console.warn(`[CSRF] Origen rechazado para admin ${userId}: origin=${request.headers.get("origin")}, referer=${request.headers.get("referer")}`);
      return NextResponse.json({ error: "Origen no permitido" }, { status: 403 });
    }
  }

  const rateKey = `admin:${userId}`;
  const rateLimit = await checkRateLimit(rateKey, 120, 60000);
  if (!rateLimit.allowed) {
    if (rateLimit.error) {
      console.warn(`[RateLimit] RPC no disponible para admin ${userId} — permitiendo operación`);
    } else {
      console.warn(`[RateLimit] Admin ${userId} excedió límite de peticiones`);
      return NextResponse.json({ error: "Demasiadas peticiones" }, { status: 429 });
    }
  }

  return null;
}
