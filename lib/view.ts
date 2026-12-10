// Server-side helpers that shape the dataset for components.
import type { Dataset, Product } from "./types";
import type { MatrixRow } from "@/components/PriceMatrix";
import type { CalcProduct } from "@/components/CourseCalc";
import type { Series } from "@/components/Staircase";
import { cheapestLadder, ladder } from "./pricing";

export const productName = (p: Product) => (p.category === "trt" ? "TRT (testosterone)" : p.brand);

export function matrixRows(d: Dataset, p: Product, country: string): MatrixRow[] {
  const ids = [...new Set(d.prices.filter((x) => x.product === p.id).map((x) => x.provider))];
  return ids.map((id) => {
    const pv = d.providers.find((x) => x.id === id)!;
    const list = d.prices.filter((x) => x.product === p.id && x.provider === id);
    const offer = d.offers.find((o) => o.provider === id && o.products.includes(p.id));
    return {
      provider: id,
      providerName: pv.name,
      verified: !!(pv.gphc || pv.cqc || pv.his),
      cells: Object.fromEntries(p.strengths.map((s) => [s.id, list.find((x) => x.strength === s.id)?.price ?? null])),
      notes: [...new Set(list.map((x) => x.note).filter(Boolean) as string[])],
      offer: offer ? (offer.code ? `Code ${offer.code}` : "First-order offer") : null,
      url: `/${country}/pharmacies/${id}`,
    };
  });
}

export function calcProducts(d: Dataset): CalcProduct[] {
  return d.products.filter((p) => p.pricing === "per-strength").map((p) => {
    const ids = [...new Set(d.prices.filter((x) => x.product === p.id).map((x) => x.provider))];
    return {
      id: p.id, name: p.brand, packDays: p.packDays, ladder: ladder(p, 12), maintenance: p.maintenance ?? "",
      providers: ids.map((id) => {
        const o = d.offers.find((x) => x.provider === id && x.products.includes(p.id) && x.firstOrderOnly && x.amount);
        return {
          id, name: d.providers.find((x) => x.id === id)!.name,
          prices: Object.fromEntries(d.prices.filter((x) => x.product === p.id && x.provider === id).map((x) => [x.strength, x.price])),
          firstOff: o?.amount ?? 0,
        };
      }),
    };
  });
}

export function stairSeries(d: Dataset, ids?: string[]): Series[] {
  return d.products.filter((p) => p.pricing === "per-strength" && (!ids || ids.includes(p.id))).map((p) => ({
    id: p.id, name: p.brand, unit: p.form === "pen" ? "Per pen (4 weekly doses)" : "Per 30-day pack",
    steps: cheapestLadder(d, p).filter((s) => s.step != null).map((s) => ({
      label: s.strength, price: s.cheapest?.price ?? null,
      provider: s.cheapest ? d.providers.find((x) => x.id === s.cheapest!.provider)?.name ?? null : null,
    })),
  }));
}
