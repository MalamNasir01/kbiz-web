export function formatNairaFromKobo(kobo: number): string {
  const isNeg = kobo < 0;
  const abs = Math.abs(Math.trunc(kobo));
  const naira = Math.floor(abs / 100);
  const rem = abs % 100;
  const formatted = `${naira.toLocaleString("en-NG")}.${String(rem).padStart(2, "0")}`;
  return `${isNeg ? "-" : ""}₦${formatted}`;
}
