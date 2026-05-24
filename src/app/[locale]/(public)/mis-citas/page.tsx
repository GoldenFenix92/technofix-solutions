"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { useTranslations } from "next-intl";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/context/ToastContext";
import { Calendar, Clock, XCircle } from "lucide-react";
import Link from "next/link";

export default function MisCitasPage() {
  const t = useTranslations("appointments");
  const { user, loading: authLoading } = useAuth();
  const supabase = createClient();
  const { addToast } = useToast();
  const [citas, setCitas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCitas = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    // Mostrar todos los pedidos que tengan fecha de cita (appointment_date) sin importar si tienen slot_id
    const { data, error } = await supabase
      .from("orders")
      .select("id, appointment_date, appointment_time, status, total, order_items(products(name_es))")
      .eq("user_id", user.id)
      .not("appointment_date", "is", null)
      .order("appointment_date", { ascending: false });

    if (!error && data) {
      setCitas(data);
    }
    setLoading(false);
  }, [user, supabase]);

  useEffect(() => {
    if (!authLoading && user) fetchCitas();
  }, [authLoading, user, fetchCitas]);

  const handleCancel = async (orderId: number) => {
    const res = await fetch("/api/orders", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: orderId, status: "cancelled" }),
    });
    if (res.ok) {
      addToast(t("cancel") + " - OK", "success");
      fetchCitas();
    } else {
      addToast("Error al cancelar", "error");
    }
  };

  if (authLoading || loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <p className="text-text-secondary">{t("loading")}</p>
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
                    {new Date(cita.appointment_date + "T00:00:00").toLocaleDateString("es-MX", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock size={16} className="text-accent-cyan" />
                  <span className="text-text-primary">{cita.appointment_time}</span>
                </div>
                {cita.order_items?.length > 0 && (
                  <p className="text-xs text-text-secondary">
                    {t("products")} {cita.order_items.map((i: any) => i.products?.name_es).join(", ")}
                  </p>
                )}
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    cita.status === "cancelled"
                      ? "bg-error/10 text-error"
                      : "bg-accent-mint/10 text-accent-mint"
                  }`}
                >
                  {cita.status === "cancelled" ? t("cancelled") : cita.status}
                </span>
              </div>
              <div className="flex items-start gap-2">
                {cita.status !== "cancelled" && (
                  <button
                    onClick={() => handleCancel(cita.id)}
                    className="px-3 py-2 bg-error/10 text-error rounded-xl hover:bg-error hover:text-white transition-all text-xs font-semibold flex items-center gap-1"
                  >
                    <XCircle size={14} />
                    {t("cancel")}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}