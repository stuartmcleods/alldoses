import type { Metadata } from "next";
export const metadata: Metadata = { title: "Privacy", alternates: { canonical: "/privacy" } };
export default function Page() {
  return (
    <section className="band"><div className="wrap prose">
      <h1>Privacy</h1>
      <p>This page explains what AllDoses collects and why. AllDoses is run by McLeod Media Ltd, the data controller.</p>
      <h2>Price alerts</h2>
      <p>If you sign up for price alerts we store your email address, the treatment you chose and when you agreed. We use it only to send the alerts and our monthly round-up. Every email has an unsubscribe link, and you can ask us to delete your details at any time.</p>
      <h2>Analytics</h2>
      <p>We use cookie-free analytics that count visits without identifying you.</p>
      <h2>Health information</h2>
      <p>We don&apos;t ask for health information. Please don&apos;t send us any.</p>
      <h2>Your rights</h2>
      <p>Under UK GDPR you can ask to see, correct or delete your data. Email privacy@alldoses.com.</p>
    </div></section>
  );
}
