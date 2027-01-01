/** "10.000" -> "10", "2.500" -> "2.5" */
export function formatQty(raw: string | number): string {
  const n = Number(raw);
  return Number.isFinite(n) ? n.toLocaleString("en-NG", { maximumFractionDigits: 3 }) : String(raw);
}
