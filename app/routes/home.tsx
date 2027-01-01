import { Link } from "react-router";
import type { Route } from "./+types/home";
import { createApiClient } from "~/api/client";
import { ProductCard } from "~/components/ProductCard";
import { SiteLayout } from "~/components/SiteLayout";
import { STORE_UNIT } from "~/lib/store";
import home from "./home.module.css";
import sf from "~/styles/storefront.module.css";

export async function loader() {
  const api = createApiClient();
  try {
    const [configRes, productsRes] = await Promise.all([
      api.GET("/api/v1/storefront/config/"),
      api.GET("/api/v1/storefront/products/", {
        params: { query: { business_unit: STORE_UNIT, page_size: 8 } },
      }),
    ]);
    const products = productsRes.data?.results ?? [];
    return {
      businessName: configRes.data?.business_name ?? "Kwargana Biz Enterprise",
      featured: products.filter((p) => p.variants.length > 0),
    };
  } catch {
    return { businessName: "Kwargana Biz Enterprise", featured: [] };
  }
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <SiteLayout businessName={loaderData.businessName}>
      <section className={home.hero}>
        <div className={home.heroInner}>
          <h1 className={home.title}>Good paint for every wall.</h1>
          <p className={home.subtitle}>
            Sealed paints and painting tools for homes, shops and building sites. Order here and
            finish on WhatsApp.
          </p>
          <div className={home.actions}>
            <Link to="/shop" className={sf.primaryBtn}>
              Shop paint
            </Link>
            <Link to="/track-order" className={sf.secondaryBtn}>
              Track an order
            </Link>
          </div>
        </div>
        <img
          className={home.heroPicture}
          src="/images/web/hero-home.svg"
          alt="A house being painted, with open paint tins and a brush in front"
          width={1600}
          height={900}
        />
      </section>

      {loaderData.featured.length > 0 && (
        <section className={sf.container} aria-labelledby="products-title">
          <h2 id="products-title" className={sf.pageTitle}>
            From our shelves
          </h2>
          <div className={sf.productGrid}>
            {loaderData.featured.map((product) => (
              <ProductCard key={product.id} product={product} headingLevel={3} />
            ))}
          </div>
        </section>
      )}

      <section className={sf.container} aria-labelledby="bulk-title">
        <div className={home.bulk}>
          <img src="/images/web/unit-paint-shop.svg" alt="" width={800} height={600} />
          <div>
            <h2 id="bulk-title">Painting a whole building?</h2>
            <p>
              Buy more and pay less for each tin. Open a paint to see its bulk price and how many
              you need to get it.
            </p>
            <Link to="/shop" className={sf.secondaryBtn}>
              See prices
            </Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
