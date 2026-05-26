"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Copy, Check, Clock } from "lucide-react";

interface Coupon {
  id: number;
  code: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  min_order_amount: number;
  valid_from: string;
  valid_until: string | null;
}

export default function CouponCard({ coupon }: { coupon: Coupon }) {
  const t = useTranslations("coupon");
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState(new Date());

  // Actualizar el reloj cada segundo para los contadores
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(coupon.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const validFrom = new Date(coupon.valid_from);
  const validUntil = coupon.valid_until ? new Date(coupon.valid_until) : null;
  const isUpcoming = validFrom > now;               // Aún no empieza a ser válido
  const isExpired = validUntil && validUntil < now;  // Ya expiró
  const isActive = !isUpcoming && !isExpired;

  // Calcular tiempo restante o tiempo para que comience
  let countdownLabel = "";
  let countdownValue = "";

  if (isUpcoming) {
    // Tiempo hasta que sea válido
    const diff = validFrom.getTime() - now.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);
    countdownLabel = t("startsIn");
    countdownValue = `${days}d ${hours}h ${minutes}m ${seconds}s`;
  } else if (validUntil && isActive) {
    // Tiempo restante antes de expirar
    const diff = validUntil.getTime() - now.getTime();
    if (diff <= 0) {
      countdownLabel = t("expired");
      countdownValue = "";
    } else {
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      countdownLabel = t("expiresIn");
      countdownValue = `${days}d ${hours}h ${minutes}m ${seconds}s`;
    }
  }

  return (
    <div className="bg-bg-secondary/60 backdrop-blur-md border border-border-subtle rounded-2xl p-6 hover:border-accent-cyan hover:shadow-[0_0_15px_var(--accent-cyan)] transition-all duration-300 flex flex-col gap-4">
      {/* Cabecera con código y tipo */}
      <div className="flex items-center justify-between">
        <span className="text-lg font-bold font-mono text-accent-cyan">{coupon.code}</span>
        <span className="text-xs font-bold uppercase text-accent-magenta bg-accent-magenta/10 px-2 py-1 rounded-full">
          {coupon.discount_type === "percentage" ? `${coupon.discount_value}%` : `$${coupon.discount_value}`}
        </span>
      </div>

      {/* Información de validez */}
      <div className="text-xs text-text-secondary space-y-1">
        <p>{t("minOrder")}: ${coupon.min_order_amount}</p>
        <p>{t("validFrom")}: {new Date(coupon.valid_from).toLocaleDateString()}</p>
        {coupon.valid_until && (
          <p>{t("validUntil")}: {new Date(coupon.valid_until).toLocaleDateString()}</p>
        )}
      </div>

      {/* Contador regresivo o etiqueta de próximo */}
      {isUpcoming && (
        <div className="flex items-center gap-2 text-amber-500 bg-amber-500/10 px-3 py-2 rounded-lg text-xs font-semibold">
          <Clock size={14} className="animate-pulse" />
          <span>{countdownLabel}: {countdownValue}</span>
        </div>
      )}
      {isActive && validUntil && countdownValue && (
        <div className="flex items-center gap-2 text-accent-mint bg-accent-mint/10 px-3 py-2 rounded-lg text-xs font-semibold">
          <Clock size={14} />
          <span>{countdownLabel}: {countdownValue}</span>
        </div>
      )}
      {isUpcoming && (
        <div className="text-xs font-bold uppercase text-amber-500 text-center tracking-wider">
          {t("upcoming")}
        </div>
      )}
      {isExpired && (
        <div className="text-xs font-bold uppercase text-error text-center tracking-wider">
          {t("expired")}
        </div>
      )}

      {/* Botón copiar */}
      <button
        onClick={handleCopy}
        disabled={isExpired || isUpcoming}
        className={`flex items-center justify-center gap-2 w-full py-2 rounded-xl transition-all text-xs uppercase font-bold tracking-wider ${
          isExpired || isUpcoming
            ? "bg-bg-primary border border-border-subtle text-text-secondary/50 cursor-not-allowed"
            : "bg-accent-cyan/10 text-accent-cyan hover:bg-accent-cyan hover:text-bg-primary"
        }`}
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
        {copied ? t("copied") : t("copy")}
      </button>
    </div>
  );
}