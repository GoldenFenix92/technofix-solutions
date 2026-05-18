"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Package, Ticket, ShoppingBag, Users, BarChart3 } from "lucide-react";

const menuItems = [
  { href: "/admin", label: "Dashboard", icon: BarChart3 },
  { href: "/admin/productos", label: "Productos", icon: Package },
  { href: "/admin/cupones", label: "Cupones", icon: Ticket },
  { href: "/admin/ordenes", label: "Órdenes", icon: ShoppingBag },
  { href: "/admin/usuarios", label: "Usuarios", icon: Users },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-64 bg-bg-secondary border-r border-border-subtle p-6 flex flex-col gap-2">
        <Link
          href="/admin"
          className="text-xl font-bold font-mono text-accent-mint drop-shadow-[0_0_5px_var(--accent-mint-glow)] mb-6"
        >
          TECHNOFIX ADMIN
        </Link>
        <nav className="flex flex-col gap-1">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? "bg-accent-mint text-bg-primary shadow-neon-mint"
                    : "text-text-secondary hover:bg-bg-elevated hover:text-text-primary"
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto pt-6 border-t border-border-subtle">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-text-secondary hover:text-accent-mint transition-colors"
          >
            ← Volver a la tienda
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