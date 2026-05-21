"use client";

import { useState, useEffect } from "react";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { Sun, Moon, Globe, ShoppingCart, User } from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import AuthModal from "./AuthModal";
import { useCartStore } from "@/store/cartStore";
import CartOffcanvas from "./CartOffcanvas";

export default function Navbar() {
  const t = useTranslations("common");
  const { theme, toggleTheme } = useTheme();
  const { user, role, signOut, signingOut } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [mounted, setMounted] = useState(false);
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const { getTotalItems } = useCartStore();
  const totalItems = mounted ? getTotalItems() : 0;

  useEffect(() => {
    setMounted(true);
  }, []);

  const switchLanguage = () => {
    const newLocale = locale === "es" ? "en" : "es";
    router.replace(pathname, { locale: newLocale });
  };

  return (
    <>
      <header className="sticky top-0 z-50 backdrop-blur-lg bg-bg-secondary/80 border-b border-border-subtle">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center">
            <Image
              src={
                theme === "dark"
                  ? "/images/logo-dark.svg"
                  : "/images/logo-light.svg"
              }
              alt={t("brand")}
              width={140}
              height={40}
              className="h-10 w-auto"
              priority
            />
          </Link>

          {/* Navegación */}
          <nav className="hidden md:flex gap-8 text-sm font-medium">
            <Link href="/productos" className="hover:text-accent-mint transition-colors">
              {t("products")}
            </Link>
            <Link href="/cupones" className="hover:text-accent-mint transition-colors">
              {t("coupons")}
            </Link>
            <Link href="/promociones" className="hover:text-accent-mint transition-colors">
              {t("promos")}
            </Link>
            <Link href="/paquetes" className="hover:text-accent-mint transition-colors">
              {t("bundles")}
            </Link>
          </nav>

          {/* Iconos de acción */}
          <div className="flex items-center gap-3">
            {/* Selector de idioma */}
            <button
              onClick={switchLanguage}
              className="p-2 rounded-lg hover:bg-bg-elevated transition-colors flex items-center gap-1"
            >
              <Globe size={20} className="text-text-secondary" />
              <span className="text-xs font-bold uppercase text-text-secondary">
                {locale === "es" ? "EN" : "ES"}
              </span>
            </button>

            {/* Toggle tema */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-bg-elevated transition-colors"
            >
              {theme === "dark" ? (
                <Sun size={20} className="text-text-secondary" />
              ) : (
                <Moon size={20} className="text-text-secondary" />
              )}
            </button>

            {/* Carrito */}
            <button
              onClick={() => setShowCart(true)}
              className="p-2 rounded-lg hover:bg-bg-elevated transition-colors relative cursor-pointer"
            >
              <ShoppingCart size={20} className="text-text-secondary" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-accent-magenta text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold font-mono shadow-neon-magenta">
                  {totalItems}
                </span>
              )}
            </button>

            {/* Usuario */}
            {user ? (
              <div className="relative group">
                <button className="p-2 rounded-lg hover:bg-bg-elevated transition-colors flex items-center gap-2">
                  <User size={20} className="text-text-secondary" />
                  <span className="hidden md:inline text-sm font-medium text-text-primary">
                    {user.email?.split("@")[0]}
                  </span>
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-bg-elevated border border-border-subtle rounded-xl shadow-neon-mint opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  <div className="p-2">
                    <p className="px-3 py-2 text-sm text-text-secondary">
                      {user.email}
                    </p>
                    <Link
                      href="/perfil"
                      className="block px-3 py-2 text-sm hover:bg-bg-secondary rounded-lg transition-colors"
                    >
                      {t("profile")}
                    </Link>
                    {role === "admin" && (
                      <Link
                        href="/admin"
                        className="block px-3 py-2 text-sm text-accent-mint hover:bg-bg-secondary rounded-lg transition-colors font-medium"
                      >
                        {t("admin")}
                      </Link>
                    )}
                    <button
                      onClick={() => signOut()}
                      disabled={signingOut}
                      className="w-full text-left px-3 py-2 text-sm text-error hover:bg-bg-secondary rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {signingOut ? t("signingOut") : t("signOut")}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="p-2 rounded-lg hover:bg-bg-elevated transition-colors"
              >
                <User size={20} className="text-text-secondary" />
              </button>
            )}
          </div>
        </div>
      </header>

      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
      <CartOffcanvas isOpen={showCart} onClose={() => setShowCart(false)} />
    </>
  );
}