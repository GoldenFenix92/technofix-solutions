"use client";

import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "next-intl";
import { RefreshCw, Calendar, Clock, Eye, EyeOff, XCircle, Loader2 } from "lucide-react";
import { useToast } from "@/context/ToastContext";

// Bloques de 2 horas con 1 hora de espacio entre selecciones
const TIME_SLOTS = [
  { start: 8,  end: 10, label: "08:00 - 10:00" },
  { start: 10, end: 12, label: "10:00 - 12:00" },
  { start: 12, end: 14, label: "12:00 - 14:00" },
  { start: 14, end: 16, label: "14:00 - 16:00" },
  { start: 16, end: 18, label: "16:00 - 18:00" },
  { start: 18, end: 20, label: "18:00 - 20:00" },
  { start: 20, end: 22, label: "20:00 - 22:00" },
];

const MODES = [
  { key: "single",   label: "Día único" },
  { key: "range",    label: "Rango de fechas" },
  { key: "weekdays", label: "Lunes a Viernes (todo el año)" },
  { key: "weekends", label: "Fines de semana (todo el año)" },
] as const;

type Mode = (typeof MODES)[number]["key"];

export default function AdminCitas() {
  const t = useTranslations("admin.appointments");
  const { addToast } = useToast();

  // ----- Asignación -----
  const [mode, setMode] = useState<Mode>("single");
  const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [endDate, setEndDate]   = useState(new Date().toISOString().split("T")[0]);
  const [activeSlotsByHour, setActiveSlotsByHour] = useState<Set<number>>(new Set());
  const [originalActive, setOriginalActive] = useState<Set<number>>(new Set());
  const [showAssignment, setShowAssignment] = useState(true);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [loadingToggles, setLoadingToggles] = useState(false);

  // ----- Visualización del día -----
  const [selectedDay, setSelectedDay] = useState(new Date().toISOString().split("T")[0]);
  const [daySlots, setDaySlots] = useState<any[]>([]);
  const [loadingDay, setLoadingDay] = useState(false);

  // ---------- Helpers ----------
  const getDatesForMode = useCallback((): string[] => {
    const dates: string[] = [];
    const currentYear = new Date().getFullYear();
    if (mode === "weekdays" || mode === "weekends") {
      const start = new Date(currentYear, 0, 1);
      const end   = new Date(currentYear, 11, 31);
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const day = d.getDay();
        if (mode === "weekdays" && day >= 1 && day <= 5)
          dates.push(d.toISOString().split("T")[0]);
        else if (mode === "weekends" && (day === 0 || day === 6))
          dates.push(d.toISOString().split("T")[0]);
      }
    } else if (mode === "single") {
      dates.push(startDate);
    } else if (mode === "range") {
      const start = new Date(startDate + "T00:00:00");
      const end   = new Date(endDate   + "T23:59:59");
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        dates.push(d.toISOString().split("T")[0]);
      }
    }
    return dates;
  }, [mode, startDate, endDate]);

  // Cargar estado inicial de los toggles para el rango actual
  const loadActiveHours = useCallback(async () => {
    setLoadingToggles(true);
    const dates = getDatesForMode();
    if (dates.length === 0) {
      setActiveSlotsByHour(new Set());
      setOriginalActive(new Set());
      setLoadingToggles(false);
      return;
    }
    const start = dates[0];
    const end   = dates[dates.length - 1];
    const sourceParam = (mode === "weekdays" || mode === "weekends") ? "default" : undefined;
    let url = `/api/admin/appointments?start_date=${start}&end_date=${end}`;
    if (sourceParam) url += `&source=${sourceParam}`;
    try {
      const res = await fetch(url);
      if (res.ok) {
        let data = await res.json();
        // Filtrar por día de la semana para separar L‑V y fines de semana
        if (mode === "weekdays") {
          data = data.filter((s: any) => {
            const d = new Date(s.date + "T00:00:00").getDay();
            return d >= 1 && d <= 5;
          });
        } else if (mode === "weekends") {
          data = data.filter((s: any) => {
            const d = new Date(s.date + "T00:00:00").getDay();
            return d === 0 || d === 6;
          });
        }
        const hours = new Set<number>();
        data.forEach((s: any) => hours.add(parseInt(s.start_time.split(":")[0])));
        setActiveSlotsByHour(hours);
        setOriginalActive(new Set(hours));
      }
    } catch (e) {
      console.error("Error cargando horas activas", e);
    }
    setLoadingToggles(false);
  }, [getDatesForMode, mode]);

  useEffect(() => {
    loadActiveHours();
  }, [loadActiveHours]);

  // Toggle visual (no guarda todavía)
  const handleToggleVisual = (startHour: number) => {
    setActiveSlotsByHour(prev => {
      const next = new Set(prev);
      if (next.has(startHour)) next.delete(startHour);
      else next.add(startHour);
      return next;
    });
  };

  // Asignar masivamente los cambios
  const handleApplyChanges = async () => {
    const dates = getDatesForMode();
    if (dates.length === 0) return;
    setBulkLoading(true);
    const isMassive = mode === "weekdays" || mode === "weekends";
    const source = isMassive ? "default" : "manual";

    const addedHours   = [...activeSlotsByHour].filter(h => !originalActive.has(h));
    const removedHours = [...originalActive].filter(h => !activeSlotsByHour.has(h));

    try {
      for (const hour of removedHours) {
        const payload = {
          dates,
          start_time: `${hour.toString().padStart(2, "0")}:00`,
          end_time:   `${(hour + 2).toString().padStart(2, "0")}:00`,
          source,
        };
        await fetch("/api/admin/appointments/delete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }
      for (const hour of addedHours) {
        const payload = {
          dates,
          start_time: `${hour.toString().padStart(2, "0")}:00`,
          end_time:   `${(hour + 2).toString().padStart(2, "0")}:00`,
          source,
        };
        await fetch("/api/admin/appointments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }
      addToast(
        isMassive ? "Horarios asignados a todo el año" : "Cambios aplicados",
        "success"
      );
      setOriginalActive(new Set(activeSlotsByHour));
    } catch {
      addToast("Error al aplicar cambios", "error");
    } finally {
      setBulkLoading(false);
    }
  };

  // ----- Visualización del día -----
  const fetchDaySlots = useCallback(async () => {
    setLoadingDay(true);
    try {
      const res = await fetch(`/api/admin/appointments?start_date=${selectedDay}&end_date=${selectedDay}`);
      if (res.ok) {
        const data = await res.json();
        setDaySlots(data);
      }
    } catch (e) { console.error(e); }
    setLoadingDay(false);
  }, [selectedDay]);

  useEffect(() => { fetchDaySlots(); }, [fetchDaySlots]);

  const handleDeleteSlot = async (id: number) => {
    const res = await fetch("/api/admin/appointments", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      addToast("Slot eliminado", "success");
      fetchDaySlots();
    }
  };

  // ---- Estilos para inputs de fecha (visibles en ambos temas) ----
  const dateInputClass = `
    pl-10 pr-4 py-2 
    bg-bg-elevated border-2 border-border-subtle 
    rounded-xl text-text-primary 
    focus:border-accent-mint focus:outline-none 
    transition-all cursor-pointer
    hover:border-accent-mint/50
  `;

  return (
    <div className="space-y-8">
      {/* Título */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-mono text-text-primary">{t("title")}</h1>
        <button
          onClick={() => { loadActiveHours(); fetchDaySlots(); }}
          className="p-2 rounded-lg hover:bg-bg-secondary transition-colors"
        >
          <RefreshCw size={18} className="text-text-secondary" />
        </button>
      </div>

      {/* SECCIÓN 1: Asignación de horarios */}
      <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-text-primary flex items-center gap-2">
            <Calendar size={20} className="text-accent-mint" />
            Asignar horarios
          </h2>
          <button
            onClick={() => setShowAssignment(!showAssignment)}
            className="p-2 rounded-lg hover:bg-bg-elevated text-text-secondary transition-colors"
            title={showAssignment ? "Ocultar" : "Mostrar"}
          >
            {showAssignment ? <EyeOff size={18} className="text-text-secondary" /> : <Eye size={18} className="text-text-secondary" />}
          </button>
        </div>

        {showAssignment && (
          <>
            {/* Selector de modo */}
            <div className="flex gap-2 flex-wrap">
              {MODES.map(({ key, label }) => (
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

            {/* Selectores de fecha mejorados */}
            {(mode === "single" || mode === "range") && (
              <div className="flex gap-4 flex-wrap items-end">
                <div>
                  <label className="block text-xs text-text-secondary mb-1">Fecha inicio</label>
                  <div className="relative">
                    <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-accent-mint pointer-events-none" />
                    <input
                      type="date"
                      value={startDate}
                      onChange={e => setStartDate(e.target.value)}
                      className={dateInputClass}
                    />
                  </div>
                </div>
                {mode === "range" && (
                  <div>
                    <label className="block text-xs text-text-secondary mb-1">Fecha fin</label>
                    <div className="relative">
                      <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-accent-mint pointer-events-none" />
                      <input
                        type="date"
                        value={endDate}
                        onChange={e => setEndDate(e.target.value)}
                        className={dateInputClass}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {mode === "weekdays" && (
              <p className="text-xs text-text-secondary">Aplica a todos los Lunes-Viernes del año actual.</p>
            )}
            {mode === "weekends" && (
              <p className="text-xs text-text-secondary">Aplica a todos los sábados y domingos del año actual.</p>
            )}

            {/* Indicador de carga de toggles */}
            {loadingToggles ? (
              <div className="flex items-center gap-2 text-sm text-text-secondary">
                <Loader2 size={16} className="animate-spin" />
                Cargando horarios...
              </div>
            ) : (
              <>
                {/* Grid de horarios (toggle visual) */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                  {TIME_SLOTS.map((slot) => {
                    const isActive = activeSlotsByHour.has(slot.start);
                    return (
                      <button
                        key={slot.start}
                        onClick={() => handleToggleVisual(slot.start)}
                        disabled={bulkLoading}
                        className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                          isActive
                            ? "bg-accent-mint text-bg-primary shadow-neon-mint"
                            : "bg-bg-primary border border-border-subtle text-text-secondary hover:border-accent-mint"
                        } ${bulkLoading ? "opacity-50 cursor-not-allowed" : ""}`}
                      >
                        {slot.label}
                      </button>
                    );
                  })}
                </div>

                {/* Botón "Asignar horarios" y animación de carga */}
                <div className="flex items-center gap-4">
                  <button
                    onClick={handleApplyChanges}
                    disabled={bulkLoading}
                    className="px-6 py-2 bg-accent-mint text-bg-primary font-semibold rounded-xl hover:shadow-neon-mint transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {bulkLoading ? (
                      <span className="flex items-center gap-2">
                        <Loader2 size={16} className="animate-spin" />
                        Asignando...
                      </span>
                    ) : (
                      "Asignar horarios"
                    )}
                  </button>
                  {bulkLoading && (
                    <span className="text-sm text-text-secondary animate-pulse">
                      Aplicando cambios a {getDatesForMode().length} día(s)...
                    </span>
                  )}
                </div>
              </>
            )}
          </>
        )}
      </div>

      {/* SECCIÓN 2: Visualización del día seleccionado */}
      <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle space-y-4">
        <h2 className="text-lg font-semibold text-text-primary flex items-center gap-2">
          <Eye size={20} className="text-accent-mint" />
          Visualizar horarios del día
        </h2>
        <div className="flex items-center gap-4">
          <label className="text-sm text-text-secondary">Fecha:</label>
          <div className="relative">
            <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-accent-mint pointer-events-none" />
            <input
              type="date"
              value={selectedDay}
              onChange={e => setSelectedDay(e.target.value)}
              className={dateInputClass}
            />
          </div>
        </div>
        {loadingDay ? (
          <p className="text-sm text-text-secondary">Cargando horarios...</p>
        ) : daySlots.length === 0 ? (
          <p className="text-sm text-text-secondary">No hay horarios asignados para esta fecha.</p>
        ) : (
          <div className="flex gap-2 flex-wrap">
            {daySlots.map((slot: any) => (
              <button
                key={slot.id}
                onClick={() => handleDeleteSlot(slot.id)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-accent-mint text-bg-primary hover:bg-error hover:text-white transition-all flex items-center gap-1"
              >
                {slot.start_time.substring(0, 5)} - {slot.end_time.substring(0, 5)}
                <XCircle size={14} className="opacity-70" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}