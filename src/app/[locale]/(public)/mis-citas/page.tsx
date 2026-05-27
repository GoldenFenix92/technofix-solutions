"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { useTranslations } from "next-intl";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/context/ToastContext";
import Modal from "@/components/admin/Modal";
import AppointmentPicker from "@/components/AppointmentPicker";
import FormField from "@/components/admin/FormField";
import { Calendar, Clock, Eye, Edit3, Trash2, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getWhatsAppLink } from "@/lib/notifications";

export default function MisCitasPage() {
  const t = useTranslations("appointments");
  const c = useTranslations("checkout");
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const supabase = createClient();
  const { addToast } = useToast();

  const [citas, setCitas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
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

  // Redirigir si no hay sesión
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login?redirect=/mis-citas");
    }
  }, [user, authLoading, router]);

  const fetchCitas = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      const { data, error: fetchError } = await supabase
        .from("orders")
        .select(
          "id, appointment_date, appointment_time, status, total, shipping_address, order_items(products(name_es)), hidden_by_user"
        )
        .eq("user_id", user.id)
        .not("appointment_date", "is", null)
        .eq("hidden_by_user", false)
        .order("appointment_date", { ascending: false });

      if (fetchError) {
        console.error("Error cargando citas:", fetchError);
        setError("No pudimos cargar tus citas. Intenta de nuevo.");
        setCitas([]);
      } else {
        setCitas(data || []);
      }
    } catch (err) {
      console.error("Error inesperado en citas:", err);
      setError("Ocurrió un error inesperado.");
      setCitas([]);
    } finally {
      setLoading(false);
    }
  }, [user, supabase]);

  useEffect(() => {
    if (!authLoading && user) {
      fetchCitas();
    }
  }, [authLoading, user, fetchCitas]);

  const handleHide = async (orderId: number) => {
    const res = await supabase
      .from("orders")
      .update({ hidden_by_user: true })
      .eq("id", orderId);
    if (!res.error) {
      addToast("Cita ocultada del historial", "success");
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
      addToast(t("rescheduleSuccess"), "success");
      setShowReschedule(false);

      const { data: updatedOrder } = await supabase
        .from("orders")
        .select("*, order_items(products(name_es))")
        .eq("id", selectedOrder.id)
        .single();

      if (updatedOrder) {
        const updatedAddress = updatedOrder.shipping_address as Record<string, any>;
        const items = (updatedOrder.order_items || []).map((i: any) => ({
          name: i.products?.name_es || "Producto",
          quantity: i.quantity,
          price: i.price_at_time,
        }));
        const msg = `
MODIFICACIÓN DE PEDIDO #${updatedOrder.id}
Cliente: ${user?.user_metadata?.full_name || user?.email?.split("@")[0]}
Teléfono: ${updatedAddress.phone}
Dirección: ${updatedAddress.address}, ${updatedAddress.city}, ${updatedAddress.state}, CP ${updatedAddress.zip}
Cita: ${updatedOrder.appointment_date} ${updatedOrder.appointment_time}
Productos: ${items.map((i: any) => `${i.quantity}x ${i.name}`).join(", ")}
Total: $${updatedOrder.total.toFixed(2)}
Estado: ${updatedOrder.status}
        `.trim();
        window.open(getWhatsAppLink("529935180334", msg), "_blank");
      }

      fetchCitas();
    } else {
      const err = await res.json();
      addToast(err.error || t("rescheduleError"), "error");
    }
    setSaving(false);
  };

  const isFinal = (status: string) => ["delivered", "cancelled"].includes(status);

  // Spinner de carga real
  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center py-20 gap-4 transition-all">
        <div className="w-10 h-10 border-3 border-accent-mint border-t-transparent rounded-full animate-spin shadow-neon-mint" />
        <span className="text-text-secondary font-mono text-sm uppercase tracking-widest animate-pulse">
          {t("loading")}
        </span>
      </div>
    );
  }

  // Estado de error
  if (error) {
    return (
      <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center py-20 gap-4">
        <AlertTriangle size={48} className="text-accent-magenta/60 mb-2" />
        <p className="text-text-primary font-mono text-lg">{error}</p>
        <button
          onClick={fetchCitas}
          className="px-6 py-2 bg-accent-mint text-bg-primary rounded-xl hover:shadow-neon-mint transition-all font-bold"
        >
          {t("retry") || "Reintentar"}
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold font-mono text-text-primary glow-text-mint mb-8">
        {t("title")}
      </h1>

      {citas.length === 0 ? (
        <div className="bg-bg-secondary rounded-2xl p-12 text-center border border-border-subtle">
          <Calendar size={48} className="mx-auto text-text-secondary/40 mb-4" />
          <p className="text-text-secondary">{t("noAppointments")}</p>
          <Link href="/productos" className="mt-4 inline-block text-accent-mint hover:underline">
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
                  <p className="text-xs text-text-secondary">
                    {t("products")}{" "}
                    {cita.order_items.map((i: any) => i.products?.name_es).join(", ")}
                  </p>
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
              </div>
              <div className="flex items-start gap-2 flex-wrap">
                <Link
                  href={`/mis-citas/${cita.id}/ticket`}
                  className="px-3 py-2 bg-accent-mint/10 text-accent-mint rounded-xl hover:bg-accent-mint hover:text-bg-primary transition-all text-xs font-semibold flex items-center gap-1"
                >
                  <Eye size={14} /> {t("viewTicket")}
                </Link>
                {!isFinal(cita.status) && (
                  <button
                    onClick={() => openReschedule(cita)}
                    className="px-3 py-2 bg-accent-cyan/10 text-accent-cyan rounded-xl hover:bg-accent-cyan hover:text-white transition-all text-xs font-semibold flex items-center gap-1"
                  >
                    <Edit3 size={14} /> {t("modify")}
                  </button>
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
                  Fecha actual:{" "}
                  {new Date(selectedOrder.appointment_date + "T00:00:00").toLocaleDateString(
                    "es-MX"
                  )}
                </p>
                <p className="text-text-secondary">
                  Horario actual: {selectedOrder.appointment_time}
                </p>
              </div>
              <AppointmentPicker
                initialDate={selectedOrder.appointment_date}
                initialTime={selectedOrder.appointment_time}
                selectedSlotId={newSlotId}
                onSelect={(slotId, date, time) => {
                  setNewSlotId(slotId);
                  setNewDate(date);
                  setNewTime(time);
                }}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  label="Teléfono"
                  name="phone"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                />
                <FormField
                  label="Dirección"
                  name="address"
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                />
                <FormField
                  label="Ciudad"
                  name="city"
                  value={editCity}
                  onChange={(e) => setEditCity(e.target.value)}
                />
                <FormField
                  label="Estado"
                  name="state"
                  value={editState}
                  onChange={(e) => setEditState(e.target.value)}
                />
                <FormField
                  label="Código Postal"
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
    </div>
  );
}