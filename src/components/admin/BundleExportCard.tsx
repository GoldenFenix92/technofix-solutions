"use client";

import { useRef, useState, useEffect } from "react";
import { toPng } from "html-to-image";
import { useTranslations } from "next-intl";
import Modal from "./Modal";
import { ImageDown, Loader2 } from "lucide-react";
import { useToast } from "@/context/ToastContext";
import QRCode from "qrcode";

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

type ExportFormat = "9:16" | "16:9";

export default function BundleExportCard({ bundle }: { bundle: Bundle }) {
  const [isOpen, setIsOpen] = useState(false);
  const [format, setFormat] = useState<ExportFormat>("9:16");
  const [exporting, setExporting] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const cardRef = useRef<HTMLDivElement>(null);
  const { addToast } = useToast();
  const t = useTranslations("admin.errors");

  const locale = "es";
  const name = (bundle as any)[`name_${locale}`] || bundle.name_es;
  const categories = bundle.bundle_categories
    ?.map((bc) => (bc.categories as any)?.[`name_${locale}`])
    ?.filter(Boolean) || [];
  const discount = bundle.original_price && bundle.original_price > bundle.price
    ? Math.round((1 - bundle.price / bundle.original_price) * 100)
    : 0;
  const imgSrc = bundle.image_url || "/images/placeholder-product-dark.webp";
  const items = bundle.items || [];
  const tags = [bundle.tag_label_1_es, bundle.tag_label_2_es, bundle.tag_label_3_es].filter(Boolean) as string[];
  const itemTotal = items.reduce((sum, i) => sum + i.quantity, 0);

  useEffect(() => {
    if (!isOpen) return;
    const origin = window.location.origin;
    const url = `${origin}/paquetes/${bundle.slug}`;
    QRCode.toDataURL(url, { width: 120, margin: 1, color: { dark: "#ffffff", light: "#00000000" } })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [isOpen, bundle.slug]);

  const handleExport = async () => {
    if (!cardRef.current) return;
    setExporting(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 3,
        cacheBust: true,
        skipFonts: true,
      });
      const link = document.createElement("a");
      link.download = `${bundle.slug}-${format === "9:16" ? "vertical" : "horizontal"}.png`;
      link.href = dataUrl;
      link.click();
      addToast(t("exportImageSuccess"), "success");
    } catch {
      addToast(t("exportImageError"), "error");
    } finally {
      setExporting(false);
    }
  };

  const bgPortrait = "url(/Fondo%20TechnoFix%20Portrait.png)";
  const bgLandscape = "url(/Fondo%20TechnoFix.png)";

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="p-1.5 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer"
        title="Exportar imagen"
      >
        <ImageDown size={16} className="text-accent-mint" />
      </button>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Exportar imagen" size="xl" headerExtra={
        <div className="flex items-center gap-1 sm:gap-2 flex-wrap">
          {(["9:16", "16:9"] as ExportFormat[]).map((f) => (
            <button
              key={f}
              onClick={() => setFormat(f)}
              className={`px-3 py-1 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                format === f
                  ? "bg-accent-mint/15 border-accent-mint text-accent-mint"
                  : "bg-bg-secondary border-border-subtle text-text-secondary hover:border-accent-mint"
              }`}
            >
              {f === "9:16" ? "9:16 Vertical" : "16:9 Horizontal"}
            </button>
          ))}
          <div className="w-px h-5 bg-border-subtle mx-1" />
          <button
            onClick={handleExport}
            disabled={exporting}
            className="flex items-center gap-1.5 px-3 py-1 bg-accent-mint text-bg-primary font-semibold rounded-lg hover:shadow-neon-mint transition-all disabled:opacity-50 text-xs cursor-pointer"
          >
            {exporting ? <Loader2 size={14} className="animate-spin" /> : <ImageDown size={14} />}
            {exporting ? "Exportando..." : "Descargar PNG"}
          </button>
        </div>
      }>
        <div className="flex justify-center overflow-auto max-h-[65vh] w-full">
          <div
            ref={cardRef}
            style={{
              width: format === "9:16" ? 540 : 960,
              height: format === "9:16" ? 960 : 540,
              backgroundImage: format === "9:16" ? bgPortrait : bgLandscape,
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
              flexShrink: 0,
            }}
            className="relative overflow-hidden text-white select-none"
          >
            {/* 9:16 — Portrait */}
            {format === "9:16" && (
              <>
                <div className="absolute top-0 left-0 right-0 flex items-center justify-center" style={{ height: "50%" }}>
                  <img
                    src={imgSrc}
                    alt={name}
                    className="w-[80%] h-[80%] object-cover rounded-2xl border-2 border-white/30 shadow-[0_0_40px_12px_rgba(52,211,153,0.4)]"
                  />
                </div>

                <div className="absolute bottom-0 left-0 right-0 flex flex-col px-8 pb-2" style={{ height: "50%" }}>
                  {/* QR pegado a la imagen */}
                  <div className="flex justify-center">
                    {qrDataUrl && (
                      <img src={qrDataUrl} alt="QR" className="w-[172px] h-[172px] rounded-lg shadow-[0_0_25px_8px_rgba(139,92,246,0.45)]" />
                    )}
                  </div>
                  {/* Datos centrados en el espacio restante */}
                  <div className="flex flex-col justify-center flex-1 text-center space-y-1.5">
                    {/* Badge Paquete */}
                    <span className="inline-block px-3 py-0.5 rounded-full bg-accent-mint/20 text-accent-mint text-[10px] font-bold uppercase tracking-wider border border-accent-mint/30 mb-1">
                      Paquete
                    </span>

                    <h2 className="text-[20px] font-bold leading-snug line-clamp-1" style={{ textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>
                      {name}
                    </h2>

                    <div className="flex items-center justify-center gap-2 whitespace-nowrap" style={{ textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>
                      <span className="text-[28px] font-black tracking-tight">
                        ${bundle.price.toLocaleString("es-MX")} <span className="text-sm font-semibold">MXN</span>
                      </span>
                      {discount > 0 && (
                        <span className="text-sm line-through text-white/40 font-medium">
                          ${bundle.original_price!.toLocaleString("es-MX")} MXN
                        </span>
                      )}
                    </div>

                    {/* Categorías + descuento */}
                    <div className="flex items-center justify-center gap-2 flex-wrap">
                      {discount > 0 && (
                        <span className="px-3 py-0.5 rounded-full bg-red-500/30 text-white text-[11px] font-bold border border-white/20 backdrop-blur-sm">
                          -{discount}% OFF
                        </span>
                      )}
                      {categories.map((cat) => (
                        <span key={cat} className="px-2.5 py-0.5 rounded-full bg-black/20 text-white/80 text-[10px] font-semibold uppercase tracking-wider border border-white/15 backdrop-blur-sm">
                          {cat}
                        </span>
                      ))}
                    </div>

                    {/* Items incluidos */}
                    {items.length > 0 && (
                      <p className="text-[11px] text-white/60 leading-tight">
                        {itemTotal} producto{itemTotal !== 1 ? "s" : ""} incluido{itemTotal !== 1 ? "s" : ""}
                        {items.length <= 2
                          ? `: ${items.map((i) => `${i.quantity}x ${i.products?.name_es || ""}`).join(", ")}`
                          : ""}
                      </p>
                    )}

                    {/* Tags */}
                    {tags.length > 0 && (
                      <div className="flex items-center justify-center gap-1.5 flex-wrap">
                        {tags.map((tag) => (
                          <span key={tag} className="px-2 py-0.5 rounded-md bg-white/5 text-white/50 text-[9px] font-mono border border-white/10">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* CTA */}
                    <div className="flex items-center justify-center gap-3 pt-1">
                      <span className="inline-block px-5 py-2 rounded-xl bg-accent-mint/90 text-slate-900 text-sm font-bold shadow-lg">
                        Disponible en TechnoFix Solutions
                      </span>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* 16:9 — Landscape */}
            {format === "16:9" && (
              <>
                <div className="absolute top-0 left-0 bottom-0 flex items-center justify-center" style={{ width: "50%" }}>
                  <img
                    src={imgSrc}
                    alt={name}
                    className="w-[85%] h-[85%] object-cover rounded-2xl border-2 border-white/30 shadow-[0_0_40px_12px_rgba(52,211,153,0.4)]"
                  />
                </div>

                <div className="absolute top-0 right-0 bottom-0 flex flex-col items-center justify-center px-6" style={{ width: "50%" }}>
                  <div className="text-center space-y-2 max-w-[220px]">
                    {/* QR */}
                    {qrDataUrl && (
                      <img src={qrDataUrl} alt="QR" className="w-[172px] h-[172px] mx-auto rounded-lg shadow-[0_0_25px_8px_rgba(139,92,246,0.45)]" />
                    )}

                    {/* Badge Paquete */}
                    <span className="inline-block px-3 py-0.5 rounded-full bg-accent-mint/20 text-accent-mint text-[10px] font-bold uppercase tracking-wider border border-accent-mint/30">
                      Paquete
                    </span>

                    <h2 className="text-[20px] font-bold leading-snug line-clamp-2" style={{ textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>
                      {name}
                    </h2>

                    <div className="flex items-center justify-center gap-2 flex-wrap whitespace-nowrap" style={{ textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>
                      <span className="text-[24px] font-black tracking-tight">
                        ${bundle.price.toLocaleString("es-MX")} <span className="text-xs font-semibold">MXN</span>
                      </span>
                      {discount > 0 && (
                        <>
                          <span className="text-xs line-through text-white/40 font-medium">
                            ${bundle.original_price!.toLocaleString("es-MX")} MXN
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-red-500/30 text-white text-[10px] font-bold border border-white/20 backdrop-blur-sm">
                            -{discount}%
                          </span>
                        </>
                      )}
                    </div>

                    {categories.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 justify-center">
                        {categories.map((cat) => (
                          <span key={cat} className="px-2.5 py-0.5 rounded-full bg-black/20 text-white/80 text-[10px] font-semibold uppercase tracking-wider border border-white/15 backdrop-blur-sm">
                            {cat}
                          </span>
                        ))}
                      </div>
                    )}

                    {items.length > 0 && (
                      <p className="text-[10px] text-white/50">
                        {itemTotal} producto{itemTotal !== 1 ? "s" : ""} incluido{itemTotal !== 1 ? "s" : ""}
                      </p>
                    )}

                    {tags.length > 0 && (
                      <div className="flex items-center justify-center gap-1.5 flex-wrap">
                        {tags.map((tag) => (
                          <span key={tag} className="px-2 py-0.5 rounded-md bg-white/5 text-white/50 text-[9px] font-mono border border-white/10">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* CTA */}
                    <div className="flex flex-col items-center gap-2 pt-1">
                      <span className="inline-block px-5 py-2.5 rounded-xl bg-accent-mint/90 text-slate-900 text-sm font-bold shadow-lg">
                        Disponible en TechnoFix Solutions
                      </span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </Modal>
    </>
  );
}
