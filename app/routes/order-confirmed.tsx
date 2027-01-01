import { useEffect, useState } from "react";
import { Link } from "react-router";
import type { components } from "~/api/schema";
import { SiteLayout } from "~/components/SiteLayout";
import { formatNairaFromKobo } from "~/lib/money";
import sf from "~/styles/storefront.module.css";

type CheckoutResponse = components["schemas"]["StorefrontCheckoutResponse"];

export function meta() {
  return [{ title: "Order Confirmed — Kwargana Biz Enterprise" }];
}

export default function OrderConfirmedPage() {
  const [checkout, setCheckout] = useState<CheckoutResponse | null>(null);

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem("kbiz_last_checkout");
      if (raw) setCheckout(JSON.parse(raw) as CheckoutResponse);
    } catch {
      // ignore
    }
  }, []);

  return (
    <SiteLayout>
      <div className={sf.container}>
        <div className={sf.panel}>
          <img className={sf.scene} src="/images/web/order-confirmed.svg" alt="" width={600} height={440} />
          <h1 className={sf.pageTitle}>Order Saved &amp; Stock Reserved</h1>
          {!checkout ? (
            <>
              <p className={sf.muted}>
                Looking for an existing order? Use your order number and phone number on the order
                tracking page.
              </p>
              <Link to="/track-order" className={sf.primaryBtn}>
                Track Order
              </Link>
            </>
          ) : (
            <>
              <p>
                Your order is safely recorded even before you message us. Click below to finish
                confirmation and payment details on WhatsApp.
              </p>

              <div style={{ margin: "1.5rem 0" }}>
                <a
                  href={checkout.whatsapp_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={sf.whatsappBtn}
                >
                  Continue on WhatsApp
                </a>
              </div>

              {checkout.orders.map((order) => (
                <section
                  key={order.id}
                  style={{
                    borderTop: "1px solid var(--color-border)",
                    paddingTop: "1rem",
                    marginTop: "1rem",
                  }}
                >
                  <h2>
                    Order {order.order_number} ({order.business_unit_name})
                  </h2>
                  <ul>
                    {order.lines.map((line) => (
                      <li key={line.id}>
                        {line.qty} × {line.product_name_snapshot}{" "}
                        {line.variant_label_snapshot ? `(${line.variant_label_snapshot})` : ""} —{" "}
                        {formatNairaFromKobo(line.line_total_kobo)}
                      </li>
                    ))}
                  </ul>
                  <p>
                    Delivery fee:{" "}
                    {order.delivery_fee_kobo == null
                      ? "Delivery fee to be confirmed"
                      : order.delivery_fee_kobo === 0 &&
                          checkout.orders.some((other) => other.delivery_fee_kobo !== 0)
                        ? "Included with your other order"
                      : formatNairaFromKobo(order.delivery_fee_kobo)}
                  </p>
                  <p>
                    <strong>Total: {formatNairaFromKobo(order.total_kobo)}</strong>
                  </p>
                </section>
              ))}

              <div style={{ marginTop: "1.5rem", display: "flex", gap: "0.75rem" }}>
                <Link to="/track-order" className={sf.secondaryBtn}>
                  Track Order Status
                </Link>
                <Link to="/shop" className={sf.secondaryBtn}>
                  Continue Shopping
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </SiteLayout>
  );
}
