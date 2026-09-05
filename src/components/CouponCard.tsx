"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Copy, Check, Clock, UserCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface Coupon {
  id: number;
  code: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  min_order_amount: number;
  valid_from: string;
  valid_until: string | null;
  usage_limit: number | null;
  used_count: number;
  max_uses_per_user: number | null;
  user_id: string | null;
  personal_uses?: number;
}

export default function CouponCard({ coupon, user }: { coupon: Coupon; user?: any }) {
  const t = useTranslations("coupon");
  const { role } = useAuth();
  const isAdmin = role === "admin";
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

  const getGlobalUsesColor = (limit: number, used: number) => {
    const remaining = limit - used;
    const pct = (remaining / limit) * 100;
    if (remaining <= 2 || pct <= 10) return "text-error font-bold font-mono drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]";
    if (remaining <= 5 || pct <= 35) return "text-amber-500 font-bold font-mono";
    return "text-accent-mint font-bold font-mono";
  };

  const remainingGlobal = coupon.usage_limit !== null ? Math.max(0, coupon.usage_limit - coupon.used_count) : null;
  const isGlobalLimitReached = remainingGlobal !== null && remainingGlobal <= 0;
  const isPersonalLimitReached = coupon.max_uses_per_user !== null && (coupon.personal_uses || 0) >= coupon.max_uses_per_user;
  
  const isDisabled = !isAdmin && (isExpired || isUpcoming || isGlobalLimitReached || isPersonalLimitReached);

  return (
    <div className="bg-bg-secondary/60 backdrop-blur-md border border-border-subtle rounded-2xl p-6 hover:border-accent-cyan hover:shadow-[0_0_15px_var(--accent-cyan)] transition-all duration-300 flex flex-col gap-4">
      {/* Cabecera con código y tipo */}
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-lg font-bold font-mono text-accent-cyan tracking-wide">{coupon.code}</span>
          {coupon.user_id && (
            <span className="flex items-center gap-1 text-[9px] uppercase font-bold text-accent-cyan bg-accent-cyan/10 px-1.5 py-0.5 rounded border border-accent-cyan/35 w-fit">
              <UserCheck size={10} /> {t("exclusive")}
            </span>
          )}
        </div>
        <span className="text-xs font-bold uppercase text-accent-magenta bg-accent-magenta/10 px-2.5 py-1 rounded-full">
          {coupon.discount_type === "percentage" ? `${coupon.discount_value}%` : `$${coupon.discount_value} MXN`}
        </span>
      </div>

      {/* Información de validez */}
      <div className="text-xs text-text-secondary space-y-1">
        <p>{t("minOrder")}: ${coupon.min_order_amount} MXN</p>
        <p>{t("validFrom")}: {new Date(coupon.valid_from).toLocaleDateString()}</p>
        {coupon.valid_until && (
          <p>{t("validUntil")}: {new Date(coupon.valid_until).toLocaleDateString()}</p>
        )}
      </div>

      {/* Contadores globales y personales */}
      <div className="border-t border-border-subtle/30 pt-3 space-y-2">
        {coupon.usage_limit !== null && (
          <div className="text-xs font-semibold flex items-center justify-between">
            <span className="text-text-secondary">{t("globalAvailability")}</span>
            <span className={getGlobalUsesColor(coupon.usage_limit, coupon.used_count)}>
              {t("remaining", { count: remainingGlobal ?? 0 })}
            </span>
          </div>
        )}
        {user && (
          <div className="text-xs font-semibold flex items-center justify-between border-t border-border-subtle/20 pt-2">
            <span className="text-text-secondary">{t("yourUses")}</span>
            <span className="text-accent-cyan font-bold font-mono">
              {coupon.personal_uses || 0}
              {coupon.max_uses_per_user ? ` / ${coupon.max_uses_per_user} ${t("max")}` : t("noLimit")}
            </span>
          </div>
        )}
      </div>

      {/* Contador regresivo o etiqueta de próximo */}
      {isUpcoming && (
        <div className="flex items-center gap-2 text-amber-500 bg-amber-500/10 px-3 py-2 rounded-lg text-xs font-semibold mt-1">
          <Clock size={14} className="animate-pulse" />
          <span>{countdownLabel}: {countdownValue}</span>
        </div>
      )}
      {isActive && validUntil && countdownValue && (
        <div className="flex items-center gap-2 text-accent-mint bg-accent-mint/10 px-3 py-2 rounded-lg text-xs font-semibold mt-1">
          <Clock size={14} />
          <span>{countdownLabel}: {countdownValue}</span>
        </div>
      )}
      {isUpcoming && (
        <div className="text-xs font-bold uppercase text-amber-500 text-center tracking-wider mt-1">
          {t("upcoming")}
        </div>
      )}
      {isExpired && (
        <div className="text-xs font-bold uppercase text-error text-center tracking-wider mt-1">
          {t("expired")}
        </div>
      )}

      {/* Botón copiar */}
      <button
        onClick={handleCopy}
        disabled={isDisabled}
        className={`flex items-center justify-center gap-2 w-full py-2.5 rounded-xl transition-all text-xs uppercase font-bold tracking-wider mt-2 cursor-pointer ${
          isDisabled
            ? "bg-bg-primary border border-border-subtle text-text-secondary/50 cursor-not-allowed"
            : "bg-accent-cyan/10 text-accent-cyan hover:bg-accent-cyan hover:text-bg-primary hover:shadow-[0_0_10px_var(--accent-cyan)]"
        }`}
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
        {copied ? t("copied") : t("copy")}
      </button>
    </div>
  );
}