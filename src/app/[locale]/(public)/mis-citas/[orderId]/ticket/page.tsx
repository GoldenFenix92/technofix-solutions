"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { createClient } from "@/lib/supabase/client";
import { useTranslations } from "next-intl";
import { generateTicketTextFromOrder } from "@/lib/notifications";
import { Mail, MessageCircle, ArrowLeft, Package, MapPin, User, CreditCard } from "lucide-react";
import Link from "next/link";

interface Profile {
  email: string;
  phone: string;
}

export default function TicketPage() {
  const t = useTranslations("appointments");
  const { orderId } = useParams();
  const { user } = useAuth();
  const supabase = createClient();
  const { addToast } = useToast();

  const [order, setOrder] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [method, setMethod] = useState<"email" | "whatsapp" | null>(null);
  const [contact, setContact] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!user) return;
    const fetchOrder = async () => {
      setLoading(true);
      const { data: orderData, error: orderError } = await supabase
        .from("orders")
        .select("*")
        .eq("id", parseInt(orderId as string))
        .eq("user_id", user.id)
        .single();

      if (orderError || !orderData) {
        setOrder(null);
        setLoading(false);
        return;
      }

      const { data: itemsData } = await supabase
        .from("order_items")
        .select("*, products(name_es, image_url)")
        .eq("order_id", orderData.id);

      setOrder(orderData);
      setItems(itemsData || []);
      setLoading(false);
    };
    fetchOrder();
  }, [orderId, user, supabase]);

  const handleSend = async () => {
    if (!contact) return;
    setSending(true);
    try {
      const payload = {
        orderId: order.id,
        method,
        contact,
        language: "es",
      };

      const res = await fetch("/api/notifications/send-ticket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        addToast("Copia enviada correctamente", "success");

        if (method === "email" || method === "whatsapp") {
          const { data: profile, error } = await supabase
            .from("profiles")
            .select("email, phone")
            .eq("id", user!.id)
            .single();

          if (!error && profile) {
            const currentValue = method === "email" ? profile.email : profile.phone;
            if (contact !== currentValue) {
              const shouldSave = confirm(
                t("saveDataPrompt", { field: method === "email" ? "correo" : "teléfono" })
              );
              if (shouldSave) {
                const update: Record<string, string> = {};
                update[method === "email" ? "email" : "phone"] = contact;
                await supabase.from("profiles").update(update).eq("id", user!.id);
                addToast(t("profileUpdated"), "success");
              }
            }
          }
        }
      } else {
        addToast(data.error || "Error al enviar", "error");
      }
    } catch (err) {
      addToast("Error de conexión", "error");
    }
    setSending(false);
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <p className="text-text-secondary">{t("loading")}</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-error">Orden no encontrada</h2>
        <Link href="/mis-citas" className="text-accent-mint hover:underline mt-4 inline-block">
          Volver a Mis Citas
        </Link>
      </div>
    );
  }

  const shippingAddress = order.shipping_address || {};

  return (
    <div className="min-h-screen bg-bg-primary py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <Link
          href="/mis-citas"
          className="flex items-center gap-2 text-text-secondary hover:text-accent-mint text-sm font-semibold uppercase tracking-wider group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          Volver a Mis Citas
        </Link>

        <h1 className="text-3xl font-bold font-mono text-text-primary glow-text-mint">
          {t("ticketTitle")} #{order.id}
        </h1>

        <div className="bg-bg-secondary/20 backdrop-blur-md border border-border-subtle rounded-3xl p-6 md:p-8 lg:p-10 shadow-xl space-y-8">
          {/* Datos del cliente */}
          <div className="bg-bg-primary rounded-xl p-4">
            <h3 className="font-semibold text-text-primary mb-3 flex items-center gap-2">
              <User size={18} className="text-accent-mint" />
              Datos del cliente
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-text-secondary">Nombre</p>
                <p className="text-text-primary">{user?.user_metadata?.full_name || "N/A"}</p>
              </div>
              <div>
                <p className="text-text-secondary">Email</p>
                <p className="text-text-primary">{user?.email || "N/A"}</p>
              </div>
              <div>
                <p className="text-text-secondary">Teléfono</p>
                <p className="text-text-primary">{shippingAddress.phone || "N/A"}</p>
              </div>
              <div>
                <p className="text-text-secondary">Método de pago</p>
                <p className="text-text-primary flex items-center gap-1">
                  <CreditCard size={14} />
                  {order.payment_method === "cash" ? "Efectivo" : "Transferencia"}
                </p>
              </div>
              <div>
                <p className="text-text-secondary">Estado</p>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    order.status === "cancelled"
                      ? "bg-error/10 text-error"
                      : order.status === "delivered"
                      ? "bg-accent-mint/10 text-accent-mint"
                      : "bg-accent-cyan/10 text-accent-cyan"
                  }`}
                >
                  {t(`status_${order.status}` as any) || order.status}
                </span>
              </div>
              <div>
                <p className="text-text-secondary">Fecha de pedido</p>
                <p className="text-text-primary">
                  {new Date(order.created_at).toLocaleDateString("es-MX", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
            </div>
          </div>

          {/* Dirección de envío */}
          {shippingAddress.address && (
            <div className="bg-bg-primary rounded-xl p-4">
              <h3 className="font-semibold text-text-primary mb-3 flex items-center gap-2">
                <MapPin size={18} className="text-accent-cyan" />
                Dirección de envío
              </h3>
              <div className="text-sm space-y-1">
                <p className="text-text-primary">{shippingAddress.address}</p>
                <p className="text-text-secondary">
                  {[shippingAddress.city, shippingAddress.state, shippingAddress.zip]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                {shippingAddress.country && (
                  <p className="text-text-secondary">{shippingAddress.country}</p>
                )}
              </div>
            </div>
          )}

          {/* Cita */}
          {order.appointment_date && (
            <div className="bg-bg-primary rounded-xl p-4">
              <h3 className="font-semibold text-text-primary mb-3 flex items-center gap-2">
                <Package size={18} className="text-accent-magenta" />
                Cita programada
              </h3>
              <p className="text-sm text-text-primary">
                {new Date(order.appointment_date + "T00:00:00").toLocaleDateString("es-MX", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
              <p className="text-sm text-text-secondary">{order.appointment_time}</p>
            </div>
          )}

          {/* Productos */}
          <div>
            <h3 className="font-semibold text-text-primary mb-3 flex items-center gap-2">
              <Package size={18} className="text-accent-mint" />
              Productos
            </h3>
            <div className="space-y-2">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 bg-bg-primary rounded-lg p-3">
                  <img
                    src={
                      !item.products?.image_url ||
                      item.products?.image_url === "/images/placeholder-product.png" ||
                      item.products?.image_url === "/images/placeholder-product.svg"
                        ? "/images/placeholder-product.png"
                        : item.products.image_url
                    }
                    alt={item.products?.name_es}
                    className="w-12 h-12 object-cover rounded-lg"
                  />
                  <div className="flex-1">
                    <p className="text-text-primary text-sm">{item.products?.name_es || "Producto"}</p>
                    <p className="text-text-secondary text-xs">
                      Cantidad: {item.quantity} × ${item.price_at_time}
                    </p>
                  </div>
                  <p className="font-medium text-text-primary">
                    ${(item.quantity * item.price_at_time).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Totales */}
          <div className="bg-bg-primary rounded-xl p-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-text-secondary">
                <span>Subtotal</span>
                <span>${order.total.toFixed(2)}</span>
              </div>
              {order.coupon_id && (
                <div className="flex justify-between text-accent-cyan">
                  <span>Cupón aplicado</span>
                  <span>—</span>
                </div>
              )}
              <div className="flex justify-between font-semibold text-text-primary pt-2 border-t border-border-subtle">
                <span>Total</span>
                <span className="text-accent-mint">${order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Sección de envío de copia */}
        <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle space-y-4">
          <h3 className="text-lg font-semibold text-text-primary">{t("sendCopy")}</h3>
          <div className="flex gap-4">
            <button
              onClick={() => {
                setMethod("email");
                setContact(user?.email || "");
              }}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                method === "email"
                  ? "bg-accent-mint text-bg-primary shadow-neon-mint"
                  : "bg-bg-primary border border-border-subtle text-text-secondary"
              }`}
            >
              <Mail size={16} className="inline mr-1" /> {t("sendEmail")}
            </button>
            <button
              onClick={() => {
                setMethod("whatsapp");
                setContact("");
              }}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                method === "whatsapp"
                  ? "bg-accent-mint text-bg-primary shadow-neon-mint"
                  : "bg-bg-primary border border-border-subtle text-text-secondary"
              }`}
            >
              <MessageCircle size={16} className="inline mr-1" /> {t("sendWhatsApp")}
            </button>
          </div>
          {method && (
            <div className="flex gap-2 items-center">
              <input
                type={method === "email" ? "email" : "tel"}
                placeholder={method === "email" ? t("emailPlaceholder") : t("phonePlaceholder")}
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                className="flex-1 bg-bg-primary border border-border-subtle rounded-xl px-4 py-2 text-text-primary"
              />
              <button
                onClick={handleSend}
                disabled={sending}
                className="px-4 py-2 bg-accent-mint text-bg-primary rounded-xl text-sm font-semibold hover:shadow-neon-mint transition-all disabled:opacity-50"
              >
                {sending ? "Enviando..." : t("sendCopy")}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}