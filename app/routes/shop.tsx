import type { Route } from "./+types/shop";
import { createApiClient } from "~/api/client";
import type { components } from "~/api/schema";
import { ProductCard } from "~/components/ProductCard";
import { SiteLayout } from "~/components/SiteLayout";
import { STORE_UNIT } from "~/lib/store";
import sf from "~/styles/storefront.module.css";

export function meta() {
  return [
    { title: "Our Paints — Kwargana Biz Enterprise" },
    {
      name: "description",
      content: "Every paint we have on the shelf now, with sizes, prices and what is in stock.",
    },
  ];
}

/** Everything on sale, just as it is set up in the admin. */
export async function loader() {
  const api = createApiClient();
  const products: components["schemas"]["StorefrontProduct"][] = [];
  for (let page = 1; ; page += 1) {
    const { data } = await api.GET("/api/v1/storefront/products/", {
      params: { query: { business_unit: STORE_UNIT, page, page_size: 200 } },
    });
    products.push(...(data?.results ?? []));
    if (!data?.next) break;
  }
  // A paint with every size taken off sale has nothing to buy
  return { products: products.filter((p) => p.variants.length > 0) };
}

export default function Shop({ loaderData: { products } }: Route.ComponentProps) {
  return (
    <SiteLayout>
      <div className={sf.container}>
        <h1 className={sf.pageTitle}>Our paints</h1>
        {products.length === 0 ? (
          <div className={`${sf.panel} ${sf.centered}`}>
            <img className={sf.scene} src="/images/web/no-results.svg" alt="" width={600} height={440} />
            <p className={sf.muted}>We are stocking the shelves. Please come back soon.</p>
          </div>
        ) : (
          <div className={sf.productGrid}>
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
