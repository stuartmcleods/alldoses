import type { Metadata } from "next";
export const metadata: Metadata = { title: "For pharmacies and clinics", alternates: { canonical: "/for-pharmacies" } };
export default function Page() {
  return (
    <section className="band"><div className="wrap prose">
      <h1>For pharmacies and clinics</h1>
      <p>AllDoses helps people compare licensed GLP-1 and TRT treatments from registered UK providers. If you run a registered pharmacy or online clinic, here is how to work with us.</p>
      <h2>Get listed, free</h2>
      <p>If your prices are public and your registrations are in order, we will list you at no cost. Send us your GPhC and CQC or HIS details.</p>
      <h2>Keep your prices right</h2>
      <p>Send us a price feed (CSV, JSON or a simple API) and your listing updates automatically, with a &quot;prices sent by the pharmacy&quot; badge.</p>
      <h2>Featured listings and campaigns</h2>
      <p>Featured placements, newsletter sponsorship and compliant patient-acquisition campaigns are run with our agency partner, McLeod Media. All activity follows MHRA and ASA rules on prescription medicines.</p>
      <p><b>Contact:</b> partners@alldoses.com</p>
    </div></section>
  );
}
