import type { Metadata } from "next";
import { cookies } from "next/headers";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { ThemeProvider } from "@/context/ThemeContext";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/context/ToastContext";
import "../globals.css";
import MobileDebugPanel from "@/components/MobileDebugPanel";

export const metadata: Metadata = {
  title: "TechnoFix Solutions - Tech Store",
  description:
    "Soluciones tecnológicas con estilo cyberpunk. Cupones, productos y más.",
};

interface RootLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function RootLayout({
  children,
  params,
}: RootLayoutProps) {
  const { locale } = await params;

  // Leer el tema desde la cookie en el servidor para evitar flash
  const cookieStore = await cookies();
  const theme = cookieStore.get("theme")?.value || "dark";

  let messages;
  try {
    messages = await getMessages();
    console.log("📚 [layout] Mensajes cargados correctamente");
  } catch (error) {
    console.error("❌ [layout] Error al cargar mensajes:", error);
    // Proporcionamos mensajes vacíos como fallback para que no reviente
    messages = {};
  }

  return (
    <html lang={locale} className={theme === "dark" ? "dark" : ""} suppressHydrationWarning>
      <head />
      <body>
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider>
            <AuthProvider>
              <ToastProvider>{children}</ToastProvider>
            </AuthProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
        <MobileDebugPanel />
      </body>
    </html>
  );
}