// Daily price checker. Reads each provider's public price page, confirms stored prices
// and lists the ones it can no longer find for a person to review.
//   node scripts/check-prices.mjs [--browser] [--provider chemist4u]
// Respects robots.txt, waits between requests to the same host, and never changes a price itself.
// With SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY it moves checked_at forward on confirmed prices.
import fs from "node:fs";
import { amounts, compare, markdown, pageText, robotsAllows } from "./lib/pricecheck.mjs";

const UA = "Mozilla/5.0 (compatible; AllDosesPriceCheck/1.0; +https://alldoses.com/methodology)";
const args = process.argv.slice(2);
const useBrowser = args.includes("--browser");
const only = args.includes("--provider") ? args[args.indexOf("--provider") + 1] : null;
const today = new Date().toISOString().slice(0, 10);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const prices = JSON.parse(fs.readFileSync(process.env.PRICES_FILE ?? new URL("../data/prices.json", import.meta.url))).filter((p) => !only || p.provider === only);
const byUrl = new Map();
for (const p of prices) byUrl.set(p.sourceUrl, [...(byUrl.get(p.sourceUrl) ?? []), p]);

const robotsCache = new Map();
async function allowed(url) {
  const origin = new URL(url).origin;
  if (!robotsCache.has(origin)) {
    try {
      const r = await fetch(origin + "/robots.txt", { headers: { "user-agent": UA }, signal: AbortSignal.timeout(15000) });
      robotsCache.set(origin, r.ok ? await r.text() : "");
    } catch { robotsCache.set(origin, ""); }
  }
  return robotsAllows(robotsCache.get(origin), url);
}

let browser = null;
async function render(url) {
  if (!browser) {
    const { chromium } = await import("playwright");
    browser = await chromium.launch();
  }
  const page = await browser.newPage({ userAgent: UA });
  try {
    await page.goto(url, { waitUntil: "networkidle", timeout: 45000 });
    return await page.content();
  } finally { await page.close(); }
}

const lastHit = new Map();
const results = [], pages = [];
for (const [url, rows] of byUrl) {
  const host = new URL(url).host;
  const wait = 3000 - (Date.now() - (lastHit.get(host) ?? 0));
  if (wait > 0) await sleep(wait);
  lastHit.set(host, Date.now());
  const page = { url, error: null, found: 0, via: "fetch" };
  pages.push(page);
  try {
    if (!(await allowed(url))) throw new Error("robots.txt disallows this page");
    const r = await fetch(url, { headers: { "user-agent": UA, accept: "text/html" }, signal: AbortSignal.timeout(30000) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    let found = amounts(pageText(await r.text()));
    let res = compare(rows, found);
    if (useBrowser && res.some((x) => x.result === "missing")) {
      found = amounts(pageText(await render(url)));
      res = compare(rows, found);
      page.via = "browser";
    }
    page.found = found.length;
    results.push(...res);
  } catch (e) {
    page.error = String(e.message ?? e);
    results.push(...rows.map((r) => ({ ...r, result: "error", candidates: [] })));
  }
  console.log(`${page.error ? "✗" : "✓"} ${url} ${page.error ?? `${page.found} amounts via ${page.via}`}`);
}
if (browser) await browser.close();

const report = { date: today, pages, results };
fs.mkdirSync(new URL("../reports/", import.meta.url), { recursive: true });
fs.writeFileSync(new URL("../reports/price-check.json", import.meta.url), JSON.stringify(report, null, 1));
const md = markdown(results, report);
fs.writeFileSync(new URL("../reports/price-check.md", import.meta.url), md);
console.log("\n" + md);

const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (url && key) {
  const { createClient } = await import("@supabase/supabase-js");
  const sb = createClient(url, key, { auth: { persistSession: false } });
  let n = 0;
  for (const r of results.filter((x) => x.result === "confirmed")) {
    const { error } = await sb.from("prices").update({ checked_at: today })
      .match({ provider_id: r.provider, product_id: r.product, strength_id: r.strength, price: r.price });
    if (!error) n++;
  }
  console.log(`Supabase: checked_at moved to ${today} on ${n} confirmed prices.`);
}
if (process.env.GITHUB_OUTPUT) {
  fs.appendFileSync(process.env.GITHUB_OUTPUT, `missing=${results.filter((r) => r.result !== "confirmed").length}\n`);
}
