export const money = (n: number | null | undefined, symbol = "£", dp?: number) =>
  n == null ? "–" : symbol + n.toLocaleString("en-GB", { minimumFractionDigits: dp ?? (Number.isInteger(n) ? 0 : 2), maximumFractionDigits: dp ?? 2 });
export const longDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
};
export const providerType = (t: string) => ({ "online-pharmacy": "Online pharmacy", "online-clinic": "Online clinic", "high-street": "High street pharmacy" })[t] ?? t;
