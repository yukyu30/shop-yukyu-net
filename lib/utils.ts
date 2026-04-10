import type { Product, MaterialGroup } from "./types";

export function formatPrice(price: number): string {
  return `¥${price.toLocaleString("ja-JP")}`;
}

export function isOnSale(product: Product): boolean {
  return product.discountedPriceWithTax < product.priceWithTax;
}

export function groupByMaterial(products: Product[]): MaterialGroup[] {
  const map = new Map<number, MaterialGroup>();

  for (const product of products) {
    const { id, title } = product.material;
    if (!map.has(id)) {
      map.set(id, { materialId: id, materialTitle: title, products: [] });
    }
    map.get(id)!.products.push(product);
  }

  return Array.from(map.values());
}
