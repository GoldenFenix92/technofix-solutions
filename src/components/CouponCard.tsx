"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Copy, Check } from "lucide-react";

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

  const handleCopy = () => {
    navigator.clipboard.writeText(coupon.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-bg-secondary/60 backdrop-blur-md border border-border-subtle rounded-2xl p-6 hover:border-accent-cyan hover:shadow-[0_0_15px_var(--accent-cyan)] transition-all duration-300 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <span className="text-lg font-bold font-mono text-accent-cyan">{coupon.code}</span>
        <span className="text-xs font-bold uppercase text-accent-magenta bg-accent-magenta/10 px-2 py-1 rounded-full">
          {coupon.discount_type === "percentage" ? `${coupon.discount_value}%` : `$${coupon.discount_value}`}
        </span>
      </div>
      <div className="text-xs text-text-secondary space-y-1">
        <p>{t("minOrder")}: ${coupon.min_order_amount}</p>
        <p>{t("expires")}: {coupon.valid_until ? new Date(coupon.valid_until).toLocaleDateString() : t("noExpiration")}</p>
      </div>
      <button
        onClick={handleCopy}
        className="flex items-center justify-center gap-2 w-full py-2 bg-accent-cyan/10 text-accent-cyan rounded-xl hover:bg-accent-cyan hover:text-bg-primary transition-all text-xs uppercase font-bold tracking-wider"
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
        {copied ? t("copied") : t("copy")}
      </button>
    </div>
  );
}