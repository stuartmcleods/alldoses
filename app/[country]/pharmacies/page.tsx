import Link from "next/link";
import type { Metadata } from "next";
import { getData } from "@/lib/data";
import { providerType } from "@/lib/format";
import { productName } from "@/lib/view";

export const metadata: Metadata = { title: "UK online pharmacies and clinics for GLP-1 and TRT: registration checks", alternates: { canonical: "/uk/pharmacies" } };

export default async function Pharmacies({ params }: { params: Promise<{ country: string }> }) {
  const { country } = await params;
  const d = await getData();
  const list = d.providers.filter((p) => p.country === country).sort((a, b) => a.name.localeCompare(b.name));
  return (
    <>
      <section className="hero slim"><div className="wrap"><div>
        <div className="crumbs"><Link href={`/${country}`}>UK</Link> / Pharmacies</div>
        <h1>Pharmacy and clinic checker</h1>
        <p>Every provider we compare, with the registration numbers we have checked and what they sell. Check any pharmacy yourself on the GPhC register before you order.</p>
      </div></div></section>
      <section className="band"><div className="wrap">
        <div className="scroll">
          <table className="stack">
            <thead><tr><th>Provider</th><th>Type</th><th>GPhC pharmacy</th><th>CQC / HIS</th><th>Treatments priced</th></tr></thead>
            <tbody>
              {list.map((p) => {
                const prods = [...new Set(d.prices.filter((x) => x.provider === p.id).map((x) => x.product))].map((id) => productName(d.products.find((x) => x.id === id)!));
                return (
                  <tr key={p.id}>
                    <td><Link className="pname" href={`/${country}/pharmacies/${p.id}`}>{p.name}</Link></td>
                    <td>{providerType(p.type)}</td>
                    <td>{p.gphc ? <span className="tag ok">{p.gphc}</span> : <span className="muted small">Checking</span>}</td>
                    <td>{p.cqc ? <span className="tag ok">CQC {p.cqc}</span> : p.his ? <span className="tag ok">HIS</span> : <span className="muted small">–</span>}</td>
                    <td>{prods.join(", ") || <span className="muted small">Prices coming soon</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="note" style={{ marginTop: 12 }}>Run a pharmacy and want your listing updated or featured? <Link href="/for-pharmacies">Talk to us</Link>.</p>
      </div></section>
    </>
  );
}
