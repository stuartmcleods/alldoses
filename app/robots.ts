import type { MetadataRoute } from "next";
const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://alldoses.com";
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/api/subscribe", "/api/alerts/", "/api/cron/", "/alerts/"] }], sitemap: `${base}/sitemap.xml` };
}
