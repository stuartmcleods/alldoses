import type { Metadata } from "next";
export const metadata: Metadata = { title: "How AllDoses makes money", alternates: { canonical: "/disclosure" } };
export default function Page() {
  return (
    <section className="band"><div className="wrap prose">
      <h1>How AllDoses makes money</h1>
      <p>AllDoses is free to use. We are an independent site run by McLeod Media Ltd. We don&apos;t sell or prescribe medicines.</p>
      <h2>Affiliate links</h2>
      <p>Some links to providers are affiliate links. If you click one and buy, the provider may pay us a commission. You pay the same price. Commissions never change the order of prices, which is always cheapest first.</p>
      <h2>Featured listings</h2>
      <p>Providers can pay to be featured. Featured listings are clearly labelled, and still appear in price order in comparison tables.</p>
      <h2>Advertising</h2>
      <p>UK law does not allow prescription-only medicines to be advertised to the public. We don&apos;t run adverts for named prescription medicines. Sponsors may promote their service, such as delivery or support, within those rules.</p>
    </div></section>
  );
}
