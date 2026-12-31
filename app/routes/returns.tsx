import { SiteLayout } from "~/components/SiteLayout";
import sf from "~/styles/storefront.module.css";

export function meta() {
  return [{ title: "Returns Policy — Kwargana Biz Enterprise" }];
}

export default function ReturnsPage() {
  return (
    <SiteLayout>
      <div className={sf.container}>
        <article className={sf.panel}>
          <h1 className={sf.pageTitle}>Returns &amp; Refunds Policy</h1>
          <p>
            Unopened, factory-sealed paint containers may be inspected and returned in line with our
            store policy. Perishable farm and poultry items must be inspected at delivery.
          </p>
          <p className={sf.muted}>
            [PLACEHOLDER: EXACT RETURN WINDOW IN DAYS AND REFUND TIMELINE APPROVED BY OWNER]
          </p>
        </article>
      </div>
    </SiteLayout>
  );
}
