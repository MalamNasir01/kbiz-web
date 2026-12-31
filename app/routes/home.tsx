import type { Route } from "./+types/home";
import { createApiClient } from "~/api/client";
import styles from "./home.module.css";

export async function loader() {
  const api = createApiClient();
  try {
    const [configRes, unitsRes] = await Promise.all([
      api.GET("/api/v1/storefront/config/"),
      api.GET("/api/v1/storefront/units/"),
    ]);
    return {
      businessName: configRes.data?.business_name ?? "Kwargana Biz Enterprise",
      contactPhone: configRes.data?.contact_phone ?? "[PLACEHOLDER: SHOP PHONE]",
      physicalAddress: configRes.data?.physical_address ?? "[PLACEHOLDER: SHOP ADDRESS]",
      units: unitsRes.data ?? [],
      apiReachable: !configRes.error && !unitsRes.error,
    };
  } catch {
    return {
      businessName: "Kwargana Biz Enterprise",
      contactPhone: "[PLACEHOLDER: SHOP PHONE]",
      physicalAddress: "[PLACEHOLDER: SHOP ADDRESS]",
      units: [],
      apiReachable: false,
    };
  }
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <a href="/" className={styles.brand}>
            {loaderData.businessName}
          </a>
          <span aria-label="Currency">NGN (₦)</span>
        </div>
      </header>

      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <h1 className={styles.title}>Sealed Paints &amp; Fresh Farm Produce</h1>
          <p className={styles.subtitle}>
            Direct from {loaderData.businessName} across our Paint Shop, Poultry, and Crop Farm
            units. Order online and confirm smoothly on WhatsApp.
          </p>
        </div>
      </section>

      <main className={styles.section}>
        <h2>Our Businesses</h2>
        {loaderData.units.length > 0 ? (
          <div className={styles.grid}>
            {loaderData.units.map((unit) => (
              <article key={unit.id} className={styles.card}>
                <h3>{unit.name}</h3>
                <p>{unit.description || "Explore products in this business unit."}</p>
              </article>
            ))}
          </div>
        ) : (
          <p>
            {loaderData.apiReachable
              ? "No online business units published yet."
              : "Connect the backend API to browse live business units and products."}
          </p>
        )}
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <p>
            {loaderData.businessName} · {loaderData.physicalAddress} · {loaderData.contactPhone}
          </p>
        </div>
      </footer>
    </div>
  );
}
