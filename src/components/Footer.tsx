"use client";

import { useLocale } from "next-intl";
import { Link } from "@/i18n/routing";

export default function Footer() {
  const locale = useLocale();
  const isEn = locale === "en";

  return (
    <footer className="border-t border-border-subtle bg-bg-secondary/40 backdrop-blur-md mt-auto py-6">
      <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Copyright */}
        <p className="text-[10px] text-text-secondary font-mono tracking-widest text-center md:text-left order-2 md:order-1">
          &copy; {new Date().getFullYear()} TECHNOFIX. {isEn ? "ALL RIGHTS RESERVED." : "TODOS LOS DERECHOS RESERVADOS."}
        </p>

        {/* Links: Términos de Uso, Política de Privacidad, Contacto */}
        <div className="flex flex-wrap items-center justify-center gap-6 text-[10px] font-mono uppercase tracking-wider order-1 md:order-2">
          <Link href="/terminos" className="text-text-secondary hover:text-accent-mint transition-colors">
            {isEn ? "Terms of Use" : "Términos de Uso"}
          </Link>
          <Link href="/terminos" className="text-text-secondary hover:text-accent-mint transition-colors">
            {isEn ? "Privacy Policy" : "Política de Privacidad"}
          </Link>
          <a href="mailto:lsc.eliel.velazquez@gmail.com" className="text-text-secondary hover:text-accent-mint transition-colors">
            {isEn ? "Contact" : "Contacto"}
          </a>
        </div>
      </div>
    </footer>
  );
}
