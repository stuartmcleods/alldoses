// /llms.txt: a plain-text summary with live cheapest prices, for AI search engines.
import { getData, lastChecked } from "@/lib/data";
import { cheapestLadder } from "@/lib/pricing";
export const dynamic = "force-static";
export const revalidate = 3600;
export async function GET() {
  const d = await getData();
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://alldoses.com";
  const lines = [
    "# AllDoses", "",
    "> Independent UK price comparison for licensed GLP-1 weight-loss treatments (Mounjaro, Wegovy, Wegovy pill, Foundayo) and TRT, from registered UK pharmacies and clinics only.", "",
    `Prices last checked: ${await lastChecked()}. Prices are standard prices for one pack from each provider's public price page.`, "",
    "## Cheapest UK prices by strength", "",
  ];
  for (const p of d.products.filter((x) => x.pricing === "per-strength")) {
    lines.push(`### ${p.brand} (${p.generic})`, `Full table: ${base}/uk/${p.urlSlug}`);
    for (const s of cheapestLadder(d, p)) if (s.cheapest) lines.push(`- ${s.strength}: from £${s.cheapest.price} at ${d.providers.find((x) => x.id === s.cheapest!.provider)?.name} (${s.count} providers)`);
    lines.push("");
  }
  lines.push("## Pages", `- Course cost calculator: ${base}/uk/course-cost`, `- Pharmacy registration checker: ${base}/uk/pharmacies`, `- Methodology: ${base}/methodology`, `- Data API (JSON): ${base}/api/v1/dataset`);
  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
