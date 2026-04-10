const SUZURI_API_BASE = "https://suzuri.jp/api/v1";

function groupByMaterial(products) {
  const map = new Map();
  for (const product of products) {
    const { id, title } = product.material;
    if (!map.has(id)) {
      map.set(id, { materialId: id, materialTitle: title, products: [] });
    }
    map.get(id).products.push(product);
  }
  return Array.from(map.values());
}

module.exports = async function handler(req, res) {
  const token = process.env.SUZURI_API_TOKEN;

  if (!token) {
    return res.status(500).json({ error: "API token not configured" });
  }

  try {
    const allProducts = [];
    let offset = 0;
    const limit = 50;
    let hasNext = true;

    while (hasNext) {
      const params = new URLSearchParams({
        userName: "yukyu30",
        limit: String(limit),
        offset: String(offset),
      });

      const apiRes = await fetch(
        `${SUZURI_API_BASE}/products?${params}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (!apiRes.ok) {
        const text = await apiRes.text();
        return res
          .status(502)
          .json({ error: `SUZURI API error: ${apiRes.status}`, detail: text });
      }

      const data = await apiRes.json();
      allProducts.push(...(data.products ?? []));
      hasNext = data.meta?.hasNext ?? false;
      offset += limit;
    }

    const products = allProducts.filter((p) => p.published);
    const groups = groupByMaterial(products);

    res.setHeader(
      "Cache-Control",
      "s-maxage=3600, stale-while-revalidate=600"
    );
    return res.status(200).json({ products, groups });
  } catch (error) {
    return res.status(500).json({
      error: error.message || "Unknown error",
    });
  }
};
