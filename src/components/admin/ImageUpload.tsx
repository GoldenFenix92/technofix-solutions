"use client";

import { useState, useRef } from "react";
import { Upload, X } from "lucide-react";

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  label: string;
}

// Redimensiona y convierte a WebP
async function optimizeImage(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => {
      // Tamaño máximo 800x800
      const maxDim = 800;
      let w = img.width;
      let h = img.height;
      if (w > maxDim || h > maxDim) {
        if (w > h) {
          h = (h / w) * maxDim;
          w = maxDim;
        } else {
          w = (w / h) * maxDim;
          h = maxDim;
        }
      }
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(img.src);
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error("No se pudo convertir a WebP"));
        },
        "image/webp",
        0.8 // calidad 80%
      );
    };
    img.onerror = () => reject(new Error("Error al cargar la imagen"));
  });
}

export default function ImageUpload({ value, onChange, label }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (file: File) => {
    try {
      setUploading(true);
      setError(null);

      // Optimizar imagen antes de subir
      const optimized = await optimizeImage(file);
      const formData = new FormData();
      formData.append("file", optimized, "image.webp");

      const res = await fetch("/api/admin/upload-image", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Error al subir la imagen");
      }

      const data = await res.json();
      onChange(data.url);
    } catch (err: any) {
      setError(err.message || "Error al subir la imagen");
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Solo se permiten archivos de imagen");
      return;
    }
    // Permitimos hasta 10 MB porque se comprimirá
    if (file.size > 10 * 1024 * 1024) {
      setError("La imagen debe pesar menos de 10 MB");
      return;
    }

    handleUpload(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Solo se permiten archivos de imagen");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("La imagen debe pesar menos de 10 MB");
      return;
    }

    handleUpload(file);
  };

  const removeImage = () => {
    onChange("");
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">{label}</span>
      
      {value ? (
        <div className="relative group w-full h-48 rounded-xl border border-border-subtle overflow-hidden bg-bg-primary flex items-center justify-center">
          <img src={value} alt="Product image" className="object-contain w-full h-full" />
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 bg-bg-elevated text-text-primary text-xs font-semibold rounded-lg hover:bg-bg-secondary transition-colors cursor-pointer"
            >
              Cambiar
            </button>
            <button
              type="button"
              onClick={removeImage}
              className="p-1.5 bg-error text-white rounded-lg hover:bg-error/80 transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className="w-full h-48 border-2 border-dashed border-border-subtle rounded-xl flex flex-col items-center justify-center gap-3 bg-bg-primary hover:border-accent-mint cursor-pointer transition-all hover:bg-bg-elevated/40"
        >
          <div className="p-3 bg-bg-secondary text-text-secondary rounded-full">
            {uploading ? (
              <div className="w-6 h-6 border-2 border-accent-mint border-t-transparent rounded-full animate-spin" />
            ) : (
              <Upload size={20} className="text-accent-mint" />
            )}
          </div>
          <div className="text-center px-4">
            <p className="text-sm font-semibold text-text-primary">
              {uploading ? "Optimizando y subiendo..." : "Haz clic para subir o arrastra la imagen"}
            </p>
            <p className="text-xs text-text-secondary mt-1">
              Se redimensiona a 800×800 px y se convierte a WebP automáticamente
            </p>
          </div>
        </div>
      )}
      
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />
      {error && <p className="text-xs text-error mt-1">{error}</p>}
    </div>
  );
}