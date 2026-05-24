"use client";

import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "next-intl";
import { RefreshCw, Plus, Trash2, Calendar, Clock } from "lucide-react";
import { useToast } from "@/context/ToastContext";

// Bloques de 2 horas con 1 hora de espacio entre selecciones
// 8-10, 10-12, 12-14, 14-16, 16-18, 18-20
const TIME_SLOTS = [
  { start: 8, end: 10, label: "8:00 - 10:00" },
  { start: 10, end: 12, label: "10:00 - 12:00" },
  { start: 12, end: 14, label: "12:00 - 14:00" },
  { start: 14, end: 16, label: "14:00 - 16:00" },
  { start: 16, end: 18, label: "16:00 - 18:00" },
  { start: 18, end: 20, label: "18:00 - 20:00" },
];

export default function AdminCitas() {
  const t = useTranslations("admin.appointments");
  const { addToast } = useToast();
  const [slots, setSlots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"single" | "range" | "weekdays" | "weekends">("single");
  const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split("T")[0]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));

  const fetchSlots = useCallback(async () => {
    setLoading(true);
    const [year, month] = selectedMonth.split("-");
    const res = await fetch(`/api/admin/appointments?year=${year}&month=${month}`);
    if (res.ok) setSlots(await res.json());
    setLoading(false);
  }, [selectedMonth]);

  useEffect(() => { fetchSlots(); }, [fetchSlots]);

  // Generar fechas según el modo
  const getDatesForMode = (): string[] => {
    const dates: string[] = [];
    const currentYear = new Date().getFullYear();
    if (mode === "weekdays" || mode === "weekends") {
      // Para L-V o fines de semana: aplicar a todo el año actual
      const start = new Date(currentYear, 0, 1);
      const end = new Date(currentYear, 11, 31);
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const day = d.getDay();
        if (mode === "weekdays" && day >= 1 && day <= 5) {
          dates.push(d.toISOString().split("T")[0]);
        } else if (mode === "weekends" && (day === 0 || day === 6)) {
          dates.push(d.toISOString().split("T")[0]);
        }
      }
    } else {
      const start = new Date(startDate + "T00:00:00");
      const end = new Date(endDate + "T23:59:59");
      if (mode === "single") {
        dates.push(startDate);
      } else {
        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
          dates.push(d.toISOString().split("T")[0]);
        }
      }
    }
    return dates;
  };

  const handleCreateSlots = async (startHour: number, endHour: number) => {
    const dates = getDatesForMode();
    if (dates.length === 0) { addToast("No hay fechas seleccionadas", "error"); return; }

    const res = await fetch("/api/admin/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        dates,
        start_time: `${startHour.toString().padStart(2, "0")}:00`,
        end_time: `${endHour.toString().padStart(2, "0")}:00`,
      }),
    });
    if (res.ok) {
      addToast("Horarios creados/sobrescritos", "success");
      fetchSlots();
    } else {
      const err = await res.json();
      addToast(err.error || "Error al crear horarios", "error");
    }
  };

  const handleDeleteSlots = async (startHour: number, endHour: number) => {
    const dates = getDatesForMode();
    if (dates.length === 0) { addToast("No hay fechas seleccionadas", "error"); return; }
    // Eliminar slots existentes en esas fechas y horario
    const res = await fetch("/api/admin/appointments/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        dates,
        start_time: `${startHour.toString().padStart(2, "0")}:00`,
        end_time: `${endHour.toString().padStart(2, "0")}:00`,
      }),
    });
    if (res.ok) {
      addToast("Horarios eliminados", "success");
      fetchSlots();
    }
  };

  const handleToggleSlot = async (id: number, isActive: boolean) => {
    await fetch("/api/admin/appointments", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, is_active: !isActive }),
    });
    fetchSlots();
  };

  const slotsByDate = new Map<string, any[]>();
  slots.forEach(s => {
    if (!slotsByDate.has(s.date)) slotsByDate.set(s.date, []);
    slotsByDate.get(s.date)!.push(s);
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold font-mono text-text-primary">{t("title")}</h1>
        <button onClick={fetchSlots} className="p-2 rounded-lg hover:bg-bg-secondary transition-colors">
          <RefreshCw size={18} className="text-text-secondary" />
        </button>
      </div>

      <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle mb-6 space-y-4">
        <h2 className="text-lg font-semibold text-text-primary flex items-center gap-2">
          <Calendar size={20} className="text-accent-mint" />
          Crear horarios
        </h2>
        <div className="flex gap-2 flex-wrap">
          {([
            { key: "single", label: "Día único" },
            { key: "range", label: "Rango de fechas" },
            { key: "weekdays", label: "Lunes a Viernes (todo el año)" },
            { key: "weekends", label: "Fines de semana (todo el año)" },
          ] as const).map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setMode(key)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                mode === key
                  ? "bg-accent-mint text-bg-primary shadow-neon-mint"
                  : "bg-bg-primary border border-border-subtle text-text-secondary hover:border-accent-mint"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        {(mode === "single" || mode === "range") && (
          <div className="flex gap-4 flex-wrap">
            <div>
              <label className="block text-xs text-text-secondary mb-1">Fecha inicio</label>
              <input
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className="bg-bg-primary border border-border-subtle rounded-xl px-4 py-2 text-text-primary"
              />
            </div>
            {mode === "range" && (
              <div>
                <label className="block text-xs text-text-secondary mb-1">Fecha fin</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={e => setEndDate(e.target.value)}
                  className="bg-bg-primary border border-border-subtle rounded-xl px-4 py-2 text-text-primary"
                />
              </div>
            )}
          </div>
        )}
        {mode === "weekdays" && (
          <p className="text-xs text-text-secondary">Se aplicará a todos los Lunes-Viernes del año actual.</p>
        )}
        {mode === "weekends" && (
          <p className="text-xs text-text-secondary">Se aplicará a todos los sábados y domingos del año actual.</p>
        )}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
          {TIME_SLOTS.map((slot) => (
            <div key={slot.start} className="flex flex-col gap-1">
              <button
                onClick={() => handleCreateSlots(slot.start, slot.end)}
                className="px-3 py-2 bg-accent-mint/10 text-accent-mint rounded-xl hover:bg-accent-mint hover:text-bg-primary transition-all text-xs font-semibold"
              >
                {slot.label}
              </button>
              <button
                onClick={() => handleDeleteSlots(slot.start, slot.end)}
                className="px-3 py-1 bg-error/10 text-error rounded-xl hover:bg-error hover:text-white transition-all text-[10px]"
              >
                Eliminar
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle">
        <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Clock size={20} className="text-accent-cyan" />
          Horarios del mes
        </h2>
        <input
          type="month"
          value={selectedMonth}
          onChange={e => setSelectedMonth(e.target.value)}
          className="mb-4 bg-bg-primary border border-border-subtle rounded-xl px-4 py-2 text-text-primary"
        />
        {loading ? (
          <p className="text-sm text-text-secondary">Cargando...</p>
        ) : [...slotsByDate.entries()].length === 0 ? (
          <p className="text-sm text-text-secondary">No hay horarios configurados para este mes.</p>
        ) : (
          [...slotsByDate.entries()].map(([date, daySlots]) => (
            <div key={date} className="mb-4">
              <h3 className="text-sm font-bold text-text-primary mb-2">
                {new Date(date + "T00:00:00").toLocaleDateString("es-MX", {
                  weekday: "long",
                  day: "numeric",
                  month: "short",
                })}
              </h3>
              <div className="flex gap-2 flex-wrap">
                {daySlots.map((slot: any) => (
                  <button
                    key={slot.id}
                    onClick={() => handleToggleSlot(slot.id, slot.is_active)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      slot.is_active
                        ? "bg-accent-mint text-bg-primary"
                        : "bg-bg-primary border border-border-subtle text-text-secondary"
                    }`}
                  >
                    {slot.start_time.substring(0, 5)} - {slot.end_time.substring(0, 5)}
                  </button>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}