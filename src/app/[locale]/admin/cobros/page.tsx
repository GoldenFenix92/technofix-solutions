"use client";

import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "next-intl";
import FormField from "@/components/admin/FormField";
import { useToast } from "@/context/ToastContext";

export default function AdminCobros() {
  const t = useTranslations("admin.payments");
  const { addToast } = useToast();
  const [settings, setSettings] = useState({
    bank_name: "",
    account_holder: "",
    interbank_key: "",
    min_percentage: 50,
    accept_cash: false,
  });
  const [saving, setSaving] = useState(false);

  const fetchSettings = useCallback(async () => {
    const res = await fetch("/api/admin/payment-settings");
    if (res.ok) setSettings(await res.json());
  }, []);

  useEffect(() => { fetchSettings(); }, [fetchSettings]);

  const handleSave = async () => {
    setSaving(true);
    const res = await fetch("/api/admin/payment-settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: 1, ...settings }),
    });
    if (res.ok) addToast("Configuración guardada", "success");
    setSaving(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = type === "checkbox" ? (e.target as HTMLInputElement).checked : undefined;
    setSettings(prev => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  return (
    <div>
      <h1 className="text-2xl font-bold font-mono text-text-primary mb-6">{t("title")}</h1>
      <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle space-y-4 max-w-lg">
        <FormField label={t("bankName")} name="bank_name" value={settings.bank_name} onChange={handleChange} />
        <FormField label={t("accountHolder")} name="account_holder" value={settings.account_holder} onChange={handleChange} />
        <FormField label={t("interbankKey")} name="interbank_key" value={settings.interbank_key} onChange={handleChange} />
        <FormField label={t("minPercentage")} name="min_percentage" type="number" value={settings.min_percentage} onChange={handleChange} />
        <label className="flex items-center gap-2 text-sm text-text-primary">
          <input type="checkbox" name="accept_cash" checked={settings.accept_cash} onChange={handleChange} className="rounded" />
          {t("acceptCash")}
        </label>
        <button onClick={handleSave} disabled={saving} className="px-4 py-2 bg-accent-mint text-bg-primary rounded-xl hover:shadow-neon-mint transition-all">
          {saving ? "Guardando..." : "Guardar"}
        </button>
      </div>
    </div>
  );
}