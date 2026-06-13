"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useTranslations } from "next-intl";
import { X, AlertTriangle, Send } from "lucide-react";

interface ErrorReportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ErrorReportModal({ isOpen, onClose }: ErrorReportModalProps) {
  const t = useTranslations("errorReport");
  const { user, fullName } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      if (user) {
        setName(fullName || "");
        setEmail(user.email || "");
      }
      setSubject("");
      setSuccess(false);
      setError("");
    }
  }, [isOpen, user, fullName]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSending(true);

    try {
      const res = await fetch("/api/error-reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Error al enviar");
      }

      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al enviar el reporte");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-200 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md bg-bg-elevated/90 backdrop-blur-xl border border-border-neon rounded-2xl p-8 shadow-neon-mint"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-full hover:bg-bg-secondary transition-colors cursor-pointer"
        >
          <X size={20} className="text-text-secondary" />
        </button>

        {success ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 bg-accent-mint/10 text-accent-mint rounded-full flex items-center justify-center mx-auto shadow-neon-mint">
              <Send size={32} />
            </div>
            <h3 className="text-xl font-bold font-mono text-text-primary uppercase tracking-wider">
              {t("successTitle")}
            </h3>
            <p className="text-xs text-text-secondary leading-relaxed">
              {t("successDesc")}
            </p>
            <button
              onClick={onClose}
              className="w-full mt-4 py-3 bg-accent-mint text-bg-primary font-bold rounded-xl hover:shadow-[0_0_15px_var(--accent-mint-glow)] transition-all cursor-pointer text-xs uppercase tracking-wider"
            >
              {t("close")}
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-error/10 text-error rounded-full flex items-center justify-center">
                <AlertTriangle size={22} />
              </div>
              <div>
                <h3 className="text-lg font-bold font-mono text-text-primary uppercase tracking-wider">
                  {t("title")}
                </h3>
                <p className="text-xs text-text-secondary">{t("subtitle")}</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-1 uppercase tracking-wider">
                  {t("name")}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full bg-bg-secondary/50 border-b-2 border-border-subtle focus:border-accent-mint outline-none py-3 px-4 rounded-t-lg text-text-primary placeholder:text-text-secondary transition-colors"
                  placeholder={t("namePlaceholder")}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-1 uppercase tracking-wider">
                  {t("email")}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full bg-bg-secondary/50 border-b-2 border-border-subtle focus:border-accent-mint outline-none py-3 px-4 rounded-t-lg text-text-primary placeholder:text-text-secondary transition-colors"
                  placeholder={t("emailPlaceholder")}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-1 uppercase tracking-wider">
                  {t("subject")}
                </label>
                <textarea
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                  rows={4}
                  className="w-full bg-bg-secondary/50 border-b-2 border-border-subtle focus:border-accent-mint outline-none py-3 px-4 rounded-t-lg text-text-primary placeholder:text-text-secondary transition-colors resize-none"
                  placeholder={t("subjectPlaceholder")}
                />
              </div>

              {error && (
                <p className="text-sm text-error bg-error/10 px-3 py-2 rounded-lg font-semibold">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={sending}
                className="w-full py-3 bg-error text-white font-semibold rounded-xl hover:shadow-[0_0_15px_rgba(239,68,68,0.5)] hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2"
              >
                <AlertTriangle size={16} />
                {sending ? t("sending") : t("submit")}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
