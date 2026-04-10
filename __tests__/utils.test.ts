import { describe, it, expect } from "vitest";
import { formatPrice, isOnSale, groupByMaterial } from "@/lib/utils";
import type { Product } from "@/lib/types";

describe("formatPrice", () => {
  it("数値を日本円表記にフォーマットする", () => {
    expect(formatPrice(3725)).toBe("¥3,725");
  });

  it("0円をフォーマットする", () => {
    expect(formatPrice(0)).toBe("¥0");
  });

  it("大きな金額をフォーマットする", () => {
    expect(formatPrice(12345)).toBe("¥12,345");
  });
});

describe("isOnSale", () => {
  it("割引価格が通常価格より安い場合 true を返す", () => {
    const product = {
      priceWithTax: 3725,
      discountedPriceWithTax: 3025,
    } as Product;
    expect(isOnSale(product)).toBe(true);
  });

  it("割引価格と通常価格が同じ場合 false を返す", () => {
    const product = {
      priceWithTax: 2500,
      discountedPriceWithTax: 2500,
    } as Product;
    expect(isOnSale(product)).toBe(false);
  });
});

describe("groupByMaterial", () => {
  it("素材ごとに商品をグループ化する", () => {
    const products: Product[] = [
      {
        id: 1,
        title: "韓国旅行 Tシャツ",
        published: true,
        sampleImageUrl: "https://example.com/1.webp",
        sampleUrl: "https://suzuri.jp/1",
        priceWithTax: 3000,
        discountedPriceWithTax: 3000,
        item: { id: 1, humanizeName: "Tシャツ" },
        material: { id: 100, title: "韓国旅行" },
      },
      {
        id: 2,
        title: "韓国旅行 ステッカー",
        published: true,
        sampleImageUrl: "https://example.com/2.webp",
        sampleUrl: "https://suzuri.jp/2",
        priceWithTax: 500,
        discountedPriceWithTax: 500,
        item: { id: 2, humanizeName: "ステッカー" },
        material: { id: 100, title: "韓国旅行" },
      },
      {
        id: 3,
        title: "とりお Tシャツ",
        published: true,
        sampleImageUrl: "https://example.com/3.webp",
        sampleUrl: "https://suzuri.jp/3",
        priceWithTax: 2500,
        discountedPriceWithTax: 2500,
        item: { id: 1, humanizeName: "Tシャツ" },
        material: { id: 200, title: "とりお" },
      },
    ];

    const groups = groupByMaterial(products);

    expect(groups).toHaveLength(2);
    expect(groups[0].materialTitle).toBe("韓国旅行");
    expect(groups[0].products).toHaveLength(2);
    expect(groups[1].materialTitle).toBe("とりお");
    expect(groups[1].products).toHaveLength(1);
  });

  it("空配列を渡すと空配列を返す", () => {
    const groups = groupByMaterial([]);
    expect(groups).toHaveLength(0);
  });
});
