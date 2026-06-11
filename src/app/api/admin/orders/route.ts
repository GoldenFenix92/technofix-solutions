import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyAdminAccess } from "@/lib/api-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { apiError } from "@/lib/api-error";

export async function GET(request: NextRequest) {
  const rateLimit = await checkRateLimit(request.headers.get("x-forwarded-for") || "unknown", 30, 60000);
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Demasiadas peticiones", errorKey: "admin.errors.tooManyRequests" }, { status: 429 });
  }

  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");

  let query = supabase.from("orders").select("*").order("created_at", { ascending: false });

  if (status && status !== "all") {
    query = query.eq("status", status);
  }

  const { data: orders, error } = await query;

  if (error) return apiError(error, "AdminOrders GET", 500, "admin.errors.internalServerError");

  const enrichedOrders = await Promise.all(
    orders.map(async (order) => {
      const [profileRes, couponRes, itemsRes] = await Promise.all([
        supabase.from("profiles").select("full_name, phone").eq("id", order.user_id).single(),
        order.coupon_id
          ? supabase.from("coupons").select("code, discount_type, discount_value").eq("id", order.coupon_id).single()
          : Promise.resolve({ data: null }),
        supabase.from("order_items").select("id, quantity, price_at_time, selected_variation, products(name_es, image_url)").eq("order_id", order.id),
      ]);
      return {
        ...order,
        profiles: profileRes.data,
        coupons: couponRes.data,
        order_items: itemsRes.data || [],
      };
    })
  );

  return NextResponse.json(enrichedOrders);
}

interface OrderItemInput {
  id?: number;
  product_id: number;
  quantity: number;
  price_at_time: number;
  selected_variation?: Record<string, any> | null;
}

export async function PUT(request: NextRequest) {
  const rateLimit = await checkRateLimit(request.headers.get("x-forwarded-for") || "unknown", 20, 60000);
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Demasiadas peticiones", errorKey: "admin.errors.tooManyRequests" }, { status: 429 });
  }

  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

  const supabase = createServiceClient();
  const body = await request.json();
  const { id, status, appointment_date, appointment_time, shipping_address, hidden_by_admin, appointment_slot_id, order_items, cancellation_reason } = body;

  if (!id) {
    return NextResponse.json({ error: "ID de orden requerido", errorKey: "admin.errors.missingId" }, { status: 400 });
  }

  // Solo validar estado si se envió
  if (status) {
    const validStatuses = ["pending", "processing", "shipped", "delivered", "cancelled"];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: "Estado no válido", errorKey: "admin.errors.invalidStatus" }, { status: 400 });
    }
  }

  // Construir objeto de actualización solo con los campos enviados
  const updateData: Record<string, any> = {};

  if (status !== undefined) {
    updateData.status = status;
    if (status === "cancelled") {
      updateData.appointment_date = null;
      updateData.appointment_time = null;
      updateData.appointment_slot_id = null;
    }
  }
  if (appointment_date !== undefined && status !== "cancelled") updateData.appointment_date = appointment_date || null;
  if (appointment_time !== undefined && status !== "cancelled") updateData.appointment_time = appointment_time || null;
  if (appointment_slot_id !== undefined && status !== "cancelled") updateData.appointment_slot_id = appointment_slot_id || null;
  if (shipping_address !== undefined) updateData.shipping_address = shipping_address;
  if (hidden_by_admin !== undefined) updateData.hidden_by_admin = hidden_by_admin;
  if (cancellation_reason !== undefined && !shipping_address) {
    const { data: existing } = await supabase.from("orders").select("shipping_address").eq("id", id).single();
    updateData.shipping_address = { ...((existing?.shipping_address as Record<string, any>) || {}), cancellation_reason };
  }

  const hasOrderItems = Array.isArray(order_items) && order_items.length > 0;

  if (Object.keys(updateData).length === 0 && !hasOrderItems) {
    return NextResponse.json({ error: "No hay campos para actualizar", errorKey: "admin.errors.noFieldsToUpdate" }, { status: 400 });
  }

  // 1. Actualizar campos básicos de la orden
  if (Object.keys(updateData).length > 0) {
    const { error } = await supabase
      .from("orders")
      .update(updateData)
      .eq("id", id);

    if (error) return apiError(error, "AdminOrders PUT", 500, "admin.errors.internalServerError");
  }

  // 2. Procesar order_items si se enviaron
  if (hasOrderItems) {
    // 2a. Obtener IDs existentes en DB
    const { data: existingItems, error: fetchItemsError } = await supabase
      .from("order_items")
      .select("id")
      .eq("order_id", id);

    if (fetchItemsError) {
      return apiError(fetchItemsError, "AdminOrders PUT - fetch existing items", 500, "admin.errors.internalServerError");
    }

    const existingIds = new Set<number>((existingItems || []).map((item) => item.id));
    const requestIds = new Set<number>(
      order_items
        .filter((item: OrderItemInput) => typeof item.id === "number" && item.id > 0)
        .map((item: OrderItemInput) => item.id as number)
    );

    // 2b. Eliminar items que ya no están en la solicitud
    const idsToDelete = [...existingIds].filter((eid) => !requestIds.has(eid));

    if (idsToDelete.length > 0) {
      const { error: deleteError } = await supabase
        .from("order_items")
        .delete()
        .in("id", idsToDelete);

      if (deleteError) {
        return apiError(deleteError, "AdminOrders PUT - delete items", 500, "admin.errors.internalServerError");
      }
    }

    // 2c. Insertar items nuevos (id ausente, 0 o negativo)
    const itemsToInsert = order_items.filter(
      (item: OrderItemInput) => typeof item.id !== "number" || item.id <= 0
    );

    if (itemsToInsert.length > 0) {
      const insertPayload = itemsToInsert.map((item: OrderItemInput) => ({
        order_id: id,
        product_id: item.product_id,
        quantity: item.quantity,
        price_at_time: item.price_at_time,
        selected_variation: item.selected_variation ?? null,
      }));

      const { error: insertError } = await supabase
        .from("order_items")
        .insert(insertPayload);

      if (insertError) {
        return apiError(insertError, "AdminOrders PUT - insert items", 500, "admin.errors.internalServerError");
      }
    }

    // 2d. Actualizar items existentes (id > 0 y presente en DB)
    const itemsToUpdate = order_items.filter(
      (item: OrderItemInput) => typeof item.id === "number" && item.id > 0 && existingIds.has(item.id)
    );

    if (itemsToUpdate.length > 0) {
      const updatePromises = itemsToUpdate.map((item: OrderItemInput) =>
        supabase
          .from("order_items")
          .update({
            quantity: item.quantity,
            price_at_time: item.price_at_time,
            selected_variation: item.selected_variation ?? null,
          })
          .eq("id", item.id)
      );

      const updateResults = await Promise.all(updatePromises);
      const updateError = updateResults.find((r) => r.error);
      if (updateError?.error) {
        return apiError(updateError.error, "AdminOrders PUT - update items", 500, "admin.errors.internalServerError");
      }
    }

    // 2e. Recalcular total de la orden basado en los items actualizados
    const { data: itemsForTotal, error: totalQueryError } = await supabase
      .from("order_items")
      .select("quantity, price_at_time")
      .eq("order_id", id);

    if (totalQueryError) {
      return apiError(totalQueryError, "AdminOrders PUT - recalc total", 500, "admin.errors.internalServerError");
    }

    const newTotal = (itemsForTotal || []).reduce(
      (sum: number, item: { quantity: number; price_at_time: number }) => sum + item.quantity * item.price_at_time,
      0
    );

    const { error: updateTotalError } = await supabase
      .from("orders")
      .update({ total: newTotal })
      .eq("id", id);

    if (updateTotalError) {
      return apiError(updateTotalError, "AdminOrders PUT - update total", 500, "admin.errors.internalServerError");
    }
  }

  return NextResponse.json({ success: true });
}