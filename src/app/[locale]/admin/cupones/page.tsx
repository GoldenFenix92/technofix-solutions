"use client";

import { useEffect, useState, useCallback } from "react";
import { useTranslations } from "next-intl";
import Modal from "@/components/admin/Modal";
import FormField from "@/components/admin/FormField";
import StatusBadge from "@/components/admin/StatusBadge";
import DeleteConfirmModal from "@/components/admin/DeleteConfirmModal";
import { Plus, Edit, Trash2, RefreshCw, Eye, RotateCcw, Loader, Power } from "lucide-react";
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
  max_uses_per_user: number | null;
  used_count: number;
  active: boolean;
  user_id?: string | null;
}

interface CouponUsage {
  id: string;
  created_at: string;
  user_id: string;
  order_id: number;
  full_name: string;
  email: string;
}

const emptyCoupon = {
  code: "",
  discount_type: "percentage" as "percentage" | "fixed",
  discount_value: 0,
  min_order_amount: 0,
  valid_from: new Date().toISOString().split("T")[0],
  valid_until: "",
  usage_limit: null as number | null,
  max_uses_per_user: null as number | null,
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
  const [togglingCouponId, setTogglingCouponId] = useState<number | null>(null);
  const [globalCouponsEnabled, setGlobalCouponsEnabled] = useState<boolean>(true);
  const [togglingGlobal, setTogglingGlobal] = useState<boolean>(false);

  const [showUsages, setShowUsages] = useState(false);
  const [usagesTarget, setUsagesTarget] = useState<Coupon | null>(null);
  const [usagesList, setUsagesList] = useState<CouponUsage[]>([]);
  const [loadingUsages, setLoadingUsages] = useState(false);
  const [resettingId, setResettingId] = useState<string | null>(null);

  const fetchCoupons = useCallback(async () => {
    const res = await fetch("/api/admin/coupons");
    if (res.ok) {
      const data = await res.json();
      setCoupons(data);
    }
  }, []);

  const fetchGlobalSettings = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/payment-settings");
      if (res.ok) {
        const data = await res.json();
        setGlobalCouponsEnabled(data.coupons_enabled !== false);
      }
    } catch {
      /* ignore */
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    const res = await fetch("/api/admin/users");
    if (res.ok) setUsers(await res.json());
  }, []);

  useEffect(() => {
    fetchCoupons();
    fetchGlobalSettings();
    fetchUsers();
  }, [fetchCoupons, fetchGlobalSettings, fetchUsers]);

  const handleToggleGlobalCoupons = async () => {
    setTogglingGlobal(true);
    const nextState = !globalCouponsEnabled;
    try {
      const currentRes = await fetch("/api/admin/payment-settings");
      const currentSettings = currentRes.ok ? await currentRes.json() : {};
      const res = await fetch("/api/admin/payment-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...currentSettings,
          coupons_enabled: nextState,
        }),
      });
      if (res.ok) {
        setGlobalCouponsEnabled(nextState);
        addToast(nextState ? t("globalEnabledToast") : t("globalDisabledToast"), "success");
      } else {
        addToast(t("saveError"), "error");
      }
    } catch {
      addToast(t("saveError"), "error");
    }
    setTogglingGlobal(false);
  };

  const handleToggleCouponActive = async (coupon: Coupon) => {
    setTogglingCouponId(coupon.id);
    const nextActive = !coupon.active;
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: coupon.id, active: nextActive }),
      });
      if (res.ok) {
        setCoupons((prev) =>
          prev.map((c) => (c.id === coupon.id ? { ...c, active: nextActive } : c))
        );
        addToast(nextActive ? t("activated") : t("deactivated"), "success");
      } else {
        const err = await res.json().catch(() => ({ error: "Desconocido" }));
        addToast(`${t("saveError")}: ${err.error || "Desconocido"}`, "error");
      }
    } catch {
      addToast(t("saveError"), "error");
    }
    setTogglingCouponId(null);
  };

  const handleSave = async () => {
    if (!form.discount_type || !["percentage", "fixed"].includes(form.discount_type)) {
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
          max_uses_per_user: form.max_uses_per_user || null,
          user_id: form.user_id || null,
        }
      : {
          ...form,
          valid_until: form.valid_until || null,
          usage_limit: form.usage_limit || null,
          max_uses_per_user: form.max_uses_per_user || null,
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
        valid_from: coupon.valid_from ? coupon.valid_from.split("T")[0] : "",
        valid_until: coupon.valid_until ? coupon.valid_until.split("T")[0] : "",
        usage_limit: coupon.usage_limit,
        max_uses_per_user: coupon.max_uses_per_user,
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;

    let processedValue: any = value;
    if (type === "number") {
      processedValue = value === "" ? null : Number(value);
    }

    setForm((prev) => ({ ...prev, [name]: processedValue }));
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString();
  };

  const openUsages = async (coupon: Coupon) => {
    setUsagesTarget(coupon);
    setShowUsages(true);
    setLoadingUsages(true);
    try {
      const res = await fetch(`/api/admin/coupons/usages?coupon_id=${coupon.id}`);
      if (res.ok) setUsagesList(await res.json());
      else setUsagesList([]);
    } catch {
      setUsagesList([]);
    }
    setLoadingUsages(false);
  };

  const closeUsages = () => {
    setShowUsages(false);
    setUsagesTarget(null);
    setUsagesList([]);
  };

  const handleResetUsage = async (usage: CouponUsage) => {
    setResettingId(usage.id);
    try {
      const res = await fetch("/api/admin/coupons/usages", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usage_id: usage.id }),
      });
      if (res.ok) {
        setUsagesList((prev) => prev.filter((u) => u.id !== usage.id));
        await fetchCoupons();
        addToast(t("usageReset"), "success");
      } else {
        const err = await res.json().catch(() => ({ error: "Desconocido" }));
        addToast(`${t("resetError")}: ${err.error}`, "error");
      }
    } catch {
      addToast(t("resetError"), "error");
    }
    setResettingId(null);
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold font-mono text-text-primary">{t("title")}</h1>
          <button onClick={() => { fetchCoupons(); fetchGlobalSettings(); }} className="p-2 rounded-lg hover:bg-bg-secondary transition-colors h-fit cursor-pointer" title={t("refresh")}>
            <RefreshCw size={18} className="text-text-secondary" />
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleToggleGlobalCoupons}
            disabled={togglingGlobal}
            className={`flex items-center gap-2 px-4 py-2 font-semibold rounded-xl border transition-all cursor-pointer text-sm disabled:opacity-50 ${
              globalCouponsEnabled
                ? "bg-accent-mint/10 border-accent-mint/40 text-accent-mint hover:bg-error/15 hover:border-error/40 hover:text-error"
                : "bg-error/15 border-error/40 text-error hover:bg-accent-mint/15 hover:border-accent-mint/40 hover:text-accent-mint"
            }`}
          >
            {togglingGlobal ? <Loader size={16} className="animate-spin" /> : <Power size={16} />}
            {globalCouponsEnabled ? t("disableGlobalCoupons") : t("enableGlobalCoupons")}
          </button>
          <button
            onClick={() => openForm()}
            className="flex items-center gap-2 px-4 py-2 bg-accent-mint text-bg-primary font-semibold rounded-xl hover:shadow-neon-mint transition-all cursor-pointer text-sm"
          >
            <Plus size={18} />
            {t("newCoupon")}
          </button>
        </div>
      </div>

      {!globalCouponsEnabled && (
        <div className="mb-6 p-4 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-400 text-xs sm:text-sm font-medium flex items-center justify-between gap-3">
          <span>{t("globalDisabledBanner")}</span>
        </div>
      )}

      <div className="bg-bg-secondary rounded-xl border border-border-subtle overflow-hidden overflow-x-auto">
        <table className="w-full text-sm min-w-[700px]">
          <thead>
            <tr className="border-b border-border-subtle text-text-secondary text-xs uppercase tracking-wider">
              <th className="text-left p-3">{t("code")}</th>
              <th className="text-left p-3">{t("type")}</th>
              <th className="text-left p-3">{t("value")}</th>
              <th className="text-left p-3 hidden md:table-cell">{t("validFrom")}</th>
              <th className="text-left p-3 hidden md:table-cell">{t("validUntil")}</th>
              <th className="text-left p-3">{t("uses")}</th>
              <th className="text-left p-3 hidden lg:table-cell">{t("clientLimit")}</th>
              <th className="text-left p-3">{t("status")}</th>
              <th className="text-left p-3">{t("actions")}</th>
            </tr>
          </thead>
          <tbody>
            {coupons.length === 0 ? (
              <tr>
                <td colSpan={9} className="p-8 text-center text-text-secondary">
                  {t("noCoupons")}
                </td>
              </tr>
            ) : (
              coupons.map((coupon) => (
                <tr
                  key={coupon.id}
                  className={`border-b border-border-subtle hover:bg-bg-elevated/50 transition-colors ${
                    !coupon.active ? "opacity-60" : ""
                  }`}
                >
                  <td className="p-3 font-mono text-accent-mint font-bold">{coupon.code}</td>
                  <td className="p-3 text-text-primary">
                    {coupon.discount_type === "percentage" ? t("percentage") : t("fixed")}
                  </td>
                  <td className="p-3 text-text-primary font-semibold">
                    {coupon.discount_type === "percentage" ? `${coupon.discount_value}%` : `$${coupon.discount_value}`}
                  </td>
                  <td className="p-3 text-text-secondary hidden md:table-cell">{formatDate(coupon.valid_from)}</td>
                  <td className="p-3 text-text-secondary hidden md:table-cell">{formatDate(coupon.valid_until)}</td>
                  <td className="p-3 text-text-primary">
                    {coupon.used_count}
                    {coupon.usage_limit ? ` / ${coupon.usage_limit}` : ""}
                  </td>
                  <td className="p-3 text-text-primary hidden lg:table-cell">
                    {coupon.max_uses_per_user ? t("usesMax", { count: coupon.max_uses_per_user }) : t("noLimitLabel")}
                  </td>
                  <td className="p-3"><StatusBadge active={coupon.active} /></td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleCouponActive(coupon)}
                        disabled={togglingCouponId === coupon.id}
                        className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer disabled:opacity-50 ${
                          coupon.active
                            ? "bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20"
                            : "bg-accent-mint/10 border-accent-mint/30 text-accent-mint hover:bg-accent-mint/20"
                        }`}
                        title={coupon.active ? t("disableCoupon") : t("enableCoupon")}
                      >
                        {togglingCouponId === coupon.id ? (
                          <Loader size={12} className="animate-spin" />
                        ) : (
                          <Power size={12} />
                        )}
                        <span>{coupon.active ? t("disableBtn") : t("enableBtn")}</span>
                      </button>
                      {coupon.used_count > 0 && (
                        <button onClick={() => openUsages(coupon)} className="p-1 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer" title={t("viewUsages")}>
                          <Eye size={16} className="text-text-secondary" />
                        </button>
                      )}
                      <button onClick={() => openForm(coupon)} className="p-1 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer" title={t("edit")}>
                        <Edit size={16} className="text-accent-cyan" />
                      </button>
                      {coupon.active && (
                        <button onClick={() => setDeleteTarget(coupon)} className="p-1 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer" title={t("delete")}>
                          <Trash2 size={16} className="text-error" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Modal isOpen={showForm} onClose={closeForm} title={editingCoupon ? t("editTitle") : t("newTitle")} size="md">
        <div className="space-y-4">
          <FormField label={t("code")} name="code" value={form.code} onChange={handleChange} required placeholder={t("placeholderCode")} />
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
            <FormField label={t("valueField")} name="discount_value" type="number" value={form.discount_value} onChange={handleChange} required />
          </div>
          <FormField label={t("minOrder")} name="min_order_amount" type="number" value={form.min_order_amount} onChange={handleChange} />
          <div className="grid grid-cols-2 gap-4">
            <FormField label={t("validFromField")} name="valid_from" type="date" value={form.valid_from} onChange={handleChange} required />
            <FormField label={t("validUntilField")} name="valid_until" type="date" value={form.valid_until} onChange={handleChange} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label={t("globalUsageLimit")} name="usage_limit" type="number" value={form.usage_limit ?? ""} onChange={handleChange} placeholder={t("placeholderNoLimit")} />
            <FormField label={t("maxUsesPerClient")} name="max_uses_per_user" type="number" value={form.max_uses_per_user ?? ""} onChange={handleChange} placeholder={t("placeholderNoLimit")} />
          </div>
          <FormField
            label={t("exclusiveUser")}
            name="user_id"
            type="select"
            value={form.user_id || ""}
            onChange={handleChange}
            options={[
              { value: "", label: t("public") },
              ...users.map((u: any) => ({ value: u.id, label: u.email })),
            ]}
          />
          <div className="flex justify-end gap-3 mt-6">
            <button onClick={closeForm} className="px-4 py-2 rounded-lg bg-bg-secondary text-text-secondary hover:bg-bg-elevated transition-colors text-sm font-semibold cursor-pointer">
              {t("cancel")}
            </button>
            <button onClick={handleSave} disabled={loading} className="px-4 py-2 rounded-lg bg-accent-mint text-bg-primary font-semibold hover:shadow-neon-mint transition-all disabled:opacity-50 text-sm cursor-pointer">
              {loading ? t("saving") : t("save")}
            </button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={showUsages} onClose={closeUsages} title={`${t("usagesTitle")} — ${usagesTarget?.code ?? ""}`} size="lg">
        {loadingUsages ? (
          <div className="flex items-center justify-center py-12">
            <Loader size={24} className="text-text-secondary animate-spin" />
          </div>
        ) : usagesList.length === 0 ? (
          <div className="text-center py-12 text-text-secondary">{t("noUsages")}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border-subtle text-text-secondary text-xs uppercase tracking-wider">
                  <th className="text-left p-3">{t("userColumn")}</th>
                  <th className="text-left p-3">{t("emailColumn")}</th>
                  <th className="text-left p-3">{t("orderColumn")}</th>
                  <th className="text-left p-3">{t("dateColumn")}</th>
                  <th className="text-left p-3">{t("actions")}</th>
                </tr>
              </thead>
              <tbody>
                {usagesList.map((usage) => (
                  <tr key={usage.id} className="border-b border-border-subtle/50 hover:bg-bg-elevated/30 transition-colors">
                    <td className="p-3 text-text-primary font-medium">{usage.full_name || "—"}</td>
                    <td className="p-3 text-text-secondary">{usage.email}</td>
                    <td className="p-3 text-text-secondary">#{usage.order_id}</td>
                    <td className="p-3 text-text-secondary">{new Date(usage.created_at).toLocaleDateString()}</td>
                    <td className="p-3">
                      <button
                        onClick={() => handleResetUsage(usage)}
                        disabled={resettingId === usage.id}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-error/10 text-error hover:bg-error hover:text-white transition-all text-xs font-semibold cursor-pointer disabled:opacity-50"
                      >
                        {resettingId === usage.id ? (
                          <Loader size={12} className="animate-spin" />
                        ) : (
                          <RotateCcw size={12} />
                        )}
                        {t("resetUsage")}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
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
