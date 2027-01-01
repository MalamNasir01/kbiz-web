import type { Route } from "./+types/delivery";
import { createApiClient } from "~/api/client";
import { SiteLayout } from "~/components/SiteLayout";
import { formatNairaFromKobo } from "~/lib/money";
import sf from "~/styles/storefront.module.css";

export function meta() {
  return [{ title: "Delivery Areas & Fees — Kwargana Biz Enterprise" }];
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

export default function DeliveryPage({ loaderData }: Route.ComponentProps) {
  return (
    <SiteLayout>
      <div className={sf.container}>
        <article className={sf.panel}>
          <img className={sf.banner} src="/images/web/delivery.svg" alt="" width={1200} height={600} />
          <h1 className={sf.pageTitle}>Delivery Areas &amp; Fees</h1>
          <p>
            If your delivery area is listed below, the delivery fee is added automatically at
            checkout. For all other areas across Nigeria, your order will show &ldquo;Delivery fee
            to be confirmed&rdquo; and our team will confirm the exact dispatch fee on WhatsApp.
          </p>
          {loaderData.zones.length === 0 ? (
            <p className={sf.muted}>Delivery zones will appear here once configured by the owner.</p>
          ) : (
            <ul>
              {loaderData.zones.map((z) => (
                <li key={z.id}>
                  <strong>
                    {z.state} — {z.area_name}:
                  </strong>{" "}
                  {formatNairaFromKobo(z.fee_kobo)} ({z.estimated_delivery})
                </li>
              ))}
            </ul>
          )}
        </article>
      </div>
    </SiteLayout>
  );
}
