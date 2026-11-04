"use client";

import { useEffect, useState, useCallback } from "react";
import { useTranslations } from "next-intl";
import Modal from "@/components/admin/Modal";
import FormField from "@/components/admin/FormField";
import MultiImageUpload from "@/components/admin/MultiImageUpload";
import StatusBadge from "@/components/admin/StatusBadge";
import DeleteConfirmModal from "@/components/admin/DeleteConfirmModal";
import SlugField from "@/components/admin/SlugField";
import { Plus, Edit, Trash2, Tag, Search, RefreshCw, CreditCard } from "lucide-react";
import ProductExportCard from "@/components/admin/ProductExportCard";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";
import { formatPrice } from "@/lib/formatPrice";

interface Variation {
  id: string;
  name_es: string;
  name_en: string;
  price_modifier: number;
}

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
  images?: string[];
  category_id?: number;
  categories?: { name_es: string; name_en: string } | null;
  product_categories?: Array<{ category_id: number; categories: { name_es: string; name_en: string } }>;
  active: boolean;
  has_variations: boolean;
  variations: Variation[];
  tag_shipping_es?: string;
  tag_shipping_en?: string;
  tag_warranty_es?: string;
  tag_warranty_en?: string;
  tag_return_es?: string;
  tag_return_en?: string;
  item_type?: string;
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
  stock: 1,
  image_url: "",
  images: [] as string[],
  category_ids: [] as number[],
  has_variations: false,
  variations: [] as Variation[],
  tag_shipping_es: "",
  tag_shipping_en: "",
  tag_warranty_es: "",
  tag_warranty_en: "",
  tag_return_es: "",
  tag_return_en: "",
};

export default function AdminProductosLocales() {
  const t = useTranslations("admin.products");
  const tl = useTranslations("admin.localProducts");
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

  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategory, setNewCategory] = useState({ name_es: "", name_en: "", slug: "" });
  const [categoryLoading, setCategoryLoading] = useState(false);

  const fetchProducts = useCallback(async () => {
    const res = await fetch("/api/admin/products?type=product");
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

    let slug = form.slug;
    if (!slug && form.name_es) {
      slug = form.name_es.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
    }

    const cleanedImages = (form.images || []).filter(Boolean);
    const primaryImage = cleanedImages[0] || form.image_url || null;

    const payload = {
      ...form,
      slug,
      item_type: "product",
      price: Number(form.price),
      original_price: form.original_price ? Number(form.original_price) : undefined,
      stock: Number(form.stock),
      category_ids: form.category_ids,
      image_url: primaryImage,
      images: cleanedImages,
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
      addToast(editingProduct ? t("updated") : t("created"), "success");
    } else {
      const err = await res.json();
      addToast(`${t("saveError")}: ${err.error || t("unknown")}`, "error");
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
      addToast(t("deactivated"), "info");
    } else {
      const err = await res.json();
      addToast(`${t("deleteError")}: ${err.error || t("unknown")}`, "error");
    }
  };

  const openForm = (product?: Product) => {
    if (product) {
      const existingImages = Array.isArray(product.images) && product.images.length > 0
        ? product.images.filter(Boolean)
        : product.image_url
        ? [product.image_url]
        : [];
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
        image_url: existingImages[0] || product.image_url || "",
        images: existingImages,
        category_ids: product.product_categories?.map((pc) => pc.category_id) ?? (product.category_id ? [product.category_id] : []),
        has_variations: product.has_variations ?? false,
        variations: product.variations ?? [],
        tag_shipping_es: product.tag_shipping_es || "",
        tag_shipping_en: product.tag_shipping_en || "",
        tag_warranty_es: product.tag_warranty_es || "",
        tag_warranty_en: product.tag_warranty_en || "",
        tag_return_es: product.tag_return_es || "",
        tag_return_en: product.tag_return_en || "",
      });
    } else {
      setEditingProduct(null);
      setForm(emptyProduct);
    }
    setShowForm(true);
  };

  const addVariationItem = () => {
    const newVar: Variation = {
      id: Math.random().toString(36).slice(2, 11),
      name_es: "",
      name_en: "",
      price_modifier: 0,
    };
    setForm((prev) => ({
      ...prev,
      variations: [...(prev.variations || []), newVar],
    }));
  };

  const removeVariationItem = (id: string) => {
    setForm((prev) => ({
      ...prev,
      variations: (prev.variations || []).filter((v) => v.id !== id),
    }));
  };

  const updateVariationItem = (id: string, field: keyof Variation, value: any) => {
    setForm((prev) => ({
      ...prev,
      variations: (prev.variations || []).map((v) =>
        v.id === id ? { ...v, [field]: value } : v
      ),
    }));
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingProduct(null);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImagesChanged = (newImages: string[]) => {
    setForm((prev) => ({
      ...prev,
      images: newImages,
      image_url: newImages[0] || "",
    }));
  };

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
      addToast(t("categoryCreated"), "success");
    } else {
      const err = await res.json();
      addToast(`${t("categoryError")}: ${err.error || t("unknown")}`, "error");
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
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold font-mono text-text-primary">{tl("title")}</h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-accent-mint/15 text-accent-mint border border-accent-mint/30">
                <CreditCard size={12} />
                {tl("localPaymentBadge")}
              </span>
            </div>
            <p className="text-text-secondary text-sm">{tl("subtitle")}</p>
          </div>
          <button onClick={fetchProducts} className="p-2 mt-1 md:mt-0 rounded-lg hover:bg-bg-secondary transition-colors h-fit cursor-pointer" title={t("refresh")}>
            <RefreshCw size={18} className="text-text-secondary" />
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setShowCategoryModal(true)} className="flex items-center gap-2 px-4 py-2 bg-bg-secondary border border-border-subtle text-text-primary font-semibold rounded-xl hover:border-border-neon transition-all cursor-pointer text-sm">
            <Tag size={18} />
            {t("newCategory")}
          </button>
          <button onClick={() => openForm()} className="flex items-center gap-2 px-4 py-2 bg-accent-mint text-bg-primary font-semibold rounded-xl hover:shadow-neon-mint transition-all cursor-pointer text-sm">
            <Plus size={18} />
            {tl("newProduct")}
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
                <th className="text-left p-3 hidden md:table-cell">{t("category")}</th>
                <th className="text-left p-3">{t("price")}</th>
                <th className="text-left p-3 hidden sm:table-cell">{t("stock")}</th>
                <th className="text-left p-3">{t("status")}</th>
                <th className="text-left p-3">{t("actions")}</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-text-secondary">{t("noResults")}</td>
                </tr>
              ) : (
                filteredProducts.map((product) => {
                  const galleryCount = Array.isArray(product.images) ? product.images.filter(Boolean).length : 0;
                  const thumbUrl =
                    (Array.isArray(product.images) && product.images[0]) ||
                    (product.image_url && product.image_url !== "/images/placeholder-product.webp"
                      ? product.image_url
                      : theme === "dark"
                      ? "/images/placeholder-product-dark.webp"
                      : "/images/placeholder-product-light.webp");
                  return (
                    <tr key={product.id} className="border-b border-border-subtle hover:bg-bg-elevated/50 transition-colors">
                      <td className="p-3">
                        <div className="relative w-10 h-10">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={thumbUrl}
                            alt={product.name_es}
                            className="w-10 h-10 object-cover rounded-lg border border-border-subtle bg-bg-primary"
                          />
                          {galleryCount > 1 && (
                            <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.2 bg-accent-cyan text-white text-[9px] font-mono font-bold rounded-full shadow">
                              {galleryCount}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="font-semibold text-text-primary">{product.name_es}</div>
                        <div className="text-xs text-text-secondary font-mono">{product.slug}</div>
                      </td>
                      <td className="p-3 text-text-secondary font-medium hidden md:table-cell">
                        <div className="flex flex-wrap gap-1 max-w-[150px]">
                          {product.product_categories && product.product_categories.length > 0 ? (
                            product.product_categories.map((pc) => (
                              <span key={pc.category_id} className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-bg-primary border border-border-subtle rounded-md text-text-secondary">
                                {pc.categories?.name_es}
                              </span>
                            ))
                          ) : (
                            <span>{product.categories?.name_es || "—"}</span>
                          )}
                        </div>
                      </td>
                      <td className="p-3 text-text-primary font-bold">{formatPrice(product.price)}</td>
                      <td className="p-3 text-text-primary font-semibold hidden sm:table-cell">{product.stock} u.</td>
                      <td className="p-3"><StatusBadge active={product.active} /></td>
                      <td className="p-3">
                        <div className="flex gap-2">
                          <button onClick={() => openForm(product)} className="p-1.5 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer">
                            <Edit size={16} className="text-accent-cyan" />
                          </button>
                          <ProductExportCard product={product} />
                          <button onClick={() => setDeleteTarget(product)} className="p-1.5 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer">
                            <Trash2 size={16} className="text-error" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={showForm} onClose={closeForm} title={editingProduct ? tl("editProduct") : tl("newProductTitle")} size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label={t("nameEs")} name="name_es" value={form.name_es} onChange={handleChange} required placeholder={t("placeholderNameEs")} />
            <FormField label={t("nameEn")} name="name_en" value={form.name_en} onChange={handleChange} required placeholder={t("placeholderNameEn")} />
          </div>
          <SlugField value={form.slug} onChange={(newSlug) => setForm((prev) => ({ ...prev, slug: newSlug }))} sourceName={form.name_es} required />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label={t("priceField")} name="price" type="number" value={form.price} onChange={handleChange} required />
            <FormField label={t("originalPrice")} name="original_price" type="number" value={form.original_price || ""} onChange={handleChange} placeholder={t("placeholderPrice")} />
            <FormField label={t("stockField")} name="stock" type="number" value={form.stock} onChange={handleChange} required />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-extrabold text-text-secondary uppercase tracking-wider">
                {t("categoryField") || "Categorías"}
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
            <div className="flex items-center gap-2 pt-6">
              <input
                type="checkbox"
                id="has_variations_local"
                name="has_variations"
                checked={form.has_variations}
                onChange={(e) => setForm((prev) => ({ ...prev, has_variations: e.target.checked }))}
                className="w-4 h-4 rounded border-border-subtle bg-bg-primary text-accent-mint focus:ring-accent-mint cursor-pointer"
              />
              <label htmlFor="has_variations_local" className="text-sm font-semibold text-text-primary cursor-pointer select-none">
                {t("hasVariations") || "¿Tiene variaciones?"}
              </label>
            </div>
          </div>

          {form.has_variations && (
            <div className="border border-border-subtle rounded-xl p-4 bg-bg-primary/30 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-text-primary uppercase tracking-wider">
                  {t("variationsLabel") || "Variaciones"}
                </h3>
                <button
                  type="button"
                  onClick={addVariationItem}
                  className="px-3 py-1.5 bg-bg-secondary border border-border-subtle text-accent-mint text-xs font-semibold rounded-lg hover:border-accent-mint transition-colors cursor-pointer"
                >
                  {t("addVariation") || "+ Agregar"}
                </button>
              </div>

              {(form.variations || []).length === 0 ? (
                <p className="text-xs text-text-secondary italic">{t("noVariations")}</p>
              ) : (
                <div className="space-y-3">
                  {(form.variations || []).map((v) => (
                    <div key={v.id} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end bg-bg-secondary/45 p-3 rounded-lg border border-border-subtle/50">
                      <div className="sm:col-span-1">
                        <label className="block text-[10px] text-text-secondary uppercase tracking-wider mb-1 font-semibold">
                          {t("variationNameEs") || "Nombre (ES)"}
                        </label>
                        <input
                          type="text"
                          value={v.name_es}
                          onChange={(e) => updateVariationItem(v.id, "name_es", e.target.value)}
                          className="w-full bg-bg-primary border border-border-subtle rounded-lg px-2.5 py-1.5 text-xs text-text-primary focus:border-accent-mint focus:outline-none"
                          required
                        />
                      </div>
                      <div className="sm:col-span-1">
                        <label className="block text-[10px] text-text-secondary uppercase tracking-wider mb-1 font-semibold">
                          {t("variationNameEn") || "Nombre (EN)"}
                        </label>
                        <input
                          type="text"
                          value={v.name_en}
                          onChange={(e) => updateVariationItem(v.id, "name_en", e.target.value)}
                          className="w-full bg-bg-primary border border-border-subtle rounded-lg px-2.5 py-1.5 text-xs text-text-primary focus:border-accent-mint focus:outline-none"
                          required
                        />
                      </div>
                      <div className="sm:col-span-1">
                        <label className="block text-[10px] text-text-secondary uppercase tracking-wider mb-1 font-semibold">
                          {t("priceModifier") || "Precio variante"}
                        </label>
                        <input
                          type="number"
                          value={v.price_modifier}
                          onChange={(e) => updateVariationItem(v.id, "price_modifier", Number(e.target.value))}
                          className="w-full bg-bg-primary border border-border-subtle rounded-lg px-2.5 py-1.5 text-xs text-text-primary focus:border-accent-mint focus:outline-none font-mono"
                          required
                        />
                      </div>
                      <div className="sm:col-span-1 flex justify-end sm:justify-start">
                        <button
                          type="button"
                          onClick={() => removeVariationItem(v.id)}
                          className="px-2.5 py-1.5 bg-error/10 hover:bg-error/20 text-error rounded-lg text-xs font-semibold transition-colors cursor-pointer w-full sm:w-auto"
                        >
                          {t("delete")}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <MultiImageUpload
            label={t("imageField")}
            images={form.images}
            onChange={handleImagesChanged}
          />

          <div className="border border-border-subtle rounded-xl p-4 bg-bg-primary/30 space-y-4">
            <h3 className="text-sm font-bold text-text-primary uppercase tracking-wider">
              {t("tagSectionTitle")}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label={t("shippingTagEs")} name="tag_shipping_es" value={form.tag_shipping_es} onChange={handleChange} placeholder={t("shippingPlaceholderEs")} />
              <FormField label={t("shippingTagEn")} name="tag_shipping_en" value={form.tag_shipping_en} onChange={handleChange} placeholder={t("shippingPlaceholderEn")} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label={t("warrantyTagEs")} name="tag_warranty_es" value={form.tag_warranty_es} onChange={handleChange} placeholder={t("warrantyPlaceholderEs")} />
              <FormField label={t("warrantyTagEn")} name="tag_warranty_en" value={form.tag_warranty_en} onChange={handleChange} placeholder={t("warrantyPlaceholderEn")} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label={t("returnTagEs")} name="tag_return_es" value={form.tag_return_es} onChange={handleChange} placeholder={t("returnPlaceholderEs")} />
              <FormField label={t("returnTagEn")} name="tag_return_en" value={form.tag_return_en} onChange={handleChange} placeholder={t("returnPlaceholderEn")} />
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

      <Modal isOpen={showCategoryModal} onClose={() => setShowCategoryModal(false)} title={t("newCategoryTitle")} size="sm">
        <div className="space-y-4">
          <FormField label={t("nameEs")} name="name_es" value={newCategory.name_es} onChange={handleCategoryChange} required placeholder={t("placeholderNameEs")} />
          <FormField label={t("nameEn")} name="name_en" value={newCategory.name_en} onChange={handleCategoryChange} required placeholder={t("placeholderNameEn")} />
          <SlugField value={newCategory.slug} onChange={(newSlug) => setNewCategory((prev) => ({ ...prev, slug: newSlug }))} sourceName={newCategory.name_es} required />
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-border-subtle">
            <button onClick={() => setShowCategoryModal(false)} className="px-4 py-2 rounded-lg bg-bg-secondary text-text-secondary hover:bg-bg-elevated transition-colors text-sm font-semibold cursor-pointer">{t("cancel")}</button>
            <button onClick={handleCreateCategory} disabled={categoryLoading} className="px-4 py-2 rounded-lg bg-accent-mint text-bg-primary font-semibold hover:shadow-neon-mint transition-all disabled:opacity-50 text-sm cursor-pointer">
              {categoryLoading ? t("creating") : t("create")}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
