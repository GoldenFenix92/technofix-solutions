import type { Metadata } from "next";
import { cookies } from "next/headers";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { ThemeProvider } from "@/context/ThemeContext";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/context/ToastContext";
import "../globals.css";
import PortraitGuard from "@/components/PortraitGuard";
import ErrorBoundary from "@/components/ErrorBoundary";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import AnalyticsInitializer from "@/components/AnalyticsInitializer";

export const metadata: Metadata = {
  title: "TechnoFix Solutions - Tech Store",
  description:
    "Soluciones tecnológicas con estilo cyberpunk. Cupones, productos y más.",
};

export const dynamic = "force-dynamic";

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
  } catch {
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
              <ToastProvider>
                <ErrorBoundary>
                  <PortraitGuard />
                  {/* Initialize analytics on client */}
                  <AnalyticsInitializer />
                  {children}
                </ErrorBoundary>
              </ToastProvider>
            </AuthProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
        {/* Google Analytics (if configured) */}
        <GoogleAnalytics />
      </body>
    </html>
  );
}