"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import { useToast } from "@/context/ToastContext";
import PasswordStrength from "@/components/PasswordStrength";

export default function ResetPasswordPage() {
  const t = useTranslations("recovery");
  const { addToast } = useToast();
  const router = useRouter();
  const supabase = createClient();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      addToast(t("passwordMismatch"), "warning");
      return;
    }

    if (password.length < 8) {
      addToast(t("passwordTooShort"), "warning");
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
        addToast(t("successUpdate"), "success");
        setTimeout(() => {
          router.push("/login");
        }, 3000);
      }
    } catch (err) {
      console.error(err);
      addToast(t("errorToast"), "error");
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
              {t("passwordUpdated")}
            </h3>
            <p className="text-xs text-text-secondary leading-relaxed">
              {t("passwordUpdatedDesc")}
            </p>
          </div>
        ) : (
          <>
            <h2 className="text-2xl font-extrabold font-mono text-text-primary tracking-tight uppercase">
              {t("resetTitle")}
            </h2>
            <p className="text-text-secondary text-xs mt-1 mb-6">
              {t("resetDesc")}
            </p>

            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="relative">
                <Lock
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
                  size={18}
                />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder={t("newPassword")}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full bg-bg-secondary/50 border-b-2 border-border-subtle focus:border-accent-mint outline-none py-3 pl-10 pr-10 rounded-t-lg text-text-primary placeholder:text-text-secondary transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <div className="relative">
                <Lock
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
                  size={18}
                />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder={t("confirmPassword")}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="w-full bg-bg-secondary/50 border-b-2 border-border-subtle focus:border-accent-mint outline-none py-3 pl-10 pr-10 rounded-t-lg text-text-primary placeholder:text-text-secondary transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
                  tabIndex={-1}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <PasswordStrength password={password} />

              <button
                type="submit"
                disabled={loading || !password || !confirmPassword}
                className="w-full flex items-center justify-center gap-2 py-3 bg-accent-mint text-bg-primary font-bold uppercase tracking-wider rounded-xl hover:shadow-[0_0_15px_var(--accent-mint-glow)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-xs"
              >
                {loading ? t("updating") : (
                  <>
                    {t("updatePassword")}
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
