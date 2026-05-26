import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyAdminAccess } from "@/lib/api-auth";

// Orden de tablas para TRUNCATE (no es crítico porque usamos CASCADE)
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

// Script de datos de prueba
const SEED_USERS_SQL = `
-- Crear usuarios de prueba (debes ejecutar esto en el SQL Editor de Supabase)
-- Las contraseñas son '123456'

-- 1. Admin
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, raw_user_meta_data)
VALUES (
  gen_random_uuid(),
  'admin@technofix.com',
  '$2a$10$xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx', -- Reemplaza con hash real
  now(),
  '{"full_name":"Admin Principal"}'
);

-- 2. Cliente
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, raw_user_meta_data)
VALUES (
  gen_random_uuid(),
  'cliente@technofix.com',
  '$2a$10$xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx', -- Reemplaza con hash real
  now(),
  '{"full_name":"Cliente Demo"}'
);

-- Nota: Para generar el hash de la contraseña, usa la función crypt() de pgcrypto o crea los usuarios desde el panel de Supabase Authentication.
-- Este script es solo una plantilla. La creación de usuarios con contraseña se recomienda hacer desde la interfaz de Supabase.
`;

const SEED_DATA_SQL = `
-- Datos de prueba para la tienda

-- Categorías
INSERT INTO public.categories (slug, name_es, name_en) VALUES
  ('perifericos', 'Periféricos', 'Peripherals'),
  ('componentes', 'Componentes', 'Components');

-- Productos
INSERT INTO public.products (slug, name_es, name_en, description_es, description_en, price, original_price, stock, image_url, category_id, active) VALUES
  ('mouse-gamer-x1', 'Mouse Gamer X1', 'Gaming Mouse X1', 'Mouse óptico RGB 16000 DPI', 'RGB optical mouse 16000 DPI', 49.99, 79.99, 50, '/images/placeholder-product.png', 1, true),
  ('teclado-mecanico-k100', 'Teclado Mecánico K100', 'Mechanical Keyboard K100', 'Switches Cherry MX, retroiluminado', 'Cherry MX switches, backlit', 89.99, 119.99, 30, '/images/placeholder-product.png', 1, true),
  ('audifonos-rgb-pro', 'Audífonos RGB Pro', 'RGB Pro Headset', 'Sonido envolvente 7.1', '7.1 surround sound', 69.99, 99.99, 20, '/images/placeholder-product.png', 1, true),
  ('monitor-27-4k', 'Monitor 27" 4K', '27" 4K Monitor', 'Resolución 3840x2160, 144Hz', '3840x2160 resolution, 144Hz', 399.99, 499.99, 10, '/images/placeholder-product.png', 2, true),
  ('ram-16gb-ddr5', 'RAM 16GB DDR5', '16GB DDR5 RAM', '5600MHz, CL36', '5600MHz, CL36', 79.99, 89.99, 40, '/images/placeholder-product.png', 2, true),
  ('ssd-1tb-nvme', 'SSD 1TB NVMe', '1TB NVMe SSD', 'Lectura 7000MB/s', 'Read 7000MB/s', 99.99, 129.99, 25, '/images/placeholder-product.png', 2, true),
  ('webcam-4k-pro', 'Webcam 4K Pro', '4K Pro Webcam', 'Autoenfoque, micrófono integrado', 'Autofocus, built-in mic', 59.99, 79.99, 15, '/images/placeholder-product.png', 1, true),
  ('silla-gamer-ergo', 'Silla Gamer Ergonómica', 'Ergonomic Gaming Chair', 'Soporte lumbar ajustable', 'Adjustable lumbar support', 249.99, 299.99, 5, '/images/placeholder-product.png', 2, true);

-- Cupones
INSERT INTO public.coupons (code, discount_type, discount_value, min_order_amount, valid_from, valid_until, usage_limit, active) VALUES
  ('TECHNO10', 'percentage', 10, 50, now(), now() + interval '30 days', 100, true),
  ('ENVIOGRATIS', 'fixed', 15, 80, now(), now() + interval '15 days', 50, true),
  ('VERANO25', 'percentage', 25, 100, now(), now() + interval '7 days', 20, true);

-- Paquete de ejemplo
INSERT INTO public.bundles (name_es, name_en, slug, description_es, description_en, price, original_price, image_url, active) VALUES
  ('Pack Gamer Starter', 'Starter Gamer Pack', 'pack-gamer-starter', 'Mouse + Teclado + Audífonos RGB', 'Mouse + Keyboard + RGB Headset', 169.99, 219.99, '/images/placeholder-product.png', true);

INSERT INTO public.bundle_items (bundle_id, product_id, quantity) VALUES
  (1, 1, 1),
  (1, 2, 1),
  (1, 3, 1);
`;

export async function POST(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();
  const { action, tables } = await request.json();

  if (!action) {
    return NextResponse.json({ error: "Se requiere una acción" }, { status: 400 });
  }

  let script = "";

  switch (action) {
    case "truncate-all":
      script = `-- Vaciar todas las tablas (conserva estructura)\nTRUNCATE TABLE ${ALL_TABLES.join(", ")} RESTART IDENTITY CASCADE;`;
      break;

    case "truncate-selected":
      if (!tables || !Array.isArray(tables) || tables.length === 0) {
        return NextResponse.json({ error: "Selecciona al menos una tabla" }, { status: 400 });
      }
      // Validar que las tablas existen en la lista blanca
      const validTables = tables.filter((t: string) => ALL_TABLES.includes(t));
      if (validTables.length === 0) {
        return NextResponse.json({ error: "Ninguna tabla válida seleccionada" }, { status: 400 });
      }
      script = `-- Vaciar tablas seleccionadas\nTRUNCATE TABLE ${validTables.join(", ")} RESTART IDENTITY CASCADE;`;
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

    default:
      return NextResponse.json({ error: "Acción no válida" }, { status: 400 });
  }

  return NextResponse.json({ script });
}