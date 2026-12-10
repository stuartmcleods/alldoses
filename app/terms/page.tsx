import type { Metadata } from "next";
export const metadata: Metadata = { title: "Terms of use", alternates: { canonical: "/terms" } };
export default function Page() {
  return (
    <section className="band"><div className="wrap prose">
      <h1>Terms of use</h1>
      <p>AllDoses provides price information for general guidance only. It is not medical advice. Prescription-only medicines must be prescribed by a qualified UK prescriber who decides whether a treatment is right for you.</p>
      <p>We check prices carefully but they change often, and we cannot guarantee that every price is current or complete. Always confirm the final price with the provider before you pay.</p>
      <p>We are not responsible for the services of the providers we list. Any purchase is between you and the provider.</p>
      <p>AllDoses is operated by McLeod Media Ltd.</p>
    </div></section>
  );
}
