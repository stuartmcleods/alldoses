// GET /api/v1/prices?country=uk&product=mounjaro&strength=5mg&provider=chemist4u
import { getData } from "@/lib/data";
import { json } from "@/lib/api";
export const revalidate = 3600;
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const d = await getData();
  const country = q.get("country") ?? "uk";
  const ok = new Set(d.providers.filter((p) => p.country === country).map((p) => p.id));
  const rows = d.prices.filter((x) => ok.has(x.provider)
    && (!q.get("product") || x.product === q.get("product"))
    && (!q.get("strength") || x.strength === q.get("strength"))
    && (!q.get("provider") || x.provider === q.get("provider")));
  return json({ country, count: rows.length, prices: rows });
}
