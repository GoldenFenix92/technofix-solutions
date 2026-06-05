-- ============================================================
-- TECHNOFIX SOLUTIONS – SEED COMPLETO (DATOS DE PRUEBA)
-- ============================================================
-- TODAS las tablas con datos variados y aleatorios simulados
-- ============================================================

SET session_replication_role = 'replica';

-- ============================================================
-- USUARIOS (IDs fijos de auth.users creados vía Auth Admin)
-- ============================================================
-- admin@technofix.com  → af4aafa2-f983-483d-9b58-49a186326a1a
-- ana.garcia@test.com  → 6d1a78e5-976a-4f6f-9827-5d0afcf2f712
-- carlos.lopez@test.com → 992c44e7-4abc-4652-8d40-5d9983734e5d
-- maria.hernandez@test.com → 28055a1b-ad8c-4286-8f4f-1de26f73a005

-- ============================================================
-- 1. PROFILES
-- ============================================================
INSERT INTO public.profiles (id, full_name, phone, role) VALUES
  ('af4aafa2-f983-483d-9b58-49a186326a1a', 'Admin TechnoFix', '5512345678', 'admin'),
  ('6d1a78e5-976a-4f6f-9827-5d0afcf2f712', 'Ana García', '5587654321', 'customer'),
  ('992c44e7-4abc-4652-8d40-5d9983734e5d', 'Carlos López', '5511223344', 'customer'),
  ('28055a1b-ad8c-4286-8f4f-1de26f73a005', 'María Hernández', '5599887766', 'customer')
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  phone = EXCLUDED.phone,
  role = EXCLUDED.role;

-- ============================================================
-- 2. CATEGORÍAS
-- ============================================================
INSERT INTO public.categories (slug, name_es, name_en) VALUES
  ('activacion-digital', 'Activación Digital', 'Digital Activation'),
  ('servicio-remoto', 'Servicio Remoto', 'Remote Service'),
  ('servicio-presencial', 'Servicio Presencial', 'In-person Service'),
  ('respaldos', 'Respaldos', 'Backup'),
  ('seguridad', 'Seguridad', 'Security'),
  ('redes', 'Redes y Conectividad', 'Networking')
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- 3. PRODUCTOS
-- ============================================================
INSERT INTO public.products (slug, name_es, name_en, description_es, description_en, price, original_price, stock, category_id, has_variations, variations, tag_shipping_es, tag_shipping_en, tag_warranty_es, tag_warranty_en, tag_return_es, tag_return_en) VALUES
  ('activacion-office-2024',
   'Activación Microsoft Office 2024 LTSC', 'Microsoft Office 2024 LTSC Activation',
   'Activación por clave OEM o parche. Incluye soporte remoto.', 'OEM Key or Patch activation. Includes remote support.',
   700.00, 850.00, 50, 1, true,
   '[{"id":"oem2024","name_es":"Clave OEM","name_en":"OEM Key","price_modifier":0},{"id":"patch2024","name_es":"Parche","name_en":"Patch","price_modifier":450}]',
   'Envío Máximo 1 Semana', 'Max delivery: 1 week', 'Garantía de 1 Mes', '1 Month Warranty', 'Devolución 1-3 Días', 'Returns 1-3 Days'),

  ('activacion-office-2021',
   'Activación Microsoft Office 2021 LTSC', 'Microsoft Office 2021 LTSC Activation',
   'Activación por clave OEM o parche.', 'OEM Key or Patch activation.',
   600.00, NULL, 30, 1, true,
   '[{"id":"oem2021","name_es":"Clave OEM","name_en":"OEM Key","price_modifier":0},{"id":"patch2021","name_es":"Parche","name_en":"Patch","price_modifier":450}]',
   'Envío Máximo 1 Semana', 'Max delivery: 1 week', 'Garantía de 1 Mes', '1 Month Warranty', 'Devolución 1-3 Días', 'Returns 1-3 Days'),

  ('activacion-windows-11',
   'Activación Windows 11 (Cualquier Versión)', 'Windows 11 Activation (Any Version)',
   'Activación mediante clave OEM vinculada a la tarjeta madre (de por vida).', 'OS activation via OEM key linked to motherboard (lifetime).',
   900.00, 1100.00, 100, 1, true,
   '[{"id":"patch11","name_es":"Parche","name_en":"Patch","price_modifier":498},{"id":"oem11","name_es":"Clave OEM","name_en":"OEM Key","price_modifier":0}]',
   'Envío Máximo 1 Semana', 'Max delivery: 1 week', 'Garantía de 1 Mes', '1 Month Warranty', 'Devolución 1-3 Días', 'Returns 1-3 Days'),

  ('activacion-windows-10',
   'Activación Windows 10 (Cualquier Versión)', 'Windows 10 Activation (Any Version)',
   'Activación mediante clave OEM. Incluye servicio a domicilio o remoto.', 'OS activation via OEM key. Includes on-site or remote service.',
   800.00, NULL, 80, 1, true,
   '[{"id":"patch10","name_es":"Parche","name_en":"Patch","price_modifier":500},{"id":"oem10","name_es":"Clave OEM","name_en":"OEM Key","price_modifier":0}]',
   'Envío Máximo 1 Semana', 'Max delivery: 1 week', 'Garantía de 1 Mes', '1 Month Warranty', 'Devolución 1-3 Días', 'Returns 1-3 Days'),

  ('respaldo-archivos-5gb',
   'Respaldo de Archivos (5 GB - 1 Mes en la Nube)', 'File Backup (5 GB - 1 Month Cloud)',
   'Respaldo y/o rescate de archivos hacia almacenamiento externo o nuestra nube.', 'Backup and/or file recovery to external storage or our cloud.',
   20.00, NULL, 200, 4, true,
   '[{"id":"25gb","name_es":"Máximo 25 GB","name_en":"Max 25 GB","price_modifier":100},{"id":"50gb","name_es":"Máximo 50 GB","name_en":"Max 50 GB","price_modifier":200},{"id":"75gb","name_es":"Máximo 75 GB","name_en":"Max 75 GB","price_modifier":298},{"id":"100gb","name_es":"100 GB o Más","name_en":"100 GB or More","price_modifier":500}]',
   '', '', 'Garantía de 1 Mes', '1 Month Warranty', 'Inmediata', 'Immediate'),

  ('ensamble-cpu-laptop',
   'Ensamble de CPU y Laptop', 'CPU and Laptop Assembly',
   'Ensamble completo o parcial de piezas físicas del CPU y/o laptop.', 'Complete or partial assembly of CPU and/or laptop physical components.',
   400.00, NULL, 25, 3, true,
   '[{"id":"cot2","name_es":"Cotización (Hasta 2 Pzas)","name_en":"Quote (Up to 2 pcs)","price_modifier":100},{"id":"cot3","name_es":"Cotización (3 Pzas o Más)","name_en":"Quote (3+ pcs)","price_modifier":250},{"id":"ens2","name_es":"Cotización y Ensambles (Hasta 2 Pzas)","name_en":"Quote & Assembly (Up to 2 pcs)","price_modifier":400},{"id":"ens3","name_es":"Cotización y Ensambles (3 Pzas o Más)","name_en":"Quote & Assembly (3+ pcs)","price_modifier":900}]',
   'Envío Máximo 1 Semana', 'Max delivery: 1 week', 'Garantía de 1 Mes', '1 Month Warranty', 'Devolución 1-3 Días', 'Returns 1-3 Days'),

  ('mantenimiento-digital',
   'Mantenimiento Digital', 'Digital Maintenance',
   'Limpieza del software (SO en general), instalación y/o actualizaciones.', 'Software cleanup (general OS), installation and/or updates.',
   450.00, 550.00, 100, 2, false, '[]',
   '', '', 'Garantía de 1 Semana', '1 Week Warranty', 'Devolución 1-3 Días', 'Returns 1-3 Days'),

  ('mantenimiento-hardware',
   'Mantenimiento de Hardware (Limpieza Física)', 'Hardware Maintenance (Physical Cleaning)',
   'Limpieza del hardware y cambio de pasta térmica.', 'Hardware cleaning and thermal paste replacement.',
   650.00, 800.00, 30, 3, false, '[]',
   '', '', 'Garantía de 1 Mes', '1 Month Warranty', 'Devolución 1-3 Días', 'Returns 1-3 Days'),

  ('actualizacion-controladores',
   'Actualización de Controladores', 'Driver Update',
   'Actualización e instalación de controladores del SO y software.', 'OS and software driver updates and installations.',
   500.00, NULL, 100, 2, false, '[]',
   '', '', 'Garantía de 1 Mes', '1 Month Warranty', 'Devolución 1-3 Días', 'Returns 1-3 Days'),

  ('instalacion-antivirus',
   'Instalación de Antivirus y Seguridad', 'Antivirus & Security Installation',
   'Instalación y configuración de software de seguridad y antivirus.', 'Security software and antivirus installation & configuration.',
   350.00, 450.00, 50, 5, false, '[]',
   '', '', 'Garantía de 1 Mes', '1 Month Warranty', 'Inmediata', 'Immediate'),

  ('formateo-windows',
   'Formateo e Instalación de Windows', 'Windows Format & Installation',
   'Formateo completo e instalación limpia del sistema operativo Windows.', 'Full format and clean Windows OS installation.',
   550.00, 700.00, 50, 2, true,
   '[{"id":"backup","name_es":"Con Respaldo de Archivos","name_en":"With File Backup","price_modifier":200}]',
   '', '', 'Garantía de 1 Mes', '1 Month Warranty', 'Devolución 1-3 Días', 'Returns 1-3 Days'),

  ('diagnostico-equipo',
   'Diagnóstico de Equipo', 'Equipment Diagnosis',
   'Diagnóstico completo de hardware y software para detectar fallas.', 'Full hardware and software diagnosis to detect issues.',
   250.00, NULL, 100, 2, false, '[]',
   '', '', 'Garantía de 1 Semana', '1 Week Warranty', 'Inmediata', 'Immediate'),

  ('instalacion-camaras',
   'Instalación de Cámaras de Seguridad', 'Security Camera Installation',
   'Instalación y configuración de sistemas de videovigilancia IP.', 'Installation and configuration of IP video surveillance systems.',
   2500.00, 3200.00, 10, 6, true,
   '[{"id":"cam1","name_es":"1 Cámara","name_en":"1 Camera","price_modifier":0},{"id":"cam2","name_es":"2 Cámaras","name_en":"2 Cameras","price_modifier":2000},{"id":"cam4","name_es":"4 Cámaras","name_en":"4 Cameras","price_modifier":5500}]',
   'Envío Máximo 2 Semanas', 'Max delivery: 2 weeks', 'Garantía de 6 Meses', '6 Month Warranty', 'Devolución 1-3 Días', 'Returns 1-3 Days'),

  ('configuracion-router',
   'Configuración de Router y Red WiFi', 'Router & WiFi Network Setup',
   'Configuración de router, repetidores y optimización de red WiFi doméstica.', 'Router setup, extenders and home WiFi network optimization.',
   350.00, NULL, 50, 6, false, '[]',
   '', '', 'Garantía de 1 Mes', '1 Month Warranty', 'No Acepta Devoluciones', 'No Returns Accepted'),

  ('respaldo-empresarial',
   'Respaldo Empresarial (50 GB - 3 Meses)', 'Business Backup (50 GB - 3 Months)',
   'Solución de respaldo para negocios con almacenamiento en la nube y soporte prioritario.', 'Business backup solution with cloud storage and priority support.',
   1500.00, 2000.00, 20, 4, false, '[]',
   '', '', 'Garantía de 3 Meses', '3 Month Warranty', 'Inmediata', 'Immediate')
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- 4. RELACIÓN PRODUCTOS ↔ CATEGORÍAS
-- ============================================================
INSERT INTO public.product_categories (product_id, category_id)
SELECT p.id, c.id FROM public.products p, public.categories c
WHERE p.slug = 'activacion-office-2024' AND c.slug IN ('activacion-digital', 'servicio-remoto', 'servicio-presencial')
ON CONFLICT DO NOTHING;

INSERT INTO public.product_categories (product_id, category_id)
SELECT p.id, c.id FROM public.products p, public.categories c
WHERE p.slug = 'activacion-office-2021' AND c.slug IN ('activacion-digital', 'servicio-remoto')
ON CONFLICT DO NOTHING;

INSERT INTO public.product_categories (product_id, category_id)
SELECT p.id, c.id FROM public.products p, public.categories c
WHERE p.slug = 'activacion-windows-11' AND c.slug IN ('activacion-digital', 'servicio-remoto', 'servicio-presencial')
ON CONFLICT DO NOTHING;

INSERT INTO public.product_categories (product_id, category_id)
SELECT p.id, c.id FROM public.products p, public.categories c
WHERE p.slug = 'activacion-windows-10' AND c.slug IN ('activacion-digital', 'servicio-remoto')
ON CONFLICT DO NOTHING;

INSERT INTO public.product_categories (product_id, category_id)
SELECT p.id, c.id FROM public.products p, public.categories c
WHERE p.slug = 'respaldo-archivos-5gb' AND c.slug IN ('respaldos', 'servicio-remoto')
ON CONFLICT DO NOTHING;

INSERT INTO public.product_categories (product_id, category_id)
SELECT p.id, c.id FROM public.products p, public.categories c
WHERE p.slug = 'ensamble-cpu-laptop' AND c.slug IN ('servicio-presencial', 'redes')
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
WHERE p.slug = 'instalacion-antivirus' AND c.slug IN ('seguridad', 'servicio-remoto')
ON CONFLICT DO NOTHING;

INSERT INTO public.product_categories (product_id, category_id)
SELECT p.id, c.id FROM public.products p, public.categories c
WHERE p.slug = 'formateo-windows' AND c.slug IN ('servicio-remoto', 'servicio-presencial')
ON CONFLICT DO NOTHING;

INSERT INTO public.product_categories (product_id, category_id)
SELECT p.id, c.id FROM public.products p, public.categories c
WHERE p.slug = 'diagnostico-equipo' AND c.slug IN ('servicio-remoto', 'servicio-presencial')
ON CONFLICT DO NOTHING;

INSERT INTO public.product_categories (product_id, category_id)
SELECT p.id, c.id FROM public.products p, public.categories c
WHERE p.slug = 'instalacion-camaras' AND c.slug IN ('seguridad', 'redes', 'servicio-presencial')
ON CONFLICT DO NOTHING;

INSERT INTO public.product_categories (product_id, category_id)
SELECT p.id, c.id FROM public.products p, public.categories c
WHERE p.slug = 'configuracion-router' AND c.slug IN ('redes', 'servicio-remoto', 'servicio-presencial')
ON CONFLICT DO NOTHING;

INSERT INTO public.product_categories (product_id, category_id)
SELECT p.id, c.id FROM public.products p, public.categories c
WHERE p.slug = 'respaldo-empresarial' AND c.slug IN ('respaldos', 'servicio-remoto')
ON CONFLICT DO NOTHING;

-- ============================================================
-- 5. CUPONES
-- ============================================================
INSERT INTO public.coupons (code, discount_type, discount_value, min_order_amount, valid_from, valid_until, usage_limit, max_uses_per_user, active) VALUES
  ('BIENVENIDO10', 'percentage', 10, 0.00, now() - interval '10 days', now() + interval '60 days', 100, 1, true),
  ('AHORRA20', 'percentage', 20, 500.00, now() - interval '5 days', now() + interval '30 days', 50, 2, true),
  ('ENVIOGRATIS', 'fixed', 150.00, 300.00, now() - interval '1 day', now() + interval '15 days', 20, 1, true),
  ('VERANO25', 'percentage', 25, 1000.00, now() + interval '5 days', now() + interval '45 days', 30, 1, true),
  ('VIP50', 'fixed', 500.00, 2000.00, now(), now() + interval '90 days', 10, 1, true)
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- 6. PAQUETES (BUNDLES)
-- ============================================================
INSERT INTO public.bundles (name_es, name_en, slug, description_es, description_en, price, original_price, image_url, tag_label_1_es, tag_label_1_en, tag_label_2_es, tag_label_2_en, tag_label_3_es, tag_label_3_en) VALUES
  ('Paquete Premium Remoto', 'Premium Remote Package', 'paquete-premium-remoto',
   'Actualización y activación del SO + Office + controladores. Incluye claves OEM originales.',
   'OS update & activation + Office + drivers. Includes original OEM keys.',
   1800.00, 2100.00, NULL,
   'Claves OEM Incluidas', 'OEM Keys Included',
   'Soporte Remoto', 'Remote Support',
   'Garantía 3 Meses', '3 Month Warranty'),
  ('Paquete Limpieza Completa', 'Complete Cleaning Package', 'paquete-limpieza-completa',
   'Limpieza digital + limpieza física de hardware y cambio de pasta térmica.',
   'Digital cleanup + physical hardware cleaning and thermal paste replacement.',
   950.00, 1100.00, NULL,
   'Incluye Pasta Térmica', 'Thermal Paste Included',
   'Diagnóstico Gratis', 'Free Diagnosis',
   'Garantía 1 Mes', '1 Month Warranty'),
  ('Paquete Seguridad Total', 'Total Security Package', 'paquete-seguridad-total',
   'Antivirus premium por 1 año + instalación de cámaras de seguridad + configuración de red segura.',
   'Premium antivirus for 1 year + security camera installation + secure network setup.',
   3200.00, 4200.00, NULL,
   'Antivirus 1 Año', '1 Year Antivirus',
   'Instalación Incluida', 'Installation Included',
   'Soporte Prioritario', 'Priority Support')
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- 7. CATEGORÍAS DE PAQUETES
-- ============================================================
INSERT INTO public.bundle_categories (bundle_id, category_id)
SELECT b.id, c.id FROM public.bundles b, public.categories c
WHERE b.slug = 'paquete-premium-remoto' AND c.slug = 'servicio-remoto'
ON CONFLICT DO NOTHING;

INSERT INTO public.bundle_categories (bundle_id, category_id)
SELECT b.id, c.id FROM public.bundles b, public.categories c
WHERE b.slug = 'paquete-limpieza-completa' AND c.slug = 'servicio-presencial'
ON CONFLICT DO NOTHING;

INSERT INTO public.bundle_categories (bundle_id, category_id)
SELECT b.id, c.id FROM public.bundles b, public.categories c
WHERE b.slug = 'paquete-seguridad-total' AND c.slug IN ('seguridad', 'redes')
ON CONFLICT DO NOTHING;

-- ============================================================
-- 8. ITEMS DE PAQUETES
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

INSERT INTO public.bundle_items (bundle_id, product_id, quantity)
SELECT b.id, p.id, 1 FROM public.bundles b, public.products p
WHERE b.slug = 'paquete-seguridad-total'
  AND p.slug IN ('instalacion-antivirus', 'instalacion-camaras', 'configuracion-router')
ON CONFLICT DO NOTHING;

-- ============================================================
-- 9. SLOTS DE CITAS (próximos 30 días hábiles)
-- ============================================================
INSERT INTO public.appointment_slots (date, start_time, end_time, source)
SELECT
  dt,
  '10:00'::time,
  '12:00'::time,
  'default'
FROM generate_series(current_date, current_date + interval '30 days', interval '1 day') AS dt
WHERE EXTRACT(DOW FROM dt) BETWEEN 1 AND 5
  AND NOT EXISTS (SELECT 1 FROM public.appointment_slots WHERE date = dt AND start_time = '10:00'::time);

INSERT INTO public.appointment_slots (date, start_time, end_time, source)
SELECT
  dt,
  '14:00'::time,
  '16:00'::time,
  'default'
FROM generate_series(current_date, current_date + interval '30 days', interval '1 day') AS dt
WHERE EXTRACT(DOW FROM dt) BETWEEN 1 AND 5
  AND NOT EXISTS (SELECT 1 FROM public.appointment_slots WHERE date = dt AND start_time = '14:00'::time);

INSERT INTO public.appointment_slots (date, start_time, end_time, source)
SELECT
  dt,
  '16:00'::time,
  '18:00'::time,
  'default'
FROM generate_series(current_date, current_date + interval '30 days', interval '1 day') AS dt
WHERE EXTRACT(DOW FROM dt) BETWEEN 1 AND 5
  AND NOT EXISTS (SELECT 1 FROM public.appointment_slots WHERE date = dt AND start_time = '16:00'::time);

-- ============================================================
-- 10. CONFIGURACIÓN DE PAGOS
-- ============================================================
INSERT INTO public.payment_settings (bank_name, account_holder, interbank_key, min_percentage, accept_cash, accept_mercadopago, accept_paypal)
VALUES ('BBVA Bancomer', 'TechnoFix Solutions S.A. de C.V.', '012180015802345678', 50.00, true, true, false)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 11. ÓRDENES (con diferentes estados)
-- ============================================================
-- Orden 1: Ana - completada
INSERT INTO public.orders (user_id, status, total, payment_method, shipping_address, appointment_date, appointment_time, created_at)
VALUES (
  '6d1a78e5-976a-4f6f-9827-5d0afcf2f712', 'completed', 700.00, 'transfer',
  '{"street":"Av. Reforma 123","city":"Ciudad de México","state":"CDMX","zip":"06600"}',
  current_date - interval '5 days', '10:00',
  now() - interval '8 days'
);

-- Orden 2: Ana - pendiente
INSERT INTO public.orders (user_id, status, total, payment_method, shipping_address, appointment_date, appointment_time, created_at)
VALUES (
  '6d1a78e5-976a-4f6f-9827-5d0afcf2f712', 'pending', 1350.00, 'transfer',
  '{"street":"Av. Reforma 123","city":"Ciudad de México","state":"CDMX","zip":"06600"}',
  current_date + interval '2 days', '14:00',
  now() - interval '1 day'
);

-- Orden 3: Carlos - completada con cupón
INSERT INTO public.orders (user_id, status, total, coupon_id, payment_method, appointment_date, appointment_time, created_at)
SELECT
  '992c44e7-4abc-4652-8d40-5d9983734e5d', 'completed', 720.00, c.id, 'mercadopago',
  current_date - interval '3 days', '16:00',
  now() - interval '6 days'
FROM public.coupons c WHERE c.code = 'BIENVENIDO10';

-- Orden 4: Carlos - cancelada
INSERT INTO public.orders (user_id, status, total, payment_method, created_at)
VALUES (
  '992c44e7-4abc-4652-8d40-5d9983734e5d', 'cancelled', 250.00, 'transfer',
  now() - interval '10 days'
);

-- Orden 5: María - en progreso
INSERT INTO public.orders (user_id, status, total, payment_method, shipping_address, appointment_date, appointment_time, created_at)
VALUES (
  '28055a1b-ad8c-4286-8f4f-1de26f73a005', 'processing', 3800.00, 'cash',
  '{"street":"Calle Juárez 456","city":"Monterrey","state":"NL","zip":"64000"}',
  current_date + interval '1 day', '10:00',
  now() - interval '2 days'
);

-- Orden 6: Ana - completada con cita pasada
INSERT INTO public.orders (user_id, status, total, payment_method, appointment_date, appointment_time, created_at)
VALUES (
  '6d1a78e5-976a-4f6f-9827-5d0afcf2f712', 'completed', 450.00, 'transfer',
  current_date - interval '7 days', '14:00',
  now() - interval '12 days'
);

-- ============================================================
-- 12. ITEMS DE ÓRDENES
-- ============================================================
-- Orden 1: Office 2024 (OEM)
INSERT INTO public.order_items (order_id, product_id, quantity, price_at_time, selected_variation)
SELECT o.id, p.id, 1, 700.00, '{"id":"oem2024","name_es":"Clave OEM","name_en":"OEM Key","price_modifier":0}'
FROM public.orders o, public.products p
WHERE o.id = 1 AND p.slug = 'activacion-office-2024';

-- Orden 2: Diagnóstico + Mantenimiento Digital
INSERT INTO public.order_items (order_id, product_id, quantity, price_at_time)
SELECT o.id, p.id, 1, 250.00
FROM public.orders o, public.products p
WHERE o.id = 2 AND p.slug = 'diagnostico-equipo';

INSERT INTO public.order_items (order_id, product_id, quantity, price_at_time)
SELECT o.id, p.id, 1, 450.00
FROM public.orders o, public.products p
WHERE o.id = 2 AND p.slug = 'mantenimiento-digital';

INSERT INTO public.order_items (order_id, product_id, quantity, price_at_time)
SELECT o.id, p.id, 1, 650.00
FROM public.orders o, public.products p
WHERE o.id = 2 AND p.slug = 'mantenimiento-hardware';

-- Orden 3: Windows 11 (Patch) + Office 2021 (OEM) con cupón
INSERT INTO public.order_items (order_id, product_id, quantity, price_at_time, selected_variation)
SELECT o.id, p.id, 1, 498.00, '{"id":"patch11","name_es":"Parche","name_en":"Patch","price_modifier":498}'
FROM public.orders o, public.products p
WHERE o.id = 3 AND p.slug = 'activacion-windows-11';

INSERT INTO public.order_items (order_id, product_id, quantity, price_at_time, selected_variation)
SELECT o.id, p.id, 1, 600.00, '{"id":"oem2021","name_es":"Clave OEM","name_en":"OEM Key","price_modifier":0}'
FROM public.orders o, public.products p
WHERE o.id = 3 AND p.slug = 'activacion-office-2021';

-- Orden 4: Diagnóstico (cancelada)
INSERT INTO public.order_items (order_id, product_id, quantity, price_at_time)
SELECT o.id, p.id, 1, 250.00
FROM public.orders o, public.products p
WHERE o.id = 4 AND p.slug = 'diagnostico-equipo';

-- Orden 5: Cámaras (4) + Router
INSERT INTO public.order_items (order_id, product_id, quantity, price_at_time, selected_variation)
SELECT o.id, p.id, 1, 8000.00, '{"id":"cam4","name_es":"4 Cámaras","name_en":"4 Cameras","price_modifier":5500}'
FROM public.orders o, public.products p
WHERE o.id = 5 AND p.slug = 'instalacion-camaras';

INSERT INTO public.order_items (order_id, product_id, quantity, price_at_time)
SELECT o.id, p.id, 1, 350.00
FROM public.orders o, public.products p
WHERE o.id = 5 AND p.slug = 'configuracion-router';

-- Orden 6: Mantenimiento Digital
INSERT INTO public.order_items (order_id, product_id, quantity, price_at_time)
SELECT o.id, p.id, 1, 450.00
FROM public.orders o, public.products p
WHERE o.id = 6 AND p.slug = 'mantenimiento-digital';

-- ============================================================
-- 13. USOS DE CUPONES
-- ============================================================
INSERT INTO public.coupon_usages (coupon_id, user_id, order_id)
SELECT c.id, '992c44e7-4abc-4652-8d40-5d9983734e5d', 3
FROM public.coupons c WHERE c.code = 'BIENVENIDO10';

-- ============================================================
-- 14. NOTIFICACIONES
-- ============================================================
INSERT INTO public.notifications (type, title_es, title_en, body_es, body_en, message, link) VALUES
  ('info', 'Bienvenido a TechnoFix', 'Welcome to TechnoFix', 'Explora nuestros servicios de reparación y activación.', 'Explore our repair and activation services.', '', '/servicios'),
  ('promo', 'Ofertas de Verano', 'Summer Deals', 'Hasta 25% de descuento en paquetes seleccionados.', 'Up to 25% off selected packages.', 'Usa el código VERANO25', '/cupones');

INSERT INTO public.notifications (type, title_es, title_en, body_es, body_en, message, user_id, link) VALUES
  ('order', 'Tu orden #1 fue completada', 'Your order #1 was completed', 'Gracias por tu compra, Ana.', 'Thank you for your purchase, Ana.', '', '6d1a78e5-976a-4f6f-9827-5d0afcf2f712', '/mis-citas/1'),
  ('order', 'Tu orden #3 fue completada', 'Your order #3 was completed', 'Gracias por tu compra, Carlos.', 'Thank you for your purchase, Carlos.', '', '992c44e7-4abc-4652-8d40-5d9983734e5d', '/mis-citas/3'),
  ('info', 'Recordatorio de cita', 'Appointment Reminder', 'Tienes una cita programada para mañana.', 'You have an appointment scheduled for tomorrow.', '', '28055a1b-ad8c-4286-8f4f-1de26f73a005', '/mis-citas');

-- ============================================================
-- 15. LECTURAS DE NOTIFICACIONES
-- ============================================================
INSERT INTO public.notification_reads (user_id, notification_id)
SELECT '6d1a78e5-976a-4f6f-9827-5d0afcf2f712', id FROM public.notifications WHERE title_es = 'Bienvenido a TechnoFix' AND user_id IS NULL;

INSERT INTO public.notification_reads (user_id, notification_id)
SELECT '992c44e7-4abc-4652-8d40-5d9983734e5d', id FROM public.notifications WHERE title_es = 'Bienvenido a TechnoFix' AND user_id IS NULL;

INSERT INTO public.notification_reads (user_id, notification_id)
SELECT '6d1a78e5-976a-4f6f-9827-5d0afcf2f712', id FROM public.notifications WHERE title_es = 'Tu orden #1 fue completada';

INSERT INTO public.notification_reads (user_id, notification_id)
SELECT '992c44e7-4abc-4652-8d40-5d9983734e5d', id FROM public.notifications WHERE title_es = 'Tu orden #3 fue completada';

-- ============================================================
-- 16. PRODUCTOS EXTERNOS (afiliados)
-- ============================================================
INSERT INTO public.external_products (slug, name_es, name_en, description_es, description_en, price, original_price, image_url, external_url, store_name, store_product_id) VALUES
  ('ssd-kingston-480gb',
   'SSD Kingston 480GB', 'Kingston 480GB SSD',
   'Unidad de estado sólido para mejorar el rendimiento de tu laptop o PC.', 'Solid state drive to improve your laptop or PC performance.',
   850.00, 1050.00, NULL, 'https://www.mercadolibre.com.mx/ssd-kingston', 'mercadolibre', 'MLM123456'),
  ('pasta-termica-cooler-master',
   'Pasta Térmica Cooler Master', 'Cooler Master Thermal Paste',
   'Pasta térmica de alta calidad para mantenimiento de hardware.', 'High quality thermal paste for hardware maintenance.',
   180.00, 250.00, NULL, 'https://www.mercadolibre.com.mx/pasta-termica', 'mercadolibre', 'MLM789012'),
  ('mouse-logitech-m720',
   'Mouse Logitech M720 Triathlon', 'Logitech M720 Triathlon Mouse',
   'Mouse inalámbrico multifunción con conexión a 3 dispositivos.', 'Multi-device wireless mouse with 3-device connection.',
   1200.00, 1500.00, NULL, 'https://www.amazon.com.mx/mouse-logitech', 'amazon', 'B07W5JKF8L'),
  ('hub-usb-c-7-puertos',
   'Hub USB-C 7 Puertos', '7-Port USB-C Hub',
   'Hub multipuerto con HDMI, USB 3.0 y lector de tarjetas SD.', 'Multi-port hub with HDMI, USB 3.0 and SD card reader.',
   650.00, NULL, NULL, 'https://www.mercadolibre.com.mx/hub-usbc', 'mercadolibre', 'MLM345678')
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- 17. FAVORITOS
-- ============================================================
INSERT INTO public.favorites (user_id, product_id)
SELECT '6d1a78e5-976a-4f6f-9827-5d0afcf2f712', ep.id FROM public.external_products ep WHERE ep.slug = 'ssd-kingston-480gb'
ON CONFLICT DO NOTHING;

INSERT INTO public.favorites (user_id, product_id)
SELECT '992c44e7-4abc-4652-8d40-5d9983734e5d', ep.id FROM public.external_products ep WHERE ep.slug = 'mouse-logitech-m720'
ON CONFLICT DO NOTHING;

INSERT INTO public.favorites (user_id, product_id)
SELECT '28055a1b-ad8c-4286-8f4f-1de26f73a005', ep.id FROM public.external_products ep WHERE ep.slug = 'hub-usb-c-7-puertos'
ON CONFLICT DO NOTHING;

INSERT INTO public.favorites (user_id, product_id)
SELECT '6d1a78e5-976a-4f6f-9827-5d0afcf2f712', ep.id FROM public.external_products ep WHERE ep.slug = 'pasta-termica-cooler-master'
ON CONFLICT DO NOTHING;

-- ============================================================
-- 18. CLAVES DE ADMINISTRACIÓN
-- ============================================================
INSERT INTO public.admin_keys (key_hash, key_value, is_active) VALUES
  ('a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0', 'TEST-KEY-001', true),
  ('b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1', 'TEST-KEY-002', true),
  ('c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2', 'TEST-KEY-003-EXPIRED', false)
ON CONFLICT DO NOTHING;

-- ============================================================
-- LIMPIAR SECUENCIAS
-- ============================================================
SELECT setval('categories_id_seq', COALESCE((SELECT MAX(id) FROM public.categories), 1));
SELECT setval('products_id_seq', COALESCE((SELECT MAX(id) FROM public.products), 1));
SELECT setval('coupons_id_seq', COALESCE((SELECT MAX(id) FROM public.coupons), 1));
SELECT setval('bundles_id_seq', COALESCE((SELECT MAX(id) FROM public.bundles), 1));
SELECT setval('bundle_items_id_seq', COALESCE((SELECT MAX(id) FROM public.bundle_items), 1));
SELECT setval('orders_id_seq', COALESCE((SELECT MAX(id) FROM public.orders), 1));
SELECT setval('order_items_id_seq', COALESCE((SELECT MAX(id) FROM public.order_items), 1));
SELECT setval('appointment_slots_id_seq', COALESCE((SELECT MAX(id) FROM public.appointment_slots), 1));
SELECT setval('notifications_id_seq', COALESCE((SELECT MAX(id) FROM public.notifications), 1));
SELECT setval('external_products_id_seq', COALESCE((SELECT MAX(id) FROM public.external_products), 1));
SELECT setval('favorites_id_seq', COALESCE((SELECT MAX(id) FROM public.favorites), 1));
SELECT setval('admin_keys_id_seq', COALESCE((SELECT MAX(id) FROM public.admin_keys), 1));

SET session_replication_role = 'origin';
SELECT 'Seed completo ejecutado exitosamente' AS status;
