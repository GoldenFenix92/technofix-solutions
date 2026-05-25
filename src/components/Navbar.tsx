"use client";

import { useState, useEffect } from "react";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { Sun, Moon, Globe, ShoppingCart, User, Menu, X } from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import AuthModal from "./AuthModal";
import NotificationBell from "./NotificationBell";
import { useCartStore } from "@/store/cartStore";
import CartOffcanvas from "./CartOffcanvas";

export default function Navbar() {
  const t = useTranslations("common");
  const { theme, toggleTheme } = useTheme();
  const { user, role, fullName, signOut, signingOut } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const { getTotalItems } = useCartStore();
  const totalItems = mounted ? getTotalItems() : 0;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const switchLanguage = () => {
    const newLocale = locale === "es" ? "en" : "es";
    router.replace(pathname, { locale: newLocale });
  };

  const navLinks = [
    { href: "/productos", label: t("products") },
    { href: "/cupones", label: t("coupons") },
    { href: "/promociones", label: t("promos") },
    { href: "/paquetes", label: t("bundles") },
    { href: "/mis-citas", label: t("misCitas") },
  ];

  const displayName = fullName || (user?.email ? user.email.split("@")[0] : "");

  return (
    <>
      <header className="sticky top-0 z-50 backdrop-blur-lg bg-bg-secondary/80 border-b border-border-subtle">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center shrink-0">
            <Image
              src={theme === "dark" ? "/images/logo-dark.svg" : "/images/logo-light.svg"}
              alt={t("brand")}
              width={130}
              height={36}
              className="h-9 w-auto"
              priority
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex gap-6 text-sm font-medium">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-accent-mint transition-colors">
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Desktop Icons */}
          <div className="hidden md:flex items-center gap-2">
            <button onClick={switchLanguage} className="p-2 rounded-lg hover:bg-bg-elevated transition-colors flex items-center gap-1">
              <Globe size={18} className="text-text-secondary" />
              <span className="text-xs font-bold uppercase text-text-secondary">
                {locale === "es" ? "EN" : "ES"}
              </span>
            </button>
            <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-bg-elevated transition-colors">
              {theme === "dark" ? <Sun size={18} className="text-text-secondary" /> : <Moon size={18} className="text-text-secondary" />}
            </button>
            <NotificationBell />
            <button onClick={() => setShowCart(true)} className="p-2 rounded-lg hover:bg-bg-elevated transition-colors relative">
              <ShoppingCart size={18} className="text-text-secondary" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-accent-magenta text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold font-mono shadow-neon-magenta">
                  {totalItems}
                </span>
              )}
            </button>
            {user ? (
              <div className="relative group">
                <button className="p-2 rounded-lg hover:bg-bg-elevated transition-colors flex items-center gap-2">
                  <User size={18} className="text-text-secondary" />
                  <span className="text-sm font-medium text-text-primary truncate max-w-[120px]">
                    {displayName}
                  </span>
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-bg-elevated border border-border-subtle rounded-xl shadow-neon-mint opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  <div className="p-2">
                    <p className="px-3 py-2 text-sm text-text-secondary">{user.email}</p>
                    <Link href="/perfil" className="block px-3 py-2 text-sm hover:bg-bg-secondary rounded-lg transition-colors">
                      {t("profile")}
                    </Link>
                    {role === "admin" && (
                      <Link href="/admin" className="block px-3 py-2 text-sm text-accent-mint hover:bg-bg-secondary rounded-lg transition-colors font-medium">
                        {t("admin")}
                      </Link>
                    )}
                    <button
                      onClick={async () => { await signOut(); router.push("/"); }}
                      disabled={signingOut}
                      className="w-full text-left px-3 py-2 text-sm text-error hover:bg-bg-secondary rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {signingOut ? t("signingOut") : t("signOut")}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button onClick={() => setShowAuthModal(true)} className="p-2 rounded-lg hover:bg-bg-elevated transition-colors">
                <User size={18} className="text-text-secondary" />
              </button>
            )}
          </div>

          {/* Mobile Icons + Hamburger */}
          <div className="flex md:hidden items-center gap-1">
            <NotificationBell />
            <button onClick={() => setShowCart(true)} className="p-2 rounded-lg hover:bg-bg-elevated transition-colors relative">
              <ShoppingCart size={20} className="text-text-secondary" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-accent-magenta text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold font-mono">
                  {totalItems}
                </span>
              )}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg hover:bg-bg-elevated transition-colors"
              aria-label="Menú"
            >
              {mobileMenuOpen ? <X size={22} className="text-text-secondary" /> : <Menu size={22} className="text-text-secondary" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border-subtle bg-bg-secondary/95 backdrop-blur-lg">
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

              {/* Enlaces de usuario en móvil */}
              {user && (
                <div className="border-t border-border-subtle pt-3 space-y-1">
                  <Link
                    href="/perfil"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-sm text-text-primary hover:bg-bg-elevated transition-colors"
                  >
                    {t("profile")}
                  </Link>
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
                    <span className="text-xs font-bold uppercase text-text-secondary">
                      {locale === "es" ? "EN" : "ES"}
                    </span>
                  </button>
                  <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-bg-elevated transition-colors">
                    {theme === "dark" ? <Sun size={18} className="text-text-secondary" /> : <Moon size={18} className="text-text-secondary" />}
                  </button>
                </div>
                {!user && (
                  <button
                    onClick={() => { setShowAuthModal(true); setMobileMenuOpen(false); }}
                    className="text-sm text-accent-mint font-medium"
                  >
                    Iniciar sesión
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