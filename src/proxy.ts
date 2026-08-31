import createMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";
import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

const intlMiddleware = createMiddleware(routing);

export async function proxy(request: NextRequest) {
  // 1. Internacionalización (next-intl)
  const response = intlMiddleware(request);

  // Si es un redireccionamiento de next-intl, lo retornamos de inmediato
  if (response.status >= 300 && response.status < 400) {
    return response;
  }

  // 2. Cliente Supabase seguro para el contexto del Middleware (evita usar cookies() de next/headers)
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-key";
  const supabase = createServerClient(
    supabaseUrl,
    supabaseAnonKey,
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

  // 3. Obtener el usuario. Esto valida el JWT y refresca de forma segura el token/sesión si ha expirado
  const { data: { user } } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const protectedPaths = ["/perfil", "/checkout", "/admin", "/mis-citas"];
  const isProtected = protectedPaths.some(
    (p) => pathname === p || pathname === "/en" + p || pathname === "/es" + p
  );

  // Si la ruta está protegida y no hay sesión activa, redirigir a Login con parámetro de retorno
  if (isProtected && !user) {
    const redirectUrl = new URL("/login", request.url);
    redirectUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(redirectUrl);
  }

  // 4. Protección específica para rutas del panel de Administración
  const isAdminPath = pathname.startsWith("/admin") || 
                      pathname.startsWith("/en/admin") || 
                      pathname.startsWith("/es/admin");

  if (isAdminPath) {
    if (!user) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    try {
      const { data: profile, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (error || !profile || profile.role !== "admin") {
        console.warn("Acceso denegado a panel admin para el usuario:", user.id, error);
        return NextResponse.redirect(new URL("/", request.url));
      }
    } catch (err) {
      console.error("Error verificando rol administrativo en middleware/proxy:", err);
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};