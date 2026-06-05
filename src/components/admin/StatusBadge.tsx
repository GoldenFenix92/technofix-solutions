"use client";

import { useTranslations } from "next-intl";

interface StatusBadgeProps {
  active: boolean;
}

export default function StatusBadge({ active }: StatusBadgeProps) {
  const t = useTranslations("statusBadge");

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider`}
    >
      {active ? t("active") : t("inactive")}
    </span>
  );
}
