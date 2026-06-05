"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useTranslations } from "next-intl";

interface SlugFieldProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  sourceName?: string;
  required?: boolean;
  placeholder?: string;
}

export default function SlugField({
  label,
  value,
  onChange,
  sourceName,
  required = true,
  placeholder,
}: SlugFieldProps) {
  const t = useTranslations("admin.slugField");
  const [isManual, setIsManual] = useState(false);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const stableOnChange = useCallback((newValue: string) => {
    onChangeRef.current(newValue);
  }, []);

  useEffect(() => {
    if (!isManual && sourceName) {
      const generated = sourceName
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");
      stableOnChange(generated);
    }
  }, [sourceName, isManual, stableOnChange]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsManual(true);
    stableOnChange(e.target.value);
  };

  return (
    <div>
      <label className="block text-sm font-medium text-text-secondary mb-1">
        {label || t("label")} {required && <span className="text-error">*</span>}
      </label>
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={value}
          onChange={handleChange}
          placeholder={placeholder || t("placeholder")}
          className="flex-1 bg-bg-secondary/50 border-b-2 border-border-subtle focus:border-accent-mint outline-none py-3 px-4 rounded-t-lg text-text-primary placeholder:text-text-secondary transition-colors"
        />
        {sourceName && !isManual && (
          <span className="text-xs text-accent-cyan">{t("auto")}</span>
        )}
      </div>
    </div>
  );
}
