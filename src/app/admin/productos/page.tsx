"use client";

import { useEffect, useState, useCallback } from "react";
import Modal from "@/components/admin/Modal";
import FormField from "@/components/admin/FormField";
import StatusBadge from "@/components/admin/StatusBadge";
import ImageUpload from "@/components/admin/ImageUpload";
import DeleteConfirmModal from "@/components/admin/DeleteConfirmModal";
import { Plus, Edit, Trash2, Search, Package } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface Product {
  id: number;
  slug: string;
  name_es: string;
  name_en: string;
  description_es: string;
  description_en: string;
  price: number;
  original_price: number;
  stock: number;
  image_url: string | null;
  category_id: number | null;
  active: boolean;
  created_at: string;
  categories?: {
    name_es: string;
  } | null;
}

interface Category {
  id: number;
  name_es: string;
}

const emptyProduct = {
  name_es: "",
  name_en: "",
  description_es: "",
  description_en: "",
  price: 0,
  original_price: 0,
  stock: 0,
  image_url: "",
  category_id: "" as string | number,
};

export default function AdminProductos() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState(emptyProduct);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);

  const supabase = createClient();

  const fetchProducts = useCallback(async () => {
    const res = await fetch("/api/admin/products");
    if (res.ok) {
      const data = await res.json();
      // Filter out products that are not active (soft-deleted)
      setProducts(data.filter((p: Product) => p.active));
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    const { data, error } = await supabase.from("categories").select("id, name_es");
    if (!error && data) {
      setCategories(data);
    }
  }, [supabase]);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [fetchProducts, fetchCategories]);

  const handleSave = async () => {
    if (!form.name_es || !form.name_en) {
      alert("Por favor completa los nombres del producto.");
      return;
    }

    setLoading(true);
    const url = "/api/admin/products";
    const method = editingProduct ? "PUT" : "POST";

    // Auto-generate slug from name_es
    const slug = form.name_es
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");

    const payload = {
      ...form,
      slug,
      price: Number(form.price),
      original_price: Number(form.original_price || form.price),
      stock: Number(form.stock),
      category_id: form.category_id ? Number(form.category_id) : null,
      image_url: form.image_url || null,
      ...(editingProduct ? { id: editingProduct.id } : { active: true }),
    };

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      await fetchProducts();
      closeForm();
    } else {
      const err = await res.json();
      alert(`Error al guardar: ${err.error || "Desconocido"}`);
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch("/api/admin/products", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: deleteTarget.id }),
    });

    if (res.ok) {
      await fetchProducts();
      setDeleteTarget(null);
    } else {
      const err = await res.json();
      alert(`Error al eliminar: ${err.error || "Desconocido"}`);
    }
  };

  const openForm = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setForm({
        name_es: product.name_es,
        name_en: product.name_en,
        description_es: product.description_es,
        description_en: product.description_en,
        price: product.price,
        original_price: product.original_price,
        stock: product.stock,
        image_url: product.image_url ?? "",
        category_id: product.category_id ?? "",
      });
    } else {
      setEditingProduct(null);
      setForm(emptyProduct);
    }
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingProduct(null);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageUrlChange = (url: string) => {
    setForm((prev) => ({ ...prev, image_url: url }));
  };

  const filteredProducts = products.filter(
    (product) =>
      product.name_es.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.name_en.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.slug.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-mono text-text-primary">Productos</h1>
          <p className="text-text-secondary text-sm">Gestiona el inventario de la tienda.</p>
        </div>
        <button
          onClick={() => openForm()}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-accent-mint text-bg-primary font-semibold rounded-xl hover:shadow-neon-mint transition-all cursor-pointer"
        >
          <Plus size={18} />
          Nuevo producto
        </button>
      </div>

      {/* Barra de búsqueda */}
      <div className="relative">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-text-secondary">
          <Search size={18} />
        </span>
        <input
          type="text"
          placeholder="Buscar producto por nombre o slug..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-bg-secondary border border-border-subtle rounded-xl text-text-primary text-sm focus:border-accent-mint focus:outline-none transition-all placeholder:text-text-secondary/50"
        />
      </div>

      {/* Tabla de productos */}
      <div className="bg-bg-secondary rounded-xl border border-border-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-text-secondary text-xs uppercase tracking-wider">
                <th className="text-left p-4">Imagen</th>
                <th className="text-left p-4">Nombre (ES)</th>
                <th className="text-left p-4">Categoría</th>
                <th className="text-left p-4">Precio</th>
                <th className="text-left p-4">Stock</th>
                <th className="text-left p-4">Estado</th>
                <th className="text-left p-4">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-text-secondary">
                    No se encontraron productos.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="border-b border-border-subtle hover:bg-bg-elevated/40 transition-colors"
                  >
                    <td className="p-4">
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.name_es}
                          className="w-12 h-12 object-cover rounded-lg border border-border-subtle bg-bg-primary"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg border border-border-subtle bg-bg-primary flex items-center justify-center text-text-secondary">
                          <Package size={20} />
                        </div>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="font-semibold text-text-primary">{product.name_es}</div>
                      <div className="text-xs text-text-secondary font-mono">{product.slug}</div>
                    </td>
                    <td className="p-4 text-text-primary font-medium">
                      {product.categories?.name_es ?? product.category_id ?? "Sin categoría"}
                    </td>
                    <td className="p-4">
                      <div className="text-text-primary font-bold">${product.price}</div>
                      {product.original_price > product.price && (
                        <div className="text-xs text-text-secondary line-through">
                          ${product.original_price}
                        </div>
                      )}
                    </td>
                    <td className="p-4">
                      <span
                        className={`font-semibold ${
                          product.stock <= 5 ? "text-error" : "text-text-primary"
                        }`}
                      >
                        {product.stock} u.
                      </span>
                    </td>
                    <td className="p-4">
                      <StatusBadge active={product.active} />
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openForm(product)}
                          className="p-1.5 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer"
                          title="Editar"
                        >
                          <Edit size={16} className="text-accent-cyan" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(product)}
                          className="p-1.5 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer"
                          title="Eliminar"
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
      </div>

      {/* Modal formulario */}
      <Modal
        isOpen={showForm}
        onClose={closeForm}
        title={editingProduct ? "Editar Producto" : "Nuevo Producto"}
        size="lg"
      >
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Nombre (Español)"
              name="name_es"
              value={form.name_es}
              onChange={handleChange}
              required
              placeholder="Ej: Cargador Rápido 65W"
            />
            <FormField
              label="Nombre (Inglés)"
              name="name_en"
              value={form.name_en}
              onChange={handleChange}
              required
              placeholder="Ej: Fast Charger 65W"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Descripción (Español)"
              name="description_es"
              type="textarea"
              value={form.description_es}
              onChange={handleChange}
              required
              placeholder="Descripción del producto..."
            />
            <FormField
              label="Descripción (Inglés)"
              name="description_en"
              type="textarea"
              value={form.description_en}
              onChange={handleChange}
              required
              placeholder="Product description..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField
              label="Precio"
              name="price"
              type="number"
              value={form.price}
              onChange={handleChange}
              required
            />
            <FormField
              label="Precio Original"
              name="original_price"
              type="number"
              value={form.original_price}
              onChange={handleChange}
              required
            />
            <FormField
              label="Stock"
              name="stock"
              type="number"
              value={form.stock}
              onChange={handleChange}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Categoría"
              name="category_id"
              type="select"
              value={form.category_id}
              onChange={handleChange}
              options={[
                { value: "", label: "Sin categoría" },
                ...categories.map((c) => ({ value: String(c.id), label: c.name_es })),
              ]}
            />
            <div className="flex flex-col gap-1.5">
              {/* Espacio para la alineación */}
            </div>
          </div>

          <ImageUpload
            label="Imagen del Producto"
            value={form.image_url}
            onChange={handleImageUrlChange}
          />

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-border-subtle">
            <button
              onClick={closeForm}
              className="px-4 py-2 rounded-lg bg-bg-secondary text-text-secondary hover:bg-bg-elevated transition-colors text-sm font-semibold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              disabled={loading}
              className="px-4 py-2 rounded-lg bg-accent-mint text-bg-primary font-semibold hover:shadow-neon-mint transition-all disabled:opacity-50 text-sm cursor-pointer"
            >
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
        itemName={deleteTarget?.name_es ?? ""}
      />
    </div>
  );
}