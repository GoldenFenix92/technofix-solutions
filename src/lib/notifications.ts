export function generateTicketText(order: any, items: any[], shippingAddress: any, appointmentDate?: string, appointmentTime?: string) {
  const itemsText = items.map((item: any) =>
    `${item.quantity}x ${item.name} - $${(item.quantity * item.price).toFixed(2)}`
  ).join("\n");

  return `
🧾 TECHNOFIX SOLUTIONS - NUEVO PEDIDO
Pedido #${order.id || "N/A"}
Fecha: ${new Date().toLocaleDateString("es-MX")}
Cliente: ${shippingAddress?.fullName || "N/A"}
Teléfono: ${shippingAddress?.phone || "N/A"}
Dirección: ${shippingAddress?.address || "Remoto"}
Cita: ${appointmentDate ? new Date(appointmentDate + "T00:00:00").toLocaleDateString("es-MX") : "No especificada"} ${appointmentTime || ""}
-----------------------------------------------
${itemsText}
-----------------------------------------------
Total: $${order.total?.toFixed(2) || "N/A"}
${order.coupon_id ? "Cupón aplicado" : ""}
Estado: pendiente
Gracias por tu compra. TechnoFix Solutions.
  `.trim();
}

export function generateTicketTextFromOrder(order: any, items: any[], shippingAddress: any) {
  const itemsText = items.map((item: any) =>
    `${item.quantity}x ${item.name} - $${(item.quantity * item.price).toFixed(2)}`
  ).join("\n");

  return `
🧾 TECHNOFIX SOLUTIONS - COMPROBANTE DE PEDIDO
Pedido #${order.id}
Fecha: ${new Date(order.created_at).toLocaleDateString("es-MX", { dateStyle: "long" })}
Cliente: ${shippingAddress?.fullName || "N/A"}
Teléfono: ${shippingAddress?.phone || "N/A"}
Dirección: ${shippingAddress?.address || "Remoto"}
Cita: ${order.appointment_date ? new Date(order.appointment_date + "T00:00:00").toLocaleDateString("es-MX") : "N/A"} ${order.appointment_time || ""}
Método de pago: ${order.payment_method || "Transferencia"}
-----------------------------------------------
${itemsText}
-----------------------------------------------
Total: $${order.total.toFixed(2)}
${order.coupons ? `Cupón aplicado: ${order.coupons.code}` : ""}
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