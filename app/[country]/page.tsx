import Link from "next/link";
import type { Metadata } from "next";
import { getData, lastChecked } from "@/lib/data";
import { pricesFor, stats } from "@/lib/pricing";
import { money, longDate } from "@/lib/format";
import { productName, stairSeries } from "@/lib/view";
import Staircase from "@/components/Staircase";
import AlertSignup from "@/components/AlertSignup";
import { articles } from "@/lib/articles";

export const metadata: Metadata = {
  title: "Compare Mounjaro, Wegovy and TRT prices in the UK",
  alternates: { canonical: "/uk" },
};

export default async function CountryHome({ params }: { params: Promise<{ country: string }> }) {
  const { country } = await params;
  const d = await getData();
  const checked = await lastChecked();
  const providers = new Set(d.prices.map((p) => p.provider)).size;
  const cards = d.products.map((p) => {
    const all = pricesFor(d, p.id);
    const first = p.strengths.find((s) => s.step === 1);
    const start = first ? stats(pricesFor(d, p.id, first.id)) : stats(all);
    const cheapest = first ? pricesFor(d, p.id, first.id)[0] : all[0];
    return { p, start, cheapest, providers: new Set(all.map((x) => x.provider)).size, firstLabel: first?.id };
  });
  const news = articles().slice(0, 3);
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div>
            <h1>What your dose really costs, at every UK pharmacy</h1>
            <p>Compare licensed GLP-1 pens, weight-loss pills and TRT by the pack, the week, the dose and the whole course. Registered UK pharmacies and clinics only.</p>
            <div className="kpis">
              <div className="kpi"><b>{d.prices.length}</b><span>prices tracked</span></div>
              <div className="kpi"><b>{providers}</b><span>registered providers</span></div>
              <div className="kpi"><b className="nowrap">{longDate(checked).replace(/ \d{4}$/, "")}</b><span>last checked</span></div>
            </div>
            <div className="chips">
              {d.products.map((p) => <Link key={p.id} className="chip" href={`/${country}/${p.urlSlug}`}>{productName(p)}</Link>)}
            </div>
          </div>
          <Staircase series={stairSeries(d)} />
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Starting prices today</h2>
          <p className="muted">The cheapest starting-dose pack we found for each treatment, from providers with a public price page.</p>
          <div className="grid">
            {cards.map(({ p, start, cheapest, providers, firstLabel }) => (
              <Link key={p.id} href={`/${country}/${p.urlSlug}`} className="label">
                <div className="rx"><span>{p.generic}</span><span>{p.form === "plan" ? "Monthly plan" : p.form === "pen" ? "Weekly pen" : "Daily tablet"}</span></div>
                <h3>{productName(p)}</h3>
                <div className="from">{money(start?.min)}<small>{p.form === "plan" ? "a month, from" : `${firstLabel} pack`}</small></div>
                {cheapest && <span className="tag cheap">Cheapest: {d.providers.find((x) => x.id === cheapest.provider)?.name}</span>}
                <div className="meta">
                  <div><b>{money(start?.avg)}</b>average</div>
                  <div><b>{providers}</b>providers</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="band paper">
        <div className="wrap cols">
          <div>
            <h2>Why the monthly price isn&apos;t the whole story</h2>
            <p>GLP-1 treatments step up in strength, and the price climbs with each step. A pharmacy that is cheapest on your first pen can be one of the dearest by month five. AllDoses adds up the whole titration ladder for you, so you can see what six months will really cost before you sign up.</p>
            <p><Link className="btn" href={`/${country}/course-cost`}>Work out my course cost</Link></p>
          </div>
          <div className="aside">
            <h3>Only registered providers</h3>
            <p className="small">Every provider we list has a public price page and, where we have checked it, a General Pharmaceutical Council (GPhC) pharmacy number or a Care Quality Commission (CQC) or Healthcare Improvement Scotland (HIS) registration. We never list research-use or unlicensed sellers.</p>
            <Link href="/methodology" className="small">How we check prices</Link>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Latest news and guides</h2>
          <div className="grid">
            {news.map((a) => (
              <Link key={a.slug} href={`/news/${a.slug}`} className="label">
                <div className="rx"><span>{a.kind}</span><span>{longDate(a.date)}</span></div>
                <h3>{a.title}</h3>
                <p className="small muted" style={{ margin: 0 }}>{a.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <AlertSignup products={d.products.map((p) => ({ id: p.id, name: productName(p) }))} />
    </>
  );
}
