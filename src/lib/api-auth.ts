import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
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
 * Extrae el access_token JWT de la cookie de sesión de Supabase.
 * Decodifica el formato chunked y base64url de @supabase/ssr.
 */
function getAccessTokenFromCookies(request: NextRequest): string | null {
  const cookies = request.cookies.getAll();
  const AUTH_TOKEN_KEY = cookies.find((c) => c.name.startsWith("sb-") && c.name.includes("-auth-token"))?.name;
  if (!AUTH_TOKEN_KEY) return null;

  let raw = cookies.find((c) => c.name === AUTH_TOKEN_KEY)?.value;
  if (!raw) return null;

  for (let i = 0; ; i++) {
    const chunk = cookies.find((c) => c.name === `${AUTH_TOKEN_KEY}.${i}`)?.value;
    if (!chunk) break;
    raw += chunk;
  }

  if (raw.startsWith("base64-")) {
    try {
      raw = Buffer.from(raw.slice(7).replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf-8");
    } catch {
      return null;
    }
  }

  try {
    const session = JSON.parse(raw);
    return session.access_token || null;
  } catch {
    return null;
  }
}

export async function verifyAdminAccess(request: NextRequest) {
  const accessToken = getAccessTokenFromCookies(request);
  if (!accessToken) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  // Validar el token contra Auth API y obtener el user
  const anonClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
  const { data: { user }, error } = await anonClient.auth.getUser(accessToken);
  if (error || !user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  // Verificar rol con service client (bypass RLS)
  const serviceClient = createServiceClient();
  const { data: profile } = await serviceClient
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    return NextResponse.json({ error: "Acceso denegado" }, { status: 403 });
  }

  const method = request.method;
  if (["POST", "PUT", "DELETE", "PATCH"].includes(method)) {
    if (!validateOrigin(request)) {
      console.warn(`[CSRF] Origen rechazado para admin ${user.id}: origin=${request.headers.get("origin")}, referer=${request.headers.get("referer")}`);
      return NextResponse.json({ error: "Origen no permitido" }, { status: 403 });
    }
  }

  const rateKey = `admin:${user.id}`;
  const rateLimit = await checkRateLimit(rateKey, 120, 60000);
  if (!rateLimit.allowed) {
    if (rateLimit.error) {
      console.warn(`[RateLimit] RPC no disponible para admin ${user.id} — permitiendo operación`);
    } else {
      console.warn(`[RateLimit] Admin ${user.id} excedió límite de peticiones`);
      return NextResponse.json({ error: "Demasiadas peticiones" }, { status: 429 });
    }
  }

  return null;
}
