import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getData, getProductBySlug } from "@/lib/data";
import { pricesFor, stats } from "@/lib/pricing";
import { money, longDate } from "@/lib/format";
import { calcProducts, matrixRows, productName, stairSeries } from "@/lib/view";
import { productFaq } from "@/lib/faq";
import PriceMatrix from "@/components/PriceMatrix";
import Staircase from "@/components/Staircase";
import CourseCalc from "@/components/CourseCalc";
import AlertSignup from "@/components/AlertSignup";
import JsonLd from "@/components/JsonLd";

type P = { params: Promise<{ country: string; product: string }> };

export async function generateStaticParams() {
  return (await getData()).products.map((p) => ({ country: "uk", product: p.urlSlug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { country, product } = await params;
  const p = await getProductBySlug(product);
  if (!p) return {};
  const d = await getData();
  const s = stats(pricesFor(d, p.id));
  const name = productName(p);
  return {
    title: `${name} price UK: compare ${s?.count ?? ""} prices from registered pharmacies`,
    description: `${name} (${p.generic}) prices from ${money(s?.min)}. Compare every strength by pack, week, dose and mg, and see the full course cost. Updated ${longDate(d.prices[0].checkedAt)}.`,
    alternates: { canonical: `/${country}/${p.urlSlug}` },
  };
}

export default async function ProductPage({ params }: P) {
  const { country, product } = await params;
  const p = await getProductBySlug(product);
  if (!p) notFound();
  const d = await getData();
  const name = productName(p);
  const list = pricesFor(d, p.id);
  const s = stats(list);
  const rows = matrixRows(d, p, country);
  const faq = productFaq(d, p);
  const plan = p.pricing === "monthly-plan";
  const ladderStrengths = p.strengths.filter((x) => x.step != null);
  const calc = calcProducts(d);
  const notes = d.prices.filter((x, i, a) => x.product === p.id && x.note && a.findIndex((y) => y.product === p.id && y.provider === x.provider && y.note) === i);
  const offers = d.offers.filter((o) => o.products.includes(p.id));
  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org", "@graph": [
          { "@type": "Product", name: `${name} (${p.generic})`, brand: { "@type": "Brand", name: p.maker }, description: p.summary,
            offers: { "@type": "AggregateOffer", priceCurrency: "GBP", lowPrice: s?.min, highPrice: s?.max, offerCount: s?.count } },
          { "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
        ],
      }} />
      <section className="hero slim">
        <div className="wrap">
          <div>
            <div className="crumbs"><Link href={`/${country}`}>UK</Link> / {name} prices</div>
            <h1>{name} prices in the UK</h1>
            <p>{p.summary}</p>
            <div className="kpis">
              <div className="kpi"><b>{money(plan ? s?.min : pricesFor(d, p.id, ladderStrengths[0]?.id)[0]?.price)}</b><span>{plan ? "cheapest plan a month" : `cheapest ${ladderStrengths[0]?.id} pack`}</span></div>
              <div className="kpi"><b>{new Set(list.map((x) => x.provider)).size}</b><span>providers compared</span></div>
              <div className="kpi"><b>{list.length}</b><span>prices checked {longDate(list[0]?.checkedAt ?? "2026-12-10").replace(/ \d{4}$/, "")}</span></div>
            </div>
          </div>
          {plan ? (
            <div className="stair">
              <div className="stair-head"><strong>Plans are not like for like</strong></div>
              <p style={{ color: "#0c1630" }} className="small">TRT plans bundle different things. Some include blood tests, consultations and needles; others add them on. Check the notes under the table before you compare on price alone.</p>
            </div>
          ) : (
            <Staircase series={stairSeries(d, [p.id])} />
          )}
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>{plan ? "Monthly TRT plans compared" : `Every ${name} strength, every provider`}</h2>
          <PriceMatrix
            strengths={p.strengths}
            rows={rows}
            units={plan ? ["pack"] : ["pack", "week", "dose", "mg"]}
            packDays={p.packDays}
            dosesPerPack={p.dosesPerPack}
            packLabel={plan ? "Monthly plan price, from" : p.form === "pen" ? "One pen with 4 weekly doses" : "One 30-day pack"}
          />
          {!plan && (
            <p className="small" style={{ marginTop: 14 }}>
              Strength pages: {p.strengths.map((x, i) => (
                <span key={x.id}>{i ? " · " : ""}<Link href={`/${country}/${p.urlSlug}/${x.id}`}>{name} {x.id}</Link></span>
              ))}
            </p>
          )}
        </div>
      </section>

      {!plan && (
        <section className="band paper">
          <div className="wrap">
            <h2>What a full course of {name} costs</h2>
            <p className="muted">We follow the standard ladder, one pack per step, then stay on the {p.maintenance} maintenance strength. Your prescriber may move you faster, slower or keep you lower.</p>
            <CourseCalc products={calc} initial={p.id} />
          </div>
        </section>
      )}

      <section className="band">
        <div className="wrap cols">
          <div>
            <h2>Questions about {name} prices</h2>
            {faq.map((f) => (
              <details key={f.q}><summary>{f.q}</summary><p style={{ marginTop: 10 }}>{f.a}</p></details>
            ))}
          </div>
          <aside className="aside">
            <h3>Deals and notes</h3>
            {offers.length === 0 && <p className="small">No first-order offers found for {name} right now.</p>}
            {offers.map((o) => (
              <p key={o.provider + o.description} className="small"><b>{d.providers.find((x) => x.id === o.provider)?.name}</b>: {o.description}{o.code ? ` (code ${o.code})` : ""}.</p>
            ))}
            {notes.map((n) => (
              <p key={n.provider} className="small muted">{d.providers.find((x) => x.id === n.provider)?.name}: {n.note}</p>
            ))}
            <p className="small"><Link href="/methodology">How we check prices</Link></p>
          </aside>
        </div>
      </section>
      <AlertSignup products={d.products.map((x) => ({ id: x.id, name: productName(x) }))} defaultProduct={p.id} />
    </>
  );
}
