"use client";

import { useTranslations } from "next-intl";
import CouponCard from "@/components/CouponCard";
import { AlertCircle } from "lucide-react";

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
  active: boolean;
  personal_uses?: number;
}

export default function CuponesClient({ initialCoupons, user }: { initialCoupons: Coupon[]; user: any }) {
  const t = useTranslations("coupon");
  const tc = useTranslations("common");

  return (
    <div className="min-h-screen bg-bg-primary py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* Banner */}
        <div className="relative rounded-3xl overflow-hidden bg-bg-secondary/40 backdrop-blur-md border border-border-subtle p-8 md:p-12 shadow-lg flex flex-col justify-center min-h-[220px]">
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent-cyan/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent-magenta/10 rounded-full blur-3xl pointer-events-none" />
          <h1 className="text-3xl md:text-5xl font-extrabold font-sans text-text-primary tracking-tight mb-2">
            {t("bannerTitle")} <span className="text-accent-cyan font-mono text-glow">{t("bannerTitle")}</span>
          </h1>
          <p className="text-text-secondary text-sm md:text-lg max-w-xl">{t("bannerDesc")}</p>
        </div>

        {/* Coupon Grid */}
        {initialCoupons.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 border border-dashed border-border-subtle rounded-3xl bg-bg-secondary/10">
            <AlertCircle size={48} className="text-text-secondary/40 mb-4" />
            <h3 className="text-lg font-bold text-text-primary mb-1">{t("noCouponsTitle")}</h3>
            <p className="text-text-secondary text-sm">{t("noCouponsDesc")}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {initialCoupons.map((coupon) => (
              <CouponCard key={coupon.id} coupon={coupon} user={user} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}