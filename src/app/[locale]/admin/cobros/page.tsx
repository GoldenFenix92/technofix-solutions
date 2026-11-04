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
    accept_paypal: false,
    accept_mercadopago: false,
    accept_stripe: true,
    coupons_enabled: true,
  });
  const [saving, setSaving] = useState(false);

  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/payment-settings");
      if (res.ok) {
        const data = await res.json();
        setSettings((prev) => ({ ...prev, ...data }));
      } else {
        console.warn("No se pudieron cargar los ajustes de pago");
      }
    } catch (err) {
      console.error("Error cargando ajustes:", err);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/payment-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });

      if (res.ok) {
        addToast(t("saveSuccess"), "success");
      } else {
        const error = await res.json();
        addToast(error.error || t("saveError"), "error");
      }
    } catch (err) {
      console.error("Error guardando ajustes:", err);
      addToast(t("connectionError"), "error");
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    const checked = type === "checkbox" ? (e.target as HTMLInputElement).checked : undefined;
    setSettings((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  return (
    <div>
      <h1 className="text-2xl font-bold font-mono text-text-primary mb-6">
        {t("title")}
      </h1>
      <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle space-y-4 max-w-lg">
        <FormField
          label={t("bankName")}
          name="bank_name"
          value={settings.bank_name}
          onChange={handleChange}
        />
        <FormField
          label={t("accountHolder")}
          name="account_holder"
          value={settings.account_holder}
          onChange={handleChange}
        />
        <FormField
          label={t("interbankKey")}
          name="interbank_key"
          value={settings.interbank_key}
          onChange={handleChange}
        />
        <FormField
          label={t("minPercentage")}
          name="min_percentage"
          type="number"
          value={settings.min_percentage}
          onChange={handleChange}
        />
        <div className="flex flex-col gap-2 pt-2 border-t border-border-subtle/30">
          <label className="flex items-center gap-2 text-sm text-text-primary cursor-pointer">
            <input
              type="checkbox"
              name="accept_cash"
              checked={settings.accept_cash}
              onChange={handleChange}
              className="rounded accent-accent-mint"
            />
            {t("acceptCash")}
          </label>
          <label className="flex items-center gap-2 text-sm text-text-primary cursor-pointer">
            <input
              type="checkbox"
              name="accept_stripe"
              checked={settings.accept_stripe}
              onChange={handleChange}
              className="rounded accent-accent-mint"
            />
            {t("acceptStripe")}
          </label>
          <label className="flex items-center gap-2 text-sm text-text-primary cursor-pointer">
            <input
              type="checkbox"
              name="accept_paypal"
              checked={settings.accept_paypal}
              onChange={handleChange}
              className="rounded accent-accent-mint"
            />
            {t("acceptPaypal")}
          </label>
          <label className="flex items-center gap-2 text-sm text-text-primary cursor-pointer">
            <input
              type="checkbox"
              name="accept_mercadopago"
              checked={settings.accept_mercadopago}
              onChange={handleChange}
              className="rounded accent-accent-mint"
            />
            {t("acceptMercadoPago")}
          </label>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-4 py-2 bg-accent-mint text-bg-primary rounded-xl hover:shadow-neon-mint transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? t("saving") : t("save")}
        </button>
      </div>
    </div>
  );
}
