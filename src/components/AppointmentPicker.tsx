"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";

interface Slot {
  id: number;
  date: string;
  start_time: string;
  end_time: string;
  is_active: boolean;
}

interface AppointmentPickerProps {
  onSelect: (slotId: number | null, date: string, time: string) => void;
  selectedSlotId?: number | null;
  initialDate?: string;
  /** Slot actual de la orden (para excluir de ocupados y pre-seleccionar) */
  currentSlotId?: number | null;
  /** ID de la orden actual (para excluir del check de ocupados) */
  excludeOrderId?: number | null;
}

export default function AppointmentPicker({
  onSelect,
  selectedSlotId,
  initialDate,
  currentSlotId,
  excludeOrderId,
}: AppointmentPickerProps) {
  const t = useTranslations("appointmentPicker");
  const [selectedDate, setSelectedDate] = useState(initialDate || "");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(false);
  const [internalSelected, setInternalSelected] = useState<number | null>(
    selectedSlotId || null
  );
  const [occupiedSlotIds, setOccupiedSlotIds] = useState<Set<number>>(new Set());

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    if (selectedSlotId !== undefined) {
      setInternalSelected(selectedSlotId);
    }
  }, [selectedSlotId]);

  useEffect(() => {
    if (initialDate) {
      setSelectedDate(initialDate);
    }
  }, [initialDate]);

  const formatTime = (time: string) => time.substring(0, 5);

  const fetchSlots = async (date: string) => {
    setLoading(true);
    try {
      const [year, month] = date.split("-");
      const resSlots = await fetch("/api/appointments/slots?year=" + year + "&month=" + month);
      let daySlots: Slot[] = [];
      if (resSlots.ok) {
        const data = await resSlots.json();
        daySlots = data.filter((s: Slot) => s.date === date && s.is_active);
      }

      // Excluir la orden actual del check de ocupados
      let occupiedUrl = "/api/appointments/occupied?date=" + date;
      if (excludeOrderId) {
        occupiedUrl += "&exclude_order_id=" + excludeOrderId;
      }
      const resOccupied = await fetch(occupiedUrl);
      let occupiedIds: number[] = [];
      if (resOccupied.ok) {
        occupiedIds = await resOccupied.json();
      }

      // Filtrar el slot actual de la orden de los ocupados (para que siga seleccionable)
      const filteredOccupied = occupiedIds.filter((id: number) => id !== currentSlotId);
      setOccupiedSlotIds(new Set(filteredOccupied));

      if (daySlots.length === 0) {
        const defaultSlots: Slot[] = [];
        for (let hour = 8; hour < 20; hour += 2) {
          defaultSlots.push({
            id: -(hour),
            date,
            start_time: hour.toString().padStart(2, "0") + ":00",
            end_time: (hour + 2).toString().padStart(2, "0") + ":00",
            is_active: true,
          });
        }
        setSlots(defaultSlots);
      } else {
        setSlots(daySlots);
      }

      // Si el slot actual pertenece a esta fecha, pre-seleccionarlo
      if (currentSlotId && currentSlotId > 0) {
        const slotExistsForDate = daySlots.find((s: Slot) => s.id === currentSlotId);
        if (slotExistsForDate && internalSelected === null) {
          setInternalSelected(currentSlotId);
          onSelect(currentSlotId, date, formatTime(slotExistsForDate.start_time) + " - " + formatTime(slotExistsForDate.end_time));
          return;
        }
      }
    } catch (err) {
      console.error("Error fetching slots:", err);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (selectedDate) {
      // Solo resetear si no hay selección activa válida
      const currentSlotStillValid = slots.some(s => s.id === internalSelected && s.date === selectedDate);
      if (!currentSlotStillValid) {
        setInternalSelected(null);
        onSelect(null, selectedDate, "");
      }
      fetchSlots(selectedDate);
    }
  }, [selectedDate]);

  const handleSelectSlot = (slot: Slot) => {
    if (occupiedSlotIds.has(slot.id)) return;
    setInternalSelected(slot.id);
    onSelect(slot.id, slot.date, formatTime(slot.start_time) + " - " + formatTime(slot.end_time));
  };

  const isCurrentSlot = (slotId: number) => currentSlotId === slotId && slotId > 0;

  return (
    <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle">
      <h2 className="text-lg font-semibold text-text-primary mb-4">{t("title")}</h2>
      <div className="mb-4">
        <label className="block text-sm text-text-secondary mb-1">{t("date")}</label>
        <input
          type="date"
          min={today}
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="w-full bg-bg-primary border border-border-subtle rounded-xl px-4 py-3 text-text-primary outline-none focus:border-accent-mint"
        />
      </div>
      {selectedDate && (
        <div>
          <label className="block text-sm text-text-secondary mb-2">{t("availableSlots")}</label>
          {loading ? (
            <p className="text-sm text-text-secondary">{t("loading")}</p>
          ) : slots.length === 0 ? (
            <p className="text-sm text-accent-mint">{t("noSlots")}</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {slots.map((slot) => {
                const isOccupied = occupiedSlotIds.has(slot.id);
                const isCurrent = isCurrentSlot(slot.id);
                const isSelected = internalSelected === slot.id;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    disabled={isOccupied}
                    onClick={() => handleSelectSlot(slot)}
                    className={"px-3 py-2 rounded-xl text-xs font-semibold transition-all " +
                      (isOccupied
                        ? "bg-bg-primary border border-border-subtle text-text-secondary/40 cursor-not-allowed"
                        : isSelected
                        ? "bg-accent-mint text-bg-primary shadow-neon-mint"
                        : isCurrent
                        ? "bg-accent-cyan/20 border border-accent-cyan text-accent-cyan"
                        : "bg-bg-primary border border-border-subtle text-text-primary hover:border-accent-mint")}
                  >
                    {formatTime(slot.start_time)} - {formatTime(slot.end_time)}
                    {isOccupied && (
                      <span className="block text-[10px] text-error/70 mt-0.5">{t("occupied")}</span>
                    )}
                    {isCurrent && !isOccupied && !isSelected && (
                      <span className="block text-[10px] text-accent-cyan/70 mt-0.5">{t("current") || "Actual"}</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
