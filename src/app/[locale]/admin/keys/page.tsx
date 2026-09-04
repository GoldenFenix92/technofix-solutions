"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useToast } from "@/context/ToastContext";
import { toastApiError } from "@/lib/toast-error";
import { Key, Plus, Trash2, Eye, EyeOff, Copy, Check } from "lucide-react";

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
  const tr = useTranslations();
  const { addToast } = useToast();
  const [keys, setKeys] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [expireMinutes, setExpireMinutes] = useState("5");

  // 🔐 Protección por contraseña maestra
  const [masterPassword, setMasterPassword] = useState("");
  const [showMasterPw, setShowMasterPw] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingMaster, setCheckingMaster] = useState(true);
  const [masterRequired, setMasterRequired] = useState(false);
  const [masterConfigured, setMasterConfigured] = useState(true);

  // 🔐 Modal de verificación para revelar key
  const [revealTarget, setRevealTarget] = useState<any | null>(null);
  const [revealPassword, setRevealPassword] = useState("");
  const [revealVerifying, setRevealVerifying] = useState(false);
  const [copiedKeyId, setCopiedKeyId] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/admin/check-master-password")
      .then((res) => res.json())
      .then((data) => {
        if (!data.configured) {
          setMasterConfigured(false);
          setMasterRequired(true);
          setAuthenticated(false);
        } else if (data.required) {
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
      addToast(t("wrongPassword"), "error");
    }
  };

  const handleRevealKey = async () => {
    if (!revealTarget) return;
    setRevealVerifying(true);
    const res = await fetch("/api/admin/verify-master-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: revealPassword }),
    });
    const data = await res.json();
    setRevealVerifying(false);
    if (data.valid) {
      setKeys((prev) =>
        prev.map((k) =>
          k.id === revealTarget.id ? { ...k, _revealed: true } : k
        )
      );
      setRevealTarget(null);
      setRevealPassword("");
    } else {
      addToast(t("wrongPassword"), "error");
    }
  };

  const fetchKeys = async () => {
    const res = await fetch("/api/admin/keys");
    if (res.ok) {
      const data = await res.json();
      setKeys(data.map((k: any) => ({ ...k, _revealed: false })));
    }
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
      addToast(t("keyGenerated"), "success");
      fetchKeys();
    } else {
      const err = await res.json();
      toastApiError(tr, addToast, err, "admin.keys.errorGenerating", "error");
    }
    setLoading(false);
  };

  const copyKey = async (id: number, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKeyId(id);
      addToast(tr("admin.errors.keyCopied"), "success");
      setTimeout(() => setCopiedKeyId(null), 2000);
    } catch {
      addToast(tr("admin.errors.copyError"), "error");
    }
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
          
          {!masterConfigured ? (
            <div className="bg-error/10 border border-error/20 rounded-xl p-4 text-center">
              <p className="text-error font-semibold text-sm">Clave Maestra No Configurada</p>
              <p className="text-text-secondary text-xs mt-2">No existe ninguna clave maestra en la Base de Datos. Por razones de seguridad, debes configurar una mediante SQL antes de poder generar llaves de acceso dinámicas.</p>
            </div>
          ) : (
            <>
              <div className="relative">
                <input
                  type={showMasterPw ? "text" : "password"}
                  value={masterPassword}
                  onChange={(e) => setMasterPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-bg-primary border border-border-subtle rounded-xl px-4 py-3 pr-10 text-text-primary outline-none focus:border-accent-mint"
                  onKeyDown={(e) => e.key === 'Enter' && verifyMasterPassword()}
                />
                <button
                  type="button"
                  onClick={() => setShowMasterPw(!showMasterPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
                  tabIndex={-1}
                >
                  {showMasterPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <button
                onClick={verifyMasterPassword}
                className="w-full py-3 bg-accent-mint text-bg-primary font-bold rounded-xl hover:shadow-neon-mint transition-all"
              >
                {t("verify")}
              </button>
            </>
          )}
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
            className="flex items-center gap-2 px-4 py-2 bg-accent-mint text-bg-primary rounded-xl hover:shadow-neon-mint transition-all disabled:opacity-50 cursor-pointer"
          >
            <Plus size={16} />
            {loading ? t("generating") : t("generateKey")}
          </button>
        </div>

        {/* Lista de claves activas */}
        <div>
          <h3 className="text-sm font-semibold text-text-primary mb-2">{t("activeKeys")}</h3>
          {keys.length === 0 ? (
            <p className="text-text-secondary text-sm">{t("noActiveKeys")}</p>
          ) : (
            <div className="space-y-2">
              {keys.map((k: any) => (
                <div key={k.id} className="flex items-center justify-between bg-bg-primary rounded-xl p-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="text-xs text-text-secondary truncate">
                      <span>{t("created")}: {formatDate(k.created_at)}</span>
                      <span className="ml-4">{t("expires")}: {formatDate(k.expires_at)}</span>
                    </div>
                    {k._revealed && k.key_value && (
                      <span className="font-mono text-xs text-accent-mint font-bold bg-accent-mint/10 px-2 py-1 rounded-md truncate max-w-[200px]">
                        {k.key_value}
                      </span>
                    )}
                    {k._revealed && !k.key_value && (
                      <span className="text-[10px] text-text-secondary/50 italic">No disponible</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => {
                        if (k._revealed) {
                          setKeys((prev) =>
                            prev.map((x) => x.id === k.id ? { ...x, _revealed: false } : x)
                          );
                        } else {
                          setRevealTarget(k);
                        }
                      }}
                      className="p-1.5 rounded-lg hover:bg-bg-secondary transition-colors cursor-pointer"
                      title={k._revealed ? "Ocultar" : "Revelar"}
                    >
                      {k._revealed ? <EyeOff size={16} className="text-text-secondary" /> : <Eye size={16} className="text-text-secondary" />}
                    </button>
                    {k._revealed && k.key_value && (
                      <button
                        onClick={() => copyKey(k.id, k.key_value)}
                        className="p-1.5 rounded-lg hover:bg-bg-secondary text-text-secondary hover:text-accent-mint transition-colors cursor-pointer"
                        title="Copiar"
                      >
                        {copiedKeyId === k.id ? <Check size={16} className="text-accent-mint" /> : <Copy size={16} />}
                      </button>
                    )}
                    <button
                      onClick={() => revokeKey(k.id)}
                      className="p-1.5 rounded-lg hover:bg-bg-secondary text-error transition-colors cursor-pointer"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {revealTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => { setRevealTarget(null); setRevealPassword(""); }}>
          <div className="bg-bg-secondary border border-border-subtle rounded-2xl p-6 max-w-sm w-full shadow-2xl space-y-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-text-primary text-center">{t("masterPasswordTitle")}</h3>
            <p className="text-text-secondary text-sm text-center">{t("masterPasswordMessage")}</p>
            <div className="relative">
              <input
                type={showMasterPw ? "text" : "password"}
                value={revealPassword}
                onChange={(e) => setRevealPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-bg-primary border border-border-subtle rounded-xl px-4 py-3 pr-10 text-text-primary outline-none focus:border-accent-mint"
                onKeyDown={(e) => e.key === 'Enter' && handleRevealKey()}
              />
              <button
                type="button"
                onClick={() => setShowMasterPw(!showMasterPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
                tabIndex={-1}
              >
                {showMasterPw ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => { setRevealTarget(null); setRevealPassword(""); }}
                className="flex-1 px-4 py-2.5 rounded-xl border border-border-subtle text-text-secondary hover:bg-bg-primary transition-all text-sm font-semibold cursor-pointer"
              >
                {t("cancel")}
              </button>
              <button
                onClick={handleRevealKey}
                disabled={revealVerifying}
                className="flex-1 px-4 py-2.5 rounded-xl bg-accent-mint text-bg-primary font-bold hover:shadow-neon-mint transition-all text-sm cursor-pointer disabled:opacity-50"
              >
                {revealVerifying ? t("verifying") : t("verify")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}