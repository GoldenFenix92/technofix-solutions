import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        port: "",
        pathname: "/storage/v1/object/public/**",
      },
    ],
    // Opcional: optimización para WebP (ya es por defecto en Next)
    formats: ["image/webp"],
  },
  turbopack: {},
  // externalización solo de supabase (sin next-intl)
  serverExternalPackages: [
    "@supabase/supabase-js",
    "@supabase/ssr",
  ],
};

export default withNextIntl(nextConfig);