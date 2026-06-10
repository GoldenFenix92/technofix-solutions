import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createServiceClient } from "@/lib/supabase/service";
import { checkRateLimit } from "@/lib/rate-limit";

/**
 * Valida que Origin/Referer sea un origen permitido.
 * Acepta localhost (desarrollo), .vercel.app (preview/prod), y NEXT_PUBLIC_SITE_URL.
 */
function validateOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const host = request.headers.get("host");
  if (!origin && !referer) return true;

  const source = origin || referer || "";
  const sourceOrigin = (() => {
    try { return new URL(source).origin; } catch { return source; }
  })();

  if (sourceOrigin.includes("localhost")) return true;
  if (sourceOrigin.includes(".vercel.app")) return true;
  if (host && sourceOrigin.includes(host)) return true;

  const allowed = process.env.NEXT_PUBLIC_SITE_URL;
  if (allowed && sourceOrigin.startsWith(allowed)) return true;

  return false;
}

/**
 * Extrae el access_token JWT de la cookie de sesión de Supabase.
 * Decodifica el formato chunked y base64url de @supabase/ssr.
 */
function getAccessTokenFromCookies(request: NextRequest): string | null {
  const cookies = request.cookies.getAll();
  const AUTH_TOKEN_KEY = cookies.find(
    (c) => c.name.startsWith("sb-") && c.name.includes("-auth-token") && !c.name.match(/\.\d+$/)
  )?.name;
  const AUTH_TOKEN_KEY_CHUNKED = cookies.find(
    (c) => c.name.startsWith("sb-") && c.name.includes("-auth-token") && c.name.match(/\.\d+$/)
  )?.name;
  const effectiveKey = AUTH_TOKEN_KEY ?? AUTH_TOKEN_KEY_CHUNKED?.replace(/\.\d+$/, "");
  if (!effectiveKey) return null;

  let raw = cookies.find((c) => c.name === effectiveKey)?.value ?? "";
  if (!raw && AUTH_TOKEN_KEY_CHUNKED) {
    raw = cookies.find((c) => c.name === `${effectiveKey}.0`)?.value ?? "";
  }
  if (!raw) return null;

  for (let i = raw ? 1 : 0; ; i++) {
    const chunk = cookies.find((c) => c.name === `${effectiveKey}.${i}`)?.value;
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
