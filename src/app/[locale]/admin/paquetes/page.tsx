"use client";

import { useEffect, useState, useCallback } from "react";
import Modal from "@/components/admin/Modal";
import FormField from "@/components/admin/FormField";
import ImageUpload from "@/components/admin/ImageUpload";
import StatusBadge from "@/components/admin/StatusBadge";
import DeleteConfirmModal from "@/components/admin/DeleteConfirmModal";
import SlugField from "@/components/admin/SlugField";
import { Plus, Edit, Trash2, Search, RefreshCw } from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";

interface BundleItem {
  product_id: number;
  quantity: number;
  products?: { name_es: string; price: number; image_url?: string };
}

interface Bundle {
  id: number;
  name_es: string;
  name_en: string;
  slug: string;
  description_es?: string;
  description_en?: string;
  price: number;
  original_price?: number;
  image_url?: string;
  active: boolean;
  items: BundleItem[];
}

const emptyBundle = {
  name_es: "",
  name_en: "",
  slug: "",
  description_es: "",
  description_en: "",
  price: 0,
  original_price: 0,
  image_url: "",
  items: [] as BundleItem[],
};

export default function AdminPaquetes() {
  const { addToast } = useToast();
  const { theme } = useTheme();
  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingBundle, setEditingBundle] = useState<Bundle | null>(null);
  const [form, setForm] = useState(emptyBundle);
  const [deleteTarget, setDeleteTarget] = useState<Bundle | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchBundles = useCallback(async () => {
    const res = await fetch("/api/admin/bundles");
    if (res.ok) {
      const data = await res.json();
      setBundles(data.filter((b: Bundle) => b.active));
    }
  }, []);

  const fetchProducts = useCallback(async () => {
    const res = await fetch("/api/admin/products");
    if (res.ok) {
      const data = await res.json();
      setProducts(data.filter((p: any) => p.active));
    }
  }, []);

  useEffect(() => {
    fetchBundles();
    fetchProducts();
  }, [fetchBundles, fetchProducts]);

  const handleSave = async () => {
    if (!form.name_es || !form.name_en) {
      addToast("El nombre del paquete es requerido", "error");
      return;
    }
    if (form.items.length === 0) {
      addToast("Debes incluir al menos un producto en el paquete", "error");
      return;
    }

    setLoading(true);
    const url = "/api/admin/bundles";
    const method = editingBundle ? "PUT" : "POST";

    // Auto-generate slug if empty
    let slug = form.slug;
    if (!slug && form.name_es) {
      slug = form.name_es
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
    }

    const payload = {
      ...form,
      slug,
      price: Number(form.price),
      original_price: form.original_price ? Number(form.original_price) : undefined,
      image_url: form.image_url || null,
      ...(editingBundle ? { id: editingBundle.id } : {}),
    };

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      await fetchBundles();
      closeForm();
      addToast(editingBundle ? "Paquete actualizado con éxito" : "Paquete creado con éxito", "success");
    } else {
      const err = await res.json();
      addToast(`Error al guardar paquete: ${err.error || "Desconocido"}`, "error");
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch("/api/admin/bundles", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: deleteTarget.id }),
    });
    if (res.ok) {
      await fetchBundles();
      setDeleteTarget(null);
      addToast("Paquete desactivado con éxito", "info");
    } else {
      const err = await res.json();
      addToast(`Error al desactivar paquete: ${err.error || "Desconocido"}`, "error");
    }
  };

  const openForm = (bundle?: Bundle) => {
    if (bundle) {
      setEditingBundle(bundle);
      setForm({
        name_es: bundle.name_es,
        name_en: bundle.name_en,
        slug: bundle.slug,
        description_es: bundle.description_es || "",
        description_en: bundle.description_en || "",
        price: bundle.price,
        original_price: bundle.original_price || 0,
        image_url: bundle.image_url || "",
        items: bundle.items.map((i) => ({
          product_id: i.product_id,
          quantity: i.quantity,
        })),
      });
    } else {
      setEditingBundle(null);
      setForm(emptyBundle);
    }
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingBundle(null);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageUploaded = (url: string) => {
    setForm((prev) => ({ ...prev, image_url: url }));
  };

  const addItem = () => {
    if (products.length === 0) {
      addToast("No hay productos disponibles para agregar", "error");
      return;
    }
    setForm((prev) => ({
      ...prev,
      items: [...prev.items, { product_id: products[0].id, quantity: 1 }],
    }));
  };

  const removeItem = (index: number) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const updateItem = (index: number, field: string, value: any) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const filteredBundles = bundles.filter(
    (bundle) =>
      bundle.name_es.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bundle.name_en.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bundle.slug.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-start md:items-center gap-3">
          <div>
            <h1 className="text-2xl font-bold font-mono text-text-primary">Paquetes</h1>
            <p className="text-text-secondary text-sm">Gestiona ofertas combinadas de productos.</p>
          </div>
          <button
            onClick={() => { fetchBundles(); fetchProducts(); }}
            className="p-2 mt-1 md:mt-0 rounded-lg hover:bg-bg-secondary transition-colors h-fit cursor-pointer"
            title="Actualizar"
          >
            <RefreshCw size={18} className="text-text-secondary" />
          </button>
        </div>
        <div>
          <button
            onClick={() => openForm()}
            className="flex items-center gap-2 px-4 py-2 bg-accent-mint text-bg-primary font-semibold rounded-xl hover:shadow-neon-mint transition-all cursor-pointer text-sm"
          >
            <Plus size={18} />
            Nuevo paquete
          </button>
        </div>
      </div>

      {/* Barra de búsqueda */}
      <div className="relative">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-text-secondary">
          <Search size={18} />
        </span>
        <input
          type="text"
          placeholder="Buscar paquete por nombre o slug..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-bg-secondary border border-border-subtle rounded-xl text-text-primary text-sm focus:border-accent-mint focus:outline-none transition-all placeholder:text-text-secondary/50"
        />
      </div>

      {/* Tabla */}
      <div className="bg-bg-secondary rounded-xl border border-border-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-text-secondary text-xs uppercase tracking-wider">
                <th className="text-left p-3">Imagen</th>
                <th className="text-left p-3">Nombre</th>
                <th className="text-left p-3">Productos Incluidos</th>
                <th className="text-left p-3">Precio</th>
                <th className="text-left p-3">Estado</th>
                <th className="text-left p-3">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredBundles.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-text-secondary">
                    No se encontraron paquetes.
                  </td>
                </tr>
              ) : (
                filteredBundles.map((bundle) => (
                  <tr key={bundle.id} className="border-b border-border-subtle hover:bg-bg-elevated/50 transition-colors">
                    <td className="p-3">
                      <img
                        src={
                          !bundle.image_url ||
                          bundle.image_url === "/images/placeholder-product.png" ||
                          bundle.image_url === "/images/placeholder-product.svg"
                            ? theme === "dark"
                              ? "/images/placeholder-product-dark.jpg"
                              : "/images/placeholder-product-light.png"
                            : bundle.image_url
                        }
                        alt={bundle.name_es}
                        className="w-10 h-10 object-cover rounded-lg border border-border-subtle bg-bg-primary"
                      />
                    </td>
                    <td className="p-3">
                      <div className="font-semibold text-text-primary">{bundle.name_es}</div>
                      <div className="text-xs text-text-secondary font-mono">{bundle.slug}</div>
                    </td>
                    <td className="p-3 text-text-secondary">
                      <ul className="list-disc pl-4 space-y-0.5 text-xs">
                        {bundle.items?.map((item, idx) => (
                          <li key={idx}>
                            {item.quantity}x {item.products?.name_es || `Producto #${item.product_id}`}
                          </li>
                        )) || <li>0 productos</li>}
                      </ul>
                    </td>
                    <td className="p-3 text-text-primary font-bold">${bundle.price}</td>
                    <td className="p-3">
                      <StatusBadge active={bundle.active} />
                    </td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <button onClick={() => openForm(bundle)} className="p-1.5 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer">
                          <Edit size={16} className="text-accent-cyan" />
                        </button>
                        <button onClick={() => setDeleteTarget(bundle)} className="p-1.5 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer">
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

      {/* Modal formulario */}
      <Modal isOpen={showForm} onClose={closeForm} title={editingBundle ? "Editar paquete" : "Nuevo paquete"} size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Nombre (ES)" name="name_es" value={form.name_es} onChange={handleChange} required placeholder="Nombre en español" />
            <FormField label="Nombre (EN)" name="name_en" value={form.name_en} onChange={handleChange} required placeholder="Nombre en inglés" />
          </div>
          <SlugField
            value={form.slug}
            onChange={(newSlug) => setForm((prev) => ({ ...prev, slug: newSlug }))}
            sourceName={form.name_es}
            required
          />
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Precio del paquete" name="price" type="number" value={form.price} onChange={handleChange} required />
            <FormField label="Precio original" name="original_price" type="number" value={form.original_price || ""} onChange={handleChange} placeholder="Opcional (Suma individual)" />
          </div>

          <ImageUpload
            label="Imagen del Paquete"
            value={form.image_url || ""}
            onChange={handleImageUploaded}
          />

          {/* Lista de productos incluidos */}
          <div className="border border-border-subtle/50 p-4 rounded-xl space-y-3 bg-bg-primary/20">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-text-secondary uppercase tracking-wider">Productos Incluidos</label>
              <button
                type="button"
                onClick={addItem}
                className="text-xs text-accent-mint hover:underline font-bold uppercase tracking-wider cursor-pointer"
              >
                + Agregar producto
              </button>
            </div>
            {form.items.length === 0 ? (
              <p className="text-xs text-text-secondary/70 italic text-center py-2">Agrega al menos un producto a este paquete.</p>
            ) : (
              <div className="space-y-2">
                {form.items.map((item, index) => (
                  <div key={index} className="flex items-center gap-3 p-2.5 bg-bg-secondary/40 border border-border-subtle rounded-xl">
                    <select
                      value={item.product_id}
                      onChange={(e) => updateItem(index, "product_id", Number(e.target.value))}
                      className="flex-1 bg-bg-primary border border-border-subtle rounded-lg px-3 py-1.5 text-xs text-text-primary focus:outline-none focus:border-accent-mint/50"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name_es} (${p.price})
                        </option>
                      ))}
                    </select>
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] uppercase font-bold text-text-secondary">Cant:</span>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, "quantity", Number(e.target.value))}
                        className="w-16 bg-bg-primary border border-border-subtle rounded-lg px-2 py-1.5 text-xs text-text-primary text-center focus:outline-none focus:border-accent-mint/50 font-mono"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      className="p-1 text-error hover:bg-error/10 rounded-lg transition-colors cursor-pointer"
                      title="Eliminar producto"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Descripción (ES)" name="description_es" value={form.description_es || ""} onChange={handleChange} type="textarea" placeholder="Descripción detallada en español" />
            <FormField label="Descripción (EN)" name="description_en" value={form.description_en || ""} onChange={handleChange} type="textarea" placeholder="Detailed description in English" />
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-border-subtle">
            <button onClick={closeForm} className="px-4 py-2 rounded-lg bg-bg-secondary text-text-secondary hover:bg-bg-elevated transition-colors text-sm font-semibold cursor-pointer">Cancelar</button>
            <button onClick={handleSave} disabled={loading} className="px-4 py-2 rounded-lg bg-accent-mint text-bg-primary font-semibold hover:shadow-neon-mint transition-all disabled:opacity-50 text-sm cursor-pointer">
              {loading ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </div>
      </Modal>

      <DeleteConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        itemName={deleteTarget?.name_es ?? ""}
      />
    </div>
  );
}
