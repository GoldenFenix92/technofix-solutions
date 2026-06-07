"use client";

import { useEffect, useState, useCallback } from "react";
import { useTranslations } from "next-intl";
import Modal from "@/components/admin/Modal";
import FormField from "@/components/admin/FormField";
import ImageUpload from "@/components/admin/ImageUpload";
import StatusBadge from "@/components/admin/StatusBadge";
import DeleteConfirmModal from "@/components/admin/DeleteConfirmModal";
import SlugField from "@/components/admin/SlugField";
import ExternalProductExportCard from "@/components/admin/ExternalProductExportCard";
import { Plus, Edit, Trash2, Search, RefreshCw, ExternalLink, Save, ListChecks } from "lucide-react";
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
  image_url?: string;
  external_url: string;
  active: boolean;
  store_name?: string;
  store_product_id?: string;
}

const emptyProduct = {
  name_es: "",
  name_en: "",
  slug: "",
  description_es: "",
  description_en: "",
  price: 0,
  original_price: 0,
  image_url: "",
  external_url: "",
  store_name: "other",
  store_product_id: "",
};

function detectStore(url: string): { store: string; productId: string | null } {
  const mlPatterns = [
    /mercadolibre\.com\.(?:mx|ar|cl|co|br|pe|ec|uy|bo|cR|do|sv|gt|hn|ni|pa|py|ve)\/[^\s]*(ML[A-Z]{1,3}\d{7,15})/i,
    /mercadolibre\.com\.(?:mx|ar|cl|co|br|pe|ec|uy|bo|cR|do|sv|gt|hn|ni|pa|py|ve)\/[^\s]*\/p\/(ML[A-Z]{1,3}\d{7,15})/i,
    /ML[A-Z]{1,3}\d{7,15}/i,
  ];
  for (const pat of mlPatterns) {
    const m = url.match(pat);
    if (m) return { store: "mercadolibre", productId: m[1] || m[0] };
  }
  const amazonMatch = url.match(/\/dp\/([A-Z0-9]{10})/i) || url.match(/\/gp\/product\/([A-Z0-9]{10})/i);
  if (amazonMatch) return { store: "amazon", productId: amazonMatch[1] };
  return { store: "other", productId: null };
}

export default function AdminProductosExternos() {
  const t = useTranslations("admin.externalProducts");
  const { addToast } = useToast();
  const { theme } = useTheme();
  const [products, setProducts] = useState<Product[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState(emptyProduct);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Bulk update state
  const [bulkMode, setBulkMode] = useState(false);
  const [bulkEdits, setBulkEdits] = useState<Record<number, { price: number; original_price: number }>>({});
  const [bulkSaving, setBulkSaving] = useState(false);

  const fetchProducts = useCallback(async () => {
    const res = await fetch("/api/admin/external-products");
    if (res.ok) {
      const data = await res.json();
      setProducts(data.filter((p: Product) => p.active));
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleSave = async () => {
    setLoading(true);
    const url = "/api/admin/external-products";
    const method = editingProduct ? "PUT" : "POST";

    let slug = form.slug;
    if (!slug && form.name_es) {
      slug = form.name_es.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
    }

    const payload: Record<string, any> = {
      ...form,
      slug,
      price: Number(form.price),
      original_price: form.original_price ? Number(form.original_price) : undefined,
      image_url: form.image_url || null,
      ...(editingProduct ? { id: editingProduct.id } : {}),
    };

    if (form.store_name === "other") {
      payload.store_product_id = null;
    }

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
      addToast(`${t("saveError")}: ${err.error || "Desconocido"}`, "error");
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch("/api/admin/external-products", {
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
      addToast(`${t("deleteError")}: ${err.error || "Desconocido"}`, "error");
    }
  };

  const handleBulkSave = async () => {
    const entries = Object.entries(bulkEdits);
    if (entries.length === 0) {
      setBulkMode(false);
      return;
    }

    setBulkSaving(true);
    let successCount = 0;
    let errorCount = 0;

    for (const [idStr, edits] of entries) {
      const id = parseInt(idStr, 10);
      try {
        const res = await fetch("/api/admin/external-products", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id,
            price: Number(edits.price),
            original_price: edits.original_price ? Number(edits.original_price) : undefined,
          }),
        });

        if (res.ok) {
          successCount++;
        } else {
          errorCount++;
        }
      } catch {
        errorCount++;
      }
    }

    await fetchProducts();
    setBulkSaving(false);
    setBulkEdits({});
    setBulkMode(false);

    if (errorCount === 0) {
      addToast(t("bulkSuccess"), "success");
    } else if (successCount > 0) {
      addToast(`${successCount} actualizados, ${errorCount} fallaron`, "warning");
    } else {
      addToast(t("bulkError"), "error");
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
        image_url: product.image_url || "",
        external_url: product.external_url,
        store_name: product.store_name || "other",
        store_product_id: product.store_product_id || "",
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
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    if (name === "external_url") {
      const detected = detectStore(value);
      setForm((prev) => ({
        ...prev,
        external_url: value,
        store_name: detected.store,
        store_product_id: detected.productId || prev.store_product_id,
      }));
      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImageUploaded = (url: string) => {
    setForm((prev) => ({ ...prev, image_url: url }));
  };

  const handleBulkPriceChange = (id: number, field: "price" | "original_price", value: string) => {
    const numValue = value === "" ? 0 : parseFloat(value) || 0;
    setBulkEdits((prev) => {
      const current = prev[id] || {
        price: products.find((p) => p.id === id)?.price ?? 0,
        original_price: products.find((p) => p.id === id)?.original_price ?? 0,
      };
      return {
        ...prev,
        [id]: { ...current, [field]: numValue },
      };
    });
  };

  const enterBulkMode = () => {
    setBulkEdits({});
    setBulkMode(true);
  };

  const exitBulkMode = () => {
    setBulkEdits({});
    setBulkMode(false);
  };

  const filteredProducts = products.filter(
    (product) =>
      product.name_es.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.name_en.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.slug.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getBulkValue = (product: Product, field: "price" | "original_price"): number => {
    const edit = bulkEdits[product.id];
    if (edit) return edit[field];
    return field === "price" ? product.price : (product.original_price ?? 0);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-start md:items-center gap-3">
          <div>
            <h1 className="text-2xl font-bold font-mono text-text-primary">{t("title")}</h1>
            <p className="text-text-secondary text-sm">{t("subtitle")}</p>
          </div>
          <button onClick={fetchProducts} className="p-2 mt-1 md:mt-0 rounded-lg hover:bg-bg-secondary transition-colors h-fit cursor-pointer" title={t("refresh")}>
            <RefreshCw size={18} className="text-text-secondary" />
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {!bulkMode && (
            <>
              <button
                onClick={enterBulkMode}
                className="flex items-center gap-2 px-4 py-2 bg-accent-cyan text-bg-primary font-semibold rounded-xl hover:shadow-neon-cyan transition-all cursor-pointer text-sm"
              >
                <ListChecks size={18} />
                {t("bulkUpdate")}
              </button>
              <button
                onClick={() => openForm()}
                className="flex items-center gap-2 px-4 py-2 bg-accent-mint text-bg-primary font-semibold rounded-xl hover:shadow-neon-mint transition-all cursor-pointer text-sm"
              >
                <Plus size={18} />
                {t("newProduct")}
              </button>
            </>
          )}
        </div>
      </div>

      {!bulkMode && (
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
      )}

      <div className="bg-bg-secondary rounded-xl border border-border-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-text-secondary text-xs uppercase tracking-wider">
                <th className="text-left p-3">{t("image")}</th>
                <th className="text-left p-3">{t("name")}</th>
                <th className="text-left p-3">{t("price")}</th>
                {bulkMode && <th className="text-left p-3">{t("originalPrice")}</th>}
                <th className="text-left p-3">{t("storeName")}</th>
                {!bulkMode && <th className="text-left p-3">{t("status")}</th>}
                <th className="text-left p-3">{t("actions")}</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={bulkMode ? 6 : 5} className="p-8 text-center text-text-secondary">
                    {t("noResults")}
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="border-b border-border-subtle hover:bg-bg-elevated/50 transition-colors">
                    <td className="p-3">
                      <img
                        src={
                          !product.image_url || product.image_url === "/images/placeholder-product.webp"
                            ? theme === "dark" ? "/images/placeholder-product-dark.webp" : "/images/placeholder-product-light.webp"
                            : product.image_url
                        }
                        alt={product.name_es}
                        className="w-10 h-10 object-cover rounded-lg border border-border-subtle bg-bg-primary"
                      />
                    </td>
                    <td className="p-3">
                      <div className="font-semibold text-text-primary">{product.name_es}</div>
                      <div className="text-xs text-text-secondary/60">{product.name_en}</div>
                      <div className="text-xs text-text-secondary font-mono">{product.slug}</div>
                    </td>
                    <td className="p-3">
                      {bulkMode ? (
                        <input
                          type="number"
                          step="0.01"
                          value={getBulkValue(product, "price")}
                          onChange={(e) => handleBulkPriceChange(product.id, "price", e.target.value)}
                          className="w-32 px-2 py-1.5 bg-bg-primary border border-border-subtle rounded-lg text-text-primary text-sm focus:border-accent-cyan focus:outline-none transition-all"
                        />
                      ) : (
                        <span className="text-text-primary font-bold">
                          ${product.price}
                          {product.external_url && (
                            <a
                              href={product.external_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="ml-2 text-accent-cyan inline-flex items-center gap-1 text-xs"
                              title={t("openLink")}
                            >
                              <ExternalLink size={12} />
                            </a>
                          )}
                        </span>
                      )}
                    </td>
                    {bulkMode && (
                      <td className="p-3">
                        <input
                          type="number"
                          step="0.01"
                          value={getBulkValue(product, "original_price")}
                          onChange={(e) => handleBulkPriceChange(product.id, "original_price", e.target.value)}
                          className="w-32 px-2 py-1.5 bg-bg-primary border border-border-subtle rounded-lg text-text-primary text-sm focus:border-accent-cyan focus:outline-none transition-all"
                          placeholder="0"
                        />
                      </td>
                    )}
                    <td className="p-3">
                      {bulkMode ? (
                        <div className="flex items-center gap-2">
                          <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 font-medium">
                            {product.store_name === "mercadolibre"
                              ? t("storeMercadolibre")
                              : product.store_name === "amazon"
                                ? t("storeAmazon")
                                : t("storeOther")}
                          </span>
                          {product.external_url && (
                            <a
                              href={product.external_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer"
                              title={t("openLink")}
                            >
                              <ExternalLink size={14} className="text-accent-cyan" />
                            </a>
                          )}
                        </div>
                      ) : (
                        product.store_name === "mercadolibre" ? (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 font-medium">{t("storeMercadolibre")}</span>
                        ) : product.store_name === "amazon" ? (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-orange-500/10 text-orange-500 font-medium">{t("storeAmazon")}</span>
                        ) : (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-gray-500/10 text-text-secondary font-medium">{t("storeOther")}</span>
                        )
                      )}
                    </td>
                    {!bulkMode && (
                      <td className="p-3"><StatusBadge active={product.active} /></td>
                    )}
                    <td className="p-3">
                      {bulkMode ? (
                        <button
                          onClick={() => setDeleteTarget(product)}
                          className="p-1.5 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer"
                          title={t("delete")}
                        >
                          <Trash2 size={16} className="text-error" />
                        </button>
                      ) : (
                        <div className="flex gap-2 items-center">
                          <button onClick={() => openForm(product)} className="p-1.5 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer">
                            <Edit size={16} className="text-accent-cyan" />
                          </button>
                          <ExternalProductExportCard product={product} />
                          <button onClick={() => setDeleteTarget(product)} className="p-1.5 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer">
                            <Trash2 size={16} className="text-error" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {bulkMode && (
          <div className="flex justify-end gap-3 p-4 border-t border-border-subtle">
            <button
              onClick={exitBulkMode}
              disabled={bulkSaving}
              className="px-4 py-2 rounded-lg bg-bg-secondary text-text-secondary hover:bg-bg-elevated transition-colors text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              {t("bulkCancel")}
            </button>
            <button
              onClick={handleBulkSave}
              disabled={bulkSaving || Object.keys(bulkEdits).length === 0}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent-cyan text-bg-primary font-semibold hover:shadow-neon-cyan transition-all disabled:opacity-50 text-sm cursor-pointer"
            >
              <Save size={16} />
              {bulkSaving ? (
                <span className="animate-pulse">{t("saving")}</span>
              ) : (
                t("bulkSave")
              )}
            </button>
          </div>
        )}
      </div>

      <Modal isOpen={showForm} onClose={closeForm} title={editingProduct ? t("editProduct") : t("newProductTitle")} size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label={t("nameEs")} name="name_es" value={form.name_es} onChange={handleChange} required placeholder={t("placeholderNameEs")} />
            <FormField label={t("nameEn")} name="name_en" value={form.name_en} onChange={handleChange} required placeholder={t("placeholderNameEn")} />
          </div>
          <SlugField value={form.slug} onChange={(newSlug) => setForm((prev) => ({ ...prev, slug: newSlug }))} sourceName={form.name_es} required />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label={t("priceField")} name="price" type="number" value={form.price} onChange={handleChange} required />
            <FormField label={t("originalPrice")} name="original_price" type="number" value={form.original_price || ""} onChange={handleChange} placeholder={t("placeholderPrice")} />
            <FormField label={t("externalUrlField")} name="external_url" type="url" value={form.external_url} onChange={handleChange} required placeholder={t("placeholderExternalUrl")} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">{t("storeName")}</label>
              <select
                name="store_name"
                value={form.store_name}
                onChange={handleChange}
                className="w-full px-3 py-2.5 bg-bg-primary border border-border-subtle rounded-xl text-text-primary text-sm focus:border-accent-mint focus:outline-none transition-all"
              >
                <option value="mercadolibre">{t("storeMercadolibre")}</option>
                <option value="amazon">{t("storeAmazon")}</option>
                <option value="other">{t("storeOther")}</option>
              </select>
            </div>
            <FormField
              label={t("storeProductId")}
              name="store_product_id"
              value={form.store_product_id}
              onChange={handleChange}
              placeholder={t("storeProductIdHelp")}
            />
            <div className="flex items-end pb-2.5">
              <a
                href={form.external_url || "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-border-subtle bg-bg-primary text-text-secondary hover:text-accent-cyan hover:border-accent-cyan transition-all text-sm cursor-pointer"
              >
                <ExternalLink size={16} />
                <span>{t("openLink")}</span>
              </a>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-text-secondary">
            <ExternalLink size={14} />
            <span>{t("externalUrlPlaceholder")}</span>
          </div>
          <ImageUpload label={t("imageField")} value={form.image_url || ""} onChange={handleImageUploaded} />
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
