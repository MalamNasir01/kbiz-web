import { Link } from "react-router";
import type { components } from "~/api/schema";
import { ProductPicture } from "~/components/ProductPicture";
import { formatNairaFromKobo } from "~/lib/money";
import sf from "~/styles/storefront.module.css";

type Product = components["schemas"]["StorefrontProduct"];

export function ProductCard({ product, headingLevel = 2 }: { product: Product; headingLevel?: 2 | 3 }) {
  const Heading = `h${headingLevel}` as const;
  const sizes = [...product.variants].sort((a, b) => a.retail_price_kobo - b.retail_price_kobo);
  return (
    <article className={sf.card}>
      <ProductPicture
        className={sf.cardPicture}
        product={{
          name: product.name,
          category: product.category_name,
          unit: product.business_unit_name,
          colour: product.colour,
          imageUrl: product.image_url || sizes[0]?.image_url,
        }}
      />
      <Heading className={sf.cardTitle}>
        <Link to={`/product/${product.slug}`}>{product.name}</Link>
      </Heading>
      <p className={sf.muted}>{[product.colour, product.category_name].filter(Boolean).join(" · ")}</p>
      <ul className={sf.sizes}>
        {sizes.map((v) => (
          <li key={v.id} data-sold-out={v.stock_state === "out_of_stock" || undefined}>
            <span>{v.size_label || v.uom_code}</span>
            <strong>{formatNairaFromKobo(v.retail_price_kobo).replace(/\.00$/, "")}</strong>
            {v.stock_state === "out_of_stock" && <em>Sold out</em>}
          </li>
        ))}
      </ul>
    </article>
  );
}
