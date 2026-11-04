"use client";

import { useState, useRef } from "react";
import { Upload, X, ChevronLeft, ChevronRight, Star } from "lucide-react";
import { useTranslations, useLocale } from "next-intl";

interface MultiImageUploadProps {
  images: string[];
  onChange: (images: string[]) => void;
  label: string;
}

async function optimizeImage(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => {
      const maxDim = 800;
      let w = img.width;
      let h = img.height;
      if (w > maxDim || h > maxDim) {
        if (w > h) {
          h = Math.round((h / w) * maxDim);
          w = maxDim;
        } else {
          w = Math.round((w / h) * maxDim);
          h = maxDim;
        }
      }
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d")!;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(img.src);
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error("Could not convert to WebP"));
        },
        "image/webp",
        0.85
      );
    };
    img.onerror = () => reject(new Error("Error loading image"));
  });
}

export default function MultiImageUpload({ images, onChange, label }: MultiImageUploadProps) {
  const t = useTranslations("imageUpload");
  const locale = useLocale();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        setError(t("errorOnlyImages"));
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setError(t("errorMaxSize"));
        return;
      }
    }

    try {
      setUploading(true);
      setError(null);
      const uploadedUrls: string[] = [];

      for (const file of files) {
        const optimized = await optimizeImage(file);
        const formData = new FormData();
        formData.append("file", optimized, "image.webp");

        const res = await fetch("/api/admin/upload-image", {
          method: "POST",
          body: formData,
        });

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || t("errorUpload"));
        }

        const data = await res.json();
        if (data.url) uploadedUrls.push(data.url);
      }

      onChange([...images, ...uploadedUrls]);
    } catch (err: any) {
      setError(err.message || t("errorUpload"));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const removeImage = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
    setError(null);
  };

  const moveImage = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= images.length) return;
    const next = [...images];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    onChange(next);
  };

  const setAsPrimary = (index: number) => {
    if (index === 0) return;
    const next = [...images];
    const [selected] = next.splice(index, 1);
    next.unshift(selected);
    onChange(next);
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
          {label}
        </span>
        {images.length > 0 && (
          <span className="text-[11px] font-mono text-accent-mint">
            {images.length} {locale === "en" ? (images.length === 1 ? "image" : "images") : (images.length === 1 ? "imagen" : "imágenes")}
          </span>
        )}
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {images.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className={`relative group h-36 rounded-xl border overflow-hidden bg-bg-primary flex items-center justify-center transition-all ${
                idx === 0
                  ? "border-accent-mint shadow-[0_0_10px_var(--accent-mint-glow)]"
                  : "border-border-subtle"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt={`${t("alt")} ${idx + 1}`} className="object-contain w-full h-full" />

              {idx === 0 && (
                <span className="absolute top-2 left-2 z-10 px-2 py-0.5 bg-accent-mint text-bg-primary text-[10px] font-bold uppercase tracking-wider rounded-md shadow">
                  {locale === "en" ? "Main" : "Principal"}
                </span>
              )}

              <span className="absolute bottom-1.5 right-2 z-10 px-1.5 py-0.5 bg-black/65 text-white text-[10px] font-mono rounded">
                #{idx + 1}
              </span>

              <div className="absolute inset-0 bg-black/65 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 p-2">
                {idx > 0 && (
                  <button
                    type="button"
                    onClick={() => moveImage(idx, -1)}
                    className="p-1.5 bg-bg-elevated text-text-primary rounded-lg hover:bg-bg-secondary transition-colors cursor-pointer"
                    title={locale === "en" ? "Move left" : "Mover a la izquierda"}
                  >
                    <ChevronLeft size={15} />
                  </button>
                )}
                {idx > 0 && (
                  <button
                    type="button"
                    onClick={() => setAsPrimary(idx)}
                    className="p-1.5 bg-accent-mint/20 text-accent-mint border border-accent-mint/40 rounded-lg hover:bg-accent-mint hover:text-bg-primary transition-colors cursor-pointer"
                    title={locale === "en" ? "Set as main image" : "Usar como principal"}
                  >
                    <Star size={15} />
                  </button>
                )}
                {idx < images.length - 1 && (
                  <button
                    type="button"
                    onClick={() => moveImage(idx, 1)}
                    className="p-1.5 bg-bg-elevated text-text-primary rounded-lg hover:bg-bg-secondary transition-colors cursor-pointer"
                    title={locale === "en" ? "Move right" : "Mover a la derecha"}
                  >
                    <ChevronRight size={15} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removeImage(idx)}
                  className="p-1.5 bg-error text-white rounded-lg hover:bg-error/80 transition-colors cursor-pointer"
                  title={locale === "en" ? "Remove image" : "Eliminar imagen"}
                >
                  <X size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`w-full ${
          images.length > 0 ? "h-28" : "h-44"
        } border-2 border-dashed border-border-subtle rounded-xl flex flex-col items-center justify-center gap-2 bg-bg-primary hover:border-accent-mint cursor-pointer transition-all hover:bg-bg-elevated/40`}
      >
        <div className="p-2.5 bg-bg-secondary text-text-secondary rounded-full">
          {uploading ? (
            <div className="w-5 h-5 border-2 border-accent-mint border-t-transparent rounded-full animate-spin" />
          ) : (
            <Upload size={18} className="text-accent-mint" />
          )}
        </div>
        <div className="text-center px-4">
          <p className="text-xs sm:text-sm font-semibold text-text-primary">
            {uploading
              ? t("uploading")
              : images.length > 0
              ? locale === "en"
                ? "+ Add more images to the reel (click or drag)"
                : "+ Agregar más imágenes al reel (clic o arrastrar)"
              : t("dropHere")}
          </p>
          <p className="text-[11px] text-text-secondary mt-0.5">{t("resizeInfo")}</p>
        </div>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        multiple
        className="hidden"
      />
      {error && <p className="text-xs text-error mt-1">{error}</p>}
    </div>
  );
}

