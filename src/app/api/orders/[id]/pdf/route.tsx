import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyAdminAccess } from "@/lib/api-auth";
import { renderToBuffer } from "@react-pdf/renderer";
import TicketPDF from "@/components/TicketPDF";
import React from "react";

export const runtime = "nodejs";

// Función auxiliar para renderizar PDF a buffer en Node.js
async function renderPDFToBuffer(element: any): Promise<Buffer> {
  const buffer = await renderToBuffer(element);
  return buffer;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const orderId = parseInt(id);

  if (isNaN(orderId)) {
    return NextResponse.json({ error: "ID de orden inválido" }, { status: 400 });
  }

  // 1. Obtener usuario autenticado actual a través de cookies de la petición
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  // 2. Obtener datos de la orden mediante el cliente de servicio para omitir RLS temporalmente y verificar propiedad
  const serviceClient = createServiceClient();
  const { data: order, error: orderError } = await serviceClient
    .from("orders")
    .select("*, order_items(*, products(name_es))")
    .eq("id", orderId)
    .single();

  if (orderError || !order) {
    return NextResponse.json({ error: "Orden no encontrada" }, { status: 404 });
  }

  // 3. Validar permisos: Debe ser el dueño de la orden O un administrador
  const isOwner = order.user_id === user.id;
  const adminError = await verifyAdminAccess(request);
  const isAdmin = adminError === null;

  if (!isOwner && !isAdmin) {
    return NextResponse.json({ error: "Acceso denegado" }, { status: 403 });
  }

  // 4. Obtener datos del cupón si aplica
  let couponData = null;
  if (order.coupon_id) {
    const { data: cp } = await serviceClient
      .from("coupons")
      .select("code, discount_type, discount_value")
      .eq("id", order.coupon_id)
      .single();
    couponData = cp;
  }

  // 5. Obtener perfil del cliente (nombre, teléfono)
  const { data: profile } = await serviceClient
    .from("profiles")
    .select("full_name, phone")
    .eq("id", order.user_id)
    .single();

  // 5. Obtener email del cliente de forma segura
  let clientEmail = "";
  if (isOwner) {
    clientEmail = user.email || "";
  } else {
    // Si es admin, consultamos usando admin auth api del service client
    const { data: authUser } = await serviceClient.auth.admin.getUserById(order.user_id);
    clientEmail = authUser?.user?.email || "";
  }

  const clientData = {
    full_name: profile?.full_name || order.shipping_address?.fullName || "Cliente",
    email: clientEmail,
    phone: profile?.phone || order.shipping_address?.phone || "",
  };

  const pdfOrderData = {
    ...order,
    client: clientData,
    coupons: couponData,
  };

  try {
    const buffer = await renderPDFToBuffer(<TicketPDF order={pdfOrderData} />);

    return new NextResponse(buffer as any, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="ticket-${order.id}.pdf"`,
      },
    });
  } catch (pdfErr: any) {
    console.error("Error generating PDF:", pdfErr);
    return NextResponse.json({ error: "Error al generar el PDF" }, { status: 500 });
  }
}
