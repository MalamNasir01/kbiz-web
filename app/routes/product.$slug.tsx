import { useState } from "react";
import { Link } from "react-router";
import type { Route } from "./+types/product.$slug";
import { createApiClient } from "~/api/client";
import { ProductPicture } from "~/components/ProductPicture";
import { SiteLayout } from "~/components/SiteLayout";
import { StockBadge } from "~/components/StockBadge";
import { useCart } from "~/lib/cart";
import { formatNairaFromKobo } from "~/lib/money";
import { STORE_UNIT } from "~/lib/store";
import sf from "~/styles/storefront.module.css";

export function meta({ data }: Route.MetaArgs) {
  if (!data?.product) {
    return [{ title: "Product Not Found — Kwargana Biz Enterprise" }];
  }
  return [
    { title: `${data.product.name} — Kwargana Biz Enterprise` },
    {
      name: "description",
      content:
        data.product.description ||
        `Buy ${data.product.name} from Kwargana Biz Enterprise.`,
    },
    // The picture WhatsApp and Facebook show when someone shares the link
    ...(data.product.image_url
      ? [
          { property: "og:title", content: data.product.name },
          { property: "og:image", content: data.product.image_url },
        ]
      : []),
  ];
}

export async function loader({ params }: Route.LoaderArgs) {
  const api = createApiClient();
  const res = await api.GET("/api/v1/storefront/products/{slug}/", {
    params: { path: { slug: params.slug } },
  });
  if (res.error || !res.data || res.data.business_unit_slug !== STORE_UNIT) {
    throw new Response("Product not found", { status: 404 });
  }
  return { product: res.data };
}

export default function ProductDetail({ loaderData }: Route.ComponentProps) {
  const { product } = loaderData;
  const { addItem } = useCart();
  const [selectedId, setSelectedId] = useState(product.variants[0]?.id ?? "");
  const [qty, setQty] = useState(1);
  const [addedMsg, setAddedMsg] = useState("");

  const variant = product.variants.find((v) => v.id === selectedId) ?? product.variants[0];
  const minWs = variant ? Number.parseFloat(variant.min_wholesale_qty) : 1;
  const hasBulkPrice = Boolean(variant && variant.wholesale_price_kobo < variant.retail_price_kobo);
  const isWholesale = hasBulkPrice && qty >= minWs;

  const picture = {
    name: product.name,
    category: product.category_name,
    unit: product.business_unit_name,
    colour: product.colour,
    imageUrl: variant?.image_url || product.image_url,
  };

  const jsonLd = variant
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        description: product.description,
        sku: variant.sku,
        ...(picture.imageUrl ? { image: picture.imageUrl } : {}),
        offers: {
          "@type": "Offer",
          priceCurrency: "NGN",
          price: (variant.retail_price_kobo / 100).toFixed(2),
          availability:
            variant.stock_state === "out_of_stock"
              ? "https://schema.org/OutOfStock"
              : "https://schema.org/InStock",
        },
      }
    : null;

  function handleAddToCart() {
    if (!variant) return;
    addItem(
      {
        variantId: variant.id,
        productName: product.name,
        productSlug: product.slug,
        sizeLabel: variant.size_label,
        uomCode: variant.uom_code,
        sku: variant.sku,
        retailPriceKobo: variant.retail_price_kobo,
        wholesalePriceKobo: variant.wholesale_price_kobo,
        minWholesaleQty: minWs,
        picture,
      },
      qty,
    );
    setAddedMsg(`Added ${qty} × ${product.name} (${variant.size_label || variant.sku}) to cart.`);
  }

  return (
    <SiteLayout>
      <div className={sf.container}>
        {jsonLd && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          />
        )}

        <p>
          <Link to="/shop">← Back to Shop</Link>
        </p>

        <article className={`${sf.panel} ${sf.productLayout}`}>
          <ProductPicture
            className={sf.productPicture}
            eager
            product={picture}
          />
          <div>
          <span className={sf.muted}>
            {product.category_name}
            {product.brand_name ? ` · ${product.brand_name}` : ""}
          </span>
          <h1 className={sf.pageTitle}>{product.name}</h1>
          {product.colour && <p className={sf.muted}>Colour: {product.colour}</p>}
          {product.description && <p>{product.description}</p>}

          {variant && (
            <>
              <div style={{ margin: "1rem 0" }}>
                <StockBadge state={variant.stock_state} />
              </div>

              <div>
                <strong>Select Size / Pack:</strong>
                <div className={sf.variantRow} role="radiogroup" aria-label="Product size">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      className={`${sf.variantPill} ${
                        v.id === variant.id ? sf.variantPillActive : ""
                      }`}
                      onClick={() => {
                        setSelectedId(v.id);
                        setAddedMsg("");
                      }}
                    >
                      {v.size_label || v.sku} — {formatNairaFromKobo(v.retail_price_kobo)}
                    </button>
                  ))}
                </div>
              </div>

              <div className={sf.price}>
                {formatNairaFromKobo(
                  isWholesale ? variant.wholesale_price_kobo : variant.retail_price_kobo,
                )}{" "}
                <span style={{ fontSize: "0.9rem", fontWeight: 500 }}>
                  each{isWholesale && ", at the bulk price"}
                </span>
              </div>
              {hasBulkPrice && (
                <p className={sf.wholesaleHint}>
                  Wholesale price: {formatNairaFromKobo(variant.wholesale_price_kobo)} each when you
                  buy {minWs} or more
                </p>
              )}

              <div
                style={{
                  display: "flex",
                  gap: "0.75rem",
                  alignItems: "flex-end",
                  flexWrap: "wrap",
                  marginTop: "1.25rem",
                }}
              >
                <div className={sf.field} style={{ maxWidth: "120px" }}>
                  <label htmlFor="qty-input">Quantity</label>
                  <input
                    id="qty-input"
                    type="number"
                    min={1}
                    value={qty}
                    onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                  />
                </div>
                <button
                  type="button"
                  className={sf.primaryBtn}
                  disabled={variant.stock_state === "out_of_stock"}
                  onClick={handleAddToCart}
                >
                  {variant.stock_state === "out_of_stock" ? "Out of Stock" : "Add to Cart"}
                </button>
                <Link to="/cart" className={sf.secondaryBtn}>
                  View Cart
                </Link>
              </div>
              {addedMsg && (
                <p role="status" style={{ marginTop: "0.75rem", color: "var(--color-success)" }}>
                  {addedMsg}
                </p>
              )}
            </>
          )}
          </div>
        </article>
      </div>
    </SiteLayout>
  );
}
