import Link from "next/link";
import type { Metadata } from "next";
import { articles } from "@/lib/articles";
import { longDate } from "@/lib/format";

export const metadata: Metadata = { title: "GLP-1 and TRT price news and guides", alternates: { canonical: "/news" } };

export default function News() {
  return (
    <section className="band"><div className="wrap">
      <h1>News and price guides</h1>
      <p className="muted">Price changes, new treatments and plain-English guides, written from the prices we track.</p>
      <div className="grid">
        {articles().map((a) => (
          <Link key={a.slug} href={`/news/${a.slug}`} className="label">
            <div className="rx"><span>{a.kind}</span><span>{longDate(a.date)}</span></div>
            <h3>{a.title}</h3>
            <p className="small muted" style={{ margin: 0 }}>{a.description}</p>
          </Link>
        ))}
      </div>
    </div></section>
  );
}
