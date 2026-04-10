import type { Product, ProductsResponse } from "./types";

const SUZURI_API_BASE = "https://suzuri.jp/api/v1";

export async function fetchAllProducts(
  userName: string,
  token: string
): Promise<Product[]> {
  const allProducts: Product[] = [];
  let offset = 0;
  const limit = 50;
  let hasNext = true;

  while (hasNext) {
    const params = new URLSearchParams({
      userName,
      limit: String(limit),
      offset: String(offset),
    });

    const res = await fetch(`${SUZURI_API_BASE}/products?${params}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      throw new Error(`SUZURI API error: ${res.status}`);
    }

    const data: ProductsResponse = await res.json();
    allProducts.push(...data.products);
    hasNext = data.meta.hasNext;
    offset += limit;
  }

  return allProducts.filter((p) => p.published);
}
