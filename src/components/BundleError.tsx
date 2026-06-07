"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { ArrowLeft } from "lucide-react";

export default function BundleError({ message }: { message?: string }) {
  const t = useTranslations("bundle");
  return (
    <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center p-4">
      <div className="text-center space-y-6 max-w-md bg-bg-secondary/40 backdrop-blur-md border border-border-subtle p-8 rounded-3xl shadow-lg">
        <h2 className="text-2xl font-bold text-error">{t("errorConnection")}</h2>
        {message && <p className="text-text-secondary text-sm">{message}</p>}
        <p className="text-text-secondary text-sm">{t("problemLoading")}</p>
        <Link
          href="/paquetes"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-accent-mint text-bg-primary font-bold rounded-xl hover:shadow-neon-mint transition-all"
        >
          <ArrowLeft size={16} /> {t("backToBundles")}
        </Link>
      </div>
    </div>
  );
}