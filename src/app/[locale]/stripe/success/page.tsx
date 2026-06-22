"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useCartStore } from "@/store/cartStore";
import { useAuth } from "@/context/AuthContext";
import { createClient } from "@/lib/supabase/client";
import { getWhatsAppLink } from "@/lib/notifications";
import { renderItemsText } from "@/lib/order-items";
import { CheckCircle, Loader2, XCircle } from "lucide-react";
import Link from "next/link";

type Status = "loading" | "pending" | "processing" | "completed" | "error";

export default function StripeSuccessPage() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { clearCart } = useCartStore();
  const { user } = useAuth();
  const supabase = createClient();

  const [status, setStatus] = useState<Status>("loading");
  const [orderId, setOrderId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [whatsAppLink, setWhatsAppLink] = useState("");

  const fetchOrderAndGenerateWhatsApp = async (id: number) => {
    try {
      const { data: order, error: orderError } = await supabase
        .from("orders")
        .select("id, total, charged_amount, created_at, status, payment_method, shipping_address, coupon_id, appointment_date, appointment_time")
        .eq("id", id)
        .single();

      if (orderError || !order) return;

      const { data: items } = await supabase
        .from("order_items")
        .select("id, product_id, quantity, price_at_time, selected_variation, products(name_es, name_en)")
        .eq("order_id", id);

      const shippingAddress = order.shipping_address as any || {};
      const itemsText = renderItemsText((items || []) as any);
      const serviceType = shippingAddress.service_type || shippingAddress.serviceType || "remote";
      const addressLine = serviceType === "remote"
        ? "SERVICIO REMOTO"
        : (shippingAddress.address || "N/A");
      const commentsLine = shippingAddress.comments
        ? `Comentarios: ${shippingAddress.comments}`
        : "";
      const couponLine = order.coupon_id ? "Cupón aplicado" : "";

      const charged = order.charged_amount ? Number(order.charged_amount) : null;
      const remaining = charged != null && charged < Number(order.total)
        ? Number(order.total) - charged
        : null;
      const paymentLine = charged != null
        ? `Pagado: $${charged.toFixed(2)} MXN${remaining ? `\nRestante: $${remaining.toFixed(2)} MXN` : ""}`
        : "Método de pago: Stripe (Tarjeta)";

      const ticketText = `
TECHNOFIX SOLUTIONS - NUEVO PEDIDO
Pedido #${order.id}
Fecha: ${new Date().toLocaleDateString("es-MX")}
Cliente: ${user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Cliente"}
Teléfono: ${shippingAddress.phone || "N/A"}
Dirección: ${addressLine}
Cita: ${order.appointment_date ? new Date(order.appointment_date + "T00:00:00").toLocaleDateString("es-MX") : "No especificada"} ${order.appointment_time || ""}
${commentsLine}
-----------------------------------------------
${itemsText}
-----------------------------------------------
Total: $${Number(order.total).toFixed(2)} MXN
${paymentLine}
${couponLine}
Estado: pendiente
Gracias por tu compra. TechnoFix Solutions.
      `.trim();

      setWhatsAppLink(getWhatsAppLink("529935180334", ticketText));
    } catch {
      // WhatsApp link not available, but order is still created
    }
  };

  useEffect(() => {
    if (!sessionId) {
      setStatus("error");
      setError("No se recibió el ID de la sesión de pago.");
      return;
    }

    let cancelled = false;
    let attempts = 0;

    const poll = async () => {
      while (!cancelled && attempts < 30) {
        attempts++;
        try {
          const res = await fetch(`/api/stripe-session?session_id=${encodeURIComponent(sessionId)}`);
          if (!res.ok) {
            setStatus("error");
            setError("Error al verificar el pago.");
            return;
          }
          const data = await res.json();

          if (data.status === "completed") {
            setStatus("completed");
            setOrderId(data.order.id);
            clearCart();
            fetchOrderAndGenerateWhatsApp(data.order.id);
            return;
          }
          if (data.status === "processing") {
            setStatus("processing");
          } else {
            setStatus("pending");
          }
        } catch {
          // keep polling
        }
        await new Promise((r) => setTimeout(r, 2000));
      }
      if (!cancelled) {
        setStatus("error");
        setError("El pago está tardando en procesarse. Contacta al soporte con tu ID de sesión: " + sessionId);
      }
    };

    poll();

    return () => { cancelled = true; };
  }, [sessionId, clearCart, fetchOrderAndGenerateWhatsApp]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-primary px-4">
      <div className="bg-bg-secondary border border-border-subtle rounded-2xl p-8 max-w-md w-full text-center space-y-6">
        {status === "loading" && (
          <>
            <Loader2 size={48} className="mx-auto text-accent-cyan animate-spin" />
            <h1 className="text-2xl font-bold text-text-primary">Verificando pago...</h1>
            <p className="text-text-secondary text-sm">Espera mientras confirmamos tu pago con Stripe.</p>
          </>
        )}

        {status === "pending" && (
          <>
            <Loader2 size={48} className="mx-auto text-accent-cyan animate-spin" />
            <h1 className="text-2xl font-bold text-text-primary">Procesando pago...</h1>
            <p className="text-text-secondary text-sm">Stripe está procesando tu pago. Esto tomará unos segundos.</p>
          </>
        )}

        {status === "processing" && (
          <>
            <Loader2 size={48} className="mx-auto text-yellow-400 animate-spin" />
            <h1 className="text-2xl font-bold text-text-primary">Creando tu orden...</h1>
            <p className="text-text-secondary text-sm">El pago fue exitoso. Estamos generando tu orden, casi listo.</p>
          </>
        )}

        {status === "completed" && (
          <>
            <div className="w-16 h-16 rounded-full bg-accent-mint/20 flex items-center justify-center mx-auto">
              <CheckCircle size={40} className="text-accent-mint" />
            </div>
            <h1 className="text-2xl font-bold text-text-primary">¡Pago exitoso!</h1>
            <p className="text-text-secondary text-sm">
              Tu orden <span className="text-accent-mint font-bold font-mono">#{orderId}</span> ha sido creada.
              Te contactaremos pronto para coordinar el servicio.
            </p>
            <p className="text-text-secondary text-xs">
              Presiona el botón de WhatsApp para enviar los detalles al técnico y agilizar tu servicio.
            </p>
            <div className="flex flex-col gap-3 pt-2">
              {whatsAppLink && (
                <a
                  href={whatsAppLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 bg-[#25D366] text-white font-bold rounded-xl hover:bg-[#20BD5A] transition-all flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  Enviar por WhatsApp
                </a>
              )}
              <Link
                href="/"
                className="w-full py-3 bg-accent-mint text-bg-primary font-bold rounded-xl text-center hover:shadow-[0_0_20px_var(--accent-mint-glow)] transition-all"
              >
                Ir al inicio
              </Link>
              {user && (
                <Link
                  href="/mis-citas"
                  className="w-full py-3 border border-accent-cyan text-accent-cyan font-bold rounded-xl text-center hover:bg-accent-cyan/10 transition-all"
                >
                  Mis Citas
                </Link>
              )}
            </div>
          </>
        )}

        {status === "error" && (
          <>
            <div className="w-16 h-16 rounded-full bg-error/20 flex items-center justify-center mx-auto">
              <XCircle size={40} className="text-error" />
            </div>
            <h1 className="text-2xl font-bold text-text-primary">Error de verificación</h1>
            <p className="text-text-secondary text-sm">{error}</p>
            <div className="flex flex-col gap-3 pt-2">
              <Link
                href="/"
                className="w-full py-3 bg-accent-mint text-bg-primary font-bold rounded-xl text-center hover:shadow-[0_0_20px_var(--accent-mint-glow)] transition-all"
              >
                Ir al inicio
              </Link>
              <Link
                href="/checkout"
                className="w-full py-3 border border-accent-cyan text-accent-cyan font-bold rounded-xl text-center hover:bg-accent-cyan/10 transition-all"
              >
                Reintentar
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
