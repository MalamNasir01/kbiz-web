import styles from "./StockBadge.module.css";

export function StockBadge({ state }: { state: string }) {
  if (state === "out_of_stock") {
    return <span className={`${styles.badge} ${styles.outOfStock}`}>Out of stock</span>;
  }
  if (state === "low_stock") {
    return <span className={`${styles.badge} ${styles.lowStock}`}>Low stock</span>;
  }
  return <span className={`${styles.badge} ${styles.inStock}`}>In stock</span>;
}
