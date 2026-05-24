"use client";

import { useEffect, useState, useCallback } from "react";
import { useTranslations } from "next-intl";
import Modal from "@/components/admin/Modal";
import FormField from "@/components/admin/FormField";
import DeleteConfirmModal from "@/components/admin/DeleteConfirmModal";
import { RefreshCw, User, Plus, Edit, Trash2 } from "lucide-react";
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

const emptyUser = {
  email: "",
  password: "",
  full_name: "",
  phone: "",
  role: "customer" as "customer" | "admin",
};

export default function AdminUsuarios() {
  const t = useTranslations("admin.users");
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [form, setForm] = useState(emptyUser);
  const [deleteTarget, setDeleteTarget] = useState<UserProfile | null>(null);
  const [saving, setSaving] = useState(false);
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

  const handleSave = async () => {
    setSaving(true);
    const url = "/api/admin/users";
    const method = editingUser ? "PUT" : "POST";
    const payload = editingUser
      ? { id: editingUser.id, full_name: form.full_name, phone: form.phone, role: form.role }
      : form;

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      addToast(editingUser ? "Usuario actualizado" : "Usuario creado", "success");
      fetchUsers();
      closeForm();
    } else {
      const err = await res.json();
      addToast(err.error || "Error al guardar usuario", "error");
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch("/api/admin/users", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: deleteTarget.id }),
    });
    if (res.ok) {
      addToast("Usuario eliminado", "info");
      fetchUsers();
      setDeleteTarget(null);
    } else {
      const err = await res.json();
      addToast(err.error || "Error al eliminar", "error");
    }
  };

  const openForm = (user?: UserProfile) => {
    if (user) {
      setEditingUser(user);
      setForm({
        email: "",
        password: "",
        full_name: user.full_name || "",
        phone: user.phone || "",
        role: user.role as "customer" | "admin",
      });
    } else {
      setEditingUser(null);
      setForm(emptyUser);
    }
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingUser(null);
  };

  // 🔧 Tipo ampliado para aceptar HTMLTextAreaElement también
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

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
        <div className="flex items-center gap-2">
          <button
            onClick={fetchUsers}
            className="p-2 rounded-lg hover:bg-bg-secondary transition-colors"
            title={t("refresh")}
          >
            <RefreshCw size={18} className="text-text-secondary" />
          </button>
          <button
            onClick={() => openForm()}
            className="flex items-center gap-2 px-4 py-2 bg-accent-mint text-bg-primary font-semibold rounded-xl hover:shadow-neon-mint transition-all cursor-pointer"
          >
            <Plus size={18} />
            {t("newUser")}
          </button>
        </div>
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
                <th className="text-left p-3">{t("actions")}</th>
              </tr>
            </thead>
            <tbody>
              {loading && users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-text-secondary">
                    {t("loading")}
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-text-secondary">
                    {t("noResults")}
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="border-b border-border-subtle hover:bg-bg-elevated/50 transition-colors">
                    <td className="p-3 flex items-center gap-2">
                      <User size={16} className="text-text-secondary" />
                      <span className="text-text-primary">{user.full_name || "—"}</span>
                    </td>
                    <td className="p-3 text-text-primary">{user.email}</td>
                    <td className="p-3 text-text-secondary">{user.phone || "—"}</td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        user.role === "admin" ? "bg-accent-magenta/20 text-accent-magenta" : "bg-accent-cyan/20 text-accent-cyan"
                      }`}>
                        {user.role === "admin" ? t("admin") : t("customer")}
                      </span>
                    </td>
                    <td className="p-3 text-text-secondary text-xs">{formatDate(user.created_at)}</td>
                    <td className="p-3 text-text-secondary text-xs">{formatDate(user.last_sign_in || null)}</td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <button onClick={() => openForm(user)} className="p-1.5 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer">
                          <Edit size={16} className="text-accent-cyan" />
                        </button>
                        <button onClick={() => setDeleteTarget(user)} className="p-1.5 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer">
                          <Trash2 size={16} className="text-error" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal crear/editar usuario */}
      <Modal isOpen={showForm} onClose={closeForm} title={editingUser ? t("editUser") : t("newUser")} size="md">
        <div className="space-y-4">
          {!editingUser && (
            <>
              <FormField label={t("email")} name="email" type="email" value={form.email} onChange={handleChange} required />
              <FormField label={t("password")} name="password" type="password" value={form.password} onChange={handleChange} required />
            </>
          )}
          <FormField label={t("fullName")} name="full_name" value={form.full_name} onChange={handleChange} />
          <FormField label={t("phone")} name="phone" value={form.phone} onChange={handleChange} />
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-text-secondary">{t("role")}</label>
            <select
              name="role"
              value={form.role}
              onChange={handleChange}
              className="bg-bg-secondary border border-border-subtle rounded-lg px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-mint"
            >
              <option value="customer">{t("customer")}</option>
              <option value="admin">{t("admin")}</option>
            </select>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button onClick={closeForm} className="px-4 py-2 rounded-lg bg-bg-secondary text-text-secondary hover:bg-bg-elevated transition-colors text-sm font-semibold cursor-pointer">
              {t("cancel")}
            </button>
            <button onClick={handleSave} disabled={saving} className="px-4 py-2 rounded-lg bg-accent-mint text-bg-primary font-semibold hover:shadow-neon-mint transition-all disabled:opacity-50 text-sm cursor-pointer">
              {saving ? t("saving") : t("save")}
            </button>
          </div>
        </div>
      </Modal>

      <DeleteConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        itemName={deleteTarget?.email ?? ""}
      />
    </div>
  );
}