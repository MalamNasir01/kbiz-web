import { SiteLayout } from "~/components/SiteLayout";
import sf from "~/styles/storefront.module.css";

export function meta() {
  return [{ title: "Privacy Policy — Kwargana Biz Enterprise" }];
}

export default function PrivacyPage() {
  return (
    <SiteLayout>
      <div className={sf.container}>
        <article className={sf.panel}>
          <h1 className={sf.pageTitle}>Privacy Policy</h1>
          <p>
            We collect only the customer details required to process, confirm, and deliver your
            order (name, phone number, delivery location, and optional delivery note). Your delivery
            address is never placed inside public click-to-chat WhatsApp URLs.
          </p>
          <p className={sf.muted}>[PLACEHOLDER: DATA PROTECTION OFFICER CONTACT DETAILS]</p>
        </article>
      </div>
    </SiteLayout>
  );
}
