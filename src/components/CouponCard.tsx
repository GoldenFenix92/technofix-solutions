"use client";

import { useState } from "react";
import { Copy, Check, Ticket, Calendar, DollarSign } from "lucide-react";
import { useToast } from "@/context/ToastContext";

interface CouponCardProps {
  coupon: {
    id: number;
    code: string;
    discount_type: "percentage" | "fixed";
    discount_value: number;
    min_order_amount: number;
    valid_from: string;
    valid_until: string | null;
  };
}

export default function CouponCard({ coupon }: CouponCardProps) {
  const [copied, setCopied] = useState(false);
  const { addToast } = useToast();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(coupon.code);
      setCopied(true);
      addToast(`Código "${coupon.code}" copiado al portapapeles!`, "success");
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      addToast("No se pudo copiar el código.", "error");
    }
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "Sin límite";
    return new Date(dateStr).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="relative bg-bg-secondary/60 backdrop-blur-md border border-border-subtle rounded-2xl p-5 hover:border-border-neon hover:shadow-neon-mint transition-all duration-300 flex flex-col justify-between overflow-hidden">
      {/* Side notches to look like a ticket */}
      <div className="absolute top-1/2 -left-3 -translate-y-1/2 w-6 h-6 bg-bg-primary border-r border-border-subtle rounded-full z-10" />
      <div className="absolute top-1/2 -right-3 -translate-y-1/2 w-6 h-6 bg-bg-primary border-l border-border-subtle rounded-full z-10" />

      {/* Coupon Details */}
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border-subtle/50 pb-3">
          <div className="flex items-center gap-2">
            <Ticket className="text-accent-mint animate-pulse" size={20} />
            <span className="text-[10px] font-bold uppercase tracking-wider text-accent-mint bg-accent-mint/10 border border-accent-mint/20 px-2.5 py-0.5 rounded-full">
              Cupón Activo
            </span>
          </div>
          <span className="text-xl font-bold font-mono text-text-primary">
            {coupon.discount_type === "percentage" ? `${coupon.discount_value}%` : `$${coupon.discount_value}`}
            <span className="text-xs text-text-secondary font-medium ml-1">OFF</span>
          </span>
        </div>

        {/* Code display */}
        <div className="bg-bg-primary/80 border border-border-subtle/80 rounded-xl p-3 flex items-center justify-between gap-3 shadow-inner">
          <span className="font-mono text-lg font-bold text-accent-cyan tracking-wider select-all">
            {coupon.code}
          </span>
          <button
            onClick={handleCopy}
            className={`flex items-center justify-center p-2 rounded-lg border transition-all cursor-pointer ${
              copied
                ? "bg-success/15 border-success/30 text-success shadow-neon-mint/10"
                : "bg-bg-secondary border-border-subtle text-text-secondary hover:text-text-primary hover:border-border-neon"
            }`}
            title="Copiar código"
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
          </button>
        </div>

        {/* Requirements & Dates */}
        <div className="space-y-2 text-xs text-text-secondary font-medium">
          <div className="flex items-center gap-2">
            <DollarSign size={14} className="text-accent-cyan" />
            <span>Compra mínima: <strong>${coupon.min_order_amount}</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar size={14} className="text-accent-cyan" />
            <span>Vence el: <strong className="text-text-primary">{formatDate(coupon.valid_until)}</strong></span>
          </div>
        </div>
      </div>

      {/* Lower decoration */}
      <div className="border-t border-dashed border-border-subtle/50 pt-3 mt-4 flex items-center justify-center">
        <span className="text-[9px] uppercase tracking-widest text-text-secondary/50 font-bold">
          TechnoFix Solutions
        </span>
      </div>
    </div>
  );
}
