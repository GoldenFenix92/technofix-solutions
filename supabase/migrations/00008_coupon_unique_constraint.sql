-- ============================================================
-- Migración 00008: Unique constraint en coupon_usages + RPC atómico
-- Ejecutar en SQL Editor de Supabase
-- Creado: 2026-06-09
-- ============================================================

-- 1. Limpiar duplicados existentes antes de crear el constraint
--    (conservar el uso más antiguo por cada par coupon_id + user_id)
DELETE FROM public.coupon_usages cu1
USING public.coupon_usages cu2
WHERE cu1.id > cu2.id
  AND cu1.coupon_id = cu2.coupon_id
  AND cu1.user_id = cu2.user_id;

-- 2. Crear índice único que impide que un mismo usuario use el mismo cupón más de una vez
CREATE UNIQUE INDEX IF NOT EXISTS idx_coupon_usages_unique_user_coupon
  ON public.coupon_usages (coupon_id, user_id);

COMMENT ON INDEX public.idx_coupon_usages_unique_user_coupon
  IS 'Previene que un usuario use el mismo cupón más de una vez (safety net a nivel BD)';

-- 3. Función RPC: use_coupon
--    Valida el cupón e incrementa used_count de forma atómica con FOR UPDATE lock
--    Retorna jsonb { valid: boolean, error?: string }
CREATE OR REPLACE FUNCTION public.use_coupon(
  p_coupon_id INTEGER,
  p_user_id UUID,
  p_order_id INTEGER
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  v_coupon RECORD;
  v_now TIMESTAMPTZ := now();
  v_usage_count INTEGER;
BEGIN
  -- 1. Lock the coupon row (previene race conditions)
  SELECT * INTO v_coupon
  FROM public.coupons
  WHERE id = p_coupon_id
  FOR UPDATE;

  -- 2. Validar que existe
  IF v_coupon IS NULL THEN
    RETURN jsonb_build_object('valid', false, 'error', 'Cupón no encontrado');
  END IF;

  -- 3. Validar que está activo
  IF NOT v_coupon.active THEN
    RETURN jsonb_build_object('valid', false, 'error', 'Cupón inactivo');
  END IF;

  -- 4. Validar expiración
  IF v_coupon.valid_until IS NOT NULL AND v_coupon.valid_until < v_now THEN
    RETURN jsonb_build_object('valid', false, 'error', 'Cupón expirado');
  END IF;

  -- 5. Validar límite global de usos
  IF v_coupon.usage_limit IS NOT NULL AND v_coupon.used_count >= v_coupon.usage_limit THEN
    RETURN jsonb_build_object('valid', false, 'error', 'Este cupón ha alcanzado su límite de uso');
  END IF;

  -- 6. Validar límite por usuario
  IF v_coupon.max_uses_per_user IS NOT NULL THEN
    SELECT COUNT(*) INTO v_usage_count
    FROM public.coupon_usages
    WHERE coupon_id = p_coupon_id AND user_id = p_user_id;

    IF v_usage_count >= v_coupon.max_uses_per_user THEN
      RETURN jsonb_build_object('valid', false, 'error', 'Ya has utilizado este cupón anteriormente');
    END IF;
  END IF;

  -- 7. Incrementar used_count atómicamente
  UPDATE public.coupons
  SET used_count = used_count + 1
  WHERE id = p_coupon_id;

  -- 8. Insertar registro de uso (el unique index es safety net)
  BEGIN
    INSERT INTO public.coupon_usages (coupon_id, user_id, order_id)
    VALUES (p_coupon_id, p_user_id, p_order_id);
  EXCEPTION
    WHEN unique_violation THEN
      -- Revertir el incremento de used_count
      UPDATE public.coupons
      SET used_count = used_count - 1
      WHERE id = p_coupon_id;
      RETURN jsonb_build_object('valid', false, 'error', 'Ya has utilizado este cupón anteriormente');
  END;

  RETURN jsonb_build_object('valid', true);
END;
$$;

-- 4. Comentario para documentación
COMMENT ON FUNCTION public.use_coupon IS 'Valida y registra uso de cupón de forma atómica con FOR UPDATE lock. Retorna jsonb { valid, error }';
