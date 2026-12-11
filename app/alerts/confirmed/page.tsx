import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "You're signed up", robots: { index: false } };
export default function Page() {
  return (
    <section className="band"><div className="wrap prose">
      <h1>You're signed up</h1>
      <p>We'll email you when a registered UK pharmacy cuts a price on the treatment you chose. Every email has a one-click unsubscribe link.</p>
      <p><Link className="btn" href="/uk">Compare prices</Link></p>
    </div></section>
  );
}
