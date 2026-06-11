export interface GroupedItem {
  id: number;
  product_id: number;
  quantity: number;
  price_at_time: number;
  selected_variation?: Record<string, any> | null;
  selectedVariation?: Record<string, any> | null;
  products?: { name_es?: string; image_url?: string } | null;
  name?: string;
  price?: number;
  isBundle?: boolean;
}

export interface BundleGroup {
  bundleId: number;
  bundleName: string;
  items: GroupedItem[];
}

export interface GroupedResult {
  bundles: BundleGroup[];
  standalone: GroupedItem[];
}

export function groupOrderItems(items: GroupedItem[]): GroupedResult {
  const bundleMap = new Map<number, BundleGroup>();
  const standalone: GroupedItem[] = [];

  for (const item of items) {
    const sv = item.selected_variation || item.selectedVariation;
    if (sv?._bundle_id) {
      const bid = sv._bundle_id;
      if (!bundleMap.has(bid)) {
        bundleMap.set(bid, { bundleId: bid, bundleName: sv._bundle_name, items: [] });
      }
      bundleMap.get(bid)!.items.push(item);
    } else {
      standalone.push(item);
    }
  }

  return { bundles: Array.from(bundleMap.values()), standalone };
}

export function renderItemsText(items: GroupedItem[]): string {
  const { bundles, standalone } = groupOrderItems(items);
  const lines: string[] = [];

  for (const item of standalone) {
    const sv = item.selected_variation || item.selectedVariation;
    const varText = sv && !sv._bundle_id ? ` [Var: ${sv.name_es}]` : "";
    const name = item.products?.name_es || item.name || "Producto";
    const price = item.price_at_time ?? item.price ?? 0;
    const prefix = item.isBundle ? "PAQUETE: " : "";
    lines.push(`${item.quantity}x ${prefix}${name}${varText} - $${(item.quantity * price).toFixed(2)} MXN`);
  }

  for (const group of bundles) {
    lines.push(`PAQUETE: ${group.bundleName}`);
    for (const si of group.items) {
      const name = si.products?.name_es || si.name || "Producto";
      const price = si.price_at_time ?? si.price ?? 0;
      lines.push(`  ${si.quantity}x ${name} - $${(si.quantity * price).toFixed(2)} MXN`);
    }
  }

  return lines.join("\n");
}
