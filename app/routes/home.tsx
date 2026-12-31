import { Link } from "react-router";
import type { Route } from "./+types/home";
import { createApiClient } from "~/api/client";
import { SiteLayout } from "~/components/SiteLayout";
import { StockBadge } from "~/components/StockBadge";
import { formatNairaFromKobo } from "~/lib/money";
import heroStyles from "./home.module.css";
import sf from "~/styles/storefront.module.css";

export async function loader() {
  const api = createApiClient();
  try {
    const [configRes, unitsRes, productsRes] = await Promise.all([
      api.GET("/api/v1/storefront/config/"),
      api.GET("/api/v1/storefront/units/"),
      api.GET("/api/v1/storefront/products/"),
    ]);
    return {
      businessName: configRes.data?.business_name ?? "Kwargana Biz Enterprise",
      units: unitsRes.data ?? [],
      featured: (productsRes.data?.results ?? []).slice(0, 6),
    };
  } catch {
    return {
      businessName: "Kwargana Biz Enterprise",
      units: [],
      featured: [],
    };
  }
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <SiteLayout businessName={loaderData.businessName}>
      <section className={heroStyles.hero}>
        <div className={heroStyles.heroInner}>
          <h1 className={heroStyles.title}>
            Sealed Architectural Paints &amp; Fresh Farm Produce
          </h1>
          <p className={heroStyles.subtitle}>
            Shop directly from {loaderData.businessName}. Browse live stock across our Paint Shop,
            Poultry, and Crop Farm, unlock wholesale discounts automatically, and finish your order
            smoothly on WhatsApp.
          </p>
          <div style={{ marginTop: "1.5rem", display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <Link to="/shop" className={sf.primaryBtn}>
              Browse All Products
            </Link>
            <Link to="/track-order" className={sf.secondaryBtn}>
              Track an Order
            </Link>
          </div>
        </div>
      </section>

      <section className={sf.container}>
        <h2 className={sf.pageTitle}>Shop by Business</h2>
        <div className={heroStyles.grid}>
          {loaderData.units.map((unit) => (
            <article key={unit.id} className={heroStyles.card}>
              <h3>{unit.name}</h3>
              <p>{unit.description || "Explore products from this unit."}</p>
              <div style={{ marginTop: "1rem" }}>
                <Link to={`/shop?business_unit=${encodeURIComponent(unit.slug ?? "")}`}>
                  Shop {unit.name} →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {loaderData.featured.length > 0 && (
        <section className={sf.container}>
          <h2 className={sf.pageTitle}>Featured Products</h2>
          <div className={sf.productGrid}>
            {loaderData.featured.map((prod) => {
              const first = prod.variants[0];
              return (
                <article key={prod.id} className={sf.card}>
                  <span className={sf.muted}>{prod.business_unit_name}</span>
                  <h3 className={sf.cardTitle}>
                    <Link to={`/product/${prod.slug}`}>{prod.name}</Link>
                  </h3>
                  {first && (
                    <>
                      <div className={sf.price}>
                        {formatNairaFromKobo(first.retail_price_kobo)}
                      </div>
                      <div className={sf.wholesaleHint}>
                        Wholesale: {formatNairaFromKobo(first.wholesale_price_kobo)} (min{" "}
                        {first.min_wholesale_qty})
                      </div>
                      <div>
                        <StockBadge state={first.stock_state} />
                      </div>
                    </>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}
    </SiteLayout>
  );
}
