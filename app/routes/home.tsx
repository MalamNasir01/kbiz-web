import { Link } from "react-router";
import type { Route } from "./+types/home";
import { createApiClient } from "~/api/client";
import { ProductCard } from "~/components/ProductCard";
import { SiteLayout } from "~/components/SiteLayout";
import { unitImageUrl } from "~/lib/productImage";
import home from "./home.module.css";
import sf from "~/styles/storefront.module.css";

export async function loader() {
  const api = createApiClient();
  try {
    const [configRes, unitsRes, productsRes] = await Promise.all([
      api.GET("/api/v1/storefront/config/"),
      api.GET("/api/v1/storefront/units/"),
      api.GET("/api/v1/storefront/products/"),
    ]);
    // Only open a door to a shop that has something on its shelves
    const units = await Promise.all(
      (unitsRes.data ?? []).map(async (unit) => {
        const res = await api.GET("/api/v1/storefront/products/", {
          params: { query: { business_unit: unit.slug, page_size: 1 } },
        });
        return { ...unit, hasProducts: res.data ? res.data.count > 0 : true };
      }),
    );
    return {
      businessName: configRes.data?.business_name ?? "Kwargana Biz Enterprise",
      units: units.filter((unit) => unit.hasProducts),
      featured: (productsRes.data?.results ?? []).slice(0, 8),
    };
  } catch {
    return {
      businessName: "Kwargana Biz Enterprise",
      units: [],
      featured: [],
    };
  }
}

const DOOR_COLOURS = [home.doorRust, home.doorGreen, home.doorOchre];

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <SiteLayout businessName={loaderData.businessName}>
      <section className={home.hero}>
        <div className={home.heroInner}>
          <h1 className={home.title}>Paint for your walls. Food from our farm.</h1>
          <p className={home.subtitle}>
            Sealed paints, fresh eggs and farm produce, with lower prices when you buy more. Order
            here and finish on WhatsApp.
          </p>
          <div className={home.actions}>
            <Link to="/shop" className={sf.primaryBtn}>
              Start shopping
            </Link>
            <Link to="/track-order" className={sf.secondaryBtn}>
              Track an order
            </Link>
          </div>
        </div>
        <img
          className={home.heroPicture}
          src="/images/web/hero-home.svg"
          alt="Paint tins, fresh eggs and a basket of farm produce in front of green fields"
          width={1600}
          height={900}
        />
      </section>

      {loaderData.units.length > 0 && (
        <section className={sf.container} aria-labelledby="shops-title">
          <h2 id="shops-title" className={sf.pageTitle}>
            What do you need today?
          </h2>
          <div className={home.doors}>
            {loaderData.units.map((unit, index) => (
              <Link
                key={unit.id}
                to={`/shop?business_unit=${encodeURIComponent(unit.slug ?? "")}`}
                className={`${home.door} ${DOOR_COLOURS[index % DOOR_COLOURS.length]}`}
              >
                <img src={unitImageUrl(unit.slug || unit.name)} alt="" width={800} height={600} />
                <span className={home.doorName}>{unit.name}</span>
                {unit.description && <span className={home.doorText}>{unit.description}</span>}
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
    </SiteLayout>
  );
}
