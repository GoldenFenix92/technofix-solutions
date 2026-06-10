import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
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

  if (!origin && !referer) return true;

  const source = origin || referer || "";
  return ALLOWED_ORIGINS.some((allowed) => allowed && source.startsWith(allowed));
}

function createApiClient(request: NextRequest) {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
        },
      },
    }
  );
}

function createApiClientWithResponse(request: NextRequest, response: NextResponse) {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );
}

/**
 * Verifica que el usuario sea admin (sesión + rol).
 * Opcionalmente valida CSRF (Origin/Referer) y aplica rate limiting.
 * Retorna `null` si la validación es exitosa, o un NextResponse de error.
 *
 * Si se pasa `response`, se usa para propagar cookies de refresco de sesión.
 */
export async function verifyAdminAccess(request: NextRequest, response?: NextResponse) {
  const supabase = response
    ? createApiClientWithResponse(request, response)
    : createApiClient(request);

  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { data: profile } = await supabase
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
