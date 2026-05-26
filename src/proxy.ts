import createMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const intlMiddleware = createMiddleware(routing);

export async function proxy(request: NextRequest) {
  console.log("🌐 [proxy] URL solicitada:", request.nextUrl.pathname);

  // 1. Internacionalización
  const intlResponse = intlMiddleware(request);
  if (intlResponse.status >= 300 && intlResponse.status < 400) {
    console.log("🌍 [proxy] Redirigiendo por i18n a:", intlResponse.headers.get("location"));
    return intlResponse;
  }

  // 2. Protección de rutas
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const pathname = request.nextUrl.pathname;

  console.log("👤 [proxy] Usuario autenticado:", !!user);

  const protectedPaths = ["/perfil", "/checkout", "/admin"];
  const isProtected = protectedPaths.some(
    (p) => pathname === p || pathname === "/en" + p || pathname === "/es" + p
  );

  if (isProtected && !user) {
    console.log("🔒 [proxy] Ruta protegida sin sesión, redirigiendo a login");
    const redirectUrl = new URL("/login", request.url);
    redirectUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(redirectUrl);
  }

  // 3. Solo admin
  if (pathname.startsWith("/admin") || pathname.startsWith("/en/admin")) {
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
        console.warn("Acceso denegado a admin para usuario:", user.id, error);
        return NextResponse.redirect(new URL("/", request.url));
      }
    } catch (err) {
      console.error("Error verificando rol admin:", err);
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  console.log("✅ [proxy] Pasando a la aplicación");
  return intlResponse;
}

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};