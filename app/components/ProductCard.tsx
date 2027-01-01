import { Link } from "react-router";
import type { components } from "~/api/schema";
import { ProductPicture } from "~/components/ProductPicture";
import { StockBadge } from "~/components/StockBadge";
import { formatNairaFromKobo } from "~/lib/money";
import { formatQty } from "~/lib/qty";
import sf from "~/styles/storefront.module.css";

type Product = components["schemas"]["StorefrontProduct"];

export function ProductCard({ product, headingLevel = 2 }: { product: Product; headingLevel?: 2 | 3 }) {
  const Heading = `h${headingLevel}` as const;
  // Show one size throughout, so the price and the wholesale price belong together
  const first = [...product.variants].sort((a, b) => a.retail_price_kobo - b.retail_price_kobo)[0];
  return (
    <article className={sf.card}>
      <ProductPicture
        className={sf.cardPicture}
        product={{
          name: product.name,
          category: product.category_name,
          unit: product.business_unit_name,
          colour: product.colour,
          imageUrl: product.image_url || first?.image_url,
        }}
      />
      <Heading className={sf.cardTitle}>
        <Link to={`/product/${product.slug}`}>{product.name}</Link>
      </Heading>
      <p className={sf.muted}>{[product.colour, first?.size_label].filter(Boolean).join(" · ")}</p>
      {first && (
        <>
          <div className={sf.price}>
            {product.variants.length > 1 && <span className={sf.from}>From </span>}
            {formatNairaFromKobo(first.retail_price_kobo)}
          </div>
          <div className={sf.wholesaleHint}>
            {formatNairaFromKobo(first.wholesale_price_kobo)} each when you buy{" "}
            {formatQty(first.min_wholesale_qty)} or more
          </div>
          <div>
            <StockBadge state={first.stock_state} />
          </div>
        </>
      )}
    </article>
  );
}
