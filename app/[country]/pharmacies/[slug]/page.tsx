import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getData } from "@/lib/data";
import { money, longDate, providerType } from "@/lib/format";
import { productName } from "@/lib/view";

type P = { params: Promise<{ country: string; slug: string }> };
export async function generateStaticParams() {
  return (await getData()).providers.map((p) => ({ country: p.country, slug: p.id }));
}
export const dynamicParams = false;
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { country, slug } = await params;
  const p = (await getData()).providers.find((x) => x.id === slug);
  return p ? { title: `${p.name} prices and registration check`, alternates: { canonical: `/${country}/pharmacies/${slug}` } } : {};
}

export default async function ProviderPage({ params }: P) {
  const { country, slug } = await params;
  const d = await getData();
  const p = d.providers.find((x) => x.id === slug);
  if (!p) notFound();
  const prices = d.prices.filter((x) => x.provider === p.id);
  const byProduct = d.products.filter((pr) => prices.some((x) => x.product === pr.id));
  const offers = d.offers.filter((o) => o.provider === p.id);
  return (
    <>
      <section className="hero slim"><div className="wrap">
        <div>
          <div className="crumbs"><Link href={`/${country}`}>UK</Link> / <Link href={`/${country}/pharmacies`}>Pharmacies</Link> / {p.name}</div>
          <h1>{p.name}</h1>
          <p>{providerType(p.type)}. {p.delivery}</p>
          <div className="chips"><a className="chip" href={p.affiliateUrl ?? p.website} rel="nofollow sponsored noopener" target="_blank">Visit {p.name}</a></div>
        </div>
        <div className="stair">
          <div className="stair-head"><strong>Registration</strong></div>
          <table style={{ color: "#0c1630" }}><tbody>
            <tr><td>GPhC pharmacy</td><td>{p.gphc ? <a href="https://www.pharmacyregulation.org/registers/pharmacy" target="_blank" rel="noopener">{p.gphc}</a> : "Not yet checked"}</td></tr>
            <tr><td>CQC location</td><td>{p.cqc ? <a href={`https://www.cqc.org.uk/location/${p.cqc}`} target="_blank" rel="noopener">{p.cqc}</a> : "–"}</td></tr>
            <tr><td>Healthcare Improvement Scotland</td><td>{p.his ?? "–"}</td></tr>
          </tbody></table>
          {p.notes && <p className="small" style={{ color: "#4a5672", marginTop: 10 }}>{p.notes}</p>}
        </div>
      </div></section>
      <section className="band"><div className="wrap">
        {byProduct.length === 0 && <p>We haven&apos;t added prices for {p.name} yet.</p>}
        {byProduct.map((pr) => (
          <div key={pr.id} style={{ marginBottom: 32 }}>
            <h2><Link href={`/${country}/${pr.urlSlug}`}>{productName(pr)}</Link> at {p.name}</h2>
            <div className="scroll"><table className="stack">
              <thead><tr><th>{pr.pricing === "monthly-plan" ? "Plan" : "Strength"}</th><th className="num">Price</th><th>Checked</th><th>Source</th></tr></thead>
              <tbody>
                {pr.strengths.map((s) => {
                  const x = prices.find((y) => y.product === pr.id && y.strength === s.id);
                  if (!x) return null;
                  return (
                    <tr key={s.id}><td>{s.label ?? s.id}</td><td className="num">{money(x.price)}</td><td className="small">{longDate(x.checkedAt)}</td><td className="small"><a href={x.sourceUrl} target="_blank" rel="nofollow noopener">Price page</a></td></tr>
                  );
                })}
              </tbody>
            </table></div>
            {prices.find((x) => x.product === pr.id && x.note) && <p className="note">{prices.find((x) => x.product === pr.id && x.note)!.note}</p>}
          </div>
        ))}
        {offers.length > 0 && (<><h2>Current offers</h2>{offers.map((o) => <p key={o.description}>{o.description}{o.code ? ` with code ${o.code}` : ""}. <span className="muted small">Checked {longDate(o.checkedAt)}.</span></p>)}</>)}
      </div></section>
    </>
  );
}
