"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useToast } from "@/context/ToastContext";
import { Key, Plus, Trash2, Eye, EyeOff } from "lucide-react";

export default function AdminKeys() {
  const t = useTranslations("admin.keys");
  const { addToast } = useToast();
  const [keys, setKeys] = useState<any[]>([]);
  const [newKey, setNewKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchKeys = async () => {
    const res = await fetch("/api/admin/keys");
    if (res.ok) setKeys(await res.json());
  };

  useEffect(() => {
    fetchKeys();
  }, []);

  const generateKey = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/keys", { method: "POST" });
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

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Key size={28} className="text-accent-mint" />
        <h1 className="text-2xl font-bold font-mono text-text-primary">{t("title")}</h1>
      </div>

      <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle space-y-4">
        <button
          onClick={generateKey}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-accent-mint text-bg-primary rounded-xl hover:shadow-neon-mint transition-all disabled:opacity-50"
        >
          <Plus size={16} />
          {loading ? t("generating") : t("generateKey")}
        </button>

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