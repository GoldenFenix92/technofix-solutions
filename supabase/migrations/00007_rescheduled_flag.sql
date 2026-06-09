-- Migración 00007: Agregar bandera de reagendamiento
-- Ejecutar en SQL Editor de Supabase

-- Agregar columna rescheduled a orders
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS rescheduled boolean DEFAULT false;

-- Comentario para documentación
COMMENT ON COLUMN public.orders.rescheduled IS 'Indica si la orden ya fue reagendada una vez (máximo 1 cambio permitido)';
