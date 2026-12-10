import type { MetadataRoute } from "next";
import { getData } from "@/lib/data";
import { articles } from "@/lib/articles";
const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://alldoses.com";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const d = await getData();
  const urls = ["/uk", "/uk/pharmacies", "/uk/deals", "/uk/course-cost", "/news", "/methodology", "/disclosure", "/for-pharmacies"];
  for (const p of d.products) {
    urls.push(`/uk/${p.urlSlug}`);
    if (p.pricing === "per-strength") for (const s of p.strengths) urls.push(`/uk/${p.urlSlug}/${s.id}`);
  }
  for (const p of d.providers) urls.push(`/uk/pharmacies/${p.id}`);
  for (const a of articles()) urls.push(`/news/${a.slug}`);
  return urls.map((u) => ({ url: base + u, changeFrequency: u.startsWith("/news/") ? "monthly" : "daily" }));
}
