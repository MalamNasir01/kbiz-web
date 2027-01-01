import { createApiClient } from "~/api/client";
import { STORE_UNIT } from "~/lib/store";

export async function loader() {
  const siteUrl = (process.env.SITE_URL || "http://localhost:5173").replace(/\/$/, "");
  const staticPaths = [
    "/",
    "/shop",
    "/track-order",
    "/about",
    "/contact",
    "/delivery",
    "/returns",
    "/privacy",
  ];

  const productPaths: string[] = [];
  try {
    const api = createApiClient();
    const res = await api.GET("/api/v1/storefront/products/", {
      params: { query: { business_unit: STORE_UNIT, page_size: 100 } },
    });
    for (const p of res.data?.results ?? []) {
      productPaths.push(`/product/${p.slug}`);
    }
  } catch {
    // Graceful fallback if API is unreachable during build/boot
  }

  const urls = [...staticPaths, ...productPaths]
    .map((path) => `  <url><loc>${siteUrl}${path}</loc></url>`)
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
