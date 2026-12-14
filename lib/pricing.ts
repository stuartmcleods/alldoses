// Pure price maths shared by the site, the API and the DoseDue app.
import type { Dataset, Price, Product } from "./types";

export type Unit = "pack" | "week" | "dose" | "mg";

export function unitPrice(p: Product, strengthId: string, packPrice: number, unit: Unit): number | null {
  if (unit === "pack") return packPrice;
  if (unit === "week") return packPrice / (p.packDays / 7);
  if (!p.dosesPerPack) return null;
  const perDose = packPrice / p.dosesPerPack;
  if (unit === "dose") return perDose;
  const mg = p.strengths.find((s) => s.id === strengthId)?.mg;
  return mg ? perDose / mg : null;
}

/** The titration ladder in pack order, padded with the maintenance strength. */
export function ladder(p: Product, packs: number): string[] {
  const steps = p.strengths.filter((s) => s.step != null).sort((a, b) => a.step! - b.step!).map((s) => s.id);
  const out: string[] = [];
  for (let i = 0; i < packs; i++) out.push(steps[i] ?? p.maintenance ?? steps[steps.length - 1]);
  return out;
}

export type CourseRow = { provider: string; total: number | null; packs: { strength: string; price: number | null }[]; missing: string[] };

export function courseCost(d: Dataset, p: Product, packs: number): CourseRow[] {
  const plan = ladder(p, packs);
  const byProvider = new Map<string, Price[]>();
  for (const pr of d.prices.filter((x) => x.product === p.id)) {
    byProvider.set(pr.provider, [...(byProvider.get(pr.provider) ?? []), pr]);
  }
  const rows: CourseRow[] = [];
  for (const [provider, list] of byProvider) {
    const items = plan.map((s) => ({ strength: s, price: list.find((x) => x.strength === s)?.price ?? null }));
    const missing = [...new Set(items.filter((i) => i.price == null).map((i) => i.strength))];
    rows.push({ provider, packs: items, missing, total: missing.length ? null : round2(items.reduce((a, i) => a + (i.price ?? 0), 0)) });
  }
  return rows.sort((a, b) => (a.total ?? Infinity) - (b.total ?? Infinity));
}

export function pricesFor(d: Dataset, productId: string, strengthId?: string) {
  return d.prices.filter((x) => x.product === productId && x.status !== "out-of-stock" && (!strengthId || x.strength === strengthId)).sort((a, b) => a.price - b.price);
}

export function stats(list: Price[]) {
  if (!list.length) return null;
  const v = list.map((x) => x.price).sort((a, b) => a - b);
  const avg = v.reduce((a, b) => a + b, 0) / v.length;
  return { min: v[0], max: v[v.length - 1], avg: round2(avg), count: v.length, saving: round2(avg - v[0]) };
}

/** Cheapest price for each step of the ladder. */
export function cheapestLadder(d: Dataset, p: Product) {
  return p.strengths.map((s) => {
    const list = pricesFor(d, p.id, s.id);
    return { strength: s.id, mg: s.mg, step: s.step, cheapest: list[0] ?? null, count: list.length };
  });
}

export const round2 = (n: number) => Math.round(n * 100) / 100;
