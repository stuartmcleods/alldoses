// Turns the JSON seed in /data into SQL inserts for Supabase: npm run seed:sql
import fs from "node:fs";
const load = (f) => JSON.parse(fs.readFileSync(new URL(`../data/${f}.json`, import.meta.url)));
const q = (v) => v == null ? "null" : typeof v === "number" || typeof v === "boolean" ? String(v) : Array.isArray(v) ? `array[${v.map(q).join(",")}]::text[]` : `'${String(v).replace(/'/g, "''")}'`;
const out = ["begin;", "truncate offers, prices, strengths, providers, products, countries restart identity cascade;"];
for (const c of load("countries")) out.push(`insert into countries values (${[c.code, c.name, c.currency, c.symbol, c.live, c.regulators].map(q).join(",")});`);
for (const p of load("products")) {
  out.push(`insert into products values (${[p.id, p.urlSlug, p.brand, p.generic, p.maker, p.category, p.form, p.pricing, p.dosesPerPack, p.packDays, p.doseInterval, p.maintenance, p.summary, p.countries].map(q).join(",")});`);
  for (const s of p.strengths) out.push(`insert into strengths values (${[p.id, s.id, s.mg, s.step, s.label ?? null].map(q).join(",")});`);
}
for (const p of load("providers")) out.push(`insert into providers (id,name,type,country,website,gphc,cqc,his,delivery,affiliate_url,tier,notes) values (${[p.id, p.name, p.type, p.country, p.website, p.gphc, p.cqc, p.his, p.delivery, p.affiliateUrl, p.tier, p.notes].map(q).join(",")});`);
for (const r of load("prices")) out.push(`insert into prices values (${[r.provider, r.product, r.strength, r.price, r.wasPrice ?? null, r.sourceUrl, r.checkedAt, r.status, r.note ?? null].map(q).join(",")});`);
for (const o of load("offers")) out.push(`insert into offers (provider_id,products,code,amount,description,first_order_only,source_url,checked_at) values (${[o.provider, o.products, o.code, o.amount, o.description, o.firstOrderOnly, o.sourceUrl, o.checkedAt].map(q).join(",")});`);
out.push("commit;");
console.log(out.join("\n"));
