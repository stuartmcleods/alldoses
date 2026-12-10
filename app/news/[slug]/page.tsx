import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { article, articles, html } from "@/lib/articles";
import { longDate } from "@/lib/format";
import JsonLd from "@/components/JsonLd";

type P = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return articles().map((a) => ({ slug: a.slug })); }
export const dynamicParams = false;
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const a = article((await params).slug);
  return a ? { title: a.title, description: a.description, alternates: { canonical: `/news/${a.slug}` }, openGraph: { type: "article", publishedTime: a.date } } : {};
}

export default async function ArticlePage({ params }: P) {
  const a = article((await params).slug);
  if (!a) notFound();
  return (
    <section className="band"><div className="wrap">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "NewsArticle", headline: a.title, description: a.description, datePublished: a.date, publisher: { "@type": "Organization", name: "AllDoses" } }} />
      <div className="prose">
        <div className="small muted"><Link href="/news">News</Link> · {a.kind} · {longDate(a.date)}</div>
        <h1 style={{ marginTop: 10 }}>{a.title}</h1>
        <p className="muted" style={{ fontSize: 18 }}>{a.description}</p>
        <div dangerouslySetInnerHTML={{ __html: html(a.body) }} />
        <p className="note">Prices from providers&apos; public pages on the date shown. Always check the final price with the provider. This is not medical advice.</p>
      </div>
    </div></section>
  );
}
