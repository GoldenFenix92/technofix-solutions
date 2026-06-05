-- ============================================================
-- TECHNOFIX SOLUTIONS – DATOS DE PRUEBA (DEMO)
-- ============================================================
-- Datos ficticios para desarrollo y testing local.
-- NO contiene datos reales de producción.
-- Todos los INSERT usan ON CONFLICT para ser idempotentes.
-- ============================================================

-- ============================================================
-- 1. CATEGORÍAS
-- ============================================================
INSERT INTO public.categories (slug, name_es, name_en) VALUES
  ('activacion-digital', 'Activación Digital', 'Digital Activation'),
  ('servicio-remoto', 'Servicio Remoto', 'Remote Service'),
  ('servicio-presencial', 'Servicio Presencial', 'In-person Service'),
  ('respaldos', 'Respaldos', 'Backup')
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- 2. PRODUCTOS
-- ============================================================
INSERT INTO public.products (slug, name_es, name_en, description_es, description_en, price, original_price, stock, category_id, has_variations, variations, tag_shipping_es, tag_shipping_en, tag_warranty_es, tag_warranty_en, tag_return_es, tag_return_en) VALUES
  ('activacion-office-2024',
   'Activación Microsoft Office 2024 LTSC', 'Microsoft Office 2024 LTSC Activation',
   'Activación por clave OEM (se vincula a la placa madre de por vida) o por parche (instalación inmediata).', 'OEM Key Activation (linked to motherboard for life) or Patch (immediate installation).',
   700.00, NULL, 100, 1, true, '[{"id":"parche1","name_es":"Parche","name_en":"Patch","price_modifier":450}]',
   'Envío Máximo 1 Semana', 'Max delivery: 1 week', 'Garantía de 1 Mes', '1 Month Warranty', 'Devolución 1-3 Días', 'Returns 1-3 Days'),

  ('activacion-office-2021',
   'Activación Microsoft Office 2021 LTSC', 'Microsoft Office 2021 LTSC Activation',
   'Activación por clave OEM o parche.', 'OEM Key or Patch activation.',
   600.00, NULL, 100, 1, true, '[{"id":"parche2","name_es":"Parche","name_en":"Patch","price_modifier":450}]',
   'Envío Máximo 1 Semana', 'Max delivery: 1 week', 'Garantía de 1 Mes', '1 Month Warranty', 'Devolución 1-3 Días', 'Returns 1-3 Days'),

  ('activacion-windows-11',
   'Activación Windows 11 (Cualquier Versión)', 'Windows 11 Activation (Any Version)',
   'Activación del SO mediante clave OEM vinculada a la tarjeta madre (de por vida).', 'OS activation via OEM key linked to motherboard (lifetime).',
   900.00, NULL, 100, 1, true, '[{"id":"patch11","name_es":"Parche","name_en":"Patch","price_modifier":498}]',
   'Envío Máximo 1 Semana', 'Max delivery: 1 week', 'Garantía de 1 Mes', '1 Month Warranty', 'Devolución 1-3 Días', 'Returns 1-3 Days'),

  ('activacion-windows-10',
   'Activación Windows 10 (Cualquier Versión)', 'Windows 10 Activation (Any Version)',
   'Activación del SO mediante clave OEM. Incluye servicio a domicilio o remoto.', 'OS activation via OEM key. Includes on-site or remote service.',
   800.00, NULL, 100, 1, true, '[{"id":"patch10","name_es":"Parche","name_en":"Patch","price_modifier":500}]',
   'Envío Máximo 1 Semana', 'Max delivery: 1 week', 'Garantía de 1 Mes', '1 Month Warranty', 'Devolución 1-3 Días', 'Returns 1-3 Days'),

  ('respaldo-archivos-5gb',
   'Respaldo de Archivos (5 GB - 1 Mes en la Nube)', 'File Backup (5 GB - 1 Month Cloud)',
   'Respaldo y/o rescate de archivos hacia almacenamiento externo o nuestra nube.', 'Backup and/or file recovery to external storage or our cloud.',
   20.00, NULL, 100, 4, true, '[{"id":"25gb","name_es":"Máximo 25 GB","name_en":"Max 25 GB","price_modifier":100},{"id":"50gb","name_es":"Máximo 50 GB","name_en":"Max 50 GB","price_modifier":200},{"id":"75gb","name_es":"Máximo 75 GB","name_en":"Max 75 GB","price_modifier":298},{"id":"100gb","name_es":"100 GB o Más","name_en":"100 GB or More","price_modifier":500}]',
   '', '', 'Garantía de 1 Mes', '1 Month Warranty', 'Inmediata', 'Immediate'),

  ('ensamble-cpu-laptop',
   'Ensamble de CPU y Laptop', 'CPU and Laptop Assembly',
   'Ensamble completo o parcial de piezas físicas del CPU y/o laptop.', 'Complete or partial assembly of CPU and/or laptop physical components.',
   400.00, NULL, 100, 3, true, '[{"id":"cot2","name_es":"Cotización (Hasta 2 Pzas)","name_en":"Quote (Up to 2 pcs)","price_modifier":100},{"id":"cot3","name_es":"Cotización (3 Pzas o Más)","name_en":"Quote (3+ pcs)","price_modifier":250},{"id":"ens2","name_es":"Cotización y Ensambles (Hasta 2 Pzas)","name_en":"Quote & Assembly (Up to 2 pcs)","price_modifier":400},{"id":"ens3","name_es":"Cotización y Ensambles (3 Pzas o Más)","name_en":"Quote & Assembly (3+ pcs)","price_modifier":900}]',
   'Envío Máximo 1 Semana', 'Max delivery: 1 week', 'Garantía de 1 Mes', '1 Month Warranty', 'Devolución 1-3 Días', 'Returns 1-3 Days'),

  ('mantenimiento-digital',
   'Mantenimiento Digital', 'Digital Maintenance',
   'Limpieza del software (SO en general), instalación y/o actualizaciones.', 'Software cleanup (general OS), installation and/or updates.',
   450.00, NULL, 100, 2, false, '[]',
   '', '', 'Garantía de 1 Semana', '1 Week Warranty', 'Devolución 1-3 Días', 'Returns 1-3 Days'),

  ('mantenimiento-hardware',
   'Mantenimiento de Hardware (Limpieza Física)', 'Hardware Maintenance (Physical Cleaning)',
   'Limpieza del hardware y cambio de pasta térmica.', 'Hardware cleaning and thermal paste replacement.',
   650.00, NULL, 100, 3, false, '[]',
   '', '', 'Garantía de 1 Mes', '1 Month Warranty', 'Devolución 1-3 Días', 'Returns 1-3 Days'),

  ('actualizacion-controladores',
   'Actualización de Controladores', 'Driver Update',
   'Actualización e instalación de controladores del SO y software.', 'OS and software driver updates and installations.',
   500.00, NULL, 100, 2, false, '[]',
   '', '', 'Garantía de 1 Mes', '1 Month Warranty', 'Devolución 1-3 Días', 'Returns 1-3 Days'),

  ('instalacion-antivirus',
   'Instalación de Antivirus y Seguridad', 'Antivirus & Security Installation',
   'Instalación y configuración de software de seguridad y antivirus.', 'Security software and antivirus installation & configuration.',
   350.00, NULL, 50, 2, false, '[]',
   '', '', 'Garantía de 1 Mes', '1 Month Warranty', 'Inmediata', 'Immediate'),

  ('formateo-windows',
   'Formateo e Instalación de Windows', 'Windows Format & Installation',
   'Formateo completo e instalación limpia del sistema operativo Windows.', 'Full format and clean Windows OS installation.',
   550.00, 700.00, 50, 2, true, '[{"id":"backup","name_es":"Con Respaldo de Archivos","name_en":"With File Backup","price_modifier":200}]',
   '', '', 'Garantía de 1 Mes', '1 Month Warranty', 'Devolución 1-3 Días', 'Returns 1-3 Days'),

  ('diagnostico-equipo',
   'Diagnóstico de Equipo', 'Equipment Diagnosis',
   'Diagnóstico completo de hardware y software para detectar fallas.', 'Full hardware and software diagnosis to detect issues.',
   250.00, NULL, 100, 2, false, '[]',
   '', '', 'Garantía de 1 Semana', '1 Week Warranty', 'Inmediata', 'Immediate')
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- 3. RELACIÓN PRODUCTOS ↔ CATEGORÍAS
-- ============================================================
-- Los productos con category_id también pueden pertenecer
-- a otras categorías adicionales vía esta tabla.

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
-- 4. CUPONES DE PRUEBA
-- ============================================================
INSERT INTO public.coupons (code, discount_type, discount_value, min_order_amount, valid_from, valid_until, usage_limit, max_uses_per_user, active) VALUES
  ('DEMO10', 'percentage', 10, 0.00, now(), now() + interval '60 days', 100, 1, true),
  ('DEMO20', 'percentage', 20, 100.00, now(), now() + interval '30 days', 50, 1, true),
  ('DEMOFREE', 'fixed', 50.00, 200.00, now(), now() + interval '15 days', 10, 1, true)
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- 5. PAQUETES (BUNDLES)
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
-- 7. SLOTS DE CITAS (próximos 30 días hábiles)
-- ============================================================
INSERT INTO public.appointment_slots (date, start_time, end_time, source)
SELECT
  dt,
  '16:00'::time,
  '18:00'::time,
  'default'
FROM generate_series(
  current_date,
  current_date + interval '30 days',
  interval '1 day'
) AS dt
WHERE EXTRACT(DOW FROM dt) BETWEEN 1 AND 5
  AND NOT EXISTS (SELECT 1 FROM public.appointment_slots WHERE date = dt AND start_time = '16:00'::time);

-- ============================================================
-- 8. CONFIGURACIÓN DE PAGOS
-- ============================================================
INSERT INTO public.payment_settings (bank_name, account_holder, interbank_key, min_percentage, accept_cash)
VALUES ('Banco Demo', 'Usuario Demo', '000000000000000000', 50.00, true)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 9. NOTIFICACIÓN DE PRUEBA
-- ============================================================
INSERT INTO public.notifications (type, title_es, title_en, body_es, body_en, message)
VALUES ('general', '¡Bienvenido a TechnoFix!', 'Welcome to TechnoFix!',
        'Gracias por probar nuestra plataforma.', 'Thank you for trying our platform.',
        '')
ON CONFLICT DO NOTHING;
