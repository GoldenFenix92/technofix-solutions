-- ============================================================
-- TECHNOFIX SOLUTIONS – RESET COMPLETO
-- ============================================================
-- Elimina todas las tablas públicas, políticas y datos.
-- Útil para partir desde cero en un entorno limpio.
--
-- CÓMO USAR:
--   1. Ejecuta este script (DROP y eliminación de políticas)
--   2. Ejecuta schema.sql (recrea tablas, políticas, RPCs)
--   3. Opcional: ejecuta seed_data.sql (datos de prueba)
--
-- O usa el SQL Editor de Supabase y pega los 3 archivos
-- en orden: reset.sql → schema.sql → seed_data.sql
-- ============================================================

BEGIN;

-- ============================================================
-- 1. ELIMINAR POLÍTICAS RLS
-- ============================================================
DROP POLICY IF EXISTS "Perfil propio" ON public.profiles;
DROP POLICY IF EXISTS "Actualizar perfil propio" ON public.profiles;
DROP POLICY IF EXISTS "Cualquiera puede ver categorías" ON public.categories;
DROP POLICY IF EXISTS "Productos visibles para todos" ON public.products;
DROP POLICY IF EXISTS "Lectura pública de product_categories" ON public.product_categories;
DROP POLICY IF EXISTS "Escritura solo admin en product_categories" ON public.product_categories;
DROP POLICY IF EXISTS "Cupones visibles" ON public.coupons;
DROP POLICY IF EXISTS "Usuarios ven sus usos de cupones" ON public.coupon_usages;
DROP POLICY IF EXISTS "Paquetes visibles" ON public.bundles;
DROP POLICY IF EXISTS "Lectura pública de bundle_categories" ON public.bundle_categories;
DROP POLICY IF EXISTS "Escritura solo admin en bundle_categories" ON public.bundle_categories;
DROP POLICY IF EXISTS "Items de paquete visibles" ON public.bundle_items;
DROP POLICY IF EXISTS "Órdenes propias" ON public.orders;
DROP POLICY IF EXISTS "Items de orden propia" ON public.order_items;
DROP POLICY IF EXISTS "Cualquiera puede ver slots activos" ON public.appointment_slots;
DROP POLICY IF EXISTS "Cualquiera puede ver configuración de pagos" ON public.payment_settings;
DROP POLICY IF EXISTS "Ver notificaciones propias o generales" ON public.notifications;
DROP POLICY IF EXISTS "Usuarios ven sus lecturas" ON public.notification_reads;
DROP POLICY IF EXISTS "Usuarios insertan sus lecturas" ON public.notification_reads;
DROP POLICY IF EXISTS "Productos externos visibles para todos" ON public.external_products;
DROP POLICY IF EXISTS "Ver favoritos propios" ON public.favorites;
DROP POLICY IF EXISTS "Insertar favorito propio" ON public.favorites;
DROP POLICY IF EXISTS "Eliminar favorito propio" ON public.favorites;

-- ============================================================
-- 2. ELIMINAR TRIGGERS Y FUNCIONES
-- ============================================================
DROP TRIGGER IF EXISTS trigger_preserve_role ON public.profiles;
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.preserve_role_on_update;
DROP FUNCTION IF EXISTS public.handle_new_user;
DROP FUNCTION IF EXISTS public.check_user_exists;

-- ============================================================
-- 3. ELIMINAR TABLAS (orden inverso de dependencias)
-- ============================================================
DROP TABLE IF EXISTS public.coupon_usages CASCADE;
DROP TABLE IF EXISTS public.favorites CASCADE;
DROP TABLE IF EXISTS public.notification_reads CASCADE;
DROP TABLE IF EXISTS public.notifications CASCADE;
DROP TABLE IF EXISTS public.order_items CASCADE;
DROP TABLE IF EXISTS public.orders CASCADE;
DROP TABLE IF EXISTS public.bundle_items CASCADE;
DROP TABLE IF EXISTS public.bundle_categories CASCADE;
DROP TABLE IF EXISTS public.bundles CASCADE;
DROP TABLE IF EXISTS public.product_categories CASCADE;
DROP TABLE IF EXISTS public.external_products CASCADE;
DROP TABLE IF EXISTS public.admin_keys CASCADE;
DROP TABLE IF EXISTS public.coupons CASCADE;
DROP TABLE IF EXISTS public.products CASCADE;
DROP TABLE IF EXISTS public.categories CASCADE;
DROP TABLE IF EXISTS public.payment_settings CASCADE;
DROP TABLE IF EXISTS public.appointment_slots CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

COMMIT;
