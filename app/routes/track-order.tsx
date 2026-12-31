import { useState, type FormEvent } from "react";
import { createApiClient } from "~/api/client";
import type { components } from "~/api/schema";
import { SiteLayout } from "~/components/SiteLayout";
import { formatNairaFromKobo } from "~/lib/money";
import sf from "~/styles/storefront.module.css";

type OrderSummary = components["schemas"]["PublicOrderSummary"];

export function meta() {
  return [{ title: "Track Your Order — Kwargana Biz Enterprise" }];
}

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState<OrderSummary | null>(null);
  const [error, setError] = useState("");

  async function handleTrack(e: FormEvent) {
    e.preventDefault();
    setError("");
    setOrder(null);
    const api = createApiClient();
    const res = await api.GET("/api/v1/storefront/orders/track/", {
      params: { query: { order_number: orderNumber, phone } },
    });
    if (res.error || !res.data) {
      setError("No order found matching that order number and phone number.");
      return;
    }
    setOrder(res.data);
  }

  return (
    <SiteLayout>
      <div className={sf.container}>
        <h1 className={sf.pageTitle}>Track Your Order</h1>
        <form className={sf.panel} onSubmit={handleTrack}>
          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "flex-end" }}>
            <div className={sf.field}>
              <label htmlFor="t-order">Order number</label>
              <input
                id="t-order"
                required
                placeholder="e.g. PNT-20261231-A1B2C3"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
              />
            </div>
            <div className={sf.field}>
              <label htmlFor="t-phone">Phone number used at checkout</label>
              <input
                id="t-phone"
                type="tel"
                required
                placeholder="0803 123 4567"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <button type="submit" className={sf.primaryBtn}>
              Check Status
            </button>
          </div>
          {error && (
            <div role="alert" className={sf.alertError} style={{ marginTop: "1rem" }}>
              {error}
            </div>
          )}
        </form>

        {order && (
          <section className={sf.panel}>
            <h2>Order {order.order_number}</h2>
            <p>
              <strong>Order Status:</strong> {order.status.replaceAll("_", " ")} ·{" "}
              <strong>Payment:</strong> {order.payment_status.replaceAll("_", " ")}
            </p>
            <p>
              <strong>Total:</strong> {formatNairaFromKobo(order.total_kobo)}
            </p>
            <ul>
              {order.lines.map((line) => (
                <li key={line.id}>
                  {line.qty} × {line.product_name_snapshot} ({line.sku_snapshot}) —{" "}
                  {formatNairaFromKobo(line.line_total_kobo)}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </SiteLayout>
  );
}
