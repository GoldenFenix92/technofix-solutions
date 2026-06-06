"use client";

import PasswordInput from "@/components/PasswordInput";

interface FormFieldProps {
  label: string;
  name: string;
  type?: string;
  value: string | number | null;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  required?: boolean;
  placeholder?: string;
  maxLength?: number;
  options?: { value: string; label: string }[];
}

export default function FormField({
  label,
  name,
  type = "text",
  value,
  onChange,
  required = false,
  placeholder,
  maxLength,
  options,
}: FormFieldProps) {
  const baseInputClasses =
    "w-full px-4 py-2.5 bg-bg-primary border border-border-subtle rounded-xl text-text-primary text-sm focus:border-accent-mint focus:ring-1 focus:ring-accent-mint outline-none transition-all placeholder:text-text-secondary/50 font-sans";

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
        {label} {required && <span className="text-error">*</span>}
      </label>

      {type === "select" ? (
        <select
          id={name}
          name={name}
          value={value ?? ""}
          onChange={onChange}
          required={required}
          className={baseInputClasses}
        >
          {options?.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : type === "textarea" ? (
        <textarea
          id={name}
          name={name}
          value={value ?? ""}
          onChange={onChange}
          required={required}
          placeholder={placeholder}
          rows={4}
          maxLength={maxLength}
          className={baseInputClasses}
        />
      ) : type === "password" ? (
        <PasswordInput
          value={value?.toString() ?? ""}
          onChange={onChange as (e: React.ChangeEvent<HTMLInputElement>) => void}
          placeholder={placeholder}
          maxLength={maxLength}
          className={baseInputClasses}
        />
      ) : (
        <input
          id={name}
          name={name}
          type={type}
          value={value ?? ""}
          onChange={onChange}
          required={required}
          placeholder={placeholder}
          maxLength={maxLength}
          className={baseInputClasses}
        />
      )}
    </div>
  );
}
