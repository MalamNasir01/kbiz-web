import { Form, Link, useSearchParams } from "react-router";
import type { Route } from "./+types/shop";
import { createApiClient } from "~/api/client";
import { SiteLayout } from "~/components/SiteLayout";
import { StockBadge } from "~/components/StockBadge";
import { formatNairaFromKobo } from "~/lib/money";
import sf from "~/styles/storefront.module.css";

export function meta() {
  return [
    { title: "Shop — Kwargana Biz Enterprise" },
    {
      name: "description",
      content: "Browse sealed paint containers, fresh eggs, and farm produce with live stock status.",
    },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const business_unit = url.searchParams.get("business_unit") || undefined;
  const search = url.searchParams.get("search") || undefined;
  const colour = url.searchParams.get("colour") || undefined;
  const size = url.searchParams.get("size") || undefined;
  const ordering = url.searchParams.get("ordering") || undefined;

  const api = createApiClient();
  const [unitsRes, productsRes] = await Promise.all([
    api.GET("/api/v1/storefront/units/"),
    api.GET("/api/v1/storefront/products/", {
      params: {
        query: {
          search,
          ordering,
          business_unit,
          colour,
          size,
        },
      },
    }),
  ]);
  return {
    units: unitsRes.data ?? [],
    products: productsRes.data?.results ?? [],
  };
}

export default function Shop({ loaderData }: Route.ComponentProps) {
  const [params] = useSearchParams();

  return (
    <SiteLayout>
      <div className={sf.container}>
        <h1 className={sf.pageTitle}>Shop Products</h1>

        <Form method="get" className={sf.filterBar}>
          <div className={sf.field}>
            <label htmlFor="f-search">Search</label>
            <input
              id="f-search"
              name="search"
              type="search"
              defaultValue={params.get("search") ?? ""}
              placeholder="Paint, eggs, SKU..."
            />
          </div>
          <div className={sf.field}>
            <label htmlFor="f-unit">Business Unit</label>
            <select
              id="f-unit"
              name="business_unit"
              defaultValue={params.get("business_unit") ?? ""}
            >
              <option value="">All businesses</option>
              {loaderData.units.map((u) => (
                <option key={u.id} value={u.slug}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>
          <div className={sf.field}>
            <label htmlFor="f-colour">Colour</label>
            <input
              id="f-colour"
              name="colour"
              defaultValue={params.get("colour") ?? ""}
              placeholder="e.g. White"
            />
          </div>
          <div className={sf.field}>
            <label htmlFor="f-size">Size / Pack</label>
            <input
              id="f-size"
              name="size"
              defaultValue={params.get("size") ?? ""}
              placeholder="e.g. 4L, 20L"
            />
          </div>
          <div className={sf.field}>
            <label htmlFor="f-sort">Sort By</label>
            <select id="f-sort" name="ordering" defaultValue={params.get("ordering") ?? ""}>
              <option value="">Name (A–Z)</option>
              <option value="price">Price: Low to High</option>
              <option value="-price">Price: High to Low</option>
              <option value="-created_at">Newest</option>
            </select>
          </div>
          <button type="submit" className={sf.primaryBtn}>
            Apply Filters
          </button>
        </Form>

        {loaderData.products.length === 0 ? (
          <div className={sf.panel}>
            <p className={sf.muted}>No products matched your filters. Try clearing a filter.</p>
          </div>
        ) : (
          <div className={sf.productGrid}>
            {loaderData.products.map((prod) => {
              const first = prod.variants[0];
              return (
                <article key={prod.id} className={sf.card}>
                  <span className={sf.muted}>
                    {prod.business_unit_name} · {prod.category_name}
                  </span>
                  <h2 className={sf.cardTitle}>
                    <Link to={`/product/${prod.slug}`}>{prod.name}</Link>
                  </h2>
                  {prod.colour && <p className={sf.muted}>Colour: {prod.colour}</p>}
                  {first && (
                    <>
                      <div className={sf.price}>
                        {formatNairaFromKobo(first.retail_price_kobo)}
                      </div>
                      <div className={sf.wholesaleHint}>
                        Wholesale {formatNairaFromKobo(first.wholesale_price_kobo)} from{" "}
                        {first.min_wholesale_qty} {first.uom_code}
                      </div>
                      <div>
                        <StockBadge state={first.stock_state} />
                      </div>
                    </>
                  )}
                  <div style={{ marginTop: "auto", paddingTop: "0.5rem" }}>
                    <Link to={`/product/${prod.slug}`} className={sf.secondaryBtn}>
                      Select Size &amp; Order
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
