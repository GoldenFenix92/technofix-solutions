"use client";

import { useEffect, useState, useCallback } from "react";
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
      addToast("Error al cargar usuarios", "error");
    }
    setLoading(false);
  }, [addToast]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const formatDate = (dateStr: string | null | undefined) => {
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
        <h1 className="text-2xl font-bold font-mono text-text-primary">Usuarios</h1>
        <button
          onClick={fetchUsers}
          className="p-2 rounded-lg hover:bg-bg-secondary transition-colors"
          title="Actualizar"
        >
          <RefreshCw size={18} className="text-text-secondary" />
        </button>
      </div>

      <div className="bg-bg-secondary rounded-xl border border-border-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-text-secondary">
                <th className="text-left p-3">Nombre</th>
                <th className="text-left p-3">Email</th>
                <th className="text-left p-3">Teléfono</th>
                <th className="text-left p-3">Rol</th>
                <th className="text-left p-3">Registro</th>
                <th className="text-left p-3">Último acceso</th>
              </tr>
            </thead>
            <tbody>
              {loading && users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-text-secondary">
                    Cargando usuarios...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-text-secondary">
                    No se encontraron usuarios.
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
                        user.role === "admin" ? "bg-accent-magenta/20 text-accent-magenta" : "bg-accent-cyan/20 text-accent-cyan"
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="p-3 text-text-secondary text-xs">{formatDate(user.created_at)}</td>
                    <td className="p-3 text-text-secondary text-xs">{formatDate(user.last_sign_in)}</td>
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