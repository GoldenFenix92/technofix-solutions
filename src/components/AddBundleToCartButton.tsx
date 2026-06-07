"use client";

import { ShoppingCart } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { useToast } from "@/context/ToastContext";
import { useTranslations } from "next-intl";

interface Bundle {
  id: number;
  name_es: string;
  slug: string;
  price: number;
  image_url?: string | null;
}

export default function AddBundleToCartButton({ bundle }: { bundle: Bundle }) {
  const t = useTranslations("bundle");
  const tr = useTranslations();
  const { addItem } = useCartStore();
  const { addToast } = useToast();

  const handleAdd = () => {
    addItem({
      product_id: bundle.id,
      slug: bundle.slug,
      name: bundle.name_es,
      price: bundle.price,
      quantity: 1,
      image_url: bundle.image_url ?? undefined,
      isBundle: true,
    });
    addToast(tr("admin.errors.bundleAddedToCart"), "success");
  };

  return (
    <button
      onClick={handleAdd}
      className="w-full flex items-center justify-center gap-2 py-3 bg-accent-mint hover:shadow-[0_0_15px_var(--accent-mint-glow)] text-bg-primary text-sm uppercase tracking-wider font-extrabold rounded-xl transition-all"
    >
      <ShoppingCart size={16} />
      {t("addToCart")}
    </button>
  );
}