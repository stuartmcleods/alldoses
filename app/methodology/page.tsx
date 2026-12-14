import type { Metadata } from "next";
export const metadata: Metadata = { title: "How we check prices", alternates: { canonical: "/methodology" } };
export default function Page() {
  return (
    <section className="band"><div className="wrap prose">
      <h1>How we check prices</h1>
      <p>AllDoses compares the prices that registered UK pharmacies and clinics publish on their own websites. We don&apos;t buy data from other comparison sites.</p>
      <h2>What we include</h2>
      <p>We list a provider only if it is based in the UK, publishes a price for a licensed medicine, and holds the registrations its service needs: a General Pharmaceutical Council (GPhC) pharmacy registration for the dispensing pharmacy, and Care Quality Commission (CQC) or Healthcare Improvement Scotland (HIS) registration for an online clinic. Where we are still checking a register, we say so on the listing. We never list research-use, unlicensed or overseas sellers.</p>
      <h2>How prices are gathered</h2>
      <p>Each price is taken from the provider&apos;s public price page. We store the page address and the date we checked it, and show both. We respect each site&apos;s robots.txt and terms, and we only read pages anyone can see. Providers can also send us a price feed directly.</p>
      <h2>How we compare</h2>
      <p>We show the standard price for one pack. A pen holds 4 weekly doses; a tablet pack holds 30 daily tablets. Price per week spreads the pack price over the weeks it lasts. Price per dose divides it by the doses in the pack. Price per mg divides the dose price by the strength. Course cost adds one pack per step of the usual titration ladder, then the maintenance strength.</p>
      <p>Discount codes and first-order offers are shown separately, because they usually apply once.</p>
      <h2>Order of results</h2>
      <p>Results are always ordered by price. Paid or featured listings are labelled and never change the order.</p>
      <h2>Finding every provider</h2>
      <p>We build our list of providers from the official registers: the Care Quality Commission (CQC) register of online doctors in England, the General Pharmaceutical Council (GPhC) register of pharmacies, and the Healthcare Improvement Scotland, Healthcare Inspectorate Wales and RQIA registers. We also use search to spot names, then check each provider on its own website and on the register.</p>
      <p className="small">Contains CQC data, available under the Open Government Licence v3.0.</p>
      <h2>Spotted a wrong price?</h2>
      <p>Tell us at hello@alldoses.com and we will recheck it.</p>
    </div></section>
  );
}
