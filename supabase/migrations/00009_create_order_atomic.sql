-- ============================================================
-- Migración 00009: Función atómica create_order
-- Crea una orden, expande bundles, inserta items y procesa
-- cupón en una sola transacción. Previene órdenes fantasma.
-- Ejecutar en SQL Editor de Supabase (debug + producción)
-- Creado: 2026-06-10
-- ============================================================

CREATE OR REPLACE FUNCTION public.create_order(
  p_user_id UUID,
  p_total NUMERIC,
  p_shipping_address JSONB DEFAULT '{}',
  p_appointment_slot_id INTEGER DEFAULT NULL,
  p_appointment_date DATE DEFAULT NULL,
  p_appointment_time TEXT DEFAULT NULL,
  p_payment_method TEXT DEFAULT 'transfer',
  p_items JSONB DEFAULT '[]',
  p_coupon_id INTEGER DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_order_id INTEGER;
  v_item JSONB;
  v_bundle_products JSONB;
  v_bp JSONB;
  v_prod_record RECORD;
  v_coupon_result jsonb;
BEGIN
  -- 1. Insertar la orden
  INSERT INTO public.orders (
    user_id, status, total, shipping_address,
    appointment_slot_id, appointment_date, appointment_time,
    payment_method
  ) VALUES (
    p_user_id, 'pending', p_total, p_shipping_address,
    p_appointment_slot_id, p_appointment_date, p_appointment_time,
    p_payment_method
  )
  RETURNING id INTO v_order_id;

  -- 2. Procesar items (expandir bundles si aplica)
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    IF (v_item->>'isBundle')::boolean THEN
      -- Expandir bundle a productos individuales
      SELECT jsonb_agg(
        jsonb_build_object(
          'product_id', bi.product_id,
          'quantity', bi.quantity,
          'price', COALESCE(pr.price, 0)
        )
      ) INTO v_bundle_products
      FROM public.bundle_items bi
      JOIN public.products pr ON pr.id = bi.product_id
      WHERE bi.bundle_id = (v_item->>'product_id')::integer;

      IF v_bundle_products IS NULL OR jsonb_array_length(v_bundle_products) = 0 THEN
        RAISE EXCEPTION 'Bundle % sin productos', (v_item->>'product_id')::integer;
      END IF;

      FOR v_bp IN SELECT * FROM jsonb_array_elements(v_bundle_products)
      LOOP
        INSERT INTO public.order_items (order_id, product_id, quantity, price_at_time, selected_variation)
        VALUES (
          v_order_id,
          (v_bp->>'product_id')::integer,
          (v_bp->>'quantity')::integer,
          (v_bp->>'price')::numeric,
          jsonb_build_object(
            '_bundle_id', (v_item->>'product_id')::integer,
            '_bundle_name', (v_item->>'name')::text
          )
        );
      END LOOP;
    ELSE
      -- Item regular
      INSERT INTO public.order_items (order_id, product_id, quantity, price_at_time, selected_variation)
      VALUES (
        v_order_id,
        (v_item->>'product_id')::integer,
        (v_item->>'quantity')::integer,
        (v_item->>'price')::numeric,
        (v_item->>'selected_variation')::jsonb
      );
    END IF;
  END LOOP;

  -- 3. Procesar cupón (si aplica)
  IF p_coupon_id IS NOT NULL THEN
    SELECT public.use_coupon(p_coupon_id, p_user_id, v_order_id) INTO v_coupon_result;

    IF NOT (v_coupon_result->>'valid')::boolean THEN
      RAISE EXCEPTION 'Cupon invalido: %', v_coupon_result->>'error';
    END IF;
  END IF;

  -- 4. Retornar la orden creada con sus items
  RETURN (
    SELECT jsonb_build_object(
      'id', o.id,
      'user_id', o.user_id,
      'status', o.status,
      'total', o.total,
      'shipping_address', o.shipping_address,
      'appointment_slot_id', o.appointment_slot_id,
      'appointment_date', o.appointment_date,
      'appointment_time', o.appointment_time,
      'payment_method', o.payment_method,
      'created_at', o.created_at,
      'coupon_id', o.coupon_id,
      'order_items', COALESCE(
        (SELECT jsonb_agg(jsonb_build_object(
          'id', oi.id,
          'product_id', oi.product_id,
          'quantity', oi.quantity,
          'price_at_time', oi.price_at_time,
          'selected_variation', oi.selected_variation,
          'products', jsonb_build_object('name_es', pr.name_es, 'image_url', pr.image_url)
        )) FROM public.order_items oi
        LEFT JOIN public.products pr ON pr.id = oi.product_id
        WHERE oi.order_id = o.id),
        '[]'::jsonb
      )
    )
    FROM public.orders o WHERE o.id = v_order_id
  );
END;
$function$;

COMMENT ON FUNCTION public.create_order IS
  'Crea orden, expande bundles, inserta items y procesa cupon en una transaccion atomica. Previene ordenes fantasma.';

-- Migrar ordenes existentes: asegurar que ninguna order_id de order_items apunte a una orden que no existe
DELETE FROM public.order_items oi
WHERE NOT EXISTS (SELECT 1 FROM public.orders o WHERE o.id = oi.order_id);

-- Verificar que no hay ordenes sin items (ghost orders de intentos fallidos previos)
DELETE FROM public.orders o
WHERE NOT EXISTS (SELECT 1 FROM public.order_items oi WHERE oi.order_id = o.id);
