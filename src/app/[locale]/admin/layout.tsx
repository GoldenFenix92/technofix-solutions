"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Package, Ticket, ShoppingBag, Users, BarChart3, Sun, Moon, Globe, User, LogOut, Store } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { useTranslations } from "next-intl";

const menuItems = [
  { href: "/admin", labelKey: "dashboard", icon: BarChart3 },
  { href: "/admin/productos", labelKey: "products", icon: Package },
  { href: "/admin/paquetes", labelKey: "packages", icon: Package },
  { href: "/admin/cupones", labelKey: "coupons", icon: Ticket },
  { href: "/admin/ordenes", labelKey: "orders", icon: ShoppingBag },
  { href: "/admin/usuarios", labelKey: "users", icon: Users },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const params = useParams();
  const currentLocale = (params?.locale as string) || "es";
  
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const t = useTranslations("admin.sidebar");

  // Función interactiva para alternar entre locales manteniendo la ruta actual
  const handleLanguageToggle = () => {
    const nextLocale = currentLocale === "es" ? "en" : "es";
    
    // Eliminamos el prefijo de idioma actual para no duplicar rutas en el ruteo interno
    let cleanPath = pathname;
    if (pathname.startsWith(`/${currentLocale}`)) {
      cleanPath = pathname.replace(`/${currentLocale}`, "");
    }
    
    // Aseguramos que conserve la estructura inicial correcta
    if (!cleanPath.startsWith("/")) {
      cleanPath = `/${cleanPath}`;
    }

    router.push(`/${nextLocale}${cleanPath}`);
  };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-64 bg-bg-secondary border-r border-border-subtle p-6 flex flex-col gap-2">
        <Link href={`/${currentLocale}/admin`} className="flex justify-center mb-6">
          <Image
            src={theme === "dark" ? "/images/logo-dark.svg" : "/images/logo-light.svg"}
            alt="TechnoFix Admin"
            width={160}
            height={40}
            className="h-10 w-auto"
            priority
          />
        </Link>
        <nav className="flex flex-col gap-1">
          {menuItems.map((item) => {
            // Generar ruta localizada dinámicamente
            const localizedHref = `/${currentLocale}${item.href}`;
            const isActive = pathname === localizedHref || pathname === `${localizedHref}/`;
            
            return (
              <Link
                key={item.href}
                href={localizedHref}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? "bg-accent-mint text-bg-primary shadow-neon-mint"
                    : "text-text-secondary hover:bg-bg-elevated hover:text-text-primary"
                }`}
              >
                <item.icon size={18} />
                {t(item.labelKey)}
              </Link>
            );
          })}
        </nav>
        
        <div className="mt-auto pt-6 border-t border-border-subtle space-y-4">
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
              <span>{currentLocale}</span>
            </button>
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="p-2 rounded-lg hover:bg-bg-elevated flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
                title={t("userMenu")}
              >
                <User size={18} />
                <span className="text-xs font-semibold max-w-[80px] truncate">
                  {user?.email?.split("@")[0] ?? "Admin"}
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
                      window.location.href = `/${currentLocale}`;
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
            href={`/${currentLocale}`}
            className="flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-accent-mint/10 text-accent-mint border border-accent-mint/20 hover:border-accent-mint hover:bg-accent-mint hover:text-bg-primary hover:shadow-neon-mint transition-all rounded-xl font-bold text-xs uppercase tracking-wider text-center cursor-pointer"
          >
            <Store size={14} />
            {t("backToStore")}
          </Link>
        </div>
      </aside>

      {/* Contenido principal */}
      <main className="flex-1 p-8 bg-bg-primary overflow-y-auto">
        {children}
      </main>
    </div>
  );
}