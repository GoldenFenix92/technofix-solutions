"use client";

import { useTheme } from "@/context/ThemeContext";
import { groupOrderItems, type GroupedItem } from "@/lib/order-items";
import { formatPrice } from "@/lib/formatPrice";

function itemImage(item: GroupedItem, theme: string): string {
  const url = item.products?.image_url;
  if (!url || url === "/images/placeholder-product.png" || url === "/images/placeholder-product.svg") {
    return theme === "dark" ? "/images/placeholder-product-dark.webp" : "/images/placeholder-product-light.webp";
  }
  return url;
}

function StandaloneItemCard({ item, compact }: { item: GroupedItem; compact?: boolean }) {
  const { theme } = useTheme();
  const sv = item.selected_variation || item.selectedVariation;
  const name = item.products?.name_es || item.name || "Producto";
  const price = item.price_at_time ?? item.price ?? 0;

  return (
    <div className="flex items-center gap-3 bg-bg-primary rounded-lg p-3">
      <img src={itemImage(item, theme)} alt={name} className={`object-cover rounded-lg ${compact ? "w-10 h-10" : "w-12 h-12"}`} />
      <div className="flex-1 min-w-0">
        <p className={`text-text-primary font-semibold ${compact ? "text-xs" : "text-sm"}`}>{name}</p>
        {sv && !sv._bundle_id && (
          <p className="text-[11px] text-accent-cyan font-semibold">Var: {sv.name_es}</p>
        )}
        <p className="text-text-secondary text-xs">{item.quantity} × {formatPrice(price)}</p>
      </div>
      <p className="font-medium text-text-primary text-sm">{formatPrice(item.quantity * price)}</p>
    </div>
  );
}

export function OrderItemsList({ items, compact }: { items: GroupedItem[]; compact?: boolean }) {
  const { theme } = useTheme();
  const { bundles, standalone } = groupOrderItems(items);

  return (
    <div className="space-y-2">
      {standalone.map((item) => (
        <StandaloneItemCard key={item.id} item={item} compact={compact} />
      ))}
      {bundles.map((group) => {
        const bundleTotal = group.items.reduce((sum, si) => {
          const p = si.price_at_time ?? si.price ?? 0;
          return sum + si.quantity * p;
        }, 0);

        return (
          <div key={group.bundleId} className="bg-bg-primary rounded-xl p-3 border border-accent-mint/20">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-accent-mint">Paquete</span>
                <h4 className="text-sm font-bold text-text-primary">{group.bundleName}</h4>
              </div>
              <p className="text-xs font-semibold text-text-primary">{formatPrice(bundleTotal)}</p>
            </div>
            <div className="space-y-1.5">
              {group.items.map((si) => {
                const name = si.products?.name_es || si.name || "Producto";
                const price = si.price_at_time ?? si.price ?? 0;
                return (
                  <div key={si.id} className="flex items-center gap-2 pl-3">
                    <img src={itemImage(si, theme)} alt={name} className="w-8 h-8 object-cover rounded-md" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-text-primary truncate">{name}</p>
                      <p className="text-[10px] text-text-secondary">{si.quantity} × {formatPrice(price)}</p>
                    </div>
                    <p className="text-[11px] font-medium text-text-primary">{formatPrice(si.quantity * price)}</p>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function OrderItemsPrintTable({ items }: { items: GroupedItem[] }) {
  const { bundles, standalone } = groupOrderItems(items);

  const allRows: { label: string; quantity: number; unitPrice: number; total: number; isBundleHeader?: boolean; isSubItem?: boolean }[] = [];

  for (const item of standalone) {
    const name = item.products?.name_es || item.name || "Producto";
    const price = item.price_at_time ?? item.price ?? 0;
    allRows.push({ label: name, quantity: item.quantity, unitPrice: price, total: item.quantity * price });
  }

  for (const group of bundles) {
    const groupTotal = group.items.reduce((sum, si) => {
      const p = si.price_at_time ?? si.price ?? 0;
      return sum + si.quantity * p;
    }, 0);
    allRows.push({ label: `PAQUETE: ${group.bundleName}`, quantity: 1, unitPrice: groupTotal, total: groupTotal, isBundleHeader: true });
    for (const si of group.items) {
      const name = si.products?.name_es || si.name || "Producto";
      const price = si.price_at_time ?? si.price ?? 0;
      allRows.push({ label: `  ${name}`, quantity: si.quantity, unitPrice: price, total: si.quantity * price, isSubItem: true });
    }
  }

  return (
    <table className="w-full text-left border-collapse text-xs">
      <thead>
        <tr className="border-b border-gray-300 text-gray-500 font-mono">
          <th className="py-2">Descripción</th>
          <th className="py-2 text-center">Cantidad</th>
          <th className="py-2 text-right">Precio Unitario</th>
          <th className="py-2 text-right">Total</th>
        </tr>
      </thead>
      <tbody>
        {allRows.map((row, i) => (
          <tr key={i} className="border-b border-gray-100 text-black">
            <td className={`py-2 font-medium ${row.isSubItem ? "text-gray-500 text-[10px]" : ""} ${row.isBundleHeader ? "font-bold text-xs" : ""}`}>
              {row.label}
            </td>
            <td className={`py-2 text-center ${row.isSubItem ? "text-gray-500" : ""}`}>{row.quantity}</td>
            <td className={`py-2 text-right ${row.isSubItem ? "text-gray-500" : ""}`}>{formatPrice(row.unitPrice)}</td>
            <td className={`py-2 text-right font-semibold ${row.isSubItem ? "text-gray-500" : ""}`}>{formatPrice(row.total)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
