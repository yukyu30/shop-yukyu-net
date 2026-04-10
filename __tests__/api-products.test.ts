import { describe, it, expect, vi, beforeEach } from "vitest";
import { fetchAllProducts } from "@/lib/suzuri-client";
import type { Product } from "@/lib/types";

const mockProduct: Product = {
  id: 12345,
  title: "テスト商品 Tシャツ",
  published: true,
  sampleImageUrl: "https://lens.suzuri.jp/v3/500x500/t-shirt/test.webp",
  sampleUrl: "https://suzuri.jp/yukyu30/12345/t-shirt/s/white",
  priceWithTax: 2910,
  discountedPriceWithTax: 2910,
  item: { id: 1, humanizeName: "スタンダードTシャツ" },
  material: { id: 100, title: "テスト" },
};

describe("fetchAllProducts", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("SUZURI APIから商品一覧を取得できる", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          products: [mockProduct],
          meta: { hasNext: false },
        }),
    });

    const products = await fetchAllProducts("yukyu30", "test-token");

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("userName=yukyu30"),
      expect.objectContaining({
        headers: { Authorization: "Bearer test-token" },
      })
    );
    expect(products).toHaveLength(1);
    expect(products[0].title).toBe("テスト商品 Tシャツ");
  });

  it("ページネーションで全商品を取得する", async () => {
    const page1Products = Array.from({ length: 50 }, (_, i) => ({
      ...mockProduct,
      id: i,
      title: `商品${i}`,
    }));
    const page2Products = [{ ...mockProduct, id: 50, title: "商品50" }];

    let callCount = 0;
    global.fetch = vi.fn().mockImplementation(() => {
      callCount++;
      if (callCount === 1) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              products: page1Products,
              meta: { hasNext: true },
            }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            products: page2Products,
            meta: { hasNext: false },
          }),
      });
    });

    const products = await fetchAllProducts("yukyu30", "test-token");

    expect(global.fetch).toHaveBeenCalledTimes(2);
    expect(products).toHaveLength(51);
  });

  it("非公開商品をフィルタリングする", async () => {
    const unpublishedProduct = {
      ...mockProduct,
      id: 999,
      published: false,
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          products: [mockProduct, unpublishedProduct],
          meta: { hasNext: false },
        }),
    });

    const products = await fetchAllProducts("yukyu30", "test-token");

    expect(products).toHaveLength(1);
    expect(products[0].id).toBe(12345);
  });

  it("APIエラー時に例外をスローする", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
    });

    await expect(fetchAllProducts("yukyu30", "test-token")).rejects.toThrow(
      "SUZURI API error: 401"
    );
  });
});
