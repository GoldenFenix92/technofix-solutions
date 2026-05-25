"use client";

import { useState } from "react";
import { useToast } from "@/context/ToastContext";
import { useTranslations } from "next-intl";
import FormField from "@/components/admin/FormField";
import { Bell, Send } from "lucide-react";

export default function AdminNotificaciones() {
  const t = useTranslations("admin.notifications");
  const { addToast } = useToast();
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const sendTestNotification = async () => {
    if (!title || !message) {
      addToast("Completa título y mensaje", "warning");
      return;
    }
    setSending(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/admin/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, message, type: "general" }),
      });

      const data = await res.json();

      if (res.ok) {
        addToast(t("sentSuccess"), "success");
        setTitle("");
        setMessage("");
      } else {
        const errText = data.error || "Error desconocido";
        const errDetails = data.code ? ` [${data.code}]` : "";
        setErrorMsg(errText + errDetails);
        addToast(t("sentError") + ": " + errText, "error");
      }
    } catch (err) {
      setErrorMsg("Error de red o servidor no disponible");
      addToast("Error de conexión", "error");
    }
    setSending(false);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold font-mono text-text-primary mb-6 flex items-center gap-2">
        <Bell size={24} className="text-accent-mint" />
        {t("title")}
      </h1>
      <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle max-w-lg space-y-4">
        <p className="text-text-secondary text-sm">{t("sendTestDesc")}</p>
        <FormField
          label={t("titleField")}
          name="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t("titlePlaceholder")}
        />
        <FormField
          label={t("messageField")}
          name="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          type="textarea"
          placeholder={t("messagePlaceholder")}
        />
        {errorMsg && (
          <div className="bg-error/10 border border-error rounded-xl p-3 text-sm text-error">
            {errorMsg}
          </div>
        )}
        <button
          onClick={sendTestNotification}
          disabled={sending}
          className="flex items-center gap-2 px-4 py-2 bg-accent-mint text-bg-primary rounded-xl hover:shadow-neon-mint transition-all disabled:opacity-50"
        >
          <Send size={16} />
          {sending ? t("sending") : t("send")}
        </button>
      </div>
    </div>
  );
}