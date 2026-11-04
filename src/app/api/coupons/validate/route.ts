import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { createClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  const rateLimit = await checkRateLimit(
    request.headers.get("x-forwarded-for") || "unknown",
    15, // máximo 15 validaciones por minuto por IP
    60000
  );
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Demasiados intentos. Por favor espera un minuto." }, { status: 429 });
  }

  const supabase = createServiceClient();
  const userSupabase = await createClient();
  const { data: { user } } = await userSupabase.auth.getUser();
  const { code, cartTotal } = await request.json();

  if (!code || cartTotal == null) {
    return NextResponse.json({ valid: false, error: "Código y total requeridos" });
  }

  // Verificar si los cupones están habilitados globalmente
  const { data: settings } = await supabase
    .from("payment_settings")
    .select("coupons_enabled")
    .eq("id", 1)
    .maybeSingle();

  if (settings && settings.coupons_enabled === false) {
    return NextResponse.json({ valid: false, error: "Los cupones están deshabilitados temporalmente" });
  }

  const { data: coupon, error } = await supabase
    .from("coupons")
    .select("*")
    .eq("code", code.toUpperCase())
    .eq("active", true)
    .maybeSingle();

  if (error || !coupon) {
    return NextResponse.json({ valid: false, error: "Cupón no válido o deshabilitado" });
  }

  const now = new Date();
  if (coupon.valid_until && new Date(coupon.valid_until) < now) {
    return NextResponse.json({ valid: false, error: "Cupón expirado" });
  }
  if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) {
    return NextResponse.json({ valid: false, error: "Límite de uso alcanzado" });
  }
  if (cartTotal < coupon.min_order_amount) {
    return NextResponse.json({ valid: false, error: `Compra mínima: $${coupon.min_order_amount}` });
  }

  if (coupon.user_id) {
    if (!user || coupon.user_id !== user.id) {
      return NextResponse.json({ valid: false, error: "Este cupón no es válido para tu cuenta" });
    }
  }

  if (coupon.max_uses_per_user) {
    if (!user) {
      return NextResponse.json({ valid: false, error: "Debes iniciar sesión para usar este cupón" });
    }
    const { count, error: countError } = await supabase
      .from("coupon_usages")
      .select("*", { count: "exact", head: true })
      .eq("coupon_id", coupon.id)
      .eq("user_id", user.id);

    if (countError) {
      console.error("Error al contar usos del cupón:", countError);
    } else if (count !== null && count >= coupon.max_uses_per_user) {
      return NextResponse.json({
        valid: false,
        error: `Ya has alcanzado el límite de usos permitidos para este cupón (${coupon.max_uses_per_user})`,
      });
    }
  }

  let discount = 0;
  if (coupon.discount_type === "percentage") {
    discount = cartTotal * (coupon.discount_value / 100);
  } else {
    discount = Math.min(coupon.discount_value, cartTotal);
  }

  return NextResponse.json({
    valid: true,
    discount,
    discountType: coupon.discount_type,
    couponId: coupon.id,
  });
}
