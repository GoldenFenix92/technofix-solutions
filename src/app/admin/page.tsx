"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function AdminDashboard() {
  const [counts, setCounts] = useState({ products: 0, coupons: 0, orders: 0, users: 0 });
  const supabase = createClient();

  useEffect(() => {
    const fetchCounts = async () => {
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
    };
    fetchCounts();
  }, []);

  const cards = [
    { label: "Productos", value: counts.products, color: "var(--accent-mint)" },
    { label: "Cupones", value: counts.coupons, color: "var(--accent-cyan)" },
    { label: "Órdenes", value: counts.orders, color: "var(--accent-magenta)" },
    { label: "Usuarios", value: counts.users, color: "var(--success)" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold font-mono text-text-primary mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="bg-bg-secondary border border-border-subtle rounded-xl p-6 hover:border-border-neon transition-all shadow-sm"
          >
            <p className="text-text-secondary text-sm">{card.label}</p>
            <p className="text-3xl font-bold mt-2" style={{ color: card.color }}>
              {card.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}