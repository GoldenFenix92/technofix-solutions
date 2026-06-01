"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Lock, ArrowRight, ShieldAlert } from "lucide-react";
import { useToast } from "@/context/ToastContext";
import PasswordStrength from "@/components/PasswordStrength";

export default function ResetPasswordPage() {
  const locale = useLocale();
  const isEn = locale === "en";
  const { addToast } = useToast();
  const router = useRouter();
  const supabase = createClient();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      addToast(
        isEn ? "Passwords do not match" : "Las contraseñas no coinciden",
        "warning"
      );
      return;
    }

    if (password.length < 8) {
      addToast(
        isEn ? "Password must be at least 8 characters" : "La contraseña debe tener al menos 8 caracteres",
        "warning"
      );
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: password,
      });

      if (error) {
        addToast(error.message, "error");
      } else {
        setSuccess(true);
        addToast(
          isEn ? "Password updated successfully!" : "¡Contraseña actualizada con éxito!",
          "success"
        );
        setTimeout(() => {
          router.push("/login");
        }, 3000);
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
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent-mint/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-cyan/5 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-bg-elevated/70 backdrop-blur-xl border border-border-neon/40 rounded-2xl p-8 shadow-neon-mint transition-all duration-300 relative z-10">
        {success ? (
          <div className="text-center py-4 space-y-4">
            <div className="w-16 h-16 bg-accent-mint/10 text-accent-mint rounded-full flex items-center justify-center mx-auto shadow-neon-mint">
              <Lock size={32} />
            </div>
            <h3 className="text-xl font-bold font-mono text-text-primary uppercase tracking-wider">
              {isEn ? "Password Updated" : "Contraseña Actualizada"}
            </h3>
            <p className="text-xs text-text-secondary leading-relaxed">
              {isEn
                ? "Your password has been changed successfully. Redirecting you to login..."
                : "Tu contraseña ha sido cambiada con éxito. Redirigiéndote al login..."}
            </p>
          </div>
        ) : (
          <>
            <h2 className="text-2xl font-extrabold font-mono text-text-primary tracking-tight uppercase">
              {isEn ? "Reset Password" : "Restablecer Contraseña"}
            </h2>
            <p className="text-text-secondary text-xs mt-1 mb-6">
              {isEn
                ? "Enter your new password below. Make sure it meets all the security requirements."
                : "Ingresa tu nueva contraseña a continuación. Asegúrate de cumplir con los requisitos de seguridad."}
            </p>

            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="relative">
                <Lock
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
                  size={18}
                />
                <input
                  type="password"
                  placeholder={isEn ? "New Password" : "Nueva Contraseña"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full bg-bg-secondary/50 border-b-2 border-border-subtle focus:border-accent-mint outline-none py-3 pl-10 pr-4 rounded-t-lg text-text-primary placeholder:text-text-secondary transition-colors"
                />
              </div>

              <div className="relative">
                <Lock
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
                  size={18}
                />
                <input
                  type="password"
                  placeholder={isEn ? "Confirm Password" : "Confirmar Contraseña"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="w-full bg-bg-secondary/50 border-b-2 border-border-subtle focus:border-accent-mint outline-none py-3 pl-10 pr-4 rounded-t-lg text-text-primary placeholder:text-text-secondary transition-colors"
                />
              </div>

              <PasswordStrength password={password} locale={locale} />

              <button
                type="submit"
                disabled={loading || !password || !confirmPassword}
                className="w-full flex items-center justify-center gap-2 py-3 bg-accent-mint text-bg-primary font-bold uppercase tracking-wider rounded-xl hover:shadow-[0_0_15px_var(--accent-mint-glow)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-xs"
              >
                {loading ? (
                  isEn ? "Updating..." : "Actualizando..."
                ) : (
                  <>
                    {isEn ? "Update Password" : "Restablecer"}
                    <ArrowRight size={14} />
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
