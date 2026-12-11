import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "You've unsubscribed", robots: { index: false } };
export default function Page() {
  return (
    <section className="band"><div className="wrap prose">
      <h1>You've unsubscribed</h1>
      <p>You won't get any more price alerts from us. You can sign up again any time.</p>
      <p><Link className="btn" href="/uk">Compare prices</Link></p>
    </div></section>
  );
}
