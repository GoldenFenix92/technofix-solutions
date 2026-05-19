"use client";

interface StatusBadgeProps {
  active: boolean;
}

export default function StatusBadge({ active }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
        active
          ? "bg-success/10 text-success border border-success/20"
          : "bg-text-secondary/15 text-text-secondary border border-border-subtle"
      }`}
    >
      {active ? "Activo" : "Inactivo"}
    </span>
  );
}
