"use client";

import { useState, useEffect } from "react";
import { useToast } from "@/context/ToastContext";
import { createClient } from "@/lib/supabase/client";
import { useTranslations } from "next-intl";
import { useTheme } from "@/context/ThemeContext";
import Modal from "@/components/admin/Modal";
import AppointmentPicker from "@/components/AppointmentPicker";
import FormField from "@/components/admin/FormField";
import { ArrowLeft, Package, MapPin, User, CreditCard, Edit3, Download, Globe, CheckCircle, MessageCircle } from "lucide-react";
import { Link } from "@/i18n/routing";
import { getWhatsAppLink } from "@/lib/notifications";

interface TicketClientProps {
  initialOrder: any;
  initialItems: any[];
  initialProfile: any;
  initialCoupon: any;
}

export default function TicketClient({
  initialOrder,
  initialItems,
  initialProfile,
  initialCoupon,
}: TicketClientProps) {
  const t = useTranslations("appointments");
  const supabase = createClient();
  const { addToast } = useToast();
  const { theme } = useTheme();

  const [order, setOrder] = useState<any>(initialOrder);
  const [items] = useState<any[]>(initialItems);
  const [clientProfile] = useState<any>(initialProfile);
  const [coupon, setCoupon] = useState<any>(initialCoupon);

  const [showReschedule, setShowReschedule] = useState(false);
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);
  const [rescheduleWhatsAppLink, setRescheduleWhatsAppLink] = useState("");

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    if (searchParams.get("print") === "true") {
      const timer = setTimeout(() => {
        window.print();
        // Limpiar el parámetro de la URL
        const newUrl = window.location.pathname;
        window.history.replaceState({}, document.title, newUrl);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, []);
  const [newSlotId, setNewSlotId] = useState<number | null>(null);
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editCity, setEditCity] = useState("");
  const [editState, setEditState] = useState("");
  const [editZip, setEditZip] = useState("");
  const [saving, setSaving] = useState(false);

  const isFinal = (status: string) => ["delivered", "cancelled"].includes(status);

  const openReschedule = () => {
    if (!order) return;
    setNewSlotId(null);
    setNewDate(order.appointment_date);
    setNewTime(order.appointment_time);
    const addr = (order.shipping_address as Record<string, any>) || {};
    setEditAddress(addr.address || "");
    setEditPhone(addr.phone || "");
    setEditCity(addr.city || "");
    setEditState(addr.state || "");
    setEditZip(addr.zip || "");
    setShowReschedule(true);
  };

  const handleReschedule = async () => {
    if (!order) return;
    setSaving(true);

    const payload: Record<string, any> = {};
    if (newDate) payload.date = newDate;
    if (newTime) payload.time = newTime;
    if (newSlotId !== null) payload.slot_id = newSlotId;
    payload.phone = editPhone;
    payload.address = editAddress;
    payload.city = editCity;
    payload.state = editState;
    payload.zip = editZip;

    const res = await fetch(`/api/orders/${order.id}/reschedule`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      const resData = await res.json();
      addToast(t("rescheduleSuccess"), "success");
      setShowReschedule(false);

      const { data: updatedOrder } = await supabase
        .from("orders")
        .select("*, coupons!coupon_id(code, discount_type, discount_value), order_items(products(name_es))")
        .eq("id", order.id)
        .single();

      if (updatedOrder) {
        setOrder(updatedOrder);
        if (updatedOrder.coupons) setCoupon(updatedOrder.coupons);

        const addr = updatedOrder.shipping_address as Record<string, any>;
        const itemsList = (updatedOrder.order_items || []).map((i: any) => ({
          name: i.products?.name_es || "Producto",
          quantity: i.quantity,
          price: i.price_at_time,
        }));
        const couponLine = updatedOrder.coupons
          ? `Cupón: ${updatedOrder.coupons.code}`
          : "";
        const msg = `
🔔 MODIFICACIÓN DE CITA #${updatedOrder.id}
Cliente: ${clientProfile?.full_name || clientProfile?.email || "Cliente"}
Teléfono: ${addr.phone}
Dirección: ${addr.service_type === "remote" ? "SERVICIO REMOTO" : `${addr.address}, ${addr.city}, ${addr.state}, CP ${addr.zip}`}
───────────────────
📅 Fecha anterior: ${resData.previousDate} ${resData.previousTime}
📅 Nueva fecha: ${resData.newDate} ${resData.newTime}
───────────────────
Productos: ${itemsList.map((i: any) => `${i.quantity}x ${i.name}`).join(", ")}
Total: $${updatedOrder.total.toFixed(2)} MXN
${couponLine}
Estado: ${updatedOrder.status}
        `.trim();
        setRescheduleWhatsAppLink(getWhatsAppLink("529935180334", msg));
        setShowWhatsAppModal(true);
      }
    } else {
      const err = await res.json();
      addToast(err.error || t("rescheduleError"), "error");
    }
    setSaving(false);
  };

  const shippingAddress = order?.shipping_address || {};
  const isRemote = shippingAddress?.service_type === "remote";

  return (
    <>
      <div className="min-h-screen bg-bg-primary py-12 px-4 sm:px-6 lg:px-8 print:hidden">
      <div className="max-w-4xl mx-auto space-y-8">
        <Link
          href="/mis-citas"
          className="flex items-center gap-2 text-text-secondary hover:text-accent-mint text-sm font-semibold uppercase tracking-wider group print:hidden"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          {t("backToAppointments")}
        </Link>

        {!order ? (
          <div className="text-center py-16 print:hidden">
            <h2 className="text-xl font-bold text-error mb-2">{t("orderNotFound")}</h2>
            <p className="text-text-secondary mb-4">{t("orderNotFoundDesc")}</p>
            <Link
              href="/mis-citas"
              className="px-6 py-2 bg-accent-mint text-bg-primary rounded-xl hover:shadow-neon-mint transition-all font-semibold inline-block"
            >
              {t("backToAppointments")}
            </Link>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <h1 className="text-3xl font-bold font-mono text-text-primary glow-text-mint print:text-black">
                {t("ticketTitle")} #{order.id}
              </h1>
              <div className="flex items-center gap-2 print:hidden">
                <a
                  href={`/api/orders/${order.id}/pdf`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-accent-mint/10 text-accent-mint rounded-xl hover:bg-accent-mint hover:text-bg-primary transition-all text-sm font-semibold flex items-center gap-2"
                >
                  <Download size={16} /> {t("downloadPDF") || "Descargar PDF"}
                </a>
                {!isFinal(order.status) && !order.rescheduled && (
                  <button
                    onClick={openReschedule}
                    className="px-4 py-2 bg-accent-cyan/10 text-accent-cyan rounded-xl hover:bg-accent-cyan hover:text-white transition-all text-sm font-semibold flex items-center gap-2 cursor-pointer"
                  >
                    <Edit3 size={16} /> {t("modify")}
                  </button>
                )}
              </div>
            </div>

            <div className="bg-bg-secondary/20 backdrop-blur-md border border-border-subtle rounded-3xl p-6 md:p-8 lg:p-10 shadow-xl space-y-8 print:bg-transparent print:border-none print:shadow-none print:p-0">
              {/* Cabecera exclusiva para impresión con logo */}
              <div className="hidden print:flex items-center justify-between border-b border-gray-300 pb-4 mb-6">
                <div>
                  <img src="/images/logo-dark.svg" alt="TechnoFix" className="h-8 w-auto mb-1" />
                  <p className="text-[10px] text-gray-500 font-mono">Tu Socio Tecnológico Confidente</p>
                </div>
                <div className="text-right text-[10px] text-gray-600 font-mono leading-tight">
                  <p className="font-bold text-black text-xs">TECHNOFIX SOLUTIONS</p>
                  <p>Soporte Técnico Especializado</p>
                  <p>Comprobante de Orden #{order.id}</p>
                </div>
              </div>

              <div className="bg-bg-primary rounded-xl p-4 print:border print:border-gray-200 print:bg-transparent">
                <h3 className="font-semibold text-text-primary mb-3 flex items-center gap-2">
                  <User size={18} className="text-accent-mint" /> {t("clientData")}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-text-secondary">{t("name")}</p>
                    <p className="text-text-primary">{clientProfile?.full_name || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-text-secondary">{t("email")}</p>
                    <p className="text-text-primary">{clientProfile?.email || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-text-secondary">{t("phone")}</p>
                    <p className="text-text-primary">{shippingAddress.phone || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-text-secondary">{t("paymentMethod")}</p>
                    <p className="text-text-primary flex items-center gap-1">
                      <CreditCard size={14} />
                      {order.payment_method === "cash" ? t("cash") : t("transfer")}
                    </p>
                  </div>
                  <div>
                    <p className="text-text-secondary">{t("status")}</p>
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
                    {order.status === "cancelled" && order.shipping_address?.cancellation_reason && (
                      <p className="text-xs text-error/80 mt-1 italic">{order.shipping_address.cancellation_reason}</p>
                    )}
                  </div>
                  <div>
                    <p className="text-text-secondary">{t("orderDate")}</p>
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

              {isRemote ? (
                <div className="bg-bg-primary rounded-xl p-6 border border-accent-cyan/35 bg-accent-cyan/5 space-y-3 print:border print:border-gray-200 print:bg-transparent">
                  <h3 className="font-semibold text-text-primary flex items-center gap-2">
                    <Globe size={18} className="text-accent-cyan" /> Soporte Remoto
                  </h3>
                  <div className="text-sm space-y-2 text-text-secondary leading-relaxed">
                    <p className="text-text-primary font-bold">Modalidad: Soporte Técnico Remoto a través de TeamViewer</p>
                    <p>Para llevar a cabo el servicio remoto, es indispensable contar con TeamViewer instalado en tu dispositivo. Puedes descargarlo de forma oficial y gratuita a continuación:</p>
                    <a
                      href="https://www.teamviewer.com/es-mx/descarga/windows/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-xs font-bold text-accent-cyan hover:underline"
                    >
                      Descargar TeamViewer Oficial &rarr;
                    </a>
                  </div>
                </div>
              ) : (
                shippingAddress.address && (
                  <div className="bg-bg-primary rounded-xl p-4 print:border print:border-gray-200 print:bg-transparent">
                    <h3 className="font-semibold text-text-primary mb-3 flex items-center gap-2">
                      <MapPin size={18} className="text-accent-cyan" /> {t("shippingAddress")}
                    </h3>
                    <div className="text-sm space-y-1">
                      <p className="text-text-primary print:text-black">{shippingAddress.address}</p>
                      <p className="text-text-secondary print:text-gray-600">
                        {[shippingAddress.city, shippingAddress.state, shippingAddress.zip]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                      {shippingAddress.country && (
                        <p className="text-text-secondary print:text-gray-600">{shippingAddress.country}</p>
                      )}
                    </div>
                  </div>
                )
              )}

              {order.appointment_date && (
                <div className="bg-bg-primary rounded-xl p-4 print:border print:border-gray-200 print:bg-transparent">
                  <h3 className="font-semibold text-text-primary mb-3 flex items-center gap-2">
                    <Package size={18} className="text-accent-magenta" /> {t("appointment")}
                  </h3>
                  <p className="text-sm text-text-primary print:text-black">
                    {new Date(order.appointment_date + "T00:00:00").toLocaleDateString(
                      "es-MX",
                      { weekday: "long", year: "numeric", month: "long", day: "numeric" }
                    )}
                  </p>
                  <p className="text-sm text-text-secondary print:text-gray-600">{order.appointment_time}</p>
                </div>
              )}

              <div>
                <h3 className="font-semibold text-text-primary mb-3 flex items-center gap-2">
                  <Package size={18} className="text-accent-mint" /> {t("products")}
                </h3>
                <div className="space-y-2">
                  {items.map((item) => {
                    const productImage = item.products?.image_url;
                    const fallbackSrc =
                      theme === "dark"
                        ? "/images/placeholder-product-dark.webp"
                        : "/images/placeholder-product-light.webp";

                    const src =
                      !productImage ||
                      productImage === "/images/placeholder-product.png" ||
                      productImage === "/images/placeholder-product.svg" ||
                      productImage === "/images/placeholder-product.webp"
                        ? fallbackSrc
                        : productImage;

                    return (
                      <div key={item.id} className="flex items-center gap-3 bg-bg-primary rounded-lg p-3 print:border print:border-gray-200 print:bg-transparent">
                        <img
                          src={src}
                          alt={item.products?.name_es}
                          className="w-12 h-12 object-cover rounded-lg print:hidden"
                        />
                        <div className="flex-1">
                          <p className="text-text-primary text-sm print:text-black">
                            {item.products?.name_es || "Producto"}
                          </p>
                          <p className="text-text-secondary text-xs print:text-gray-600">
                            {t("quantity")} {item.quantity} × ${item.price_at_time} MXN
                          </p>
                        </div>
                        <p className="font-medium text-text-primary print:text-black">
                          ${(item.quantity * item.price_at_time).toFixed(2)} MXN
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-bg-primary rounded-xl p-4 print:border print:border-gray-200 print:bg-transparent">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-text-secondary">
                    <span>{t("subtotal")}</span>
                    <span>${order.total.toFixed(2)} MXN</span>
                  </div>
                  {order.coupon_id && (
                    <div className="flex justify-between text-accent-cyan">
                      <span>{t("couponApplied")}{coupon?.code ? ` (${coupon.code})` : ""}</span>
                      <span>
                        {coupon?.discount_type === "percentage"
                          ? `${coupon.discount_value}%`
                          : coupon?.discount_value
                            ? `-$${Number(coupon.discount_value).toFixed(2)} MXN`
                            : "—"}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between font-semibold text-text-primary pt-2 border-t border-border-subtle">
                    <span>{t("total")}</span>
                    <span className="text-accent-mint">${order.total.toFixed(2)} MXN</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Modal de modificación */}
        <Modal
          isOpen={showReschedule}
          onClose={() => setShowReschedule(false)}
          title={t("rescheduleTitle")}
          size="lg"
        >
          <div className="space-y-4">
            {order && (
              <>
                <div className="bg-bg-primary rounded-xl p-3 text-sm">
                  <p className="text-text-secondary">
                    {t("newDate")}:{" "}
                    {new Date(order.appointment_date + "T00:00:00").toLocaleDateString(
                      "es-MX"
                    )}
                  </p>
                  <p className="text-text-secondary">
                    {t("newTime")}: {order.appointment_time}
                  </p>
                </div>
                <AppointmentPicker
                  initialDate={order.appointment_date}
                  selectedSlotId={newSlotId}
                  currentSlotId={order.appointment_slot_id}
                  excludeOrderId={order.id}
                  onSelect={(slotId, date, time) => {
                    setNewSlotId(slotId);
                    setNewDate(date);
                    setNewTime(time);
                  }}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    label={t("phone")}
                    name="phone"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                  />
                  {!isRemote && (
                    <>
                      <FormField
                        label={t("editAddress")}
                        name="address"
                        value={editAddress}
                        onChange={(e) => setEditAddress(e.target.value)}
                      />
                      <FormField
                        label={t("editCity")}
                        name="city"
                        value={editCity}
                        onChange={(e) => setEditCity(e.target.value)}
                      />
                      <FormField
                        label={t("editState")}
                        name="state"
                        value={editState}
                        onChange={(e) => setEditState(e.target.value)}
                      />
                      <FormField
                        label={t("editZip")}
                        name="zip"
                        value={editZip}
                        onChange={(e) => setEditZip(e.target.value)}
                      />
                    </>
                  )}
                </div>
              </>
            )}
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowReschedule(false)}
                className="px-4 py-2 rounded-lg bg-bg-secondary text-text-secondary hover:bg-bg-elevated transition-colors text-sm font-semibold"
              >
                {t("no")}
              </button>
              <button
                onClick={handleReschedule}
                disabled={saving}
                className="px-4 py-2 rounded-lg bg-accent-mint text-bg-primary font-semibold hover:shadow-neon-mint transition-all disabled:opacity-50 text-sm"
              >
                {saving ? t("loading") : t("saveChanges")}
              </button>
            </div>
          </div>
        </Modal>

        {/* Modal de WhatsApp post-reagendamiento */}
        <Modal
          isOpen={showWhatsAppModal}
          onClose={() => setShowWhatsAppModal(false)}
          title={t("whatsappModalTitle")}
          size="md"
        >
          <div className="space-y-6 text-center">
            <CheckCircle size={56} className="mx-auto text-accent-mint" />
            <p className="text-text-primary font-semibold text-lg">
              {t("whatsappModalSuccess")}
            </p>
            <p className="text-text-secondary text-sm">
              {t("whatsappModalPrompt")}
            </p>
            {rescheduleWhatsAppLink && (
              <a
                href={rescheduleWhatsAppLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#25D366] text-white font-bold rounded-xl hover:bg-[#1da851] transition-all"
              >
                <MessageCircle size={20} />
                {t("whatsappSendChange")}
              </a>
            )}
            <div>
              <button
                onClick={() => setShowWhatsAppModal(false)}
                className="px-4 py-2 rounded-lg bg-bg-secondary text-text-secondary hover:bg-bg-elevated transition-colors text-sm font-semibold"
              >
                {t("whatsappClose")}
              </button>
            </div>
          </div>
        </Modal>
      </div>
    </div>

    {/* PLANTILLA DE TICKET LIMPIA PARA IMPRESIÓN (Visible solo en PDF / papel) */}
    {order && (
      <div className="hidden print:block bg-white text-black p-8 font-sans w-full max-w-[800px] mx-auto text-sm leading-relaxed border border-gray-300 rounded-xl shadow-sm">
        {/* Cabecera */}
        <div className="flex items-center justify-between border-b-2 border-gray-300 pb-4 mb-6">
          <div>
            <img src="/images/logo-light.svg" alt="TechnoFix" className="h-10 w-auto mb-1" />
            <p className="text-xs text-gray-500 font-mono">Tu Socio Tecnológico Confidente</p>
          </div>
          <div className="text-right text-xs text-gray-600 font-mono">
            <h2 className="font-bold text-black text-lg">TECHNOFIX SOLUTIONS</h2>
            <p>Soporte Técnico Especializado</p>
            <p>https://web-technofix-solutions.vercel.app</p>
          </div>
        </div>

        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-black uppercase tracking-wider">
            {t("ticketTitle")} #{order.id}
          </h1>
          <p className="text-xs text-gray-500 font-mono mt-1">
            Fecha de Orden: {new Date(order.created_at).toLocaleDateString("es-MX", {
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit"
            })}
          </p>
        </div>

        {/* Información del Cliente e Historial */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          <div className="border border-gray-200 rounded-xl p-4">
            <h3 className="font-bold text-black border-b border-gray-200 pb-1 mb-2 text-xs uppercase tracking-wider">
              Datos del Cliente
            </h3>
            <div className="space-y-1 text-xs">
              <p><span className="text-gray-500">Nombre:</span> <strong className="text-black">{clientProfile?.full_name || "N/A"}</strong></p>
              <p><span className="text-gray-500">Email:</span> <span className="text-black">{clientProfile?.email || "N/A"}</span></p>
              <p><span className="text-gray-500">Teléfono:</span> <span className="text-black">{shippingAddress.phone || "N/A"}</span></p>
              <p>
                <span className="text-gray-500">Método de Pago:</span>{" "}
                <strong className="text-black">
                  {order.payment_method === "cash" ? t("cash") : t("transfer")}
                </strong>
              </p>
            </div>
          </div>

          <div className="border border-gray-200 rounded-xl p-4">
            <h3 className="font-bold text-black border-b border-gray-200 pb-1 mb-2 text-xs uppercase tracking-wider">
              Detalles del Servicio
            </h3>
            <div className="space-y-1 text-xs">
              <p>
                <span className="text-gray-500">Tipo de Servicio:</span>{" "}
                <strong className="text-black">
                  {isRemote ? "SERVICIO REMOTO" : "A DOMICILIO / PRESENCIAL"}
                </strong>
              </p>
              {order.appointment_date && (
                <p>
                  <span className="text-gray-500">Cita Agendada:</span>{" "}
                  <strong className="text-black">
                    {new Date(order.appointment_date + "T00:00:00").toLocaleDateString(
                      "es-MX",
                      { weekday: "long", year: "numeric", month: "long", day: "numeric" }
                    )}
                  </strong>
                </p>
              )}
              {order.appointment_time && (
                <p><span className="text-gray-500">Horario:</span> <span className="text-black">{order.appointment_time}</span></p>
              )}
              <p>
                <span className="text-gray-500">Estado de Orden:</span>{" "}
                <strong className="text-black uppercase">{t(`status_${order.status}` as any) || order.status}</strong>
              </p>
            </div>
          </div>
        </div>

        {/* Dirección */}
        <div className="border border-gray-200 rounded-xl p-4 mb-6">
          <h3 className="font-bold text-black border-b border-gray-200 pb-1 mb-2 text-xs uppercase tracking-wider">
            Ubicación de Atención
          </h3>
          <p className="text-sm font-semibold text-black">
            {isRemote ? "SERVICIO REMOTO" : shippingAddress.address}
          </p>
          {!isRemote && (
            <p className="text-xs text-gray-500 font-mono mt-1">
              {[shippingAddress.city, shippingAddress.state, shippingAddress.zip]
                .filter(Boolean)
                .join(", ")}
            </p>
          )}
        </div>

        {/* Tabla de Productos */}
        <div className="mb-6">
          <h3 className="font-bold text-black text-xs uppercase tracking-wider mb-2">
            Artículos Contratados
          </h3>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-gray-300 text-gray-500 font-mono">
                <th className="py-2">Descripción</th>
                <th className="py-2 text-center">Cantidad</th>
                <th className="py-2 text-right">Precio Unitario</th>
                <th className="py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-gray-100 text-black">
                  <td className="py-2.5 font-medium">{item.products?.name_es || "Producto"}</td>
                  <td className="py-2.5 text-center">{item.quantity}</td>
                  <td className="py-2.5 text-right">${item.price_at_time.toFixed(2)} MXN</td>
                  <td className="py-2.5 text-right font-semibold">${(item.quantity * item.price_at_time).toFixed(2)} MXN</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Desglose de Totales */}
        <div className="flex justify-end mb-8">
          <div className="w-64 space-y-1.5 text-xs text-right border-t border-gray-200 pt-3">
            <div className="flex justify-between text-gray-500">
              <span>Subtotal:</span>
              <span className="text-black">${order.total.toFixed(2)} MXN</span>
            </div>
            {order.coupon_id && (
              <div className="flex justify-between text-gray-500">
                <span>Descuento Cupón{coupon?.code ? ` (${coupon.code})` : ""}:</span>
                <span className="text-black">
                  {coupon?.discount_type === "percentage"
                    ? `${coupon.discount_value}%`
                    : coupon?.discount_value
                      ? `-$${Number(coupon.discount_value).toFixed(2)} MXN`
                      : "—"}
                </span>
              </div>
            )}
            <div className="flex justify-between font-bold text-sm text-black border-t border-gray-300 pt-2">
              <span>Total a Cobrar:</span>
              <span className="text-black text-base">${order.total.toFixed(2)} MXN</span>
            </div>
          </div>
        </div>

        {/* Pie de página del ticket */}
        <div className="border-t border-gray-300 pt-6 text-center text-[10px] text-gray-500 font-mono leading-relaxed">
          <p className="font-bold text-black mb-1">¡Gracias por tu preferencia!</p>
          <p>Este comprobante de servicio sirve como registro de orden. Conserva este documento para cualquier aclaración técnica.</p>
          <p className="mt-1">© 2026 TechnoFix Solutions - Tu Socio Tecnológico Confidente</p>
        </div>
      </div>
    )}
  </>
  );
}
