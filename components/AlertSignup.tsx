"use client";
import { useState } from "react";

export default function AlertSignup({ products, defaultProduct }: { products: { id: string; name: string }[]; defaultProduct?: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("busy");
    try {
      const r = await fetch("/api/subscribe", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: f.get("email"), product: f.get("product"), consent: true }) });
      setState(r.ok ? "done" : "error");
    } catch { setState("error"); }
  }
  return (
    <section className="alert band" id="alerts">
      <div className="wrap">
        <div>
          <h2>Get told when prices drop</h2>
          <p>One email when a licensed UK pharmacy cuts its price, plus a short monthly round-up. Unsubscribe any time.</p>
        </div>
        {state === "done" ? (
          <p className="done">You&apos;re on the list. Check your inbox to confirm.</p>
        ) : (
          <form onSubmit={submit} data-island="signup">
            <label className="sr" htmlFor="al-email" style={{ position: "absolute", left: -9999 }}>Email</label>
            <input id="al-email" name="email" type="email" required placeholder="you@example.com" autoComplete="email" />
            <select name="product" defaultValue={defaultProduct ?? "all"} aria-label="Treatment">
              <option value="all">All treatments</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <button className="btn" disabled={state === "busy"}>{state === "busy" ? "Adding…" : "Alert me"}</button>
            {state === "error" && <p className="small" style={{ width: "100%" }}>That didn&apos;t go through. Please try again.</p>}
          </form>
        )}
      </div>
    </section>
  );
}
