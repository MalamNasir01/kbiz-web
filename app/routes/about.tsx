import { SiteLayout } from "~/components/SiteLayout";
import sf from "~/styles/storefront.module.css";

export function meta() {
  return [{ title: "About — Kwargana Biz Enterprise" }];
}

export default function AboutPage() {
  return (
    <SiteLayout>
      <div className={sf.container}>
        <article className={sf.panel}>
          <h1 className={sf.pageTitle}>About Kwargana Biz Enterprise</h1>
          <p>
            Kwargana Biz Enterprise operates across Nigeria, supplying sealed architectural paints
            alongside fresh poultry products and crop farm harvests directly to households,
            contractors, and wholesale buyers.
          </p>
          <p className={sf.muted}>
            [PLACEHOLDER: OWNER STORY, YEAR FOUNDED, AND COMPANY REGISTRATION DETAILS]
          </p>
        </article>
      </div>
    </SiteLayout>
  );
}
