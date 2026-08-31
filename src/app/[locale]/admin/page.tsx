"use client";

import { useEffect, useState, useCallback } from "react";
import { useTranslations } from "next-intl";
import { RefreshCw, Package, Ticket, ShoppingBag, Users, Calendar, Layers, AlertTriangle, CreditCard, Activity } from "lucide-react";
import { Link } from "@/i18n/routing";

export default function AdminDashboard() {
  const t = useTranslations("admin.dashboard");
  const [counts, setCounts] = useState({
    products: 0,
    coupons: 0,
    orders: 0,
    users: 0,
    bundles: 0,
    appointments: 0,
    errorReports: 0,
  });
  const [loading, setLoading] = useState(false);

  const fetchCounts = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/dashboard");
    if (res.ok) {
      const data = await res.json();
      setCounts(data);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchCounts(); }, [fetchCounts]);

  const cards = [
    { labelKey: "cards.analytics", value: "GA4 ⚡", color: "var(--accent-mint)", icon: Activity, href: "/admin/analiticas" },
    { labelKey: "cards.products", value: counts.products, color: "var(--accent-mint)", icon: Package },
    { labelKey: "cards.bundles", value: counts.bundles, color: "var(--accent-cyan)", icon: Layers },
    { labelKey: "cards.coupons", value: counts.coupons, color: "var(--accent-magenta)", icon: Ticket },
    { labelKey: "cards.orders", value: counts.orders, color: "var(--accent-cyan)", icon: ShoppingBag },
    { labelKey: "cards.users", value: counts.users, color: "var(--success)", icon: Users },
    { labelKey: "cards.appointments", value: counts.appointments, color: "var(--accent-mint)", icon: Calendar },
    { labelKey: "cards.errorReports", value: counts.errorReports, color: "var(--error)", icon: AlertTriangle },
    { labelKey: "cards.testCheckout", value: "→", color: "var(--accent-mint)", icon: CreditCard, href: "/checkout" },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold font-mono text-text-primary">{t("title")}</h1>
        <button
          onClick={fetchCounts}
          disabled={loading}
          className="p-2 rounded-lg hover:bg-bg-secondary transition-colors cursor-pointer"
          title={t("refresh")}
        >
          <RefreshCw size={18} className={`text-text-secondary ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => card.href ? (
          <Link
            key={card.labelKey}
            href={card.href}
            className="bg-bg-secondary border border-border-subtle rounded-xl p-6 hover:border-accent-mint transition-all shadow-sm flex items-center justify-between cursor-pointer"
          >
            <div>
              <p className="text-text-secondary text-sm">{t(card.labelKey)}</p>
              <p className="text-3xl font-bold mt-2" style={{ color: card.color }}>
                {card.value}
              </p>
            </div>
            <card.icon size={32} className="text-text-secondary/30" />
          </Link>
        ) : (
          <div
            key={card.labelKey}
            className="bg-bg-secondary border border-border-subtle rounded-xl p-6 hover:border-border-neon transition-all shadow-sm flex items-center justify-between"
          >
            <div>
              <p className="text-text-secondary text-sm">{t(card.labelKey)}</p>
              <p className="text-3xl font-bold mt-2" style={{ color: card.color }}>
                {card.value}
              </p>
            </div>
            <card.icon size={32} className="text-text-secondary/30" />
          </div>
        ))}
      </div>
    </div>
  );
}