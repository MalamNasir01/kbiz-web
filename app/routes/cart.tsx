import { Link } from "react-router";
import { ProductPicture } from "~/components/ProductPicture";
import { SiteLayout } from "~/components/SiteLayout";
import { effectiveUnitPriceKobo, useCart } from "~/lib/cart";
import { formatNairaFromKobo } from "~/lib/money";
import sf from "~/styles/storefront.module.css";

export function meta() {
  return [{ title: "Your Cart — Kwargana Biz Enterprise" }];
}

export default function CartPage() {
  const { items, updateQty, removeItem } = useCart();
  const subtotal = items.reduce((sum, i) => sum + effectiveUnitPriceKobo(i) * i.qty, 0);

  return (
    <SiteLayout>
      <div className={sf.container}>
        <h1 className={sf.pageTitle}>Your Cart</h1>
        {items.length === 0 ? (
          <div className={`${sf.panel} ${sf.centered}`}>
            <img className={sf.scene} src="/images/web/empty-cart.svg" alt="" width={600} height={440} />
            <p className={sf.muted}>Your cart is currently empty.</p>
            <div style={{ marginTop: "1rem" }}>
              <Link to="/shop" className={sf.primaryBtn}>
                Start Shopping
              </Link>
            </div>
          </div>
        ) : (
          <div className={sf.panel}>
            {items.map((item) => {
              const unitPrice = effectiveUnitPriceKobo(item);
              const remainingForWholesale = Math.max(0, item.minWholesaleQty - item.qty);
              return (
                <div
                  key={item.variantId}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "1rem",
                    padding: "0.9rem 0",
                    borderBottom: "1px solid var(--color-border)",
                  }}
                >
                  <div className={sf.cartItem}>
                    <ProductPicture className={sf.cartPicture} product={item.picture ?? { name: item.productName }} />
                    <div>
                    <strong>{item.productName}</strong> ({item.sizeLabel || item.sku})
                    <div className={sf.muted}>
                      {formatNairaFromKobo(unitPrice)} each
                      {item.wholesalePriceKobo >= item.retailPriceKobo ? null : remainingForWholesale > 0 ? (
                        <>
                          {" "}
                          · Add {remainingForWholesale} more for wholesale (
                          {formatNairaFromKobo(item.wholesalePriceKobo)})
                        </>
                      ) : (
                        <> · Wholesale price applied</>
                      )}
                    </div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                    <button
                      type="button"
                      className={sf.secondaryBtn}
                      aria-label={`Decrease quantity of ${item.productName}`}
                      onClick={() => updateQty(item.variantId, item.qty - 1)}
                    >
                      −
                    </button>
                    <span style={{ minWidth: "2rem", textAlign: "center" }}>{item.qty}</span>
                    <button
                      type="button"
                      className={sf.secondaryBtn}
                      aria-label={`Increase quantity of ${item.productName}`}
                      onClick={() => updateQty(item.variantId, item.qty + 1)}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      className={sf.secondaryBtn}
                      onClick={() => removeItem(item.variantId)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "1rem",
                marginTop: "1.5rem",
              }}
            >
              <div>
                <strong>Estimated Subtotal: {formatNairaFromKobo(subtotal)}</strong>
                <p className={sf.muted}>Final total and stock check happen on checkout.</p>
              </div>
              <Link to="/checkout" className={sf.primaryBtn}>
                Proceed to Checkout
              </Link>
            </div>
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
