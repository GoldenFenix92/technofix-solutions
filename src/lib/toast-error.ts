/**
 * Toast helper for API errors.
 * Translates the errorKey if available, falls back to raw error string.
 *
 * Usage:
 *   toastApiError(t, addToast, err, "admin.errors.saveError", "error")
 *   // Shows: "Error al guardar: [translated error]"
 */
export function toastApiError(
  t: (key: string, opts?: any) => string,
  addToast: (message: string, type?: "success" | "error" | "warning" | "info") => void,
  err: { error?: string; errorKey?: string; message?: string },
  prefixKey: string,
  type: "error" | "warning" = "error"
) {
  const errMsg = err.error || err.message || t("admin.errors.unknown");
  const errKey = err.errorKey || "";

  let translated: string;
  if (errKey) {
    const key = errKey.startsWith("admin.errors.") ? errKey : `admin.errors.${errKey}`;
    translated = t(key);
    // If translation returns the key itself (missing), fall back to the raw error
    if (translated === key) translated = errMsg;
  } else {
    translated = errMsg;
  }

  addToast(`${t(prefixKey)}: ${translated}`, type);
}
