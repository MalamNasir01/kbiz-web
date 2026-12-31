import type { Route } from "./+types/contact";
import { createApiClient } from "~/api/client";
import { SiteLayout } from "~/components/SiteLayout";
import sf from "~/styles/storefront.module.css";

export function meta() {
  return [{ title: "Contact — Kwargana Biz Enterprise" }];
}

export async function loader() {
  const api = createApiClient();
  try {
    const res = await api.GET("/api/v1/storefront/config/");
    return { config: res.data ?? null };
  } catch {
    return { config: null };
  }
}

export default function ContactPage({ loaderData }: Route.ComponentProps) {
  const cfg = loaderData.config;
  return (
    <SiteLayout businessName={cfg?.business_name}>
      <div className={sf.container}>
        <article className={sf.panel}>
          <h1 className={sf.pageTitle}>Contact Us</h1>
          <p>
            <strong>Phone:</strong> {cfg?.contact_phone || "[PLACEHOLDER: SHOP PHONE]"}
          </p>
          <p>
            <strong>WhatsApp:</strong> {cfg?.whatsapp_number_e164 || "[PLACEHOLDER: WHATSAPP NUMBER]"}
          </p>
          <p>
            <strong>Email:</strong> {cfg?.contact_email || "[PLACEHOLDER: CONTACT EMAIL]"}
          </p>
          <p>
            <strong>Address:</strong> {cfg?.physical_address || "[PLACEHOLDER: SHOP ADDRESS]"}
          </p>
          <p className={sf.muted}>[PLACEHOLDER: OPENING HOURS]</p>
        </article>
      </div>
    </SiteLayout>
  );
}
