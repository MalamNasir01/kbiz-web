import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import type { Route } from "./+types/checkout";
import { createApiClient } from "~/api/client";
import { SiteLayout } from "~/components/SiteLayout";
import { effectiveUnitPriceKobo, useCart } from "~/lib/cart";
import { formatNairaFromKobo } from "~/lib/money";
import sf from "~/styles/storefront.module.css";

export function meta() {
  return [{ title: "Checkout — Kwargana Biz Enterprise" }];
}

export async function loader() {
  const api = createApiClient();
  try {
    const res = await api.GET("/api/v1/storefront/delivery-zones/");
    return { zones: res.data ?? [] };
  } catch {
    return { zones: [] };
  }
}

export default function CheckoutPage({ loaderData }: Route.ComponentProps) {
  const { items, clearCart } = useCart();
  const navigate = useNavigate();
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryState, setDeliveryState] = useState("");
  const [deliveryArea, setDeliveryArea] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryNote, setDeliveryNote] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const matchedZone = loaderData.zones.find(
    (z) =>
      z.state.toLowerCase() === deliveryState.trim().toLowerCase() &&
      z.area_name.toLowerCase() === deliveryArea.trim().toLowerCase(),
  );

  const subtotal = items.reduce((sum, i) => sum + effectiveUnitPriceKobo(i) * i.qty, 0);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const api = createApiClient();
      const res = await api.POST("/api/v1/storefront/orders/", {
        body: {
          customer_name: customerName,
          customer_phone: customerPhone,
          delivery_address: deliveryAddress,
          delivery_state: deliveryState,
          delivery_area: deliveryArea,
          delivery_note: deliveryNote,
          items: items.map((i) => ({ variant_id: i.variantId, qty: String(i.qty) })),
        },
      });
      if (res.error || !res.data) {
        setError("Could not submit order. Please check your phone number and stock availability.");
        return;
      }
      window.sessionStorage.setItem("kbiz_last_checkout", JSON.stringify(res.data));
      clearCart();
      navigate("/order-confirmed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SiteLayout>
      <div className={sf.container}>
        <h1 className={sf.pageTitle}>Guest Checkout</h1>
        {items.length === 0 ? (
          <div className={sf.panel}>
            <p className={sf.muted}>Add products to your cart before checking out.</p>
            <Link to="/shop" className={sf.primaryBtn}>
              Browse Shop
            </Link>
          </div>
        ) : (
          <form className={sf.panel} onSubmit={handleSubmit}>
            {error && (
              <div role="alert" className={sf.alertError}>
                {error}
              </div>
            )}
            <div style={{ display: "grid", gap: "1rem" }}>
              <div className={sf.field}>
                <label htmlFor="c-name">Full name</label>
                <input
                  id="c-name"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>
              <div className={sf.field}>
                <label htmlFor="c-phone">Phone number (Nigeria)</label>
                <input
                  id="c-phone"
                  type="tel"
                  required
                  placeholder="0803 123 4567 or +234..."
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />
              </div>
              <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                <div className={sf.field}>
                  <label htmlFor="c-state">State</label>
                  <input
                    id="c-state"
                    required
                    list="states-list"
                    value={deliveryState}
                    onChange={(e) => setDeliveryState(e.target.value)}
                  />
                  <datalist id="states-list">
                    {[...new Set(loaderData.zones.map((z) => z.state))].map((st) => (
                      <option key={st} value={st} />
                    ))}
                  </datalist>
                </div>
                <div className={sf.field}>
                  <label htmlFor="c-area">Area or landmark</label>
                  <input
                    id="c-area"
                    required
                    list="areas-list"
                    value={deliveryArea}
                    onChange={(e) => setDeliveryArea(e.target.value)}
                  />
                  <datalist id="areas-list">
                    {loaderData.zones.map((z) => (
                      <option key={z.id} value={z.area_name} />
                    ))}
                  </datalist>
                </div>
              </div>
              <div className={sf.field}>
                <label htmlFor="c-address">Delivery address</label>
                <textarea
                  id="c-address"
                  rows={3}
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                />
              </div>
              <div className={sf.field}>
                <label htmlFor="c-note">Delivery note (optional)</label>
                <input
                  id="c-note"
                  value={deliveryNote}
                  onChange={(e) => setDeliveryNote(e.target.value)}
                />
              </div>
            </div>

            <div style={{ margin: "1.25rem 0", padding: "1rem", background: "var(--color-surface-alt)", borderRadius: "var(--radius-sm)" }}>
              <div>Items subtotal: {formatNairaFromKobo(subtotal)}</div>
              <div>
                Delivery fee:{" "}
                {matchedZone
                  ? formatNairaFromKobo(matchedZone.fee_kobo)
                  : "Delivery fee to be confirmed"}
              </div>
              <p className={sf.muted} style={{ marginTop: "0.5rem" }}>
                Your order is saved and stock is reserved immediately. On the next screen, click
                &ldquo;Continue on WhatsApp&rdquo; to confirm payment &amp; delivery.
              </p>
            </div>

            <button type="submit" className={sf.primaryBtn} disabled={submitting}>
              {submitting ? "Placing Order..." : "Place Order"}
            </button>
          </form>
        )}
      </div>
    </SiteLayout>
  );
}
