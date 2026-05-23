"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";

export default function AdminDashboard() {
  const [counts, setCounts] = useState({ products: 0, coupons: 0, orders: 0, users: 0 });
  const [loading, setLoading] = useState(false);
  const supabase = createClient();
  const t = useTranslations("admin.dashboard");

  const fetchCounts = useCallback(async () => {
    setLoading(true);
    const [products, coupons, orders, users] = await Promise.all([
      supabase.from("products").select("*", { count: "exact", head: true }),
      supabase.from("coupons").select("*", { count: "exact", head: true }),
      supabase.from("orders").select("*", { count: "exact", head: true }),
      supabase.from("profiles").select("*", { count: "exact", head: true }),
    ]);
    setCounts({
      products: products.count ?? 0,
      coupons: coupons.count ?? 0,
      orders: orders.count ?? 0,
      users: users.count ?? 0,
    });
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchCounts();
  }, [fetchCounts]);

  const cards = [
    { labelKey: "cards.products", value: counts.products, color: "var(--accent-mint)" },
    { labelKey: "cards.coupons", value: counts.coupons, color: "var(--accent-cyan)" },
    { labelKey: "cards.orders", value: counts.orders, color: "var(--accent-magenta)" },
    { labelKey: "cards.users", value: counts.users, color: "var(--success)" },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold font-mono text-text-primary">{t("title")}</h1>
        <button
          onClick={fetchCounts}
          disabled={loading}
          className="p-2 rounded-lg hover:bg-bg-secondary transition-colors cursor-pointer disabled:opacity-50"
          title={t("refresh")}
        >
          <RefreshCw size={18} className={`text-text-secondary ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div
            key={card.labelKey}
            className="bg-bg-secondary border border-border-subtle rounded-xl p-6 hover:border-border-neon transition-all shadow-sm"
          >
            <p className="text-text-secondary text-sm">{t(card.labelKey)}</p>
            <p className="text-3xl font-bold mt-2" style={{ color: card.color }}>
              {card.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}