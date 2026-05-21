"use client";

import { useEffect, useState, useCallback } from "react";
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
}

const emptyCoupon = {
  code: "",
  discount_type: "percentage" as "percentage" | "fixed",
  discount_value: 0,
  min_order_amount: 0,
  valid_from: new Date().toISOString().split("T")[0],
  valid_until: "",
  usage_limit: null as number | null,
};

export default function AdminCupones() {
  const { addToast } = useToast();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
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

  useEffect(() => {
    fetchCoupons();
  }, [fetchCoupons]);

  const handleSave = async () => {
    if (!form.discount_type || !["percentage", "fixed"].includes(form.discount_type)) {
      addToast("El tipo de descuento debe ser 'Porcentaje' o 'Fijo'", "warning");
      return;
    }

    setLoading(true);
    const url = "/api/admin/coupons";
    const method = editingCoupon ? "PUT" : "POST";
    const payload = editingCoupon
      ? { id: editingCoupon.id, ...form, valid_until: form.valid_until || null, usage_limit: form.usage_limit || null }
      : { ...form, valid_until: form.valid_until || null, usage_limit: form.usage_limit || null };

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      await fetchCoupons();
      closeForm();
      addToast(editingCoupon ? "Cupón actualizado con éxito" : "Cupón creado con éxito", "success");
    } else {
      const err = await res.json().catch(() => ({ error: "Error desconocido" }));
      addToast(`Error al guardar cupón: ${err.error || "Desconocido"}`, "error");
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
      addToast("Cupón desactivado con éxito", "info");
    } else {
      const err = await res.json().catch(() => ({ error: "Error desconocido" }));
      addToast(`Error al desactivar cupón: ${err.error || "Desconocido"}`, "error");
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
          <h1 className="text-2xl font-bold font-mono text-text-primary">Cupones</h1>
          <button onClick={fetchCoupons} className="p-2 rounded-lg hover:bg-bg-secondary transition-colors h-fit cursor-pointer" title="Actualizar">
            <RefreshCw size={18} className="text-text-secondary" />
          </button>
        </div>
        <button
          onClick={() => openForm()}
          className="flex items-center gap-2 px-4 py-2 bg-accent-mint text-bg-primary font-semibold rounded-xl hover:shadow-neon-mint transition-all cursor-pointer"
        >
          <Plus size={18} />
          Nuevo cupón
        </button>
      </div>

      {/* Tabla de cupones */}
      <div className="bg-bg-secondary rounded-xl border border-border-subtle overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border-subtle text-text-secondary text-xs uppercase tracking-wider">
              <th className="text-left p-3">Código</th>
              <th className="text-left p-3">Tipo</th>
              <th className="text-left p-3">Valor</th>
              <th className="text-left p-3">Válido desde</th>
              <th className="text-left p-3">Válido hasta</th>
              <th className="text-left p-3">Usos</th>
              <th className="text-left p-3">Estado</th>
              <th className="text-left p-3">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {coupons.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-8 text-center text-text-secondary">
                  No hay cupones registrados.
                </td>
              </tr>
            ) : (
              coupons.map((coupon) => (
                <tr key={coupon.id} className="border-b border-border-subtle hover:bg-bg-elevated/50 transition-colors">
                  <td className="p-3 font-mono text-accent-mint font-bold">{coupon.code}</td>
                  <td className="p-3 text-text-primary">{coupon.discount_type === "percentage" ? "Porcentaje" : "Fijo"}</td>
                  <td className="p-3 text-text-primary font-semibold">
                    {coupon.discount_type === "percentage" ? `${coupon.discount_value}%` : `$${coupon.discount_value}`}
                  </td>
                  <td className="p-3 text-text-secondary">{formatDate(coupon.valid_from)}</td>
                  <td className="p-3 text-text-secondary">{formatDate(coupon.valid_until)}</td>
                  <td className="p-3 text-text-primary">
                    {coupon.used_count}
                    {coupon.usage_limit ? ` / ${coupon.usage_limit}` : ""}
                  </td>
                  <td className="p-3">
                    <StatusBadge active={coupon.active} />
                  </td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button onClick={() => openForm(coupon)} className="p-1 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer">
                        <Edit size={16} className="text-accent-cyan" />
                      </button>
                      <button onClick={() => setDeleteTarget(coupon)} className="p-1 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer">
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
      <Modal isOpen={showForm} onClose={closeForm} title={editingCoupon ? "Editar cupón" : "Nuevo cupón"} size="md">
        <div className="space-y-4">
          <FormField label="Código" name="code" value={form.code} onChange={handleChange} required placeholder="EJ: VERANO20" />
          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Tipo"
              name="discount_type"
              type="select"
              value={form.discount_type}
              onChange={handleChange}
              options={[
                { value: "percentage", label: "Porcentaje (%)" },
                { value: "fixed", label: "Fijo ($)" },
              ]}
            />
            <FormField label="Valor" name="discount_value" type="number" value={form.discount_value} onChange={handleChange} required />
          </div>
          <FormField label="Monto mínimo de orden" name="min_order_amount" type="number" value={form.min_order_amount} onChange={handleChange} />
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Válido desde" name="valid_from" type="date" value={form.valid_from} onChange={handleChange} required />
            <FormField label="Válido hasta" name="valid_until" type="date" value={form.valid_until} onChange={handleChange} />
          </div>
          <FormField label="Límite de uso" name="usage_limit" type="number" value={form.usage_limit ?? ""} onChange={handleChange} placeholder="Sin límite" />
          <div className="flex justify-end gap-3 mt-6">
            <button onClick={closeForm} className="px-4 py-2 rounded-lg bg-bg-secondary text-text-secondary hover:bg-bg-elevated transition-colors text-sm font-semibold cursor-pointer">
              Cancelar
            </button>
            <button onClick={handleSave} disabled={loading} className="px-4 py-2 rounded-lg bg-accent-mint text-bg-primary font-semibold hover:shadow-neon-mint transition-all disabled:opacity-50 text-sm cursor-pointer">
              {loading ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </div>
      </Modal>

      {/* Modal de confirmación de eliminación */}
      <DeleteConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        itemName={deleteTarget?.code ?? ""}
      />
    </div>
  );
}