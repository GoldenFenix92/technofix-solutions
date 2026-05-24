"use client";

import { useEffect, useState, useCallback } from "react";
import { useTranslations } from "next-intl";
import { RefreshCw, User } from "lucide-react";
import { useToast } from "@/context/ToastContext";

interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  role: string;
  created_at: string;
  last_sign_in?: string;
}

export default function AdminUsuarios() {
  const t = useTranslations("admin.users");
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/users");
    if (res.ok) {
      const data = await res.json();
      setUsers(data);
    } else {
      addToast(t("loading"), "error");
    }
    setLoading(false);
  }, [addToast, t]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("es-MX", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold font-mono text-text-primary">{t("title")}</h1>
        <button
          onClick={fetchUsers}
          className="p-2 rounded-lg hover:bg-bg-secondary transition-colors"
          title={t("refresh")}
        >
          <RefreshCw size={18} className="text-text-secondary" />
        </button>
      </div>

      <div className="bg-bg-secondary rounded-xl border border-border-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-text-secondary text-xs uppercase tracking-wider">
                <th className="text-left p-3">{t("name")}</th>
                <th className="text-left p-3">{t("email")}</th>
                <th className="text-left p-3">{t("phone")}</th>
                <th className="text-left p-3">{t("role")}</th>
                <th className="text-left p-3">{t("registered")}</th>
                <th className="text-left p-3">{t("lastAccess")}</th>
              </tr>
            </thead>
            <tbody>
              {loading && users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-text-secondary">
                    {t("loading")}
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-text-secondary">
                    {t("noResults")}
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="border-b border-border-subtle hover:bg-bg-elevated/50 transition-colors">
                    <td className="p-3 flex items-center gap-2">
                      <User size={16} className="text-text-secondary" />
                      <span className="text-text-primary">{user.full_name || "Sin nombre"}</span>
                    </td>
                    <td className="p-3 text-text-primary">{user.email}</td>
                    <td className="p-3 text-text-secondary">{user.phone || "—"}</td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        user.role === "admin"
                          ? "bg-accent-magenta/20 text-accent-magenta"
                          : "bg-accent-cyan/20 text-accent-cyan"
                      }`}>
                        {user.role === "admin" ? t("admin") : t("customer")}
                      </span>
                    </td>
                    <td className="p-3 text-text-secondary text-xs">{formatDate(user.created_at)}</td>
                    <td className="p-3 text-text-secondary text-xs">{formatDate(user.last_sign_in || null)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}