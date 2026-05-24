import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { generateTicketTextFromOrder, getWhatsAppLink, getEmailLink } from "@/lib/notifications";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const normalClient = await createClient();
  const { data: { user } } = await normalClient.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { orderId, method, contact } = await request.json();

  if (!orderId || !method || !contact) {
    return NextResponse.json({ error: "Faltan campos" }, { status: 400 });
  }

  const serviceClient = createServiceClient();

  // Obtener la orden
  const { data: order, error: orderError } = await serviceClient
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .eq("user_id", user.id)
    .single();

  if (orderError || !order) {
    return NextResponse.json({ error: "Orden no encontrada" }, { status: 404 });
  }

  // Obtener items
  const { data: items } = await serviceClient
    .from("order_items")
    .select("*, products(name_es)")
    .eq("order_id", order.id);

  const shippingAddress = {
    fullName: user.user_metadata?.full_name || "",
    phone: order.shipping_address?.phone || "",
    address: order.shipping_address?.address || "",
  };

  const ticketText = generateTicketTextFromOrder(
    order,
    (items || []).map((i: any) => ({
      name: i.products?.name_es || "Producto",
      quantity: i.quantity,
      price: i.price_at_time,
    })),
    shippingAddress
  );

  if (method === "whatsapp") {
    // Enlace wa.me como fallback si no hay API configurada
    const waLink = getWhatsAppLink(contact.replace(/\D/g, ""), ticketText);
    return NextResponse.json({ success: true, link: waLink });
  }

  if (method === "email") {
    // Enlace mailto como fallback
    const mailLink = getEmailLink(contact, "Comprobante TechnoFix", ticketText);
    return NextResponse.json({ success: true, link: mailLink });
  }

  return NextResponse.json({ error: "Método no soportado" }, { status: 400 });
}