"use client";

import { useEffect, useState, useCallback } from "react";
import { useTranslations } from "next-intl";
import Modal from "@/components/admin/Modal";
import FormField from "@/components/admin/FormField";
import ImageUpload from "@/components/admin/ImageUpload";
import StatusBadge from "@/components/admin/StatusBadge";
import DeleteConfirmModal from "@/components/admin/DeleteConfirmModal";
import SlugField from "@/components/admin/SlugField";
import { Plus, Edit, Trash2, Search, RefreshCw } from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";
import BundleExportCard from "@/components/admin/BundleExportCard";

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
  category_ids?: number[];
  bundle_categories?: Array<{ category_id: number; categories: { name_es: string; name_en: string } }>;
  tag_label_1_es?: string;
  tag_label_1_en?: string;
  tag_label_2_es?: string;
  tag_label_2_en?: string;
  tag_label_3_es?: string;
  tag_label_3_en?: string;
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
  category_ids: [] as number[],
  tag_label_1_es: "",
  tag_label_1_en: "",
  tag_label_2_es: "",
  tag_label_2_en: "",
  tag_label_3_es: "",
  tag_label_3_en: "",
};

export default function AdminPaquetes() {
  const t = useTranslations("admin.bundles");
  const { addToast } = useToast();
  const { theme } = useTheme();
  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingBundle, setEditingBundle] = useState<Bundle | null>(null);
  const [form, setForm] = useState(emptyBundle);
  const [deleteTarget, setDeleteTarget] = useState<Bundle | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchCategories = useCallback(async () => {
    const res = await fetch("/api/admin/categories");
    if (res.ok) {
      const data = await res.json();
      setCategories(data);
    }
  }, []);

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
    fetchCategories();
  }, [fetchBundles, fetchProducts, fetchCategories]);

  const handleSave = async () => {
    if (!form.name_es || !form.name_en) {
      addToast(t("nameRequired"), "error");
      return;
    }
    if (form.items.length === 0) {
      addToast(t("productsRequired"), "error");
      return;
    }

    setLoading(true);
    const url = "/api/admin/bundles";
    const method = editingBundle ? "PUT" : "POST";

    let slug = form.slug;
    if (!slug && form.name_es) {
      slug = form.name_es.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
    }

    const payload = {
      ...form,
      slug,
      price: Number(form.price),
      original_price: form.original_price ? Number(form.original_price) : undefined,
      image_url: form.image_url || null,
      category_ids: form.category_ids,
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
      addToast(editingBundle ? t("updated") : t("created"), "success");
    } else {
      const err = await res.json();
      addToast(`${t("saveError")}: ${err.error || t("unknown")}`, "error");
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
      addToast(t("deactivated"), "info");
    } else {
      const err = await res.json();
      addToast(`${t("deleteError")}: ${err.error || t("unknown")}`, "error");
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
        items: bundle.items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
        category_ids: bundle.bundle_categories?.map((bc) => bc.category_id) ?? [],
        tag_label_1_es: bundle.tag_label_1_es || "",
        tag_label_1_en: bundle.tag_label_1_en || "",
        tag_label_2_es: bundle.tag_label_2_es || "",
        tag_label_2_en: bundle.tag_label_2_en || "",
        tag_label_3_es: bundle.tag_label_3_es || "",
        tag_label_3_en: bundle.tag_label_3_en || "",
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
      addToast(t("noProductsAvailable"), "error");
      return;
    }
    setForm((prev) => ({ ...prev, items: [...prev.items, { product_id: products[0].id, quantity: 1 }] }));
  };

  const removeItem = (index: number) => {
    setForm((prev) => ({ ...prev, items: prev.items.filter((_, i) => i !== index) }));
  };

  const updateItem = (index: number, field: string, value: any) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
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
            <h1 className="text-2xl font-bold font-mono text-text-primary">{t("title")}</h1>
            <p className="text-text-secondary text-sm">{t("subtitle")}</p>
          </div>
          <button
            onClick={() => { fetchBundles(); fetchProducts(); fetchCategories(); }}
            className="p-2 mt-1 md:mt-0 rounded-lg hover:bg-bg-secondary transition-colors h-fit cursor-pointer"
            title={t("refresh")}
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
            {t("newBundle")}
          </button>
        </div>
      </div>

      <div className="relative">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-text-secondary">
          <Search size={18} />
        </span>
        <input
          type="text"
          placeholder={t("search")}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-bg-secondary border border-border-subtle rounded-xl text-text-primary text-sm focus:border-accent-mint focus:outline-none transition-all placeholder:text-text-secondary/50"
        />
      </div>

      <div className="bg-bg-secondary rounded-xl border border-border-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-text-secondary text-xs uppercase tracking-wider">
                <th className="text-left p-3">{t("image")}</th>
                <th className="text-left p-3">{t("name")}</th>
                <th className="text-left p-3 hidden sm:table-cell">{t("productsIncluded")}</th>
                <th className="text-left p-3">{t("price")}</th>
                <th className="text-left p-3">{t("status")}</th>
                <th className="text-left p-3">{t("actions")}</th>
              </tr>
            </thead>
            <tbody>
              {filteredBundles.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-text-secondary">
                    {t("noResults")}
                  </td>
                </tr>
              ) : (
                filteredBundles.map((bundle) => (
                  <tr key={bundle.id} className="border-b border-border-subtle hover:bg-bg-elevated/50 transition-colors">
                    <td className="p-3">
                      <img
                        src={
                          !bundle.image_url || bundle.image_url === "/images/placeholder-product.webp" || bundle.image_url === "/images/placeholder-product.webp"
                            ? theme === "dark" ? "/images/placeholder-product-dark.webp" : "/images/placeholder-product-light.webp"
                            : bundle.image_url
                        }
                        alt={bundle.name_es}
                        className="w-10 h-10 object-cover rounded-lg border border-border-subtle bg-bg-primary"
                      />
                    </td>
                    <td className="p-3">
                      <div className="font-semibold text-text-primary">{bundle.name_es}</div>
                      <div className="text-xs text-text-secondary font-mono mb-1">{bundle.slug}</div>
                      <div className="flex flex-wrap gap-1">
                        {bundle.bundle_categories?.map((bc) => (
                          <span key={bc.category_id} className="px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider bg-bg-primary border border-border-subtle rounded-md text-text-secondary">
                            {bc.categories?.name_es}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-3 text-text-secondary hidden sm:table-cell">
                      <ul className="list-disc pl-4 space-y-0.5 text-xs">
                        {bundle.items?.map((item, idx) => (
                          <li key={idx}>
                            {item.quantity}x {item.products?.name_es || `Producto #${item.product_id}`}
                          </li>
                        )) || <li>0 productos</li>}
                      </ul>
                    </td>
                    <td className="p-3 text-text-primary font-bold">${bundle.price}</td>
                    <td className="p-3"><StatusBadge active={bundle.active} /></td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <button onClick={() => openForm(bundle)} className="p-1.5 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer">
                          <Edit size={16} className="text-accent-cyan" />
                        </button>
                        <BundleExportCard bundle={bundle} />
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

      <Modal isOpen={showForm} onClose={closeForm} title={editingBundle ? t("editTitle") : t("newTitle")} size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label={t("nameEs")} name="name_es" value={form.name_es} onChange={handleChange} required placeholder={t("placeholderNameEs")} />
            <FormField label={t("nameEn")} name="name_en" value={form.name_en} onChange={handleChange} required placeholder={t("placeholderNameEn")} />
          </div>
          <SlugField value={form.slug} onChange={(newSlug) => setForm((prev) => ({ ...prev, slug: newSlug }))} sourceName={form.name_es} required />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label={t("priceField")} name="price" type="number" value={form.price} onChange={handleChange} required />
            <FormField label={t("originalPrice")} name="original_price" type="number" value={form.original_price || ""} onChange={handleChange} placeholder={t("placeholderPrice")} />
          </div>
          
          {/* Categorías del Paquete (Multi-selección premium) */}
          <div className="space-y-2">
            <label className="text-xs font-extrabold text-text-secondary uppercase tracking-wider">
              {t("categoryField") || "Categorías del Paquete"}
            </label>
            <div className="flex flex-wrap gap-2 p-3 bg-bg-secondary border border-border-subtle rounded-xl min-h-[50px] items-center">
              {categories.map((cat) => {
                const isSelected = form.category_ids.includes(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setForm((prev) => {
                        const ids = prev.category_ids.includes(cat.id)
                          ? prev.category_ids.filter((id) => id !== cat.id)
                          : [...prev.category_ids, cat.id];
                        return { ...prev, category_ids: ids };
                      });
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer select-none flex items-center gap-1 ${
                      isSelected
                        ? "bg-accent-mint/15 border-accent-mint text-accent-mint shadow-neon-mint/20"
                        : "bg-bg-primary border-border-subtle text-text-secondary hover:text-text-primary hover:border-border-neon"
                    }`}
                  >
                    {cat.name_es}
                  </button>
                );
              })}
              {categories.length === 0 && (
                <span className="text-xs text-text-secondary/40 font-mono">{t("categoriesLoading")}</span>
              )}
            </div>
          </div>

          <ImageUpload label={t("imageField")} value={form.image_url || ""} onChange={handleImageUploaded} />
          <div className="border border-border-subtle/50 p-4 rounded-xl space-y-3 bg-bg-primary/20">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-text-secondary uppercase tracking-wider">{t("includedProductsLabel")}</label>
              <button type="button" onClick={addItem} className="text-xs text-accent-mint hover:underline font-bold uppercase tracking-wider cursor-pointer">
                {t("addProduct")}
              </button>
            </div>
            {form.items.length === 0 ? (
              <p className="text-xs text-text-secondary/70 italic text-center py-2">{t("noProductsAdded")}</p>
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
                        <option key={p.id} value={p.id}>{p.name_es} (${p.price})</option>
                      ))}
                    </select>
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] uppercase font-bold text-text-secondary">{t("quantity")}</span>
                      <input
                        type="number" min="1" value={item.quantity}
                        onChange={(e) => updateItem(index, "quantity", Number(e.target.value))}
                        className="w-16 bg-bg-primary border border-border-subtle rounded-lg px-2 py-1.5 text-xs text-text-primary text-center focus:outline-none focus:border-accent-mint/50 font-mono"
                      />
                    </div>
                    <button type="button" onClick={() => removeItem(index)} className="p-1 text-error hover:bg-error/10 rounded-lg transition-colors cursor-pointer" title={t("removeProduct")}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          {/* Tags Inferiores de Detalles (Paquetes) */}
          <div className="border border-border-subtle rounded-xl p-4 bg-bg-primary/30 space-y-4">
            <h3 className="text-sm font-bold text-text-primary uppercase tracking-wider">
              {t("tagSectionTitle")}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label={t("tag1Es")} name="tag_label_1_es" value={form.tag_label_1_es} onChange={handleChange} placeholder={t("tag1PlaceholderEs")} />
              <FormField label={t("tag1En")} name="tag_label_1_en" value={form.tag_label_1_en} onChange={handleChange} placeholder={t("tag1PlaceholderEn")} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label={t("tag2Es")} name="tag_label_2_es" value={form.tag_label_2_es} onChange={handleChange} placeholder={t("tag2PlaceholderEs")} />
              <FormField label={t("tag2En")} name="tag_label_2_en" value={form.tag_label_2_en} onChange={handleChange} placeholder={t("tag2PlaceholderEn")} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label={t("tag3Es")} name="tag_label_3_es" value={form.tag_label_3_es} onChange={handleChange} placeholder={t("tag3PlaceholderEs")} />
              <FormField label={t("tag3En")} name="tag_label_3_en" value={form.tag_label_3_en} onChange={handleChange} placeholder={t("tag3PlaceholderEn")} />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label={t("descriptionEs")} name="description_es" value={form.description_es || ""} onChange={handleChange} type="textarea" placeholder={t("placeholderDescriptionEs")} />
            <FormField label={t("descriptionEn")} name="description_en" value={form.description_en || ""} onChange={handleChange} type="textarea" placeholder={t("placeholderDescriptionEn")} />
          </div>
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-border-subtle">
            <button onClick={closeForm} className="px-4 py-2 rounded-lg bg-bg-secondary text-text-secondary hover:bg-bg-elevated transition-colors text-sm font-semibold cursor-pointer">{t("cancel")}</button>
            <button onClick={handleSave} disabled={loading} className="px-4 py-2 rounded-lg bg-accent-mint text-bg-primary font-semibold hover:shadow-neon-mint transition-all disabled:opacity-50 text-sm cursor-pointer">
              {loading ? t("saving") : t("save")}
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