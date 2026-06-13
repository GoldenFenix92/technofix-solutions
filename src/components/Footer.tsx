"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { AlertTriangle } from "lucide-react";
import ErrorReportModal from "./ErrorReportModal";

export default function Footer() {
  const t = useTranslations("footer");
  const [showReportModal, setShowReportModal] = useState(false);

  return (
    <>
      <footer className="border-t border-border-subtle bg-bg-secondary/40 backdrop-blur-md mt-auto py-6">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Copyright */}
          <p className="text-[10px] text-text-secondary font-mono tracking-widest text-center md:text-left order-2 md:order-1">
            &copy; {new Date().getFullYear()} TECHNOFIX. {t("copyright")}
          </p>

          {/* Links: Términos de Uso, Política de Privacidad, Contacto, Reportar error */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-[10px] font-mono uppercase tracking-wider order-1 md:order-2">
            <Link href="/terminos" className="text-text-secondary hover:text-accent-mint transition-colors">
              {t("termsOfUse")}
            </Link>
            <Link href="/terminos" className="text-text-secondary hover:text-accent-mint transition-colors">
              {t("privacyPolicy")}
            </Link>
            <a href="mailto:lsc.eliel.velazquez@gmail.com" className="text-text-secondary hover:text-accent-mint transition-colors">
              {t("contact")}
            </a>
            <button
              onClick={() => setShowReportModal(true)}
              className="text-error hover:text-red-400 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <AlertTriangle size={12} />
              {t("reportError")}
            </button>
          </div>
        </div>
      </footer>
      <ErrorReportModal isOpen={showReportModal} onClose={() => setShowReportModal(false)} />
    </>
  );
}
