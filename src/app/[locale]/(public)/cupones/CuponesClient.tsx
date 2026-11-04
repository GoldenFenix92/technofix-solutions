"use client";

import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "next-intl";
import CouponCard from "@/components/CouponCard";
import { AlertCircle, Ticket, ShoppingBag, Calendar } from "lucide-react";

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

interface CouponUsage {
  id: string;
  created_at: string;
  coupon_id: number;
  order_id: number;
  coupons: { code: string; discount_type: string; discount_value: number };
  orders: { id: number; status: string; total: number };
}

export default function CuponesClient({
  initialCoupons,
  user,
  couponsEnabled = true,
}: {
  initialCoupons: Coupon[];
  user: any;
  couponsEnabled?: boolean;
}) {
  const t = useTranslations("coupon");
  const [usages, setUsages] = useState<CouponUsage[]>([]);
  const [loadingUsages, setLoadingUsages] = useState(false);

  const visibleCoupons = couponsEnabled
    ? initialCoupons.filter((c) => c.active !== false)
    : [];

  const fetchUsages = useCallback(async () => {
    if (!user) return;
    setLoadingUsages(true);
    try {
      const res = await fetch("/api/coupons/usages");
      if (res.ok) setUsages(await res.json());
    } catch { /* ignore */ }
    setLoadingUsages(false);
  }, [user]);

  useEffect(() => {
    if (user) fetchUsages();
  }, [user, fetchUsages]);

  const discountLabel = (u: CouponUsage) =>
    u.coupons.discount_type === "percentage"
      ? `${u.coupons.discount_value}%`
      : `$${u.coupons.discount_value} MXN`;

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
        {visibleCoupons.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 border border-dashed border-border-subtle rounded-3xl bg-bg-secondary/10">
            <AlertCircle size={48} className="text-text-secondary/40 mb-4" />
            <h3 className="text-lg font-bold text-text-primary mb-1">{t("noCouponsTitle")}</h3>
            <p className="text-text-secondary text-sm">{t("noCouponsDesc")}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleCoupons.map((coupon) => (
              <CouponCard key={coupon.id} coupon={coupon} user={user} />
            ))}
          </div>
        )}

        {/* Usage History */}
        {user && (
          <section className="border-t border-border-subtle pt-10">
            <div className="flex items-center gap-2 mb-6">
              <Ticket size={20} className="text-accent-magenta" />
              <h2 className="text-xl font-bold font-mono text-text-primary">{t("usageHistory")}</h2>
            </div>

            {loadingUsages ? (
              <div className="text-center py-8 text-text-secondary">{t("loading")}</div>
            ) : usages.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 border border-dashed border-border-subtle rounded-2xl bg-bg-secondary/10">
                <ShoppingBag size={36} className="text-text-secondary/30 mb-3" />
                <p className="text-text-secondary text-sm">{t("noUsageHistory")}</p>
              </div>
            ) : (
              <div className="bg-bg-secondary/40 border border-border-subtle rounded-2xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border-subtle text-text-secondary text-xs uppercase tracking-wider">
                      <th className="text-left p-3">{t("code")}</th>
                      <th className="text-left p-3">{t("discount")}</th>
                      <th className="text-left p-3">{t("orderLabel")}</th>
                      <th className="text-left p-3">{t("dateLabel")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usages.map((u) => (
                      <tr key={u.id} className="border-b border-border-subtle/50 hover:bg-bg-elevated/30 transition-colors">
                        <td className="p-3 font-mono text-accent-cyan font-bold">{u.coupons.code}</td>
                        <td className="p-3 text-text-primary">{discountLabel(u)}</td>
                        <td className="p-3">
                          <span className="flex items-center gap-1.5 text-text-secondary">
                            <ShoppingBag size={14} />
                            #{u.order_id}
                            <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-bg-primary/50 text-text-secondary/70">
                              {u.orders.status}
                            </span>
                          </span>
                        </td>
                        <td className="p-3 text-text-secondary">
                          <span className="flex items-center gap-1.5">
                            <Calendar size={14} />
                            {new Date(u.created_at).toLocaleDateString()}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
