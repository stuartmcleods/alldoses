import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getData, getProductBySlug } from "@/lib/data";
import { pricesFor, stats, unitPrice } from "@/lib/pricing";
import { money, longDate } from "@/lib/format";
import { productName } from "@/lib/view";
import AlertSignup from "@/components/AlertSignup";
import JsonLd from "@/components/JsonLd";

type P = { params: Promise<{ country: string; product: string; strength: string }> };

export async function generateStaticParams() {
  const d = await getData();
  return d.products.filter((p) => p.pricing === "per-strength").flatMap((p) => p.strengths.map((s) => ({ country: "uk", product: p.urlSlug, strength: s.id })));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { country, product, strength } = await params;
  const p = await getProductBySlug(product);
  if (!p) return {};
  const s = stats(pricesFor(await getData(), p.id, strength));
  return {
    title: `${p.brand} ${strength} price UK: from ${money(s?.min)}`,
    description: `Compare ${p.brand} ${strength} prices from ${s?.count ?? 0} registered UK providers, with the price per dose and per mg.`,
    alternates: { canonical: `/${country}/${p.urlSlug}/${strength}` },
  };
}

export default async function StrengthPage({ params }: P) {
  const { country, product, strength } = await params;
  const p = await getProductBySlug(product);
  const st = p?.strengths.find((x) => x.id === strength);
  if (!p || !st) notFound();
  const d = await getData();
  const list = pricesFor(d, p.id, st.id);
  const s = stats(list);
  const i = p.strengths.indexOf(st);
  const prev = p.strengths[i - 1], next = p.strengths[i + 1];
  const pv = (id: string) => d.providers.find((x) => x.id === id)!;
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Product", name: `${p.brand} ${st.id} (${p.generic})`, brand: { "@type": "Brand", name: p.maker },
        offers: { "@type": "AggregateOffer", priceCurrency: "GBP", lowPrice: s?.min, highPrice: s?.max, offerCount: s?.count } }} />
      <section className="hero slim">
        <div className="wrap">
          <div>
            <div className="crumbs"><Link href={`/${country}`}>UK</Link> / <Link href={`/${country}/${p.urlSlug}`}>{p.brand} prices</Link> / {st.id}</div>
            <h1>{p.brand} {st.id} price</h1>
            <p>{p.form === "pen" ? `One ${st.id} pen holds 4 weekly doses and lasts 4 weeks.` : `One pack holds 30 daily ${st.id} tablets.`} {st.step ? `This is step ${st.step} of the usual ladder.` : "This strength sits outside the usual starting ladder."}</p>
            <div className="kpis">
              <div className="kpi"><b>{money(s?.min)}</b><span>cheapest pack</span></div>
              <div className="kpi"><b>{money(s ? unitPrice(p, st.id, s.min, "dose") : null)}</b><span>per dose</span></div>
              <div className="kpi"><b>{money(s?.saving)}</b><span>saved against the average</span></div>
            </div>
          </div>
          <div className="stair">
            <div className="stair-head"><strong>{p.brand} {st.id} at a glance</strong><span>Checked {list[0] ? longDate(list[0].checkedAt) : "–"}</span></div>
            <div className="bars" style={{ marginTop: 10 }}>
              {list.map((x, k) => (
                <div key={x.provider} className={"bar" + (k === 0 ? " best" : "")} style={{ color: "#0c1630" }}>
                  <span>{pv(x.provider).name}</span>
                  <div className="track" style={{ background: "#eef2fb" }}><div className="fill" style={{ width: `${(x.price / (s?.max ?? 1)) * 100}%` }} /></div>
                  <span className="v">{money(x.price)}</span>
                </div>
              ))}
              {!list.length && <p className="small">No prices found yet for this strength.</p>}
            </div>
          </div>
        </div>
      </section>
      <section className="band">
        <div className="wrap">
          <h2>{p.brand} {st.id} prices, cheapest first</h2>
          <div className="scroll">
            <table className="stack">
              <thead><tr><th>Provider</th><th className="num">Pack</th><th className="num">Per week</th><th className="num">Per dose</th><th className="num">Per mg</th><th>Checked</th><th></th></tr></thead>
              <tbody>
                {list.map((x, k) => (
                  <tr key={x.provider} className={k === 0 ? "best" : ""}>
                    <td><Link className="pname" href={`/${country}/pharmacies/${x.provider}`}>{pv(x.provider).name}</Link>{k === 0 && <> <span className="tag cheap">Cheapest</span></>}{x.wasPrice && <div className="small muted">Was {money(x.wasPrice)}</div>}</td>
                    <td className="num">{money(x.price)}</td>
                    <td className="num">{money(unitPrice(p, st.id, x.price, "week"), "£", 2)}</td>
                    <td className="num">{money(unitPrice(p, st.id, x.price, "dose"), "£", 2)}</td>
                    <td className="num">{money(unitPrice(p, st.id, x.price, "mg"), "£", 2)}</td>
                    <td className="small">{longDate(x.checkedAt)}</td>
                    <td><a className="btn sm" href={pv(x.provider).affiliateUrl ?? x.sourceUrl} rel="nofollow sponsored noopener" target="_blank">Visit</a></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="small" style={{ marginTop: 16 }}>
            {prev && <Link href={`/${country}/${p.urlSlug}/${prev.id}`}>← {p.brand} {prev.id}</Link>}
            {prev && next && " · "}
            {next && <Link href={`/${country}/${p.urlSlug}/${next.id}`}>{p.brand} {next.id} →</Link>}
            {" · "}<Link href={`/${country}/course-cost`}>Full course cost</Link>
          </p>
        </div>
      </section>
      <AlertSignup products={d.products.map((x) => ({ id: x.id, name: productName(x) }))} defaultProduct={p.id} />
    </>
  );
}
