"use client";

import { useEffect, useState, useCallback } from "react";
import Modal from "@/components/admin/Modal";
import FormField from "@/components/admin/FormField";
import ImageUpload from "@/components/admin/ImageUpload";
import StatusBadge from "@/components/admin/StatusBadge";
import DeleteConfirmModal from "@/components/admin/DeleteConfirmModal";
import SlugField from "@/components/admin/SlugField";
import { Plus, Edit, Trash2, Tag, Search, RefreshCw } from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";

interface Product {
  id: number;
  name_es: string;
  name_en: string;
  slug: string;
  description_es?: string;
  description_en?: string;
  price: number;
  original_price?: number;
  stock: number;
  image_url?: string;
  category_id?: number;
  categories?: { name_es: string };
  active: boolean;
}

interface Category {
  id: number;
  name_es: string;
  name_en: string;
  slug: string;
}

const emptyProduct = {
  name_es: "",
  name_en: "",
  slug: "",
  description_es: "",
  description_en: "",
  price: 0,
  original_price: 0,
  stock: 0,
  image_url: "",
  category_id: "" as string | number | undefined,
};

export default function AdminProductos() {
  const { addToast } = useToast();
  const { theme } = useTheme();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState(emptyProduct);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Modal categoría
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategory, setNewCategory] = useState({ name_es: "", name_en: "", slug: "" });
  const [categoryLoading, setCategoryLoading] = useState(false);

  const fetchProducts = useCallback(async () => {
    const res = await fetch("/api/admin/products");
    if (res.ok) {
      const data = await res.json();
      setProducts(data.filter((p: Product) => p.active));
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    const res = await fetch("/api/admin/categories");
    if (res.ok) {
      const data = await res.json();
      setCategories(data);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [fetchProducts, fetchCategories]);

  const handleSave = async () => {
    setLoading(true);
    const url = "/api/admin/products";
    const method = editingProduct ? "PUT" : "POST";
    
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
      stock: Number(form.stock),
      category_id: form.category_id ? Number(form.category_id) : null,
      image_url: form.image_url || null,
      ...(editingProduct ? { id: editingProduct.id } : {}),
    };

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      await fetchProducts();
      closeForm();
      addToast(editingProduct ? "Producto actualizado con éxito" : "Producto creado con éxito", "success");
    } else {
      const err = await res.json();
      addToast(`Error al guardar producto: ${err.error || "Desconocido"}`, "error");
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
      addToast("Producto desactivado con éxito", "info");
    } else {
      const err = await res.json();
      addToast(`Error al desactivar producto: ${err.error || "Desconocido"}`, "error");
    }
  };

  const openForm = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setForm({
        name_es: product.name_es,
        name_en: product.name_en,
        slug: product.slug,
        description_es: product.description_es || "",
        description_en: product.description_en || "",
        price: product.price,
        original_price: product.original_price || 0,
        stock: product.stock,
        image_url: product.image_url || "",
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageUploaded = (url: string) => {
    setForm((prev) => ({ ...prev, image_url: url }));
  };

  // Crear categoría
  const handleCreateCategory = async () => {
    if (!newCategory.name_es || !newCategory.name_en || !newCategory.slug) return;
    setCategoryLoading(true);
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newCategory),
    });
    if (res.ok) {
      await fetchCategories();
      setShowCategoryModal(false);
      setNewCategory({ name_es: "", name_en: "", slug: "" });
      addToast("Categoría creada con éxito", "success");
    } else {
      const err = await res.json();
      addToast(`Error al crear categoría: ${err.error || "Desconocido"}`, "error");
    }
    setCategoryLoading(false);
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewCategory((prev) => ({ ...prev, [name]: value }));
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
        <div className="flex items-start md:items-center gap-3">
          <div>
            <h1 className="text-2xl font-bold font-mono text-text-primary">Productos</h1>
            <p className="text-text-secondary text-sm">Gestiona el catálogo de productos y sus categorías.</p>
          </div>
          <button
            onClick={fetchProducts}
            className="p-2 mt-1 md:mt-0 rounded-lg hover:bg-bg-secondary transition-colors h-fit cursor-pointer"
            title="Actualizar"
          >
            <RefreshCw size={18} className="text-text-secondary" />
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowCategoryModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-bg-secondary border border-border-subtle text-text-primary font-semibold rounded-xl hover:border-border-neon transition-all cursor-pointer text-sm"
          >
            <Tag size={18} />
            Nueva categoría
          </button>
          <button
            onClick={() => openForm()}
            className="flex items-center gap-2 px-4 py-2 bg-accent-mint text-bg-primary font-semibold rounded-xl hover:shadow-neon-mint transition-all cursor-pointer text-sm"
          >
            <Plus size={18} />
            Nuevo producto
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
          placeholder="Buscar producto por nombre o slug..."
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
                <th className="text-left p-3">Categoría</th>
                <th className="text-left p-3">Precio</th>
                <th className="text-left p-3">Stock</th>
                <th className="text-left p-3">Estado</th>
                <th className="text-left p-3">Acciones</th>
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
                  <tr key={product.id} className="border-b border-border-subtle hover:bg-bg-elevated/50 transition-colors">
                    <td className="p-3">
                      <img
                        src={
                          !product.image_url ||
                          product.image_url === "/images/placeholder-product.png" ||
                          product.image_url === "/images/placeholder-product.svg"
                            ? theme === "dark"
                              ? "/images/placeholder-product-dark.jpg"
                              : "/images/placeholder-product-light.png"
                            : product.image_url
                        }
                        alt={product.name_es}
                        className="w-10 h-10 object-cover rounded-lg border border-border-subtle bg-bg-primary"
                      />
                    </td>
                    <td className="p-3">
                      <div className="font-semibold text-text-primary">{product.name_es}</div>
                      <div className="text-xs text-text-secondary font-mono">{product.slug}</div>
                    </td>
                    <td className="p-3 text-text-secondary font-medium">{product.categories?.name_es || "—"}</td>
                    <td className="p-3 text-text-primary font-bold">${product.price}</td>
                    <td className="p-3 text-text-primary font-semibold">{product.stock} u.</td>
                    <td className="p-3"><StatusBadge active={product.active} /></td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <button onClick={() => openForm(product)} className="p-1.5 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer">
                          <Edit size={16} className="text-accent-cyan" />
                        </button>
                        <button onClick={() => setDeleteTarget(product)} className="p-1.5 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer">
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

      {/* Modal producto */}
      <Modal isOpen={showForm} onClose={closeForm} title={editingProduct ? "Editar producto" : "Nuevo producto"} size="lg">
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
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="Precio" name="price" type="number" value={form.price} onChange={handleChange} required />
            <FormField label="Precio original" name="original_price" type="number" value={form.original_price || ""} onChange={handleChange} placeholder="Opcional" />
            <FormField label="Stock" name="stock" type="number" value={form.stock} onChange={handleChange} required />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Categoría"
              name="category_id"
              type="select"
              value={form.category_id ? String(form.category_id) : ""}
              onChange={handleChange}
              options={[
                { value: "", label: "Sin categoría" },
                ...categories.map((cat) => ({ value: String(cat.id), label: cat.name_es })),
              ]}
            />
            <div className="flex flex-col gap-1.5">
              {/* Alineador */}
            </div>
          </div>
          
          <ImageUpload
            label="Imagen del Producto"
            value={form.image_url || ""}
            onChange={handleImageUploaded}
          />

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

      {/* Modal de confirmación de eliminación */}
      <DeleteConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        itemName={deleteTarget?.name_es ?? ""}
      />

      {/* Modal categoría */}
      <Modal isOpen={showCategoryModal} onClose={() => setShowCategoryModal(false)} title="Nueva categoría" size="sm">
        <div className="space-y-4">
          <FormField label="Nombre (ES)" name="name_es" value={newCategory.name_es} onChange={handleCategoryChange} required placeholder="Ej: Componentes" />
          <FormField label="Nombre (EN)" name="name_en" value={newCategory.name_en} onChange={handleCategoryChange} required placeholder="Ej: Components" />
          <SlugField
            value={newCategory.slug}
            onChange={(newSlug) => setNewCategory((prev) => ({ ...prev, slug: newSlug }))}
            sourceName={newCategory.name_es}
            required
          />
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-border-subtle">
            <button onClick={() => setShowCategoryModal(false)} className="px-4 py-2 rounded-lg bg-bg-secondary text-text-secondary hover:bg-bg-elevated transition-colors text-sm font-semibold cursor-pointer">Cancelar</button>
            <button onClick={handleCreateCategory} disabled={categoryLoading} className="px-4 py-2 rounded-lg bg-accent-mint text-bg-primary font-semibold hover:shadow-neon-mint transition-all disabled:opacity-50 text-sm cursor-pointer">
              {categoryLoading ? "Creando..." : "Crear"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}