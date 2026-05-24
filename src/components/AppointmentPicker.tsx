"use client";

import { useState, useEffect } from "react";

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
  initialTime?: string;
}

export default function AppointmentPicker({
  onSelect,
  selectedSlotId,
  initialDate,
  initialTime,
}: AppointmentPickerProps) {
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

  // Si hay initialDate, forzamos la carga inicial
  useEffect(() => {
    if (initialDate) {
      setSelectedDate(initialDate);
    }
  }, [initialDate]);

  const fetchSlots = async (date: string) => {
    setLoading(true);
    try {
      const [year, month] = date.split("-");
      // Obtener slots activos configurados por el admin
      const resSlots = await fetch(`/api/admin/appointments?year=${year}&month=${month}`);
      let daySlots: Slot[] = [];
      if (resSlots.ok) {
        const data = await resSlots.json();
        daySlots = data.filter((s: Slot) => s.date === date && s.is_active);
      }

      // Obtener slots ocupados por órdenes no canceladas
      const resOccupied = await fetch(`/api/appointments/occupied?date=${date}`);
      let occupiedIds: number[] = [];
      if (resOccupied.ok) {
        occupiedIds = await resOccupied.json();
      }

      setOccupiedSlotIds(new Set(occupiedIds));

      // Si no hay slots configurados, generamos slots por defecto cada 2 horas (8-10, 10-12, ... 18-20)
      if (daySlots.length === 0) {
        const defaultSlots: Slot[] = [];
        for (let hour = 8; hour < 20; hour += 2) {
          defaultSlots.push({
            id: -(hour),
            date,
            start_time: `${hour.toString().padStart(2, "0")}:00`,
            end_time: `${(hour + 2).toString().padStart(2, "0")}:00`,
            is_active: true,
          });
        }
        setSlots(defaultSlots);
      } else {
        setSlots(daySlots);
      }
    } catch (err) {
      console.error("Error fetching slots:", err);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (selectedDate) {
      fetchSlots(selectedDate);
      setInternalSelected(null);
      onSelect(null, selectedDate, "");
    }
  }, [selectedDate]);

  const formatTime = (time: string) => time.substring(0, 5);

  const handleSelectSlot = (slot: Slot) => {
    if (occupiedSlotIds.has(slot.id)) return;
    setInternalSelected(slot.id);
    onSelect(slot.id, slot.date, `${formatTime(slot.start_time)} - ${formatTime(slot.end_time)}`);
  };

  return (
    <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle">
      <h2 className="text-lg font-semibold text-text-primary mb-4">Selecciona fecha y hora</h2>
      <div className="mb-4">
        <label className="block text-sm text-text-secondary mb-1">Fecha</label>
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
          <label className="block text-sm text-text-secondary mb-2">Horarios disponibles</label>
          {loading ? (
            <p className="text-sm text-text-secondary">Cargando horarios...</p>
          ) : slots.length === 0 ? (
            <p className="text-sm text-accent-mint">No hay horarios disponibles para esta fecha</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {slots.map((slot) => {
                const isOccupied = occupiedSlotIds.has(slot.id);
                return (
                  <button
                    key={slot.id}
                    type="button"
                    disabled={isOccupied}
                    onClick={() => handleSelectSlot(slot)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isOccupied
                        ? "bg-bg-primary border border-border-subtle text-text-secondary/40 cursor-not-allowed"
                        : internalSelected === slot.id
                        ? "bg-accent-mint text-bg-primary shadow-neon-mint"
                        : "bg-bg-primary border border-border-subtle text-text-primary hover:border-accent-mint"
                    }`}
                  >
                    {formatTime(slot.start_time)} - {formatTime(slot.end_time)}
                    {isOccupied && (
                      <span className="block text-[10px] text-error/70 mt-0.5">Ocupado</span>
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