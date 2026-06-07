"use client";

import { useEffect, useState, useCallback } from "react";
import { useTranslations } from "next-intl";
import Modal from "@/components/admin/Modal";
import FormField from "@/components/admin/FormField";
import DeleteConfirmModal from "@/components/admin/DeleteConfirmModal";
import { RefreshCw, User, Plus, Edit, Trash2, KeyRound } from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { toastApiError } from "@/lib/toast-error";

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

function generateRandomPassword(length = 12): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%&";
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => chars[byte % chars.length]).join("");
}

export default function AdminUsuarios() {
  const t = useTranslations("admin.users");
  const tr = useTranslations();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [form, setForm] = useState(emptyUser);
  const [deleteTarget, setDeleteTarget] = useState<UserProfile | null>(null);
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();

  // Reset password state
  const [showResetPwd, setShowResetPwd] = useState(false);
  const [resetTarget, setResetTarget] = useState<UserProfile | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetting, setResetting] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/users");
    if (res.ok) {
      const data = await res.json();
      setUsers(data);
    } else {
      addToast(tr("admin.errors.loadError"), "error");
    }
    setLoading(false);
  }, [addToast, tr]);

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
      addToast(editingUser ? tr("admin.errors.userUpdated") : tr("admin.errors.userCreated"), "success");
      fetchUsers();
      closeForm();
    } else {
      const err = await res.json();
      toastApiError(tr, addToast, err, "admin.errors.saveError", "error");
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
      addToast(tr("admin.errors.userDeleted"), "info");
      fetchUsers();
      setDeleteTarget(null);
    } else {
      const err = await res.json();
      toastApiError(tr, addToast, err, "admin.errors.deleteError", "error");
    }
  };

  const handleResetPassword = async () => {
    if (!resetTarget || !newPassword) return;
    if (newPassword !== confirmPassword) {
      addToast(tr("admin.errors.passwordMismatch"), "error");
      return;
    }
    if (newPassword.length < 8) {
      addToast(tr("admin.errors.passwordTooShort"), "error");
      return;
    }

    setResetting(true);
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: resetTarget.id, password: newPassword }),
    });

    if (res.ok) {
      addToast(tr("admin.errors.passwordUpdated"), "success");
      setShowResetPwd(false);
      setResetTarget(null);
      setNewPassword("");
      setConfirmPassword("");
    } else {
      const err = await res.json();
      toastApiError(tr, addToast, err, "admin.errors.passwordUpdateError", "error");
    }
    setResetting(false);
  };

  const openResetPwd = (user: UserProfile) => {
    setResetTarget(user);
    setNewPassword("");
    setConfirmPassword("");
    setShowResetPwd(true);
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
                <th className="text-left p-3 hidden sm:table-cell">{t("email")}</th>
                <th className="text-left p-3 hidden md:table-cell">{t("phone")}</th>
                <th className="text-left p-3">{t("role")}</th>
                <th className="text-left p-3 hidden md:table-cell">{t("registered")}</th>
                <th className="text-left p-3 hidden lg:table-cell">{t("lastAccess")}</th>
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
                    <td className="p-3 text-text-primary hidden sm:table-cell">{user.email}</td>
                    <td className="p-3 text-text-secondary hidden md:table-cell">{user.phone || "—"}</td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        user.role === "admin" ? "bg-accent-magenta/20 text-accent-magenta" : "bg-accent-cyan/20 text-accent-cyan"
                      }`}>
                        {user.role === "admin" ? t("admin") : t("customer")}
                      </span>
                    </td>
                    <td className="p-3 text-text-secondary text-xs hidden md:table-cell">{formatDate(user.created_at)}</td>
                    <td className="p-3 text-text-secondary text-xs hidden lg:table-cell">{formatDate(user.last_sign_in || null)}</td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <button onClick={() => openForm(user)} className="p-1.5 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer" title={t("editUser")}>
                          <Edit size={16} className="text-accent-cyan" />
                        </button>
                        <button onClick={() => openResetPwd(user)} className="p-1.5 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer" title="Resetear contraseña">
                          <KeyRound size={16} className="text-accent-mint" />
                        </button>
                        <button onClick={() => setDeleteTarget(user)} className="p-1.5 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer" title="Eliminar">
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

      {/* Modal resetear contraseña */}
      <Modal
        isOpen={showResetPwd}
        onClose={() => setShowResetPwd(false)}
        title="Resetear contraseña"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-text-secondary">
            {resetTarget?.full_name || resetTarget?.email}
          </p>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-text-secondary">Nueva contraseña</label>
            <div className="flex gap-2">
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="flex-1 bg-bg-primary border border-border-subtle rounded-lg px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-mint"
                placeholder="••••••••"
              />
              <button
                onClick={() => {
                  const pwd = generateRandomPassword();
                  setNewPassword(pwd);
                  setConfirmPassword(pwd);
                }}
                className="px-3 py-2 rounded-lg bg-bg-secondary text-text-secondary hover:bg-bg-elevated transition-colors text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                Generar
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-text-secondary">Confirmar contraseña</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="bg-bg-primary border border-border-subtle rounded-lg px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-mint"
              placeholder="••••••••"
            />
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              onClick={() => setShowResetPwd(false)}
              className="px-4 py-2 rounded-lg bg-bg-secondary text-text-secondary hover:bg-bg-elevated transition-colors text-sm font-semibold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              onClick={handleResetPassword}
              disabled={resetting || !newPassword || !confirmPassword}
              className="px-4 py-2 rounded-lg bg-accent-mint text-bg-primary font-semibold hover:shadow-neon-mint transition-all disabled:opacity-50 text-sm cursor-pointer"
            >
              {resetting ? "Guardando..." : "Guardar"}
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
