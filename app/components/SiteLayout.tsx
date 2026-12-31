import type { ReactNode } from "react";
import { Link } from "react-router";
import { useCart } from "~/lib/cart";
import styles from "./SiteLayout.module.css";

export function SiteLayout({
  children,
  businessName = "Kwargana Biz Enterprise",
}: {
  children: ReactNode;
  businessName?: string;
}) {
  const { totalCount } = useCart();

  return (
    <div className={styles.shell}>
      <a href="#main-content" className={styles.skipLink}>
        Skip to main content
      </a>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to="/" className={styles.brand}>
            {businessName}
          </Link>
          <nav className={styles.nav} aria-label="Main navigation">
            <Link to="/shop" className={styles.navLink}>
              Shop
            </Link>
            <Link to="/track-order" className={styles.navLink}>
              Track Order
            </Link>
            <Link to="/delivery" className={styles.navLink}>
              Delivery
            </Link>
            <Link to="/about" className={styles.navLink}>
              About
            </Link>
            <Link to="/contact" className={styles.navLink}>
              Contact
            </Link>
            <Link to="/cart" className={styles.cartLink} aria-label={`Shopping cart with ${totalCount} items`}>
              Cart ({totalCount})
            </Link>
          </nav>
        </div>
      </header>

      <main id="main-content" className={styles.main}>
        {children}
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div>
            <h2>{businessName}</h2>
            <p>
              Sealed paints, poultry products, and farm produce across Nigeria. Currency: NGN (₦).
            </p>
          </div>
          <div>
            <h2>Shop &amp; Orders</h2>
            <ul>
              <li>
                <Link to="/shop">All Products</Link>
              </li>
              <li>
                <Link to="/track-order">Track Your Order</Link>
              </li>
              <li>
                <Link to="/delivery">Delivery Areas &amp; Fees</Link>
              </li>
            </ul>
          </div>
          <div>
            <h2>Company &amp; Policies</h2>
            <ul>
              <li>
                <Link to="/about">About Us</Link>
              </li>
              <li>
                <Link to="/contact">Contact Us</Link>
              </li>
              <li>
                <Link to="/returns">Returns Policy</Link>
              </li>
              <li>
                <Link to="/privacy">Privacy Policy</Link>
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
