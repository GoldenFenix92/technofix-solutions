import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { ThemeProvider } from "@/context/ThemeContext";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/context/ToastContext";
import "../globals.css";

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
    <html lang={locale} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = document.cookie.split('; ').find(function(row) { return row.startsWith('theme='); });
                  if (theme) {
                    theme = theme.split('=')[1];
                    if (theme === 'dark') {
                      document.documentElement.classList.add('dark');
                    } else {
                      document.documentElement.classList.remove('dark');
                    }
                  } else {
                    document.documentElement.classList.add('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body>
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider>
            <AuthProvider>
              <ToastProvider>{children}</ToastProvider>
            </AuthProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}