"use client";

import { useEffect, useState, useCallback } from "react";
import { Bell, X } from "lucide-react";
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
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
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
    // Eliminar de la lista local inmediatamente
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const markAllAsRead = async () => {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    setNotifications([]);
  };

  const openDetail = (notification: Notification) => {
    setSelectedNotification(notification);
    // Marcar como leída al abrir el detalle
    markAsRead(notification.id);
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
          <div className="absolute right-0 mt-2 w-80 bg-bg-elevated border border-border-subtle rounded-xl shadow-neon-mint z-50 animate-slide-in">
            <div className="p-3 border-b border-border-subtle flex items-center justify-between">
              <h3 className="font-semibold text-text-primary text-sm">Notificaciones</h3>
              {unreadCount > 0 && (
                <button onClick={markAllAsRead} className="text-xs text-accent-mint hover:underline">
                  Marcar todas leídas
                </button>
              )}
            </div>
            <div className="max-h-64 overflow-y-auto">
              {notifications.length === 0 ? (
                <p className="text-text-secondary text-sm text-center py-4">Sin notificaciones</p>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => openDetail(n)}
                    className="p-3 border-b border-border-subtle/50 text-sm cursor-pointer hover:bg-bg-secondary/50 transition-colors"
                  >
                    <p className="text-text-primary font-medium">
                      {locale === "en" ? n.title_en : n.title_es}
                    </p>
                    <p className="text-text-secondary text-xs line-clamp-2">
                      {locale === "en" ? n.body_en : n.body_es}
                    </p>
                    {n.link && (
                      <Link
                        href={n.link}
                        onClick={(e) => e.stopPropagation()}
                        className="text-accent-mint text-xs hover:underline mt-1 inline-block"
                      >
                        Ver más
                      </Link>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modal de detalle de notificación */}
      {selectedNotification && (
        <div className="fixed inset-0 z-300 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setSelectedNotification(null)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md bg-bg-elevated border border-border-neon rounded-2xl p-6 shadow-neon-mint"
          >
            <button
              onClick={() => setSelectedNotification(null)}
              className="absolute top-4 right-4 p-1 rounded-full hover:bg-bg-secondary transition-colors"
            >
              <X size={20} className="text-text-secondary" />
            </button>
            <h2 className="text-xl font-bold text-text-primary mb-2">
              {locale === "en" ? selectedNotification.title_en : selectedNotification.title_es}
            </h2>
            <p className="text-text-secondary text-sm">
              {locale === "en" ? selectedNotification.body_en : selectedNotification.body_es}
            </p>
            {selectedNotification.link && (
              <Link
                href={selectedNotification.link}
                onClick={() => setSelectedNotification(null)}
                className="inline-block mt-4 text-accent-mint hover:underline text-sm font-medium"
              >
                Ir al enlace
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  );
}