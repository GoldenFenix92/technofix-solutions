"use client";

import { useState, Suspense } from "react";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { Mail, Lock, User, Phone } from "lucide-react";
import Image from "next/image";
import { Link } from "@/i18n/routing";
import { createClient } from "@/lib/supabase/client";
import { useRouter, useSearchParams } from "next/navigation";
import { useLocale } from "next-intl";
import PasswordStrength from "@/components/PasswordStrength";

function LoginForm() {
  const { signInWithEmail, signUpWithEmail, signInWithGoogle } = useAuth();
  const { theme } = useTheme();
  const supabase = createClient();
  const locale = useLocale();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [registeredSuccess, setRegisteredSuccess] = useState(false);
  
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (!isLogin) {
        const { data: checkData, error: checkError } = await supabase.rpc(
          "check_user_exists",
          { p_email: email.trim(), p_phone: phone.trim() }
        );

        if (checkError) {
          console.error("Error al validar datos duplicados:", checkError);
        } else if (checkData && checkData.length > 0) {
          const result = checkData[0];
          if (result.email_exists) {
            setError("Esta dirección de correo ya está registrada en otra cuenta.");
            setLoading(false);
            return;
          }
          if (result.phone_exists) {
            setError("Este número de teléfono ya está registrado en otra cuenta.");
            setLoading(false);
            return;
          }
        }
      }

      const { error: authError } = isLogin
        ? await signInWithEmail(email, password)
        : await signUpWithEmail(email, password, { full_name: fullName, phone });

      if (authError) {
        setError(authError.message);
      } else {
        if (!isLogin) {
          setRegisteredSuccess(true);
        } else {
          router.push(redirect);
        }
      }
    } catch (err) {
      console.error(err);
      setError("Ocurrió un error inesperado al procesar la solicitud.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-bg-elevated/70 backdrop-blur-xl border border-border-neon/40 rounded-2xl p-8 shadow-neon-mint transition-all duration-300">
      {registeredSuccess ? (
        <div className="text-center py-6 space-y-4">
          <div className="w-16 h-16 bg-accent-mint/10 text-accent-mint rounded-full flex items-center justify-center mx-auto shadow-neon-mint">
            <Mail size={32} className="text-accent-mint" />
          </div>
          <h3 className="text-xl font-bold font-mono text-text-primary uppercase tracking-wider">
            {locale === "en" ? "Registration Successful!" : "¡Registro Exitoso!"}
          </h3>
          <p className="text-xs text-text-secondary leading-relaxed">
            {locale === "en"
              ? `We have sent a verification email to ${email}. Please check your inbox and click the confirmation link before signing in.`
              : `Hemos enviado un correo de confirmación a ${email}. Por favor, revisa tu buzón y haz clic en el enlace para verificar tu cuenta antes de iniciar sesión.`}
          </p>
          <button
            onClick={() => {
              setRegisteredSuccess(false);
              setIsLogin(true);
              setPassword("");
            }}
            className="w-full mt-4 py-3 bg-accent-mint text-bg-primary font-bold rounded-xl hover:shadow-[0_0_15px_var(--accent-mint-glow)] transition-all cursor-pointer text-xs uppercase tracking-wider"
          >
            {locale === "en" ? "Go to Sign In" : "Ir a Iniciar Sesión"}
          </button>
        </div>
      ) : (
        <>
          {/* Logo y título */}
          <div className="flex justify-center mb-2">
            <Link href="/">
              <Image
                src={theme === "dark" ? "/images/logo-dark.svg" : "/images/logo-light.svg"}
                alt="TechnoFix"
                width={140}
                height={40}
                className="mx-auto h-10 w-auto cursor-pointer"
              />
            </Link>
          </div>
          <p className="text-text-secondary text-sm text-center mt-1">
            {isLogin ? (locale === "en" ? "Sign in to your account" : "Inicia sesión en tu cuenta") : (locale === "en" ? "Create a new account" : "Crea una nueva cuenta")}
          </p>

      {/* Pestañas */}
      <div className="flex mt-6 bg-bg-secondary/80 rounded-lg p-1">
        <button
          onClick={() => setIsLogin(true)}
          className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all cursor-pointer ${
            isLogin
              ? "bg-accent-mint text-bg-primary shadow-neon-mint"
              : "text-text-secondary hover:text-text-primary"
          }`}
        >
          Iniciar sesión
        </button>
        <button
          onClick={() => setIsLogin(false)}
          className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all cursor-pointer ${
            !isLogin
              ? "bg-accent-mint text-bg-primary shadow-neon-mint"
              : "text-text-secondary hover:text-text-primary"
          }`}
        >
          Registrarse
        </button>
      </div>

      {/* Formulario */}
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {!isLogin && (
          <>
            <div className="relative">
              <User
                className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
                size={18}
              />
              <input
                type="text"
                placeholder="Nombre completo"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full bg-bg-secondary/50 border-b-2 border-border-subtle focus:border-accent-mint outline-none py-3 pl-10 pr-4 rounded-t-lg text-text-primary placeholder:text-text-secondary transition-colors"
              />
            </div>
            <div className="relative">
              <Phone
                className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
                size={18}
              />
              <input
                type="tel"
                placeholder="Teléfono (opcional)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-bg-secondary/50 border-b-2 border-border-subtle focus:border-accent-mint outline-none py-3 pl-10 pr-4 rounded-t-lg text-text-primary placeholder:text-text-secondary transition-colors"
              />
            </div>
          </>
        )}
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
        <div className="relative">
          <Lock
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
            size={18}
          />
          <input
            type="password"
            placeholder={locale === "en" ? "Password" : "Contraseña"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full bg-bg-secondary/50 border-b-2 border-border-subtle focus:border-accent-mint outline-none py-3 pl-10 pr-4 rounded-t-lg text-text-primary placeholder:text-text-secondary transition-colors"
          />
        </div>

        {isLogin && (
          <div className="text-right">
            <Link
              href="/recuperar-password"
              className="text-xs text-accent-cyan hover:underline transition-colors font-medium"
            >
              {locale === "en" ? "Forgot your password?" : "¿Olvidaste tu contraseña?"}
            </Link>
          </div>
        )}

        {!isLogin && (
          <PasswordStrength password={password} locale={locale} />
        )}

        {error && (
          <p className="text-sm text-error bg-error/10 px-3 py-2 rounded-lg font-semibold">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-accent-mint text-bg-primary font-bold uppercase tracking-wider rounded-xl hover:shadow-[0_0_15px_var(--accent-mint-glow)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Procesando..." : isLogin ? "Entrar" : "Crear cuenta"}
        </button>
      </form>

      {/* Separador */}
      <div className="relative my-5">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border-subtle/50" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-bg-elevated px-2 text-text-secondary uppercase tracking-widest text-[10px] font-bold">
            o continúa con
          </span>
        </div>
      </div>

      {/* Botón de Google */}
      <button
        onClick={() => signInWithGoogle()}
        className="w-full flex items-center justify-center gap-3 py-3 bg-bg-secondary hover:bg-bg-primary border border-border-subtle hover:border-accent-cyan rounded-xl transition-all cursor-pointer"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24">
          <path
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
            fill="#4285F4"
          />
          <path
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            fill="#34A853"
          />
          <path
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            fill="#FBBC05"
          />
          <path
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            fill="#EA4335"
          />
        </svg>
        <span className="font-semibold text-text-primary">Google</span>
      </button>

      <p className="text-text-secondary text-[10px] text-center mt-5 leading-normal uppercase font-semibold">
        {locale === "en" ? (
          <>
            By continuing you accept our{" "}
            <Link href="/terminos" className="text-accent-mint hover:underline">
              Terms & Conditions
            </Link>{" "}
            and{" "}
            <Link href="/terminos" className="text-accent-mint hover:underline">
              Privacy Policy
            </Link>.
          </>
        ) : (
          <>
            Al continuar aceptas nuestros{" "}
            <Link href="/terminos" className="text-accent-mint hover:underline">
              Términos y Condiciones
            </Link>{" "}
            y nuestra{" "}
            <Link href="/terminos" className="text-accent-mint hover:underline">
              Política de Privacidad
            </Link>.
          </>
        )}
      </p>
        </>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 relative overflow-hidden bg-bg-primary">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent-mint/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-cyan/5 rounded-full blur-3xl pointer-events-none" />
      
      <Suspense fallback={
        <div className="text-center font-mono text-accent-mint">Cargando...</div>
      }>
        <LoginForm />
      </Suspense>
    </div>
  );
}
