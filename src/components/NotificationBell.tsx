"use client";

import { useEffect, useState, useCallback } from "react";
import { Bell, X, ChevronDown, ChevronUp } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLocale } from "next-intl";
import Link from "next/link";

interface Notification {
  id: number;
  type: string;
  title_es: string;
  title_en: string;
  body_es: string;
  body_en: string;
  link?: string | null;
  created_at: string;
}

export default function NotificationBell() {
  const { user } = useAuth();
  const locale = useLocale();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const unreadCount = notifications.length;

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    const res = await fetch("/api/notifications");
    if (res.ok) {
      const data = await res.json();
      setNotifications(data);
    }
  }, [user]);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const markAsRead = async (id: number) => {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    setExpandedId(null);
  };

  const markAllAsRead = async () => {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    setNotifications([]);
    setExpandedId(null);
  };

  const toggleExpand = (id: number) => {
    setExpandedId(expandedId === id ? null : id);
  };

  // Cerrar la notificación expandida si se hace clic fuera del contenedor del dropdown
  const handleOverlayClick = () => {
    setOpen(false);
    if (expandedId) {
      markAsRead(expandedId);
    }
  };

  if (!user) return null;

  return (
    <>
      <div className="relative">
        <button
          onClick={() => setOpen(!open)}
          className="p-2 rounded-lg hover:bg-bg-elevated transition-colors relative"
        >
          <Bell size={20} className="text-text-secondary" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-accent-magenta text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold font-mono">
              {unreadCount}
            </span>
          )}
        </button>

        {open && (
          <>
            {/* Overlay transparente para detectar clic fuera */}
            <div className="fixed inset-0 z-40" onClick={handleOverlayClick} />
            
            <div className="absolute right-0 mt-2 w-80 bg-bg-elevated border border-border-subtle rounded-xl shadow-neon-mint z-50 animate-slide-in">
              <div className="p-3 border-b border-border-subtle flex items-center justify-between">
                <h3 className="font-semibold text-text-primary text-sm">Notificaciones</h3>
                {unreadCount > 0 && (
                  <button onClick={markAllAsRead} className="text-xs text-accent-mint hover:underline">
                    Marcar todas leídas
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-text-secondary text-sm text-center py-4">Sin notificaciones</p>
                ) : (
                  notifications.map((n) => {
                    const isExpanded = expandedId === n.id;
                    return (
                      <div
                        key={n.id}
                        className="border-b border-border-subtle/50"
                      >
                        {/* Cabecera clickeable */}
                        <div
                          onClick={() => toggleExpand(n.id)}
                          className="flex items-start justify-between p-3 cursor-pointer hover:bg-bg-secondary/50 transition-colors"
                        >
                          <div className="flex-1 min-w-0">
                            <p className="text-text-primary font-medium text-sm truncate">
                              {locale === "en" ? n.title_en : n.title_es}
                            </p>
                            {!isExpanded && (
                              <p className="text-text-secondary text-xs line-clamp-2 mt-0.5">
                                {locale === "en" ? n.body_en : n.body_es}
                              </p>
                            )}
                          </div>
                          <button className="ml-2 p-1 text-text-secondary hover:text-text-primary transition-colors">
                            {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>

                        {/* Contenido expandido */}
                        {isExpanded && (
                          <div className="px-3 pb-3">
                            <p className="text-text-secondary text-sm whitespace-pre-wrap">
                              {locale === "en" ? n.body_en : n.body_es}
                            </p>
                            <div className="flex items-center justify-between mt-3">
                              {n.link && (
                                <Link
                                  href={n.link}
                                  onClick={() => markAsRead(n.id)}
                                  className="text-accent-mint text-xs hover:underline font-medium"
                                >
                                  Ir al enlace
                                </Link>
                              )}
                              <button
                                onClick={() => markAsRead(n.id)}
                                className="ml-auto flex items-center gap-1 text-xs text-error hover:underline"
                              >
                                <X size={14} />
                                Marcar leída
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}