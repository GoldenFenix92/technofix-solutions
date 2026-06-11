"use client";

import { useState, useCallback } from "react";
import { useTranslations } from "next-intl";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/context/ToastContext";
import Modal from "@/components/admin/Modal";
import AppointmentPicker from "@/components/AppointmentPicker";
import FormField from "@/components/admin/FormField";
import { Calendar, Clock, Eye, Edit3, Trash2, AlertTriangle, Download, CheckCircle, MessageCircle } from "lucide-react";
import { Link } from "@/i18n/routing";
import { getWhatsAppLink } from "@/lib/notifications";
import { groupOrderItems, renderItemsText } from "@/lib/order-items";

interface MisCitasClientProps {
  initialCitas: any[];
  initialError: string | null;
  user: any;
}

export default function MisCitasClient({ initialCitas, initialError, user }: MisCitasClientProps) {
  const t = useTranslations("appointments");
  const supabase = createClient();
  const { addToast } = useToast();

  const [citas, setCitas] = useState<any[]>(initialCitas);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState<string | null>(initialError);
  const [showReschedule, setShowReschedule] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [newSlotId, setNewSlotId] = useState<number | null>(null);
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editCity, setEditCity] = useState("");
  const [editState, setEditState] = useState("");
  const [editZip, setEditZip] = useState("");
  const [saving, setSaving] = useState(false);
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);
  const [rescheduleWhatsAppLink, setRescheduleWhatsAppLink] = useState("");

  const fetchCitas = useCallback(async () => {
    if (!user) return;
    setFetching(true);
    setError(null);

    try {
      const { data, error: fetchError } = await supabase
        .from("orders")
        .select(
          "id, appointment_date, appointment_time, appointment_slot_id, rescheduled, status, total, shipping_address, order_items(products(name_es)), hidden_by_user"
        )
        .eq("user_id", user.id)
        .not("appointment_date", "is", null)
        .eq("hidden_by_user", false)
        .order("appointment_date", { ascending: false });

      if (fetchError) {
        console.error("Error cargando citas:", fetchError);
        setError(t("errorLoading") || "No pudimos cargar tus citas. Intenta de nuevo.");
        setCitas([]);
      } else {
        setCitas(data || []);
      }
    } catch (err) {
      console.error("Error inesperado en citas:", err);
      setError(t("unexpectedError") || "Ocurrió un error inesperado.");
      setCitas([]);
    } finally {
      setFetching(false);
    }
  }, [user, supabase, t]);

  const handleHide = async (orderId: number) => {
    const res = await supabase
      .from("orders")
      .update({ hidden_by_user: true })
      .eq("id", orderId);
    if (!res.error) {
      addToast(t("hideSuccess"), "success");
      fetchCitas();
    }
  };

  const openReschedule = (order: any) => {
    setSelectedOrder(order);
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
    if (!selectedOrder) return;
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

    const res = await fetch(`/api/orders/${selectedOrder.id}/reschedule`, {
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
        .select("*, coupons!coupon_id(code, discount_type, discount_value), order_items(*, products(name_es))")
        .eq("id", selectedOrder.id)
        .single();

      if (updatedOrder) {
        const updatedAddress = updatedOrder.shipping_address as Record<string, any>;
        const couponLine = updatedOrder.coupons
          ? `Cupón: ${updatedOrder.coupons.code}`
          : "";
        const msg = `
MODIFICACION DE CITA #${updatedOrder.id}
Cliente: ${user?.user_metadata?.full_name || user?.email?.split("@")[0]}
Teléfono: ${updatedAddress.phone}
Dirección: ${updatedAddress.service_type === "remote" ? "SERVICIO REMOTO" : `${updatedAddress.address}, ${updatedAddress.city}, ${updatedAddress.state}, CP ${updatedAddress.zip}`}
-------------------
Fecha anterior: ${resData.previousDate} ${resData.previousTime}
Nueva fecha: ${resData.newDate} ${resData.newTime}
-------------------
${renderItemsText(updatedOrder.order_items || [])}
-------------------
Total: $${updatedOrder.total.toFixed(2)}
${couponLine}
Estado: ${updatedOrder.status}
        `.trim();
        setRescheduleWhatsAppLink(getWhatsAppLink("529935180334", msg));
        setShowWhatsAppModal(true);
      }

      fetchCitas();
    } else {
      const err = await res.json();
      addToast(err.error || t("rescheduleError"), "error");
    }
    setSaving(false);
  };

  const isFinal = (status: string) => ["delivered", "cancelled"].includes(status);

  // Pantalla de error (si no se puede cargar después de intentarlo)
  if (error && citas.length === 0) {
    return (
      <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center py-20 gap-4">
        <AlertTriangle size={48} className="text-accent-magenta/60 mb-2" />
        <p className="text-text-primary font-mono text-lg">{error}</p>
        <button
          onClick={fetchCitas}
          className="px-6 py-2 bg-accent-mint text-bg-primary rounded-xl hover:shadow-neon-mint transition-all font-bold"
        >
          {t("retry")}
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-10">
      {/* Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-bg-secondary/40 backdrop-blur-md border border-border-subtle p-8 md:p-12 shadow-lg flex flex-col justify-center min-h-[220px]">
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent-cyan/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent-magenta/10 rounded-full blur-3xl pointer-events-none" />
        <h1 className="text-3xl md:text-5xl font-extrabold font-sans text-text-primary tracking-tight mb-2">
          {t("bannerTitle")} <span className="text-accent-mint font-mono text-glow">{t("bannerTitle")}</span>
        </h1>
        <p className="text-text-secondary text-sm md:text-lg max-w-xl">{t("bannerDesc")}</p>
      </div>

      {/* Carga inicial integrada (solo si no hay datos y aún estamos cargando) */}
      {fetching && citas.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <p className="text-text-secondary text-sm">{t("loading")}</p>
        </div>
      ) : citas.length === 0 ? (
        <div className="bg-bg-secondary rounded-2xl p-12 text-center border border-border-subtle">
          <Calendar size={48} className="mx-auto text-text-secondary/40 mb-4" />
          <p className="text-text-secondary">{t("noAppointments")}</p>
          <Link href="/servicios" className="mt-4 inline-block text-accent-mint hover:underline">
            {t("goToProducts")}
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {citas.map((cita) => (
            <div
              key={cita.id}
              className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle flex flex-col sm:flex-row justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Calendar size={16} className="text-accent-mint" />
                  <span className="text-text-primary font-semibold">
                    {new Date(cita.appointment_date + "T00:00:00").toLocaleDateString(
                      "es-MX",
                      { weekday: "long", year: "numeric", month: "long", day: "numeric" }
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock size={16} className="text-accent-cyan" />
                  <span className="text-text-primary">{cita.appointment_time}</span>
                </div>
                {cita.order_items?.length > 0 && (
                  <div className="text-xs text-text-secondary">
                    {(() => {
                      const g = groupOrderItems(cita.order_items);
                      const lines: string[] = [];
                      for (const item of g.standalone) {
                        lines.push(item.products?.name_es || "Producto");
                      }
                      for (const bg of g.bundles) {
                        lines.push(`Paquete: ${bg.bundleName}`);
                        for (const si of bg.items) {
                          lines.push(`  ${si.products?.name_es || "Producto"}`);
                        }
                      }
                      return lines.join(", ");
                    })()}
                  </div>
                )}
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    cita.status === "cancelled"
                      ? "bg-error/10 text-error"
                      : cita.status === "delivered"
                      ? "bg-accent-mint/10 text-accent-mint"
                      : "bg-accent-cyan/10 text-accent-cyan"
                  }`}
                >
                  {t(`status_${cita.status}` as any) || cita.status}
                </span>
                {cita.status === "cancelled" && cita.shipping_address?.cancellation_reason && (
                  <p className="text-xs text-error/80 mt-1 italic">{cita.shipping_address.cancellation_reason}</p>
                )}
              </div>
              <div className="flex items-start gap-2 flex-wrap">
                <Link
                  href={`/mis-citas/${cita.id}/ticket`}
                  className="px-3 py-2 bg-accent-mint/10 text-accent-mint rounded-xl hover:bg-accent-mint hover:text-bg-primary transition-all text-xs font-semibold flex items-center gap-1"
                >
                  <Eye size={14} /> {t("viewTicket")}
                </Link>
                {!isFinal(cita.status) && !cita.rescheduled && (
                  <>
                    <a
                      href={`/api/orders/${cita.id}/pdf`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 bg-accent-mint/10 text-accent-mint rounded-xl hover:bg-accent-mint hover:text-bg-primary transition-all text-xs font-semibold flex items-center gap-1"
                    >
                      <Download size={14} /> {t("downloadPDF")}
                    </a>
                    <button
                      onClick={() => openReschedule(cita)}
                      className="px-3 py-2 bg-accent-cyan/10 text-accent-cyan rounded-xl hover:bg-accent-cyan hover:text-white transition-all text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 size={14} /> {t("modify")}
                    </button>
                  </>
                )}
                {isFinal(cita.status) && (
                  <button
                    onClick={() => handleHide(cita.id)}
                    className="px-3 py-2 bg-bg-primary border border-border-subtle text-text-secondary rounded-xl hover:border-error hover:text-error transition-all text-xs font-semibold flex items-center gap-1"
                  >
                    <Trash2 size={14} /> {t("hideFromHistory")}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal de modificación */}
      <Modal
        isOpen={showReschedule}
        onClose={() => setShowReschedule(false)}
        title={t("rescheduleTitle")}
        size="lg"
      >
        <div className="space-y-4">
          {selectedOrder && (
            <>
              <div className="bg-bg-primary rounded-xl p-3 text-sm space-y-1">
                <p className="text-text-secondary">
                  {t("currentDate", {
                    date: new Date(selectedOrder.appointment_date + "T00:00:00").toLocaleDateString("es-MX")
                  })}
                </p>
                <p className="text-text-secondary">
                  {t("currentTime", { time: selectedOrder.appointment_time })}
                </p>
              </div>
              <AppointmentPicker
                initialDate={selectedOrder.appointment_date}
                selectedSlotId={newSlotId}
                currentSlotId={selectedOrder.appointment_slot_id}
                excludeOrderId={selectedOrder.id}
                onSelect={(slotId, date, time) => {
                  setNewSlotId(slotId);
                  setNewDate(date);
                  setNewTime(time);
                }}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  label={t("modalPhone")}
                  name="phone"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                />
                <FormField
                  label={t("modalAddress")}
                  name="address"
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                />
                <FormField
                  label={t("modalCity")}
                  name="city"
                  value={editCity}
                  onChange={(e) => setEditCity(e.target.value)}
                />
                <FormField
                  label={t("modalState")}
                  name="state"
                  value={editState}
                  onChange={(e) => setEditState(e.target.value)}
                />
                <FormField
                  label={t("modalZip")}
                  name="zip"
                  value={editZip}
                  onChange={(e) => setEditZip(e.target.value)}
                />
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
  );
}
