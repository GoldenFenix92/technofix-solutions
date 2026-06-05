import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyAdminAccess } from "@/lib/api-auth";

const HANDLERS: Record<string, (supabase: ReturnType<typeof createServiceClient>) => Promise<any[]>> = {
  counts: async (supabase) => {
    const tables = [
      "categories", "products", "bundles", "coupons",
      "orders", "profiles", "external_products", "notifications",
    ];
    const results: { tabla: string; total: number }[] = [];
    for (const t of tables) {
      const { count } = await supabase.from(t).select("*", { count: "exact", head: true });
      results.push({ tabla: t, total: count ?? 0 });
    }
    return results;
  },

  recentOrders: async (supabase) => {
    const { data } = await supabase
      .from("orders")
      .select("id, user_id, status, total, payment_method, created_at")
      .order("created_at", { ascending: false })
      .limit(20);
    return data ?? [];
  },

  topProducts: async (supabase) => {
    const { data: products } = await supabase.from("products").select("id, name_es, price");
    const { data: items } = await supabase.from("order_items").select("product_id");
    const counts: Record<number, number> = {};
    for (const item of items ?? []) {
      counts[item.product_id] = (counts[item.product_id] || 0) + 1;
    }
    return (products ?? [])
      .map((p) => ({ name_es: p.name_es, price: p.price, veces_vendido: counts[p.id] || 0 }))
      .sort((a, b) => b.veces_vendido - a.veces_vendido)
      .slice(0, 10);
  },

  usersWithOrders: async (supabase) => {
    const { data: profiles } = await supabase.from("profiles").select("id, full_name, email, phone");
    const { data: orders } = await supabase.from("orders").select("user_id, total");
    const totals: Record<string, { ordenes: number; gastado: number }> = {};
    for (const o of orders ?? []) {
      if (!totals[o.user_id]) totals[o.user_id] = { ordenes: 0, gastado: 0 };
      totals[o.user_id].ordenes++;
      totals[o.user_id].gastado += Number(o.total) || 0;
    }
    return (profiles ?? [])
      .map((p) => ({
        full_name: p.full_name,
        email: p.email,
        phone: p.phone,
        total_ordenes: totals[p.id]?.ordenes || 0,
        gastado: totals[p.id]?.gastado || 0,
      }))
      .sort((a, b) => b.gastado - a.gastado);
  },

  activeCoupons: async (supabase) => {
    const { data } = await supabase
      .from("coupons")
      .select("code, discount_type, discount_value, used_count, usage_limit, valid_from, valid_until")
      .eq("active", true)
      .order("valid_until", { ascending: true, nullsFirst: false });
    return data ?? [];
  },

  recentNotifications: async (supabase) => {
    const { data } = await supabase
      .from("notifications")
      .select("id, type, title_es, user_id, active, created_at")
      .order("created_at", { ascending: false })
      .limit(30);
    return (data ?? []).map((n: any) => ({
      ...n,
      personal: n.user_id !== null,
      user_id: undefined,
    }));
  },

  appointmentSlots: async (supabase) => {
    const { data: slots } = await supabase
      .from("appointment_slots")
      .select("date, time, is_active")
      .order("date", { ascending: false })
      .order("time", { ascending: true })
      .limit(50);
    const { data: orders } = await supabase.from("orders").select("appointment_date, appointment_time");
    const counts: Record<string, number> = {};
    for (const o of orders ?? []) {
      const key = `${o.appointment_date}|${o.appointment_time}`;
      counts[key] = (counts[key] || 0) + 1;
    }
    return (slots ?? []).map((s) => ({
      date: s.date,
      time: s.time,
      is_active: s.is_active,
      citas: counts[`${s.date}|${s.time}`] || 0,
    }));
  },

  externalProducts: async (supabase) => {
    const { data } = await supabase
      .from("external_products")
      .select("name_es, price, store_name, active, last_synced_at")
      .order("last_synced_at", { ascending: false, nullsFirst: false });
    return data ?? [];
  },

  topUsersByCoupons: async (supabase) => {
    const { data: profiles } = await supabase.from("profiles").select("id, full_name");
    const { data: usages } = await supabase.from("coupon_usages").select("user_id");
    const counts: Record<string, number> = {};
    for (const u of usages ?? []) {
      counts[u.user_id] = (counts[u.user_id] || 0) + 1;
    }
    return (profiles ?? [])
      .map((p) => ({ user_id: p.id, full_name: p.full_name, usos: counts[p.id] || 0 }))
      .sort((a, b) => b.usos - a.usos)
      .slice(0, 10);
  },
};

export async function POST(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const { key } = await request.json();

  if (!key || !HANDLERS[key]) {
    return NextResponse.json({ error: "Query key no válida" }, { status: 400 });
  }

  const supabase = createServiceClient();

  try {
    const result = await HANDLERS[key](supabase);
    return NextResponse.json({ result });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Error al ejecutar la consulta" }, { status: 500 });
  }
}
