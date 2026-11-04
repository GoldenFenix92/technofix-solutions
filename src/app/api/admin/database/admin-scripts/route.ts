import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAccess } from "@/lib/api-auth";

// Orden de tablas para TRUNCATE (con CASCADE no es crítico)
const ALL_TABLES = [
  "notification_reads",
  "notifications",
  "order_items",
  "orders",
  "bundle_items",
  "bundles",
  "products",
  "coupons",
  "categories",
  "payment_settings",
  "appointment_slots",
  "profiles",
];

const SEQUENCE_TABLES = [
  { table: "categories", column: "id", seq: "categories_id_seq" },
  { table: "products", column: "id", seq: "products_id_seq" },
  { table: "coupons", column: "id", seq: "coupons_id_seq" },
  { table: "bundles", column: "id", seq: "bundles_id_seq" },
  { table: "orders", column: "id", seq: "orders_id_seq" },
  { table: "order_items", column: "id", seq: "order_items_id_seq" },
  { table: "notifications", column: "id", seq: "notifications_id_seq" },
  { table: "external_products", column: "id", seq: "external_products_id_seq" },
  { table: "favorites", column: "id", seq: "favorites_id_seq" },
  { table: "admin_keys", column: "id", seq: "admin_keys_id_seq" },
  { table: "payment_settings", column: "id", seq: "payment_settings_id_seq" },
  { table: "appointment_slots", column: "id", seq: "appointment_slots_id_seq" },
];

const SEED_USERS_SQL = `-- Crear usuarios de prueba (debes ejecutar esto en el SQL Editor de Supabase)
-- Las contraseñas son '123456'
-- 1. Admin
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, raw_user_meta_data)
VALUES (
  gen_random_uuid(),
  'admin@technofix.com',
  '$2a$10$xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  now(),
  '{"full_name":"Admin Principal"}'
);
-- 2. Cliente
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, raw_user_meta_data)
VALUES (
  gen_random_uuid(),
  'cliente@technofix.com',
  '$2a$10$xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  now(),
  '{"full_name":"Cliente Demo"}'
);
`;

const SEED_DATA_SQL = `-- Datos de prueba para la tienda
-- Categorías
INSERT INTO public.categories (slug, name_es, name_en) VALUES
  ('perifericos', 'Periféricos', 'Peripherals'),
  ('componentes', 'Componentes', 'Components');
-- Servicios y Productos TechnoFix
INSERT INTO public.products (slug, name_es, name_en, description_es, description_en, price, original_price, stock, item_type, image_url, category_id, active) VALUES
  ('mouse-gamer-x1', 'Mouse Gamer X1', 'Gaming Mouse X1', 'Mouse óptico RGB 16000 DPI', 'RGB optical mouse 16000 DPI', 490.00, 690.00, 50, 'product', '/images/placeholder-product.webp', 1, true),
  ('teclado-mecanico-k100', 'Teclado Mecánico K100', 'Mechanical Keyboard K100', 'Switches Cherry MX, retroiluminado', 'Cherry MX switches, backlit', 890.00, 1190.00, 30, 'product', '/images/placeholder-product.webp', 1, true);
-- Cupones
INSERT INTO public.coupons (code, discount_type, discount_value, min_order_amount, valid_from, valid_until, usage_limit, active) VALUES
  ('TECHNO10', 'percentage', 10, 50, now(), now() + interval '30 days', 100, true),
  ('ENVIOGRATIS', 'fixed', 15, 80, now(), now() + interval '15 days', 50, true);
-- Paquete de ejemplo
INSERT INTO public.bundles (name_es, name_en, slug, description_es, description_en, price, original_price, image_url, active) VALUES
  ('Pack Gamer Starter', 'Starter Gamer Pack', 'pack-gamer-starter', 'Mouse + Teclado', 'Mouse + Keyboard', 99.99, 149.99, '/images/placeholder-product-dark.webp', true);
INSERT INTO public.bundle_items (bundle_id, product_id, quantity) VALUES (1, 1, 1), (1, 2, 1);
`;

const READ_ONLY_QUERIES: Record<string, string> = {
  "counts": "-- Conteo de registros por tabla\nSELECT 'categories' AS tabla, COUNT(*) AS total FROM public.categories\nUNION ALL SELECT 'products', COUNT(*) FROM public.products\nUNION ALL SELECT 'bundles', COUNT(*) FROM public.bundles\nUNION ALL SELECT 'coupons', COUNT(*) FROM public.coupons\nUNION ALL SELECT 'orders', COUNT(*) FROM public.orders\nUNION ALL SELECT 'profiles', COUNT(*) FROM public.profiles\nUNION ALL SELECT 'external_products', COUNT(*) FROM public.external_products\nUNION ALL SELECT 'notifications', COUNT(*) FROM public.notifications\nORDER BY tabla;",
  "recentOrders": "SELECT id, user_id, status, total, payment_method, created_at FROM public.orders ORDER BY created_at DESC LIMIT 20;",
  "topProducts": "SELECT p.name_es, p.price, COUNT(oi.id) AS veces_vendido FROM public.products p LEFT JOIN public.order_items oi ON oi.product_id = p.id GROUP BY p.id, p.name_es, p.price ORDER BY veces_vendido DESC LIMIT 10;",
  "usersWithOrders": "SELECT pr.full_name, pr.email, pr.phone, COUNT(o.id) AS total_ordenes, COALESCE(SUM(o.total), 0) AS gastado FROM public.profiles pr LEFT JOIN public.orders o ON o.user_id = pr.id GROUP BY pr.id, pr.full_name, pr.email, pr.phone ORDER BY gastado DESC;",
  "activeCoupons": "SELECT code, discount_type, discount_value, used_count, usage_limit, valid_from, valid_until FROM public.coupons WHERE active = true ORDER BY valid_until IS NULL, valid_until ASC;",
  "recentNotifications": "SELECT id, type, title_es, user_id IS NOT NULL AS personal, active, created_at FROM public.notifications ORDER BY created_at DESC LIMIT 30;",
  "appointmentSlots": "SELECT aslot.date, aslot.time, aslot.is_active, COUNT(o.id) AS citas FROM public.appointment_slots aslot LEFT JOIN public.orders o ON o.appointment_date = aslot.date::text AND o.appointment_time = aslot.time GROUP BY aslot.date, aslot.time, aslot.is_active ORDER BY aslot.date DESC, aslot.time ASC LIMIT 50;",
  "externalProducts": "SELECT name_es, price, store_name, active, last_synced_at FROM public.external_products ORDER BY last_synced_at DESC NULLS LAST;",
  "topUsersByCoupons": "SELECT cu.user_id, pr.full_name, COUNT(*) AS usos FROM public.coupon_usages cu LEFT JOIN public.profiles pr ON pr.id = cu.user_id GROUP BY cu.user_id, pr.full_name ORDER BY usos DESC LIMIT 10;",
};

export async function POST(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const { action, tables } = await request.json();

  if (!action) {
    return NextResponse.json({ error: "Se requiere una acción", errorKey: "admin.errors.actionRequired" }, { status: 400 });
  }

  let script = "";

  switch (action) {
    case "truncate-all":
      script = `-- Vaciar todas las tablas (conserva estructura)\nTRUNCATE TABLE ${ALL_TABLES.join(", ")} RESTART IDENTITY CASCADE;`;
      break;

    case "truncate-selected":
      if (!tables || !Array.isArray(tables) || tables.length === 0) {
        return NextResponse.json({ error: "Selecciona al menos una tabla", errorKey: "admin.errors.selectAtLeastOneTable" }, { status: 400 });
      }
      const validTables = tables.filter((t: string) => ALL_TABLES.includes(t));
      if (validTables.length === 0) {
        return NextResponse.json({ error: "Ninguna tabla válida seleccionada" }, { status: 400 });
      }
      script = `-- Vaciar tablas seleccionadas\nTRUNCATE TABLE ${validTables.join(", ")} RESTART IDENTITY CASCADE;`;
      break;

    case "reset-ids":
      const targetTables = tables && Array.isArray(tables) && tables.length > 0
        ? SEQUENCE_TABLES.filter((st) => tables.includes(st.table))
        : SEQUENCE_TABLES;
      if (targetTables.length === 0) {
        return NextResponse.json({ error: "Ninguna tabla válida seleccionada", errorKey: "admin.errors.noValidTables" }, { status: 400 });
      }
      script = targetTables.map((st) =>
        `SELECT setval('${st.seq}', COALESCE((SELECT MAX(${st.column}) FROM public.${st.table}), 0));`
      ).join("\n");
      script = "-- Resetear secuencias ID\n" + script;
      break;

    case "seed-users":
      script = SEED_USERS_SQL;
      break;

    case "seed-data":
      script = SEED_DATA_SQL;
      break;

    case "truncate-and-seed":
      script = `-- 1. Vaciar todas las tablas\nTRUNCATE TABLE ${ALL_TABLES.join(", ")} RESTART IDENTITY CASCADE;\n\n-- 2. Insertar datos de prueba\n${SEED_DATA_SQL}`;
      break;

    case "readonly-query":
      const queryKey = tables as unknown as string;
      if (!queryKey || !READ_ONLY_QUERIES[queryKey]) {
        return NextResponse.json({ error: "Query no encontrada", errorKey: "admin.errors.queryNotFound" }, { status: 400 });
      }
      script = READ_ONLY_QUERIES[queryKey];
      break;

    default:
      return NextResponse.json({ error: "Acción no válida", errorKey: "admin.errors.invalidAction" }, { status: 400 });
  }

  return NextResponse.json({ script });
}

export async function GET(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const queries = Object.keys(READ_ONLY_QUERIES).map((key) => ({
    key,
    label_es: QUERY_LABELS_ES[key] || key,
    label_en: QUERY_LABELS_EN[key] || key,
    query: READ_ONLY_QUERIES[key],
  }));

  return NextResponse.json({ queries, sequence_tables: SEQUENCE_TABLES });
}

const QUERY_LABELS_ES: Record<string, string> = {
  counts: "Conteo de registros por tabla",
  recentOrders: "Últimas 20 órdenes",
  topProducts: "Productos más vendidos",
  usersWithOrders: "Usuarios con órdenes (gasto total)",
  activeCoupons: "Cupones activos",
  recentNotifications: "Últimas 30 notificaciones",
  appointmentSlots: "Slots de citas (últimos 50)",
  externalProducts: "Productos externos",
  topUsersByCoupons: "Top usuarios por uso de cupones",
};

const QUERY_LABELS_EN: Record<string, string> = {
  counts: "Record counts per table",
  recentOrders: "Last 20 orders",
  topProducts: "Best selling products",
  usersWithOrders: "Users with orders (total spent)",
  activeCoupons: "Active coupons",
  recentNotifications: "Last 30 notifications",
  appointmentSlots: "Appointment slots (last 50)",
  externalProducts: "External products",
  topUsersByCoupons: "Top users by coupon usage",
};
