"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { createClient } from "@/lib/supabase/client";
import { Mail, ArrowLeft, Send } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/context/ToastContext";

export default function RecuperarPasswordPage() {
  const locale = useLocale();
  const isEn = locale === "en";
  const { addToast } = useToast();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/auth/callback?next=/${locale}/reset-password`,
      });

      if (error) {
        addToast(error.message, "error");
      } else {
        setSent(true);
        addToast(
          isEn
            ? "Reset link sent to your email!"
            : "¡Enlace de restablecimiento enviado a tu correo!",
          "success"
        );
      }
    } catch (err) {
      console.error(err);
      addToast(
        isEn ? "An unexpected error occurred" : "Ocurrió un error inesperado",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 relative overflow-hidden bg-bg-primary">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent-cyan/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-magenta/5 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-bg-elevated/70 backdrop-blur-xl border border-border-neon/40 rounded-2xl p-8 shadow-neon-mint transition-all duration-300 relative z-10">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 text-text-secondary hover:text-accent-mint text-xs font-semibold uppercase tracking-wider group mb-6 transition-colors"
        >
          <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
          {isEn ? "Back to Login" : "Volver al Login"}
        </Link>

        {sent ? (
          <div className="text-center py-4 space-y-4">
            <div className="w-16 h-16 bg-accent-cyan/10 text-accent-cyan rounded-full flex items-center justify-center mx-auto shadow-neon-mint">
              <Mail size={32} />
            </div>
            <h3 className="text-xl font-bold font-mono text-text-primary uppercase tracking-wider">
              {isEn ? "Check your email" : "Revisa tu correo"}
            </h3>
            <p className="text-xs text-text-secondary leading-relaxed">
              {isEn
                ? `We have sent a password reset link to ${email}. If you don't receive it in a few minutes, check your spam folder.`
                : `Hemos enviado un enlace para restablecer tu contraseña a ${email}. Si no lo recibes en unos minutos, revisa tu carpeta de spam.`}
            </p>
          </div>
        ) : (
          <>
            <h2 className="text-2xl font-extrabold font-mono text-text-primary tracking-tight uppercase">
              {isEn ? "Recover Password" : "Recuperar Contraseña"}
            </h2>
            <p className="text-text-secondary text-xs mt-1 mb-6">
              {isEn
                ? "Enter your email address and we'll send you a link to reset your password."
                : "Ingresa tu correo electrónico y te enviaremos un enlace para restablecer tu contraseña."}
            </p>

            <form onSubmit={handleResetRequest} className="space-y-4">
              <div className="relative">
                <Mail
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
                  size={18}
                />
                <input
                  type="email"
                  placeholder="correo@ejemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full bg-bg-secondary/50 border-b-2 border-border-subtle focus:border-accent-mint outline-none py-3 pl-10 pr-4 rounded-t-lg text-text-primary placeholder:text-text-secondary transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !email}
                className="w-full flex items-center justify-center gap-2 py-3 bg-accent-mint text-bg-primary font-bold uppercase tracking-wider rounded-xl hover:shadow-[0_0_15px_var(--accent-mint-glow)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-xs"
              >
                {loading ? (
                  isEn ? "Sending..." : "Enviando..."
                ) : (
                  <>
                    <Send size={14} />
                    {isEn ? "Send Reset Link" : "Enviar Enlace"}
                  </>
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
