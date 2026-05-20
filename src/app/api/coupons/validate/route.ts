import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";

export async function POST(request: NextRequest) {
  try {
    const { code, cartTotal } = await request.json();
    if (!code || cartTotal === undefined) {
      return NextResponse.json({ valid: false, error: "Código y total requeridos" }, { status: 400 });
    }

    const supabase = createServiceClient();
    const { data: coupon, error } = await supabase
      .from("coupons")
      .select("*")
      .eq("code", code.toUpperCase())
      .single();

    if (error || !coupon) {
      return NextResponse.json({ valid: false, error: "Cupón no encontrado" });
    }

    // Validaciones
    const now = new Date();
    if (!coupon.active) {
      return NextResponse.json({ valid: false, error: "Cupón inactivo" });
    }
    if (coupon.valid_until && new Date(coupon.valid_until) < now) {
      return NextResponse.json({ valid: false, error: "Cupón vencido" });
    }
    if (coupon.valid_from && new Date(coupon.valid_from) > now) {
      return NextResponse.json({ valid: false, error: "Cupón aún no válido" });
    }
    if (coupon.usage_limit !== null && coupon.used_count >= coupon.usage_limit) {
      return NextResponse.json({ valid: false, error: "Límite de usos alcanzado" });
    }
    if (cartTotal < coupon.min_order_amount) {
      return NextResponse.json({
        valid: false,
        error: `Monto mínimo de orden: $${coupon.min_order_amount}`,
      });
    }

    let discount = 0;
    if (coupon.discount_type === "percentage") {
      discount = (cartTotal * coupon.discount_value) / 100;
    } else {
      discount = Math.min(coupon.discount_value, cartTotal);
    }

    return NextResponse.json({
      valid: true,
      discount,
      discountType: coupon.discount_type,
      value: coupon.discount_value,
      couponId: coupon.id,
    });
  } catch (err: any) {
    return NextResponse.json({ valid: false, error: err.message }, { status: 500 });
  }
}
