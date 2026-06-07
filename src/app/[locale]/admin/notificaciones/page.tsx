"use client";

import { useState, useEffect, useCallback } from "react";
import { useToast } from "@/context/ToastContext";
import { useTranslations } from "next-intl";
import Modal from "@/components/admin/Modal";
import FormField from "@/components/admin/FormField";
import StatusBadge from "@/components/admin/StatusBadge";
import DeleteConfirmModal from "@/components/admin/DeleteConfirmModal";
import {
  Bell, Plus, Edit, Trash2, RefreshCw,
} from "lucide-react";

interface Notification {
  id: number;
  type: string;
  title_es: string;
  title_en: string;
  body_es: string | null;
  body_en: string | null;
  link: string | null;
  user_id: string | null;
  active: boolean;
  created_at: string;
}

const emptyForm = {
  title: "",
  message: "",
  link: "",
  type: "info",
};

export default function AdminNotificaciones() {
  const t = useTranslations("admin.notifications");
  const { addToast } = useToast();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Notification | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [sending, setSending] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Notification | null>(null);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/notifications");
      if (res.ok) setNotifications(await res.json());
    } catch { /* ignore */ }
    setLoading(false);
  }, []);

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  const openNew = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEdit = (n: Notification) => {
    setEditing(n);
    setForm({
      title: n.title_es,
      message: n.body_es || "",
      link: n.link || "",
      type: n.type,
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!form.title || !form.message) {
      addToast(t("validationError"), "warning");
      return;
    }
    setSending(true);
    try {
      const url = "/api/admin/notifications";
      const method = editing ? "PUT" : "POST";
      const body = editing
        ? { id: editing.id, ...form }
        : form;

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        await fetchNotifications();
        closeForm();
        addToast(editing ? t("updated") : t("sentSuccess"), "success");
      } else {
        const err = await res.json().catch(() => ({ error: t("unknownError") }));
        addToast(`${t("sentError")}: ${err.error}`, "error");
      }
    } catch {
      addToast(t("connectionError"), "error");
    }
    setSending(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch("/api/admin/notifications", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: deleteTarget.id }),
      });
      if (res.ok) {
        await fetchNotifications();
        setDeleteTarget(null);
        addToast(t("deactivated"), "info");
      } else {
        const err = await res.json().catch(() => ({ error: t("unknownError") }));
        addToast(`${t("deleteError")}: ${err.error}`, "error");
      }
    } catch {
      addToast(t("connectionError"), "error");
    }
  };

  const formatDate = (d: string) => new Date(d).toLocaleDateString();

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Bell size={24} className="text-accent-mint" />
          <h1 className="text-2xl font-bold font-mono text-text-primary">{t("title")}</h1>
          <button onClick={fetchNotifications} className="p-2 rounded-lg hover:bg-bg-secondary transition-colors cursor-pointer" title={t("refresh")}>
            <RefreshCw size={18} className="text-text-secondary" />
          </button>
        </div>
        <div className="flex gap-2">
          <button
            onClick={openNew}
            className="flex items-center gap-2 px-4 py-2 bg-accent-mint text-bg-primary font-semibold rounded-xl hover:shadow-neon-mint transition-all cursor-pointer text-sm"
          >
            <Plus size={18} />
            {t("newNotification")}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-text-secondary">{t("loading")}</div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-12 text-text-secondary border border-dashed border-border-subtle rounded-2xl">
          {t("noNotifications")}
        </div>
      ) : (
        <div className="bg-bg-secondary rounded-xl border border-border-subtle overflow-hidden overflow-x-auto">
          <table className="w-full text-sm min-w-[700px]">
            <thead>
              <tr className="border-b border-border-subtle text-text-secondary text-xs uppercase tracking-wider">
                <th className="text-left p-3">{t("titleField")}</th>
                <th className="text-left p-3 hidden md:table-cell">{t("typeField")}</th>
                <th className="text-left p-3 hidden md:table-cell">{t("scopeField")}</th>
                <th className="text-left p-3 hidden sm:table-cell">{t("dateField")}</th>
                <th className="text-left p-3">{t("status")}</th>
                <th className="text-left p-3">{t("actions")}</th>
              </tr>
            </thead>
            <tbody>
              {notifications.map((n) => (
                <tr key={n.id} className="border-b border-border-subtle hover:bg-bg-elevated/50 transition-colors">
                  <td className="p-3">
                    <div className="font-semibold text-text-primary">{n.title_es}</div>
                    <div className="text-xs text-text-secondary truncate max-w-[250px]">{n.body_es || "—"}</div>
                  </td>
                  <td className="p-3 hidden md:table-cell">
                    <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-bg-primary border border-border-subtle text-text-secondary">
                      {n.type}
                    </span>
                  </td>
                  <td className="p-3 text-text-secondary text-xs hidden md:table-cell">
                    {n.user_id ? t("personal") : t("general")}
                  </td>
                  <td className="p-3 text-text-secondary text-xs hidden sm:table-cell">{formatDate(n.created_at)}</td>
                  <td className="p-3"><StatusBadge active={n.active} /></td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(n)} className="p-1 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer">
                        <Edit size={16} className="text-accent-cyan" />
                      </button>
                      <button onClick={() => setDeleteTarget(n)} className="p-1 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer">
                        <Trash2 size={16} className="text-error" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={showForm} onClose={closeForm} title={editing ? t("editTitle") : t("newTitle")} size="md">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label={t("typeField")} name="type" type="select" value={form.type} onChange={handleChange}
              options={[
                { value: "info", label: "Info" },
                { value: "promo", label: "Promo" },
                { value: "order", label: "Order" },
                { value: "alert", label: "Alert" },
              ]}
            />
            <FormField label={t("linkField")} name="link" value={form.link} onChange={handleChange} placeholder={t("linkPlaceholder")} />
          </div>
          <FormField label={t("titleField")} name="title" value={form.title} onChange={handleChange} required placeholder={t("titlePlaceholder")} />
          <FormField label={t("messageField")} name="message" value={form.message} onChange={handleChange} type="textarea" required placeholder={t("messagePlaceholder")} />
          <div className="flex justify-end gap-3 mt-6">
            <button onClick={closeForm} className="px-4 py-2 rounded-lg bg-bg-secondary text-text-secondary hover:bg-bg-elevated transition-colors text-sm font-semibold cursor-pointer">
              {t("cancel")}
            </button>
            <button onClick={handleSave} disabled={sending} className="px-4 py-2 rounded-lg bg-accent-mint text-bg-primary font-semibold hover:shadow-neon-mint transition-all disabled:opacity-50 text-sm cursor-pointer">
              {sending ? t("saving") : t("save")}
            </button>
          </div>
        </div>
      </Modal>

      <DeleteConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        itemName={deleteTarget?.title_es ?? ""}
      />
    </div>
  );
}
