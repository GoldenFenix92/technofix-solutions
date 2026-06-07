"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { ArrowLeft } from "lucide-react";

export default function ExternalProductError({ message }: { message?: string }) {
  const t = useTranslations("externalProduct");
  return (
    <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center p-4">
      <div className="text-center space-y-6 max-w-md bg-bg-secondary/40 backdrop-blur-md border border-border-subtle p-8 rounded-3xl shadow-lg">
        <h2 className="text-2xl font-bold text-error">{t("errorConnection")}</h2>
        {message && (
          <div className="bg-error/10 border border-error rounded-xl p-4 text-error text-left">
            <p className="font-semibold mb-1">{t("errorDb")}</p>
            <p className="text-sm break-word">{message}</p>
          </div>
        )}
        <p className="text-text-secondary text-sm">{t("problemLoading")}</p>
        <Link
          href="/productos"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-accent-mint text-bg-primary font-bold rounded-xl hover:shadow-[0_0_15px_var(--accent-mint-glow)] hover:scale-105 active:scale-95 transition-all text-sm uppercase tracking-wider cursor-pointer"
        >
          <ArrowLeft size={16} />
          {t("backToCatalog")}
        </Link>
      </div>
    </div>
  );
}
