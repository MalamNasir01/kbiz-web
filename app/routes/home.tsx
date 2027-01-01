import { Link } from "react-router";
import type { Route } from "./+types/home";
import { createApiClient } from "~/api/client";
import { ProductCard } from "~/components/ProductCard";
import { SiteLayout } from "~/components/SiteLayout";
import { illustrationUrl } from "~/lib/productImage";
import { STORE_UNIT } from "~/lib/store";
import home from "./home.module.css";
import sf from "~/styles/storefront.module.css";

export async function loader() {
  const api = createApiClient();
  try {
    const [configRes, productsRes] = await Promise.all([
      api.GET("/api/v1/storefront/config/"),
      api.GET("/api/v1/storefront/products/", {
        params: { query: { business_unit: STORE_UNIT, page_size: 100 } },
      }),
    ]);
    const products = productsRes.data?.results ?? [];
    return {
      businessName: configRes.data?.business_name ?? "Kwargana Biz Enterprise",
      // Only colours that are really on the shelves
      colours: [...new Set(products.map((p) => p.colour).filter(Boolean))].slice(0, 6),
      featured: products.slice(0, 8),
    };
  } catch {
    return { businessName: "Kwargana Biz Enterprise", colours: [], featured: [] };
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

      {loaderData.colours.length > 1 && (
        <section className={sf.container} aria-labelledby="colours-title">
          <h2 id="colours-title" className={sf.pageTitle}>
            Pick a colour
          </h2>
          <div className={home.colours}>
            {loaderData.colours.map((colour) => (
              <Link
                key={colour}
                to={`/shop?colour=${encodeURIComponent(colour)}`}
                className={home.colour}
              >
                <img
                  src={illustrationUrl({ name: "Paint", colour })}
                  alt=""
                  width={400}
                  height={360}
                />
                {colour}
              </Link>
            ))}
          </div>
        </section>
      )}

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
              Buy more and pay less for each tin. Every product shows its wholesale price and how
              many you need to get it.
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
