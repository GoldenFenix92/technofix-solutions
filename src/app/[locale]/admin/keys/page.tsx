"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useToast } from "@/context/ToastContext";
import { Key, Plus, Trash2, Eye, EyeOff } from "lucide-react";

const EXPIRATION_OPTIONS = [
  { value: "5", labelKey: "expire5min" },
  { value: "30", labelKey: "expire30min" },
  { value: "60", labelKey: "expire1hour" },
  { value: "1440", labelKey: "expire1day" },
  { value: "10080", labelKey: "expire7days" },
  { value: "43200", labelKey: "expire30days" },
];

export default function AdminKeys() {
  const t = useTranslations("admin.keys");
  const { addToast } = useToast();
  const [keys, setKeys] = useState<any[]>([]);
  const [newKey, setNewKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [loading, setLoading] = useState(false);
  const [expireMinutes, setExpireMinutes] = useState("5"); // por defecto 5 minutos

  // 🔐 Protección por contraseña maestra
  const [masterPassword, setMasterPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingMaster, setCheckingMaster] = useState(true);
  const [masterRequired, setMasterRequired] = useState(false);

  useEffect(() => {
    fetch("/api/admin/check-master-password")
      .then((res) => res.json())
      .then((data) => {
        if (data.required) {
          setMasterRequired(true);
          setAuthenticated(false);
        } else {
          setAuthenticated(true);
        }
        setCheckingMaster(false);
      });
  }, []);

  const verifyMasterPassword = async () => {
    const res = await fetch("/api/admin/verify-master-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: masterPassword }),
    });
    const data = await res.json();
    if (data.valid) {
      setAuthenticated(true);
    } else {
      addToast(t("wrongPassword") || "Contraseña incorrecta", "error");
    }
  };

  const fetchKeys = async () => {
    const res = await fetch("/api/admin/keys");
    if (res.ok) setKeys(await res.json());
  };

  useEffect(() => {
    if (authenticated) fetchKeys();
  }, [authenticated]);

  const generateKey = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ expiresIn: expireMinutes }),
    });
    if (res.ok) {
      const data = await res.json();
      setNewKey(data.key);
      setShowKey(true);
      addToast(t("keyGenerated"), "success");
      fetchKeys();
    } else {
      const err = await res.json();
      addToast(err.error || t("errorGenerating"), "error");
    }
    setLoading(false);
  };

  const revokeKey = async (id: number) => {
    if (!confirm(t("confirmRevoke"))) return;
    const res = await fetch("/api/admin/keys", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      addToast(t("keyRevoked"), "info");
      fetchKeys();
      setNewKey("");
      setShowKey(false);
    }
  };

  const formatDate = (date: string | null) => {
    if (!date) return "—";
    return new Date(date).toLocaleDateString("es-MX", {
      year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
    });
  };

  if (checkingMaster) {
    return (
      <div className="max-w-xl mx-auto mt-20 text-center">
        <p className="text-text-secondary">{t("loading")}</p>
      </div>
    );
  }

  if (masterRequired && !authenticated) {
    return (
      <div className="max-w-md mx-auto mt-20">
        <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle space-y-4">
          <h2 className="text-xl font-bold text-text-primary text-center">{t("masterPasswordTitle")}</h2>
          <p className="text-text-secondary text-sm text-center">{t("masterPasswordMessage")}</p>
          <input
            type="password"
            value={masterPassword}
            onChange={(e) => setMasterPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full bg-bg-primary border border-border-subtle rounded-xl px-4 py-3 text-text-primary outline-none focus:border-accent-mint"
            onKeyDown={(e) => e.key === 'Enter' && verifyMasterPassword()}
          />
          <button
            onClick={verifyMasterPassword}
            className="w-full py-3 bg-accent-mint text-bg-primary font-bold rounded-xl hover:shadow-neon-mint transition-all"
          >
            {t("verify")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Key size={28} className="text-accent-mint" />
        <h1 className="text-2xl font-bold font-mono text-text-primary">{t("title")}</h1>
      </div>

      <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle space-y-4">
        {/* Selector de expiración + botón generar */}
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="block text-xs text-text-secondary mb-1">{t("expiration")}</label>
            <select
              value={expireMinutes}
              onChange={(e) => setExpireMinutes(e.target.value)}
              className="bg-bg-primary border border-border-subtle rounded-xl px-3 py-2 text-text-primary text-sm outline-none focus:border-accent-mint"
            >
              {EXPIRATION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{t(opt.labelKey)}</option>
              ))}
            </select>
          </div>
          <button
            onClick={generateKey}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-accent-mint text-bg-primary rounded-xl hover:shadow-neon-mint transition-all disabled:opacity-50"
          >
            <Plus size={16} />
            {loading ? t("generating") : t("generateKey")}
          </button>
        </div>

        {showKey && newKey && (
          <div className="bg-bg-primary border border-accent-mint rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-text-secondary mb-1">{t("newKeyMessage")}</p>
              <p className="font-mono text-sm text-accent-mint font-bold">
                {showKey ? newKey : "••••••••-••••-••••-••••-••••••••••"}
              </p>
            </div>
            <button
              onClick={() => setShowKey(!showKey)}
              className="p-2 rounded-lg hover:bg-bg-secondary transition-colors"
            >
              {showKey ? <EyeOff size={18} className="text-text-secondary" /> : <Eye size={18} className="text-text-secondary" />}
            </button>
          </div>
        )}

        {/* Lista de claves activas */}
        <div>
          <h3 className="text-sm font-semibold text-text-primary mb-2">{t("activeKeys")}</h3>
          {keys.length === 0 ? (
            <p className="text-text-secondary text-sm">{t("noActiveKeys")}</p>
          ) : (
            <div className="space-y-2">
              {keys.map((k: any) => (
                <div key={k.id} className="flex items-center justify-between bg-bg-primary rounded-xl p-3">
                  <div className="text-xs text-text-secondary">
                    <span>{t("created")}: {formatDate(k.created_at)}</span>
                    <span className="ml-4">{t("expires")}: {formatDate(k.expires_at)}</span>
                  </div>
                  <button
                    onClick={() => revokeKey(k.id)}
                    className="p-1.5 rounded-lg hover:bg-bg-secondary text-error transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}