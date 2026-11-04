-- ============================================================
-- TECHNOFIX SOLUTIONS – DATOS DE PRUEBA (DEMO) - SAFE SEED
-- ============================================================
-- USUARIOS DE PRUEBA (crear manualmente desde la app):
--   Admin:  admin@technofix.com  / TechnoFix2024!
--   Cliente: cliente@technofix.com / TechnoFix2024!
--
-- IMPORTANTE: Este seed NO inserta registros en auth.users.
-- Los usuarios deben crearse desde el formulario de registro
-- de la aplicación. Luego ejecuta los comandos SQL indicados
-- en docs/DEVELOPER.md para confirmar email y asignar roles.
-- ============================================================

-- ============================================================
-- 1. CATEGORÍAS
-- ============================================================
INSERT INTO public.categories (slug, name_es, name_en) VALUES
  ('activacion-digital', 'Activación Digital', 'Digital Activation'),
  ('servicio-remoto', 'Servicio Remoto', 'Remote Service'),
  ('servicio-presencial', 'Servicio Presencial', 'In-person Service'),
  ('respaldos', 'Respaldos', 'Backup'),
  ('hardware-accesorios', 'Hardware y Accesorios', 'Hardware & Accessories')
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- 2. PRODUCTOS
-- ============================================================
WITH cat AS (
  SELECT
    MAX(CASE WHEN slug = 'activacion-digital' THEN id END)     AS activacion_digital_id,
    MAX(CASE WHEN slug = 'servicio-remoto' THEN id END)       AS servicio_remoto_id,
    MAX(CASE WHEN slug = 'servicio-presencial' THEN id END)   AS servicio_presencial_id,
    MAX(CASE WHEN slug = 'respaldos' THEN id END)             AS respaldos_id
  FROM public.categories
),
vals AS (
  VALUES
  ('activacion-office-2024',
   'Activación Microsoft Office 2024 LTSC', 'Microsoft Office 2024 LTSC Activation',
   'Activación por clave OEM (se vincula a la placa madre de por vida) o por parche (instalación inmediata).',
   'OEM Key Activation (linked to motherboard for life) or Patch (immediate installation).',
   700.00, NULL, 100,
   'activacion-digital', true,
   '[{"id":"parche1","name_es":"Parche","name_en":"Patch","price_modifier":450}]'::jsonb,
   'Envío Máximo 1 Semana', 'Max delivery: 1 week',
   'Garantía de 1 Mes', '1 Month Warranty',
   'Devolución 1-3 Días', 'Returns 1-3 Days',
   true),

  ('activacion-office-2021',
   'Activación Microsoft Office 2021 LTSC', 'Microsoft Office 2021 LTSC Activation',
   'Activación por clave OEM o parche.', 'OEM Key or Patch activation.',
   600.00, NULL, 100,
   'activacion-digital', true,
   '[{"id":"parche2","name_es":"Parche","name_en":"Patch","price_modifier":450}]'::jsonb,
   'Envío Máximo 1 Semana', 'Max delivery: 1 week',
   'Garantía de 1 Mes', '1 Month Warranty',
   'Devolución 1-3 Días', 'Returns 1-3 Days',
   true),

  ('activacion-windows-11',
   'Activación Windows 11 (Cualquier Versión)', 'Windows 11 Activation (Any Version)',
   'Activación del SO mediante clave OEM vinculada a la tarjeta madre (de por vida).',
   'OS activation via OEM key linked to motherboard (lifetime).',
   900.00, NULL, 100,
   'activacion-digital', true,
   '[{"id":"patch11","name_es":"Parche","name_en":"Patch","price_modifier":498}]'::jsonb,
   'Envío Máximo 1 Semana', 'Max delivery: 1 week',
   'Garantía de 1 Mes', '1 Month Warranty',
   'Devolución 1-3 Días', 'Returns 1-3 Days',
   true),

  ('activacion-windows-10',
   'Activación Windows 10 (Cualquier Versión)', 'Windows 10 Activation (Any Version)',
   'Activación del SO mediante clave OEM. Incluye servicio a domicilio o remoto.',
   'OS activation via OEM key. Includes on-site or remote service.',
   800.00, NULL, 100,
   'activacion-digital', true,
   '[{"id":"patch10","name_es":"Parche","name_en":"Patch","price_modifier":500}]'::jsonb,
   'Envío Máximo 1 Semana', 'Max delivery: 1 week',
   'Garantía de 1 Mes', '1 Month Warranty',
   'Devolución 1-3 Días', 'Returns 1-3 Days',
   true),

  ('respaldo-archivos-5gb',
   'Respaldo de Archivos (5 GB - 1 Mes en la Nube)', 'File Backup (5 GB - 1 Month Cloud)',
   'Respaldo y/o rescate de archivos hacia almacenamiento externo o nuestra nube.',
   'Backup and/or file recovery to external storage or our cloud.',
   20.00, NULL, 100,
   'respaldos', true,
   '[{"id":"25gb","name_es":"Máximo 25 GB","name_en":"Max 25 GB","price_modifier":100},
     {"id":"50gb","name_es":"Máximo 50 GB","name_en":"Max 50 GB","price_modifier":200},
     {"id":"75gb","name_es":"Máximo 75 GB","name_en":"Max 75 GB","price_modifier":298},
     {"id":"100gb","name_es":"100 GB o Más","name_en":"100 GB or More","price_modifier":500}]'::jsonb,
   NULL, NULL,
   'Garantía de 1 Mes', '1 Month Warranty',
   'Inmediata', 'Immediate',
   true),

  ('ensamble-cpu-laptop',
   'Ensamble de CPU y Laptop', 'CPU and Laptop Assembly',
   'Ensamble completo o parcial de piezas físicas del CPU y/o laptop.',
   'Complete or partial assembly of CPU and/or laptop physical components.',
   400.00, NULL, 100,
   'servicio-presencial', true,
   '[{"id":"cot2","name_es":"Cotización (Hasta 2 Pzas)","name_en":"Quote (Up to 2 pcs)","price_modifier":100},
     {"id":"cot3","name_es":"Cotización (3 Pzas o Más)","name_en":"Quote (3+ pcs)","price_modifier":250},
     {"id":"ens2","name_es":"Cotización y Ensambles (Hasta 2 Pzas)","name_en":"Quote & Assembly (Up to 2 pcs)","price_modifier":400},
     {"id":"ens3","name_es":"Cotización y Ensambles (3 Pzas o Más)","name_en":"Quote & Assembly (3+ pcs)","price_modifier":900}]'::jsonb,
   'Envío Máximo 1 Semana', 'Max delivery: 1 week',
   'Garantía de 1 Mes', '1 Month Warranty',
   'Devolución 1-3 Días', 'Returns 1-3 Days',
   true),

  ('mantenimiento-digital',
   'Mantenimiento Digital', 'Digital Maintenance',
   'Limpieza del software (SO en general), instalación y/o actualizaciones.',
   'Software cleanup (general OS), installation and/or updates.',
   450.00, NULL, 100,
   'servicio-remoto', false,
   '[]'::jsonb,
   NULL, NULL,
   'Garantía de 1 Semana', '1 Week Warranty',
   'Devolución 1-3 Días', 'Returns 1-3 Days',
   true),

  ('mantenimiento-hardware',
   'Mantenimiento de Hardware (Limpieza Física)', 'Hardware Maintenance (Physical Cleaning)',
   'Limpieza del hardware y cambio de pasta térmica.',
   'Hardware cleaning and thermal paste replacement.',
   650.00, NULL, 100,
   'servicio-presencial', false,
   '[]'::jsonb,
   NULL, NULL,
   'Garantía de 1 Mes', '1 Month Warranty',
   'Devolución 1-3 Días', 'Returns 1-3 Days',
   true),

  ('actualizacion-controladores',
   'Actualización de Controladores', 'Driver Update',
   'Actualización e instalación de controladores del SO y software.',
   'OS and software driver updates and installations.',
   500.00, NULL, 100,
   'servicio-remoto', false,
   '[]'::jsonb,
   NULL, NULL,
   'Garantía de 1 Mes', '1 Month Warranty',
   'Devolución 1-3 Días', 'Returns 1-3 Days',
   true),

  ('instalacion-antivirus',
   'Instalación de Antivirus y Seguridad', 'Antivirus & Security Installation',
   'Instalación y configuración de software de seguridad y antivirus.',
   'Security software and antivirus installation & configuration.',
   350.00, NULL, 50,
   'servicio-remoto', false,
   '[]'::jsonb,
   NULL, NULL,
   'Garantía de 1 Mes', '1 Month Warranty',
   'Inmediata', 'Immediate',
   true),

  ('formateo-windows',
   'Formateo e Instalación de Windows', 'Windows Format & Installation',
   'Formateo completo e instalación limpia del sistema operativo Windows.',
   'Full format and clean Windows OS installation.',
   550.00, 700.00, 50,
   'servicio-presencial', true,
   '[{"id":"backup","name_es":"Con Respaldo de Archivos","name_en":"With File Backup","price_modifier":200}]'::jsonb,
   NULL, NULL,
   'Garantía de 1 Mes', '1 Month Warranty',
   'Devolución 1-3 Días', 'Returns 1-3 Days',
   true),

  ('diagnostico-equipo',
   'Diagnóstico de Equipo', 'Equipment Diagnosis',
   'Diagnóstico completo de hardware y software para detectar fallas.',
   'Full hardware and software diagnosis to detect issues.',
   250.00, NULL, 100,
   'servicio-remoto', false,
   '[]'::jsonb,
   NULL, NULL,
   'Garantía de 1 Semana', '1 Week Warranty',
   'Inmediata', 'Immediate',
   true)
)
INSERT INTO public.products (
  slug, name_es, name_en, description_es, description_en,
  price, original_price, stock,
  category_id,
  has_variations, variations,
  tag_shipping_es, tag_shipping_en,
  tag_warranty_es, tag_warranty_en,
  tag_return_es, tag_return_en,
  active
)
SELECT
  v.column1 AS slug,
  v.column2 AS name_es,
  v.column3 AS name_en,
  v.column4 AS description_es,
  v.column5 AS description_en,
  v.column6 AS price,
  v.column7 AS original_price,
  v.column8 AS stock,
  CASE v.column9
    WHEN 'activacion-digital' THEN cat.activacion_digital_id
    WHEN 'servicio-remoto' THEN cat.servicio_remoto_id
    WHEN 'servicio-presencial' THEN cat.servicio_presencial_id
    WHEN 'respaldos' THEN cat.respaldos_id
  END AS category_id,
  v.column10 AS has_variations,
  v.column11 AS variations,
  v.column12 AS tag_shipping_es,
  v.column13 AS tag_shipping_en,
  v.column14 AS tag_warranty_es,
  v.column15 AS tag_warranty_en,
  v.column16 AS tag_return_es,
  v.column17 AS tag_return_en,
  v.column18 AS active
FROM cat
CROSS JOIN vals v
ON CONFLICT (slug) DO UPDATE
SET
  name_es = EXCLUDED.name_es,
  name_en = EXCLUDED.name_en,
  description_es = EXCLUDED.description_es,
  description_en = EXCLUDED.description_en,
  price = EXCLUDED.price,
  original_price = EXCLUDED.original_price,
  stock = EXCLUDED.stock,
  category_id = EXCLUDED.category_id,
  has_variations = EXCLUDED.has_variations,
  variations = EXCLUDED.variations,
  tag_shipping_es = EXCLUDED.tag_shipping_es,
  tag_shipping_en = EXCLUDED.tag_shipping_en,
  tag_warranty_es = EXCLUDED.tag_warranty_es,
  tag_warranty_en = EXCLUDED.tag_warranty_en,
  tag_return_es = EXCLUDED.tag_return_es,
  tag_return_en = EXCLUDED.tag_return_en,
  active = EXCLUDED.active;

-- ============================================================
-- 3. RELACIÓN PRODUCTOS ↔ CATEGORÍAS
-- ============================================================
INSERT INTO public.product_categories (product_id, category_id)
SELECT p.id, c.id FROM public.products p, public.categories c
WHERE p.slug = 'activacion-office-2024' AND c.slug = 'activacion-digital'
ON CONFLICT DO NOTHING;

INSERT INTO public.product_categories (product_id, category_id)
SELECT p.id, c.id FROM public.products p, public.categories c
WHERE p.slug = 'activacion-office-2024' AND c.slug IN ('servicio-remoto', 'servicio-presencial')
ON CONFLICT DO NOTHING;

INSERT INTO public.product_categories (product_id, category_id)
SELECT p.id, c.id FROM public.products p, public.categories c
WHERE p.slug = 'activacion-office-2021' AND c.slug IN ('activacion-digital', 'servicio-remoto', 'servicio-presencial')
ON CONFLICT DO NOTHING;

INSERT INTO public.product_categories (product_id, category_id)
SELECT p.id, c.id FROM public.products p, public.categories c
WHERE p.slug = 'activacion-windows-11' AND c.slug IN ('activacion-digital', 'servicio-remoto', 'servicio-presencial')
ON CONFLICT DO NOTHING;

INSERT INTO public.product_categories (product_id, category_id)
SELECT p.id, c.id FROM public.products p, public.categories c
WHERE p.slug = 'activacion-windows-10' AND c.slug IN ('activacion-digital', 'servicio-remoto', 'servicio-presencial')
ON CONFLICT DO NOTHING;

INSERT INTO public.product_categories (product_id, category_id)
SELECT p.id, c.id FROM public.products p, public.categories c
WHERE p.slug = 'respaldo-archivos-5gb' AND c.slug IN ('respaldos', 'servicio-remoto', 'servicio-presencial')
ON CONFLICT DO NOTHING;

INSERT INTO public.product_categories (product_id, category_id)
SELECT p.id, c.id FROM public.products p, public.categories c
WHERE p.slug = 'ensamble-cpu-laptop' AND c.slug = 'servicio-presencial'
ON CONFLICT DO NOTHING;

INSERT INTO public.product_categories (product_id, category_id)
SELECT p.id, c.id FROM public.products p, public.categories c
WHERE p.slug = 'mantenimiento-digital' AND c.slug IN ('servicio-remoto', 'servicio-presencial')
ON CONFLICT DO NOTHING;

INSERT INTO public.product_categories (product_id, category_id)
SELECT p.id, c.id FROM public.products p, public.categories c
WHERE p.slug = 'mantenimiento-hardware' AND c.slug = 'servicio-presencial'
ON CONFLICT DO NOTHING;

INSERT INTO public.product_categories (product_id, category_id)
SELECT p.id, c.id FROM public.products p, public.categories c
WHERE p.slug = 'actualizacion-controladores' AND c.slug IN ('servicio-remoto', 'servicio-presencial')
ON CONFLICT DO NOTHING;

INSERT INTO public.product_categories (product_id, category_id)
SELECT p.id, c.id FROM public.products p, public.categories c
WHERE p.slug = 'instalacion-antivirus' AND c.slug IN ('servicio-remoto', 'servicio-presencial')
ON CONFLICT DO NOTHING;

INSERT INTO public.product_categories (product_id, category_id)
SELECT p.id, c.id FROM public.products p, public.categories c
WHERE p.slug = 'formateo-windows' AND c.slug = 'servicio-remoto'
ON CONFLICT DO NOTHING;

INSERT INTO public.product_categories (product_id, category_id)
SELECT p.id, c.id FROM public.products p, public.categories c
WHERE p.slug = 'diagnostico-equipo' AND c.slug IN ('servicio-remoto', 'servicio-presencial')
ON CONFLICT DO NOTHING;



-- ============================================================
-- 2b. PRODUCTOS PROPIOS TECHNOFIX (item_type = 'product') Y PRODUCTOS EXTERNOS
-- ============================================================
INSERT INTO public.products (
  slug, name_es, name_en, description_es, description_en,
  price, original_price, stock, item_type, category_id,
  has_variations, variations,
  tag_shipping_es, tag_shipping_en,
  tag_warranty_es, tag_warranty_en,
  tag_return_es, tag_return_en, active
) VALUES
  ('ssd-nvme-kingston-1tb-tf',
   'SSD NVMe Kingston NV2 1TB PCIe 4.0',
   'Kingston NV2 1TB PCIe 4.0 NVMe SSD',
   'Unidad de estado sólido M.2 NVMe PCIe 4.0 de alta velocidad (hasta 3500 MB/s) vendida directamente por TechnoFix Solutions.',
   'High-speed M.2 NVMe PCIe 4.0 solid state drive (up to 3500 MB/s) sold directly by TechnoFix Solutions.',
   1150.00, 1390.00, 15, 'product',
   (SELECT id FROM public.categories WHERE slug = 'hardware-accesorios'),
   true, '[{"id":"ssd1tb-inst","name_es":"Con Instalación y Clonación","name_en":"With Installation & Cloning","price_modifier":1450}]'::jsonb,
   'Entrega Inmediata', 'Immediate Delivery',
   'Garantía 1 Año TechnoFix', '1 Year TechnoFix Warranty',
   'Devolución 7 Días', '7-Day Returns', true),
  ('kit-memoria-ram-ddr4-16gb-tf',
   'Memoria RAM DDR4 16GB (2x8GB) 3200MHz Fury Beast',
   'DDR4 16GB (2x8GB) 3200MHz Fury Beast RAM Kit',
   'Kit de memoria RAM DDR4 de alto rendimiento con disipador térmico, vendido directamente desde inventario TechnoFix.',
   'High-performance DDR4 RAM kit with heatspreader, sold directly from TechnoFix inventory.',
   890.00, 1050.00, 20, 'product',
   (SELECT id FROM public.categories WHERE slug = 'hardware-accesorios'),
   false, '[]'::jsonb,
   'Entrega Inmediata', 'Immediate Delivery',
   'Garantía 1 Año TechnoFix', '1 Year TechnoFix Warranty',
   'Devolución 7 Días', '7-Day Returns', true)
ON CONFLICT (slug) DO UPDATE SET
  item_type = EXCLUDED.item_type,
  price = EXCLUDED.price,
  original_price = EXCLUDED.original_price,
  stock = EXCLUDED.stock,
  active = EXCLUDED.active;

INSERT INTO public.product_categories (product_id, category_id)
SELECT p.id, c.id FROM public.products p, public.categories c
WHERE p.slug IN ('ssd-nvme-kingston-1tb-tf', 'kit-memoria-ram-ddr4-16gb-tf')
  AND c.slug = 'hardware-accesorios'
ON CONFLICT DO NOTHING;

INSERT INTO public.external_products (
  slug, name_es, name_en, description_es, description_en,
  price, original_price, external_url, store_name, store_product_id, sync_enabled, active
) VALUES
  ('bocina-portatil-bluetooth-aiwa-boombox-ipx6-con-tws-130w-aw-h51bt',
   'Bocina Portátil Bluetooth Aiwa Boombox IPX6 Con TWS 130W AW-H51BT',
   'Aiwa Boombox IPX6 Portable Bluetooth Speaker With TWS 130W AW-H51BT',
   '¡Vive la fiesta donde quieras! El parlante boombox AIWA AW-H51BT te envuelve con 130W de potencia vibrante, conectividad TWS y resistencia IPX6.',
   'Experience the party wherever you go! The AIWA AW-H51BT boombox speaker envelops you with 130W of vibrant power, TWS connectivity, and IPX6 water resistance.',
   2709.00, 4395.91, 'https://meli.la/12cE2f7', 'mercadolibre', 'MLM4433158654', true, true)
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- 4. CUPONES
-- ============================================================
INSERT INTO public.coupons (
  code, discount_type, discount_value, min_order_amount,
  valid_from, valid_until, usage_limit, max_uses_per_user, active
) VALUES
  ('DEMO10', 'percentage', 10, 0.00, now(), now() + interval '60 days', 100, 1, true),
  ('DEMO20', 'percentage', 20, 100.00, now(), now() + interval '30 days', 50, 1, true),
  ('DEMOFREE', 'fixed', 50.00, 200.00, now(), now() + interval '15 days', 10, 1, true)
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- 5. BUNDLES
-- ============================================================
INSERT INTO public.bundles (name_es, name_en, slug, description_es, description_en, price, original_price) VALUES
  ('Paquete Premium Remoto', 'Premium Remote Package', 'paquete-premium-remoto',
   'Actualización y activación del SO + Office + controladores. Incluye claves OEM originales.',
   'OS update & activation + Office + drivers. Includes original OEM keys.',
   1800.00, 2100.00),
  ('Paquete Limpieza Completa', 'Complete Cleaning Package', 'paquete-limpieza-completa',
   'Limpieza digital + limpieza física de hardware y cambio de pasta térmica.',
   'Digital cleanup + physical hardware cleaning and thermal paste replacement.',
   950.00, 1100.00)
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- 5b. CATEGORÍAS DE PAQUETES
-- ============================================================
INSERT INTO public.bundle_categories (bundle_id, category_id)
SELECT b.id, c.id FROM public.bundles b, public.categories c
WHERE b.slug = 'paquete-premium-remoto' AND c.slug = 'servicio-remoto'
ON CONFLICT DO NOTHING;

INSERT INTO public.bundle_categories (bundle_id, category_id)
SELECT b.id, c.id FROM public.bundles b, public.categories c
WHERE b.slug = 'paquete-limpieza-completa' AND c.slug = 'servicio-presencial'
ON CONFLICT DO NOTHING;

-- ============================================================
-- 6. ITEMS DE PAQUETES
-- ============================================================
INSERT INTO public.bundle_items (bundle_id, product_id, quantity)
SELECT b.id, p.id, 1 FROM public.bundles b, public.products p
WHERE b.slug = 'paquete-premium-remoto'
  AND p.slug IN ('actualizacion-controladores', 'activacion-windows-11', 'activacion-office-2024')
ON CONFLICT DO NOTHING;

INSERT INTO public.bundle_items (bundle_id, product_id, quantity)
SELECT b.id, p.id, 1 FROM public.bundles b, public.products p
WHERE b.slug = 'paquete-limpieza-completa'
  AND p.slug IN ('mantenimiento-digital', 'mantenimiento-hardware')
ON CONFLICT DO NOTHING;

-- ============================================================
-- 7. SLOTS DE CITAS (próximos 30 días hábiles, 08:00-20:00)
-- ============================================================
INSERT INTO public.appointment_slots (date, start_time, end_time, source)
SELECT dt, start_time::time, (start_time::time + interval '2 hours')::time, 'default'
FROM generate_series(current_date, current_date + interval '30 days', interval '1 day') AS dt
CROSS JOIN (
  SELECT '08:00'::text AS start_time UNION ALL
  SELECT '10:00' UNION ALL
  SELECT '12:00' UNION ALL
  SELECT '14:00' UNION ALL
  SELECT '16:00' UNION ALL
  SELECT '18:00'
) AS times
WHERE EXTRACT(DOW FROM dt) BETWEEN 1 AND 5
  AND NOT EXISTS (
    SELECT 1 FROM public.appointment_slots
    WHERE date = dt AND start_time = times.start_time::time
  );

-- ============================================================
-- 8. CONFIGURACIÓN DE PAGOS
-- ============================================================
INSERT INTO public.payment_settings (id, bank_name, account_holder, interbank_key, min_percentage, accept_cash, accept_stripe, coupons_enabled)
SELECT 1, 'Banco Demo', 'Usuario Demo', '000000000000000000', 50.00, true, true, true
WHERE NOT EXISTS (
  SELECT 1 FROM public.payment_settings
  WHERE bank_name = 'Banco Demo'
    AND account_holder = 'Usuario Demo'
    AND interbank_key = '000000000000000000'
);

-- ============================================================
-- 9. NOTIFICACIÓN DE PRUEBA
-- ============================================================
INSERT INTO public.notifications (type, title_es, title_en, body_es, body_en, message)
SELECT 'general', '¡Bienvenido a TechnoFix!', 'Welcome to TechnoFix!',
       'Gracias por probar nuestra plataforma.', 'Thank you for trying our platform.',
       ''
WHERE NOT EXISTS (
  SELECT 1 FROM public.notifications WHERE type = 'general'
);

-- ============================================================
-- 10. AJUSTE DE PERFILES DE USUARIOS DE PRUEBA
-- ============================================================
-- Los usuarios deben crearse manualmente mediante el formulario
-- de registro de la aplicación. Una vez registrados, usar los
-- comandos de verificación y promoción a admin de docs/DEVELOPER.md.
--
-- Los siguientes UPDATEs asignan rol admin y teléfono a los
-- perfiles si los usuarios ya existen en auth.users.
-- ============================================================

UPDATE public.profiles p
SET role = 'admin', phone = '+52 55 1234 5678'
FROM auth.users u
WHERE u.email = 'admin@technofix.com'
  AND p.id = u.id;

UPDATE public.profiles p
SET phone = '+52 55 8765 4321'
FROM auth.users u
WHERE u.email = 'cliente@technofix.com'
  AND p.id = u.id;