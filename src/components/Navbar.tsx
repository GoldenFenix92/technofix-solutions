"use client";

import { useState, useEffect, useRef } from "react";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { Sun, Moon, Globe, ShoppingCart, User, Menu, X, LogOut } from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import AuthModal from "./AuthModal";
import NotificationBell from "./NotificationBell";
import { useCartStore } from "@/store/cartStore";
import CartOffcanvas from "./CartOffcanvas";

export default function Navbar() {
  const t = useTranslations("common");
  const { theme, toggleTheme } = useTheme();
  const { user, role, fullName, avatarUrl, signOut, signingOut } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [couponsEnabled, setCouponsEnabled] = useState(true);
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const userMenuRef = useRef<HTMLDivElement>(null);

  const { getTotalItems } = useCartStore();
  const totalItems = mounted ? getTotalItems() : 0;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/payment-settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && typeof data.coupons_enabled === "boolean") {
          setCouponsEnabled(data.coupons_enabled);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const switchLanguage = () => {
    const newLocale = locale === "es" ? "en" : "es";
    router.replace(pathname, { locale: newLocale });
  };

  const publicNavLinks = [
    { href: "/servicios", label: t("services") },
    { href: "/productos", label: t("products") },
    ...(couponsEnabled ? [{ href: "/cupones", label: t("coupons") }] : []),
    { href: "/promociones", label: t("promos") },
    { href: "/paquetes", label: t("bundles") },
  ];

  const protectedNavLinks = [
    ...publicNavLinks,
    { href: "/mis-citas", label: t("misCitas") },
  ];

  const navLinks = user ? protectedNavLinks : publicNavLinks;

  const displayName = fullName || (locale === "es" ? t("usuario") : t("user"));

  return (
    <>
      <header className="sticky top-0 z-50 backdrop-blur-lg bg-bg-secondary/80 border-b border-border-subtle">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-1 md:gap-2">
          {/* Logo */}
          <Link href="/" className="flex items-center shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={theme === "dark" ? "/images/logo-dark.svg" : "/images/logo-light.svg"}
              alt={t("brand")}
              className="h-7 w-auto md:h-8"
            />
          </Link>

          {/* Navegación (solo escritorio grande ≥1024px) */}
          <nav className="hidden lg:flex gap-6 text-sm font-medium items-center">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hover:text-accent-mint transition-colors whitespace-nowrap"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Iconos (solo escritorio grande ≥1024px) */}
          <div className="hidden lg:flex items-center gap-0.5 lg:gap-2">
            <button onClick={switchLanguage} className="p-1 lg:p-2 rounded-lg hover:bg-bg-elevated transition-colors flex items-center gap-1">
              <Globe size={20} className="text-text-secondary" />
              <span className="text-[10px] font-bold uppercase text-text-secondary hidden lg:inline">
                {locale === "es" ? t("languageEn") : t("languageEs")}
              </span>
            </button>
            <button onClick={() => setShowCart(true)} className="p-1 lg:p-2 rounded-lg hover:bg-bg-elevated transition-colors relative">
              <ShoppingCart size={20} className="text-text-secondary" />
              {mounted && totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-accent-magenta text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold font-mono shadow-neon-magenta">
                  {totalItems}
                </span>
              )}
            </button>

            {/* Notificaciones (entre carrito y tema) */}
            <NotificationBell />

            <button onClick={toggleTheme} className="p-1 lg:p-2 rounded-lg hover:bg-bg-elevated transition-colors">
              {theme === "dark" ? <Sun size={20} className="text-text-secondary" /> : <Moon size={20} className="text-text-secondary" />}
            </button>

            {/* Menú de usuario */}
            {user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="p-1.5 lg:p-2 rounded-lg hover:bg-bg-elevated transition-colors flex items-center gap-2"
                >
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={t("avatarAlt")}
                      className="w-5 h-5 rounded-full object-cover border border-accent-mint shadow-[0_0_8px_var(--accent-mint-glow)]"
                    />
                  ) : (
                    <User size={16} className="text-text-secondary" />
                  )}
                  <span className="text-sm font-medium text-text-primary truncate max-w-[80px] hidden lg:inline">
                    {displayName}
                  </span>
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-bg-elevated border border-border-subtle rounded-xl shadow-neon-mint z-50 animate-slide-in">
                    <div className="p-2">
                      <p className="px-3 py-2 text-sm text-text-secondary">{user.email}</p>
                      <Link
                        href="/perfil"
                        onClick={() => setUserMenuOpen(false)}
                        className="block px-3 py-2 text-sm hover:bg-bg-secondary rounded-lg transition-colors"
                      >
                        {t("profile")}
                      </Link>
                      {role === "admin" && (
                        <Link
                          href="/admin"
                          onClick={() => setUserMenuOpen(false)}
                          className="block px-3 py-2 text-sm text-accent-mint hover:bg-bg-secondary rounded-lg transition-colors font-medium"
                        >
                          {t("admin")}
                        </Link>
                      )}
                      <button
                        onClick={async () => {
                          setUserMenuOpen(false);
                          await signOut();
                          router.push("/");
                        }}
                        disabled={signingOut}
                        className="w-full text-left px-3 py-2 text-sm text-error hover:bg-bg-secondary rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {signingOut ? t("signingOut") : t("signOut")}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button onClick={() => setShowAuthModal(true)} className="p-1.5 lg:p-2 rounded-lg hover:bg-bg-elevated transition-colors">
                <User size={16} className="text-text-secondary" />
              </button>
            )}
            </div>

          {/* Móvil: hamburguesa + carrito + notificaciones (visible <1024px) */}
          <div className="flex lg:hidden items-center gap-1">
            <button onClick={() => setShowCart(true)} className="p-2 rounded-lg hover:bg-bg-elevated transition-colors relative">
              <ShoppingCart size={20} className="text-text-secondary" />
              {mounted && totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-accent-magenta text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold font-mono">
                  {totalItems}
                </span>
              )}
            </button>
            {user && (
              <NotificationBell />
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg hover:bg-bg-elevated transition-colors"
              aria-label={t("menu")}
            >
              {mobileMenuOpen ? <X size={22} className="text-text-secondary" /> : <Menu size={22} className="text-text-secondary" />}
            </button>
          </div>
        </div>

        {/* Menú móvil (<1024px) */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-border-subtle bg-bg-secondary/95 backdrop-blur-lg">
            <div className="px-4 py-4 space-y-4 max-h-[70vh] overflow-y-auto">
              <nav className="flex flex-col gap-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2.5 rounded-lg text-sm font-medium text-text-primary hover:bg-bg-elevated transition-colors"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
              {user && (
                <div className="border-t border-border-subtle pt-3 space-y-1">
                  {role === "admin" && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-lg text-sm text-accent-mint font-medium hover:bg-bg-elevated transition-colors"
                    >
                      {t("admin")}
                    </Link>
                  )}
                  <button
                    onClick={async () => { await signOut(); setMobileMenuOpen(false); router.push("/"); }}
                    disabled={signingOut}
                    className="w-full text-left px-3 py-2 rounded-lg text-sm text-error hover:bg-bg-elevated transition-colors"
                  >
                    {signingOut ? t("signingOut") : t("signOut")}
                  </button>
                </div>
              )}
              <div className="border-t border-border-subtle pt-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button onClick={switchLanguage} className="p-2 rounded-lg hover:bg-bg-elevated transition-colors flex items-center gap-1">
                    <Globe size={18} className="text-text-secondary" />
                    <span className="text-xs font-bold uppercase text-text-secondary">{locale === "es" ? t("languageEn") : t("languageEs")}</span>
                  </button>
                  <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-bg-elevated transition-colors">
                    {theme === "dark" ? <Sun size={18} className="text-text-secondary" /> : <Moon size={18} className="text-text-secondary" />}
                  </button>
                  {user && (
                    <NotificationBell />
                  )}
                </div>
                {user ? (
                  <div className="flex items-center gap-2">
                    <Link
                      href="/perfil"
                      onClick={() => setMobileMenuOpen(false)}
                      className="p-2 rounded-lg hover:bg-bg-elevated transition-colors"
                      aria-label={t("profile")}
                    >
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt={t("avatarAlt")}
                          className="w-6 h-6 rounded-full object-cover border border-accent-mint shadow-[0_0_8px_var(--accent-mint-glow)]"
                        />
                      ) : (
                        <User size={20} className="text-text-secondary" />
                      )}
                    </Link>
                    <button
                      onClick={async () => { await signOut(); setMobileMenuOpen(false); router.push("/"); }}
                      disabled={signingOut}
                      className="p-2 rounded-lg hover:bg-bg-elevated transition-colors text-error"
                      aria-label={t("signOut")}
                    >
                      <LogOut size={20} className="text-error" />
                    </button>
                  </div>
                ) : (
                  <button onClick={() => { setShowAuthModal(true); setMobileMenuOpen(false); }} className="text-sm text-accent-mint font-medium">
                    {t("loginPrompt")}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
      <CartOffcanvas isOpen={showCart} onClose={() => setShowCart(false)} />
    </>
  );
}
