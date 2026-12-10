export type Country = { code: string; name: string; currency: string; symbol: string; live: boolean; regulators: string[] };
export type Strength = { id: string; mg: number | null; step: number | null; label?: string };
export type Product = {
  id: string; urlSlug: string; brand: string; generic: string; maker: string;
  category: "glp1" | "trt"; form: "pen" | "tablet" | "plan"; pricing: "per-strength" | "monthly-plan";
  dosesPerPack: number | null; packDays: number; doseInterval: string;
  strengths: Strength[]; maintenance: string | null; summary: string; countries: string[];
};
export type Provider = {
  id: string; name: string; type: "online-pharmacy" | "online-clinic" | "high-street";
  country: string; website: string; gphc: string | null; cqc: string | null; his: string | null;
  delivery: string; affiliateUrl: string | null; tier: "listed" | "featured" | "sponsored"; notes: string | null;
};
export type Price = {
  provider: string; product: string; strength: string; price: number; wasPrice?: number;
  sourceUrl: string; checkedAt: string; status: "in-stock" | "out-of-stock"; note?: string;
};
export type Offer = {
  provider: string; products: string[]; code: string | null; amount: number | null;
  description: string; firstOrderOnly: boolean; sourceUrl: string; checkedAt: string;
};
export type Dataset = { countries: Country[]; products: Product[]; providers: Provider[]; prices: Price[]; offers: Offer[] };
