export function formatPrice(value: number | null | undefined): string {
  if (value == null || isNaN(value)) return "$0.00 MXN";
  return `$${value.toLocaleString("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} MXN`;
}

export function formatPriceValue(value: number | null | undefined): string {
  if (value == null || isNaN(value)) return "$0.00";
  return `$${value.toLocaleString("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
