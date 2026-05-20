"use client";

import { useEffect, useState } from "react";

interface SlugFieldProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  sourceName?: string; // nombre del campo de donde se genera (ej. "name_es")
  required?: boolean;
  placeholder?: string;
}

export default function SlugField({
  label = "Slug",
  value,
  onChange,
  sourceName,
  required = true,
  placeholder = "slug-del-producto",
}: SlugFieldProps) {
  const [isManual, setIsManual] = useState(false);

  // Cuando sourceName cambia, regenerar slug automáticamente (si no es manual)
  useEffect(() => {
    if (!isManual && sourceName) {
      const generated = sourceName
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");
      onChange(generated);
    }
  }, [sourceName, isManual, onChange]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsManual(true);
    onChange(e.target.value);
  };

  return (
    <div>
      <label className="block text-sm font-medium text-text-secondary mb-1">
        {label} {required && <span className="text-error">*</span>}
      </label>
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          className="flex-1 bg-bg-secondary/50 border-b-2 border-border-subtle focus:border-accent-mint outline-none py-3 px-4 rounded-t-lg text-text-primary placeholder:text-text-secondary transition-colors"
        />
        {sourceName && !isManual && (
          <span className="text-xs text-accent-cyan">automático</span>
        )}
      </div>
    </div>
  );
}
