"use client";

import { Link, usePathname, useRouter } from "@/i18n/routing";
import { useState, useCallback, useEffect, useRef } from "react";
import {
  Package, Ticket, ShoppingBag, Users, BarChart3, Sun, Moon, Globe, User, LogOut, Store, Calendar, DollarSign, Bell, Menu, X,
  HardDrive,
  Database,
  Activity,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { useTranslations, useLocale } from "next-intl";

const menuItems = [
  { href: "/admin", labelKey: "dashboard", icon: BarChart3 },
  { href: "/admin/analiticas", labelKey: "analytics", icon: Activity },
  { href: "/admin/servicios", labelKey: "services", icon: Package },
  { href: "/admin/productos-externos", labelKey: "externalProducts", icon: Package },
  { href: "/admin/paquetes", labelKey: "packages", icon: Package },
  { href: "/admin/cupones", labelKey: "coupons", icon: Ticket },
  { href: "/admin/ordenes", labelKey: "orders", icon: ShoppingBag },
  { href: "/admin/usuarios", labelKey: "users", icon: Users },
  { href: "/admin/citas", labelKey: "appointments", icon: Calendar },
  { href: "/admin/cobros", labelKey: "payments", icon: DollarSign },
  { href: "/admin/notificaciones", labelKey: "notifications", icon: Bell },
  { href: "/admin/reportes", labelKey: "errorReports", icon: HardDrive },
  { href: "/admin/auditoria", labelKey: "auditoria", icon: HardDrive },
  { href: "/admin/bd", labelKey: "database", icon: Database },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const locale = useLocale();
  const { signOut, fullName } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const tCommon = useTranslations("common");
  const t = useTranslations("admin.sidebar");
  const displayName = fullName || (locale === "es" ? tCommon("usuario") : tCommon("user"));
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const tapCountRef = useRef<number>(0);
  const tapTimerRef = useRef<NodeJS.Timeout | null>(null);

  const handleTouchStartSecret = () => {
    longPressTimerRef.current = setTimeout(() => {
      router.push("/admin/keys");
    }, 1500);
  };

  const handleTouchEndSecret = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handleMultiTapSecret = () => {
    tapCountRef.current += 1;
    if (tapTimerRef.current) clearTimeout(tapTimerRef.current);

    if (tapCountRef.current >= 3) {
      tapCountRef.current = 0;
      router.push("/admin/keys");
    } else {
      tapTimerRef.current = setTimeout(() => {
        tapCountRef.current = 0;
      }, 500);
    }
  };

  const handleLanguageToggle = () => {
    const nextLocale = locale === "es" ? "en" : "es";
    let cleanPath = pathname.replace("/" + locale, "");
    if (!cleanPath.startsWith("/")) cleanPath = "/" + cleanPath;
    router.push(cleanPath, { locale: nextLocale });
  };

  const isActiveLink = useCallback(
    (itemHref: string) => {
      const pathWithoutLocale = pathname.replace("/" + locale, "") || "/";
      const normalizedPath = pathWithoutLocale.replace(/\/$/, "");
      const normalizedHref = itemHref.replace(/\/$/, "");
      if (itemHref === "/admin") return normalizedPath === "/admin";
      return normalizedPath === normalizedHref || normalizedPath.startsWith(normalizedHref + "/");
    },
    [pathname, locale]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.altKey && e.key === "k") {
        e.preventDefault();
        router.push("/admin/keys");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [locale, router]);

  return (
    <div className="flex h-screen overflow-hidden">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={
          /* Mobile (<1024px): fixed overlay, hidden/visible por estado */
          (sidebarOpen
            ? "fixed inset-y-0 left-0 z-50 flex "
            : "hidden "
          ) +
          /* Desktop (≥1024px): siempre visible y en flujo normal */
          "lg:flex lg:relative bg-bg-secondary border-r border-border-subtle flex-col w-64"
        }
      >
        <div
          className="p-6 pb-2 select-none"
          onTouchStart={handleTouchStartSecret}
          onTouchEnd={handleTouchEndSecret}
          onTouchCancel={handleTouchEndSecret}
          onClick={handleMultiTapSecret}
        >
          <Link href="/admin" className="flex justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={theme === "dark" ? "/images/logo-dark.svg" : "/images/logo-light.svg"}
              alt="TechnoFix Admin"
              className="h-10 w-auto pointer-events-none"
            />
          </Link>
        </div>

        <nav className="flex-1 px-4 py-2 overflow-y-auto">
          <div className="flex flex-col gap-1">
            {menuItems.map((item) => {
              const isActive = isActiveLink(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={"flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all " +
                    (isActive
                      ? "bg-accent-mint text-bg-primary shadow-neon-mint"
                      : "text-text-secondary hover:bg-bg-elevated hover:text-text-primary")}
                >
                  <item.icon size={18} />
                  <span className="truncate">{t(item.labelKey)}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="p-4 border-t border-border-subtle space-y-3">
          <div className="flex justify-between items-center px-1 relative">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-bg-elevated text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
              title={t("changeTheme")}
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              onClick={handleLanguageToggle}
              className="p-2 rounded-lg hover:bg-bg-elevated text-text-secondary hover:text-text-primary transition-colors cursor-pointer flex items-center gap-1 font-mono text-xs font-bold uppercase"
              title={t("changeLanguage")}
            >
              <Globe size={18} />
              <span>{locale === "es" ? tCommon("languageEn") : tCommon("languageEs")}</span>
            </button>
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="p-2 rounded-lg hover:bg-bg-elevated flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
                title={t("userMenu")}
              >
                <User size={18} />
                <span className="text-xs font-semibold max-w-[80px] truncate">
                  {displayName}
                </span>
              </button>
              {showUserMenu && (
                <div className="absolute bottom-full right-0 mb-2 w-48 bg-bg-elevated border border-border-subtle rounded-xl shadow-lg p-2 z-50 animate-slide-in">
                  <div className="px-3 py-2 border-b border-border-subtle/50 text-[10px] text-text-secondary font-bold uppercase tracking-widest">
                    {t("role")}
                  </div>
                  <button
                    onClick={async () => {
                      await signOut();
                      window.location.href = "/";
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-error hover:bg-error/10 transition-colors cursor-pointer text-left mt-1"
                  >
                    <LogOut size={14} />
                    {t("logout")}
                  </button>
                </div>
              )}
            </div>
          </div>
          <Link
            href="/"
            className="flex items-center justify-center gap-2 w-full px-4 py-2 bg-accent-mint/10 text-accent-mint border border-accent-mint/20 hover:border-accent-mint hover:bg-accent-mint hover:text-bg-primary hover:shadow-neon-mint transition-all rounded-xl font-bold text-xs uppercase tracking-wider text-center cursor-pointer"
          >
            <Store size={14} />
            <span className="truncate">{t("backToStore")}</span>
          </Link>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <div className="lg:hidden flex items-center justify-between p-4 bg-bg-secondary border-b border-border-subtle">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg hover:bg-bg-elevated transition-colors"
          >
            {sidebarOpen ? <X size={22} className="text-text-primary" /> : <Menu size={22} className="text-text-primary" />}
          </button>
          <h1
            className="text-lg font-bold font-mono text-text-primary select-none cursor-pointer"
            onTouchStart={handleTouchStartSecret}
            onTouchEnd={handleTouchEndSecret}
            onTouchCancel={handleTouchEndSecret}
            onClick={handleMultiTapSecret}
          >
            {tCommon("adminHeading")}
          </h1>
          <div className="w-8" />
        </div>
        <main className="flex-1 p-4 md:p-6 lg:p-8 bg-bg-primary overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
