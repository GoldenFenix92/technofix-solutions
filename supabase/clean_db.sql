-- ============================================================
-- TECHNOFIX SOLUTIONS – LIMPIEZA COMPLETA DE DATOS
-- ============================================================
-- Elimina TODOS los datos de todas las tablas públicas
-- y reinicia las secuencias de IDs.
-- No elimina estructuras ni políticas RLS.
-- Orden respeta dependencias (hijos antes que padres).
-- ============================================================

BEGIN;

-- ============================================================
-- 1. ELIMINAR DATOS (orden inverso de dependencias)
-- ============================================================
DELETE FROM public.coupon_usages;
DELETE FROM public.favorites;
DELETE FROM public.notification_reads;
DELETE FROM public.notifications;
DELETE FROM public.order_items;
DELETE FROM public.orders;
DELETE FROM public.bundle_items;
DELETE FROM public.bundle_categories;
DELETE FROM public.bundles;
DELETE FROM public.product_categories;
DELETE FROM public.product_categories;
DELETE FROM public.external_products;
DELETE FROM public.admin_keys;
DELETE FROM public.coupons;
DELETE FROM public.products;
DELETE FROM public.categories;
DELETE FROM public.payment_settings;
DELETE FROM public.appointment_slots;
DELETE FROM public.profiles;

-- ============================================================
-- 2. REINICIAR SECUENCIAS
-- ============================================================
SELECT setval('categories_id_seq',        COALESCE((SELECT MAX(id) FROM public.categories), 0));
SELECT setval('products_id_seq',          COALESCE((SELECT MAX(id) FROM public.products), 0));
SELECT setval('coupons_id_seq',           COALESCE((SELECT MAX(id) FROM public.coupons), 0));
SELECT setval('bundles_id_seq',           COALESCE((SELECT MAX(id) FROM public.bundles), 0));
SELECT setval('bundle_items_id_seq',      COALESCE((SELECT MAX(id) FROM public.bundle_items), 0));
SELECT setval('orders_id_seq',            COALESCE((SELECT MAX(id) FROM public.orders), 0));
SELECT setval('order_items_id_seq',       COALESCE((SELECT MAX(id) FROM public.order_items), 0));
SELECT setval('appointment_slots_id_seq', COALESCE((SELECT MAX(id) FROM public.appointment_slots), 0));
SELECT setval('notifications_id_seq',     COALESCE((SELECT MAX(id) FROM public.notifications), 0));
SELECT setval('external_products_id_seq', COALESCE((SELECT MAX(id) FROM public.external_products), 0));
SELECT setval('favorites_id_seq',         COALESCE((SELECT MAX(id) FROM public.favorites), 0));
SELECT setval('admin_keys_id_seq',        COALESCE((SELECT MAX(id) FROM public.admin_keys), 0));
SELECT setval('payment_settings_id_seq',  COALESCE((SELECT MAX(id) FROM public.payment_settings), 0));

COMMIT;
