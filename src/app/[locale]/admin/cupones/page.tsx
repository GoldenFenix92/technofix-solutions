"use client";

import { useEffect, useState, useCallback } from "react";
import { useTranslations } from "next-intl";
import Modal from "@/components/admin/Modal";
import FormField from "@/components/admin/FormField";
import StatusBadge from "@/components/admin/StatusBadge";
import DeleteConfirmModal from "@/components/admin/DeleteConfirmModal";
import { Plus, Edit, Trash2, RefreshCw } from "lucide-react";
import { useToast } from "@/context/ToastContext";

interface Coupon {
  id: number;
  code: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  min_order_amount: number;
  valid_from: string;
  valid_until: string | null;
  usage_limit: number | null;
  used_count: number;
  active: boolean;
  user_id?: string | null;
}

const emptyCoupon = {
  code: "",
  discount_type: "percentage" as "percentage" | "fixed",
  discount_value: 0,
  min_order_amount: 0,
  valid_from: new Date().toISOString().split("T")[0],
  valid_until: "",
  usage_limit: null as number | null,
  user_id: "" as string,
};

export default function AdminCupones() {
  const t = useTranslations("admin.coupons");
  const { addToast } = useToast();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [form, setForm] = useState(emptyCoupon);
  const [deleteTarget, setDeleteTarget] = useState<Coupon | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchCoupons = useCallback(async () => {
    const res = await fetch("/api/admin/coupons");
    if (res.ok) {
      const data = await res.json();
      setCoupons(data.filter((c: Coupon) => c.active));
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    const res = await fetch("/api/admin/users");
    if (res.ok) setUsers(await res.json());
  }, []);

  useEffect(() => {
    fetchCoupons();
    fetchUsers();
  }, [fetchCoupons, fetchUsers]);

  const handleSave = async () => {
    if (
      !form.discount_type ||
      !["percentage", "fixed"].includes(form.discount_type)
    ) {
      addToast(t("typeWarning"), "warning");
      return;
    }

    setLoading(true);
    const url = "/api/admin/coupons";
    const method = editingCoupon ? "PUT" : "POST";
    const payload = editingCoupon
      ? {
          id: editingCoupon.id,
          ...form,
          valid_until: form.valid_until || null,
          usage_limit: form.usage_limit || null,
          user_id: form.user_id || null,
        }
      : {
          ...form,
          valid_until: form.valid_until || null,
          usage_limit: form.usage_limit || null,
          user_id: form.user_id || null,
        };

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      await fetchCoupons();
      closeForm();
      addToast(editingCoupon ? t("updated") : t("created"), "success");
    } else {
      const err = await res.json().catch(() => ({ error: "Desconocido" }));
      addToast(`${t("saveError")}: ${err.error || "Desconocido"}`, "error");
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch("/api/admin/coupons", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: deleteTarget.id }),
    });
    if (res.ok) {
      await fetchCoupons();
      setDeleteTarget(null);
      addToast(t("deactivated"), "info");
    } else {
      const err = await res.json().catch(() => ({ error: "Desconocido" }));
      addToast(`${t("deleteError")}: ${err.error || "Desconocido"}`, "error");
    }
  };

  const openForm = (coupon?: Coupon) => {
    if (coupon) {
      setEditingCoupon(coupon);
      setForm({
        code: coupon.code,
        discount_type: coupon.discount_type,
        discount_value: coupon.discount_value,
        min_order_amount: coupon.min_order_amount,
        valid_from: coupon.valid_from,
        valid_until: coupon.valid_until ?? "",
        usage_limit: coupon.usage_limit,
        user_id: coupon.user_id || "",
      });
    } else {
      setEditingCoupon(null);
      setForm(emptyCoupon);
    }
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingCoupon(null);
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold font-mono text-text-primary">
            {t("title")}
          </h1>
          <button
            onClick={fetchCoupons}
            className="p-2 rounded-lg hover:bg-bg-secondary transition-colors h-fit cursor-pointer"
            title={t("refresh")}
          >
            <RefreshCw size={18} className="text-text-secondary" />
          </button>
        </div>
        <button
          onClick={() => openForm()}
          className="flex items-center gap-2 px-4 py-2 bg-accent-mint text-bg-primary font-semibold rounded-xl hover:shadow-neon-mint transition-all cursor-pointer"
        >
          <Plus size={18} />
          {t("newCoupon")}
        </button>
      </div>

      {/* Tabla de cupones */}
      <div className="bg-bg-secondary rounded-xl border border-border-subtle overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border-subtle text-text-secondary text-xs uppercase tracking-wider">
              <th className="text-left p-3">{t("code")}</th>
              <th className="text-left p-3">{t("type")}</th>
              <th className="text-left p-3">{t("value")}</th>
              <th className="text-left p-3">{t("validFrom")}</th>
              <th className="text-left p-3">{t("validUntil")}</th>
              <th className="text-left p-3">{t("uses")}</th>
              <th className="text-left p-3">{t("status")}</th>
              <th className="text-left p-3">{t("actions")}</th>
            </tr>
          </thead>
          <tbody>
            {coupons.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-8 text-center text-text-secondary">
                  {t("noCoupons")}
                </td>
              </tr>
            ) : (
              coupons.map((coupon) => (
                <tr
                  key={coupon.id}
                  className="border-b border-border-subtle hover:bg-bg-elevated/50 transition-colors"
                >
                  <td className="p-3 font-mono text-accent-mint font-bold">
                    {coupon.code}
                  </td>
                  <td className="p-3 text-text-primary">
                    {coupon.discount_type === "percentage"
                      ? t("percentage")
                      : t("fixed")}
                  </td>
                  <td className="p-3 text-text-primary font-semibold">
                    {coupon.discount_type === "percentage"
                      ? `${coupon.discount_value}%`
                      : `$${coupon.discount_value}`}
                  </td>
                  <td className="p-3 text-text-secondary">
                    {formatDate(coupon.valid_from)}
                  </td>
                  <td className="p-3 text-text-secondary">
                    {formatDate(coupon.valid_until)}
                  </td>
                  <td className="p-3 text-text-primary">
                    {coupon.used_count}
                    {coupon.usage_limit ? ` / ${coupon.usage_limit}` : ""}
                  </td>
                  <td className="p-3">
                    <StatusBadge active={coupon.active} />
                  </td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openForm(coupon)}
                        className="p-1 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer"
                      >
                        <Edit size={16} className="text-accent-cyan" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(coupon)}
                        className="p-1 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer"
                      >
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

      {/* Modal formulario */}
      <Modal
        isOpen={showForm}
        onClose={closeForm}
        title={editingCoupon ? t("editTitle") : t("newTitle")}
        size="md"
      >
        <div className="space-y-4">
          <FormField
            label={t("code")}
            name="code"
            value={form.code}
            onChange={handleChange}
            required
            placeholder={t("placeholderCode")}
          />
          <div className="grid grid-cols-2 gap-4">
            <FormField
              label={t("typeField")}
              name="discount_type"
              type="select"
              value={form.discount_type}
              onChange={handleChange}
              options={[
                { value: "percentage", label: t("percentage") },
                { value: "fixed", label: t("fixed") },
              ]}
            />
            <FormField
              label={t("valueField")}
              name="discount_value"
              type="number"
              value={form.discount_value}
              onChange={handleChange}
              required
            />
          </div>
          <FormField
            label={t("minOrder")}
            name="min_order_amount"
            type="number"
            value={form.min_order_amount}
            onChange={handleChange}
          />
          <div className="grid grid-cols-2 gap-4">
            <FormField
              label={t("validFromField")}
              name="valid_from"
              type="date"
              value={form.valid_from}
              onChange={handleChange}
              required
            />
            <FormField
              label={t("validUntilField")}
              name="valid_until"
              type="date"
              value={form.valid_until}
              onChange={handleChange}
            />
          </div>
          <FormField
            label={t("usageLimit")}
            name="usage_limit"
            type="number"
            value={form.usage_limit ?? ""}
            onChange={handleChange}
            placeholder={t("placeholderNoLimit")}
          />
          <FormField
            label="Usuario exclusivo (opcional)"
            name="user_id"
            type="select"
            value={form.user_id || ""}
            onChange={handleChange}
            options={[
              { value: "", label: "Público" },
              ...users.map((u: any) => ({ value: u.id, label: u.email })),
            ]}
          />
          <div className="flex justify-end gap-3 mt-6">
            <button
              onClick={closeForm}
              className="px-4 py-2 rounded-lg bg-bg-secondary text-text-secondary hover:bg-bg-elevated transition-colors text-sm font-semibold cursor-pointer"
            >
              {t("cancel")}
            </button>
            <button
              onClick={handleSave}
              disabled={loading}
              className="px-4 py-2 rounded-lg bg-accent-mint text-bg-primary font-semibold hover:shadow-neon-mint transition-all disabled:opacity-50 text-sm cursor-pointer"
            >
              {loading ? t("saving") : t("save")}
            </button>
          </div>
        </div>
      </Modal>

      <DeleteConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        itemName={deleteTarget?.code ?? ""}
      />
    </div>
  );
}