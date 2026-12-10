"use client";
import { useMemo, useState } from "react";

export type CalcProduct = { id: string; name: string; packDays: number; ladder: string[]; maintenance: string; providers: { id: string; name: string; prices: Record<string, number>; firstOff: number }[] };

export function computeCourse(p: CalcProduct, packs: number, useOffers: boolean) {
  const plan = Array.from({ length: packs }, (_, i) => p.ladder[i] ?? p.maintenance);
  return p.providers
    .map((pr) => {
      const missing = plan.filter((s) => pr.prices[s] == null);
      const sum = plan.reduce((a, s) => a + (pr.prices[s] ?? 0), 0) - (useOffers ? pr.firstOff : 0);
      return { id: pr.id, name: pr.name, total: missing.length ? null : Math.round(sum * 100) / 100, missing: [...new Set(missing)] };
    })
    .sort((a, b) => (a.total ?? Infinity) - (b.total ?? Infinity));
}

export default function CourseCalc({ products, initial }: { products: CalcProduct[]; initial?: string }) {
  const [pid, setPid] = useState(initial ?? products[0].id);
  const [packs, setPacks] = useState(6);
  const [offers, setOffers] = useState(false);
  const p = products.find((x) => x.id === pid) ?? products[0];
  const rows = useMemo(() => computeCourse(p, packs, offers), [p, packs, offers]);
  const priced = rows.filter((r) => r.total != null);
  const max = Math.max(...priced.map((r) => r.total!), 1);
  const best = priced[0];
  const worst = priced[priced.length - 1];
  const weeks = Math.round((packs * p.packDays) / 7);
  return (
    <div className="calc" data-island="calc" data-props={JSON.stringify({ products, initial })}>
      <div className="panel">
        <label>Treatment
          <select value={pid} onChange={(e) => setPid(e.target.value)}>
            {products.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
          </select>
        </label>
        <label>Length of course: {packs} packs (about {weeks} weeks)
          <input type="range" min={1} max={12} value={packs} onChange={(e) => setPacks(+e.target.value)} style={{ minHeight: 44 }} />
        </label>
        <label style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <input type="checkbox" checked={offers} onChange={(e) => setOffers(e.target.checked)} style={{ width: 22, height: 22 }} />
          Take off first-order discounts
        </label>
        <div className="small muted">Ladder: {Array.from({ length: packs }, (_, i) => p.ladder[i] ?? p.maintenance).join(" → ")}</div>
        <div>
          <div className="small muted">Cheapest full course</div>
          <div className="big">{best ? "£" + best.total!.toLocaleString("en-GB", { maximumFractionDigits: 0 }) : "–"}</div>
          {best && <div className="small">at {best.name}{worst && worst !== best ? `, £${Math.round(worst.total! - best.total!).toLocaleString("en-GB")} less than the dearest` : ""}</div>}
        </div>
      </div>
      <div className="bars" aria-live="polite">
        {rows.map((r, k) => (
          <div key={r.id} className={"bar" + (k === 0 && r.total != null ? " best" : "")}>
            <span>{r.name}</span>
            <div className="track"><div className="fill" style={{ width: r.total ? `${(r.total / max) * 100}%` : "0%" }} /></div>
            <span className="v">{r.total != null ? "£" + r.total.toLocaleString("en-GB", { maximumFractionDigits: 0 }) : <span className="muted small">No {r.missing.join(", ")} price</span>}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
