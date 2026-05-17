"use client";

import { useTheme } from "@/context/ThemeContext";
import { Sun, Moon, Globe, ShoppingCart, User } from "lucide-react";
import Link from "next/link";

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-50 backdrop-blur-lg bg-bg-secondary/80 border-b border-border-subtle">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo TechnoFix */}
        <Link href="/" className="text-2xl font-bold font-mono text-accent-mint drop-shadow-[0_0_10px_var(--accent-mint-glow)]">
          TECHNOFIX
        </Link>

        {/* Navegación central */}
        <nav className="hidden md:flex gap-8 text-sm font-medium">
          <Link href="/productos" className="hover:text-accent-mint transition-colors">Productos</Link>
          <Link href="/cupones" className="hover:text-accent-mint transition-colors">Cupones</Link>
          <Link href="/promociones" className="hover:text-accent-mint transition-colors">Promos</Link>
          <Link href="/paquetes" className="hover:text-accent-mint transition-colors">Paquetes</Link>
        </nav>

        {/* Iconos de acción */}
        <div className="flex items-center gap-3">
          <button className="p-2 rounded-lg hover:bg-bg-elevated transition-colors">
            <Globe size={20} className="text-text-secondary" />
          </button>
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
          <button className="p-2 rounded-lg hover:bg-bg-elevated transition-colors relative">
            <ShoppingCart size={20} className="text-text-secondary" />
            <span className="absolute -top-1 -right-1 bg-accent-magenta text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">0</span>
          </button>
          <Link href="/login" className="p-2 rounded-lg hover:bg-bg-elevated transition-colors">
            <User size={20} className="text-text-secondary" />
          </Link>
        </div>
      </div>
    </header>
  );
}