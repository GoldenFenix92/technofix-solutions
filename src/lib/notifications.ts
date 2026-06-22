import { renderItemsText } from "./order-items";

export function generateTicketText(
  order: any,
  items: any[],
  shippingAddress: any,
  appointmentDate?: string,
  appointmentTime?: string,
  coupon?: { code: string; discount: number } | null
) {
  const itemsText = renderItemsText(items);

  const addressToShow = (shippingAddress?.serviceType === "remote" || shippingAddress?.service_type === "remote")
    ? "SERVICIO REMOTO"
    : (shippingAddress?.address || "N/A");

  const commentsLine = shippingAddress?.comments
    ? `Comentarios: ${shippingAddress.comments}`
    : "";

  const couponLine = coupon
    ? `Cupón: ${coupon.code} (-$${coupon.discount.toFixed(2)} MXN)`
    : order.coupon_id
      ? "Cupón aplicado"
      : "";

  const charged = order.charged_amount != null ? Number(order.charged_amount) : null;
  const remaining = charged != null && charged < Number(order.total) ? Number(order.total) - charged : null;
  const paymentLine = charged != null
    ? `Método de pago: Stripe (Tarjeta)\nPagado: $${charged.toFixed(2)} MXN${remaining ? `\nRestante: $${remaining.toFixed(2)} MXN` : ""}`
    : "";

  return `
TECHNOFIX SOLUTIONS - NUEVO PEDIDO
Pedido #${order.id || "N/A"}
Fecha: ${new Date().toLocaleDateString("es-MX")}
Cliente: ${shippingAddress?.fullName || "N/A"}
Teléfono: ${shippingAddress?.phone || "N/A"}
Dirección: ${addressToShow}
Cita: ${appointmentDate ? new Date(appointmentDate + "T00:00:00").toLocaleDateString("es-MX") : "No especificada"} ${appointmentTime || ""}
${commentsLine}
-----------------------------------------------
${itemsText}
-----------------------------------------------
Total: $${order.total?.toFixed(2) || "N/A"} MXN
${paymentLine}
${couponLine}
Estado: pendiente
Gracias por tu compra. TechnoFix Solutions.
  `.trim();
}

export function generateTicketTextFromOrder(order: any, items: any[], shippingAddress: any) {
  const itemsText = renderItemsText(items);

  const addressToShow = (shippingAddress?.service_type === "remote" || shippingAddress?.serviceType === "remote")
    ? "SERVICIO REMOTO"
    : (shippingAddress?.address || "N/A");

  const commentsLine = shippingAddress?.comments || shippingAddress?.observations
    ? `Comentarios: ${shippingAddress.comments || shippingAddress.observations}`
    : "";

  const couponLine = order.coupons
    ? `Cupón: ${order.coupons.code} (-$${
        order.coupons.discount_type === "percentage"
          ? (order.total / (1 - order.coupons.discount_value / 100) * order.coupons.discount_value / 100).toFixed(2)
          : order.coupons.discount_value.toFixed(2)
      } MXN)`
    : order.coupon_id
      ? "Cupón aplicado"
      : "";

  const methodLabels: Record<string, string> = { card: "Stripe (Tarjeta)", cash: "Efectivo", transfer: "Transferencia" };
  const methodLabel = methodLabels[order.payment_method] || order.payment_method || "Transferencia";
  const charged = order.charged_amount != null ? Number(order.charged_amount) : null;
  const remaining = charged != null && charged < Number(order.total) ? Number(order.total) - charged : null;
  const paymentLine = charged != null
    ? `Pagado: $${charged.toFixed(2)} MXN${remaining ? `\nRestante: $${remaining.toFixed(2)} MXN` : ""}`
    : "";

  return `
TECHNOFIX SOLUTIONS - COMPROBANTE DE PEDIDO
Pedido #${order.id}
Fecha: ${new Date(order.created_at).toLocaleDateString("es-MX", { dateStyle: "long" })}
Cliente: ${shippingAddress?.fullName || "N/A"}
Teléfono: ${shippingAddress?.phone || "N/A"}
Dirección: ${addressToShow}
Cita: ${order.appointment_date ? new Date(order.appointment_date + "T00:00:00").toLocaleDateString("es-MX") : "N/A"} ${order.appointment_time || ""}
Método de pago: ${methodLabel}
${commentsLine}
-----------------------------------------------
${itemsText}
-----------------------------------------------
Total: $${order.total.toFixed(2)} MXN
${paymentLine}
${couponLine}
Estado: ${order.status}
Gracias por tu compra. TechnoFix Solutions.
  `.trim();
}

export function getWhatsAppLink(phone: string, text: string) {
  const encoded = encodeURIComponent(text);
  return `https://wa.me/${phone.replace(/[^0-9]/g, "")}?text=${encoded}`;
}

export function getEmailLink(email: string, subject: string, body: string) {
  const encodedSubject = encodeURIComponent(subject);
  const encodedBody = encodeURIComponent(body);
  return `mailto:${email}?subject=${encodedSubject}&body=${encodedBody}`;
}
