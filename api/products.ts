import type { VercelRequest, VercelResponse } from "@vercel/node";
import { fetchAllProducts } from "../lib/suzuri-client";
import { groupByMaterial } from "../lib/utils";

export default async function handler(
  _req: VercelRequest,
  res: VercelResponse
) {
  const token = process.env.SUZURI_API_TOKEN;

  if (!token) {
    return res.status(500).json({ error: "API token not configured" });
  }

  try {
    const products = await fetchAllProducts("yukyu30", token);
    const groups = groupByMaterial(products);

    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=600");
    return res.status(200).json({ products, groups });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown error";
    return res.status(502).json({ error: message });
  }
}
