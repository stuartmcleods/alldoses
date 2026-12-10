import Link from "next/link";
import type { Metadata } from "next";
import { getData } from "@/lib/data";
import { longDate } from "@/lib/format";
import { productName } from "@/lib/view";

export const metadata: Metadata = { title: "GLP-1 first-order discount codes and deals (UK)", alternates: { canonical: "/uk/deals" } };

export default async function Deals({ params }: { params: Promise<{ country: string }> }) {
  const { country } = await params;
  const d = await getData();
  return (
    <>
      <section className="hero slim"><div className="wrap"><div>
        <div className="crumbs"><Link href={`/${country}`}>UK</Link> / Deals</div>
        <h1>First-order deals and codes</h1>
        <p>Codes and introductory offers published by registered UK providers. A deal on your first pack matters less than the price of the packs after it, so check the course cost too.</p>
      </div></div></section>
      <section className="band"><div className="wrap">
        <div className="grid">
          {d.offers.map((o) => {
            const pv = d.providers.find((x) => x.id === o.provider)!;
            return (
              <div key={o.provider + o.description} className="label">
                <div className="rx"><span>{o.products.map((id) => productName(d.products.find((x) => x.id === id)!)).join(", ")}</span><span>{o.firstOrderOnly ? "New customers" : "All orders"}</span></div>
                <h3>{pv.name}</h3>
                <div className="from">{o.amount ? `£${o.amount} off` : "Offer"}</div>
                <p className="small">{o.description}</p>
                {o.code && <p><span className="tag warn">Code {o.code}</span></p>}
                <p className="small muted">Checked {longDate(o.checkedAt)}. <a href={o.sourceUrl} target="_blank" rel="nofollow noopener">See terms</a></p>
              </div>
            );
          })}
        </div>
        <p style={{ marginTop: 20 }}><Link className="btn" href={`/${country}/course-cost`}>Compare the full course cost</Link></p>
      </div></section>
    </>
  );
}
