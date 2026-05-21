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
  if (pathname.startsWith("/admin") || pathname.startsWith("/en/admin") || pathname.startsWith("/es/admin")) {
    if (!user) {
      console.log("🚫 [proxy] Intento de acceso a admin sin usuario");
      return NextResponse.redirect(new URL("/", request.url));
    }
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    if (!profile || profile.role !== "admin") {
      console.log("🚫 [proxy] Usuario no admin intentando acceder a admin");
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  console.log("✅ [proxy] Pasando a la aplicación");
  return intlResponse;
}

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};