"use client";
import { useMemo, useState } from "react";
import type { Unit } from "@/lib/pricing";

export type MatrixRow = { provider: string; providerName: string; verified: boolean; cells: Record<string, number | null>; notes: string[]; offer: string | null; url: string };
type Props = { strengths: { id: string; mg: number | null; label?: string }[]; rows: MatrixRow[]; units: Unit[]; packDays: number; dosesPerPack: number | null; packLabel: string };

const unitLabel: Record<Unit, string> = { pack: "Per pack", week: "Per week", dose: "Per dose", mg: "Per mg" };

export default function PriceMatrix({ strengths, rows, units, packDays, dosesPerPack, packLabel }: Props) {
  const [unit, setUnit] = useState<Unit>(units[0]);
  const [sortBy, setSortBy] = useState<string>(strengths[0].id);
  const conv = (sid: string, v: number | null) => {
    if (v == null) return null;
    if (unit === "pack") return v;
    if (unit === "week") return v / (packDays / 7);
    if (!dosesPerPack) return null;
    if (unit === "dose") return v / dosesPerPack;
    const mg = strengths.find((s) => s.id === sid)?.mg;
    return mg ? v / dosesPerPack / mg : null;
  };
  const best = useMemo(() => {
    const m: Record<string, number> = {};
    for (const s of strengths) {
      const vals = rows.map((r) => r.cells[s.id]).filter((v): v is number => v != null);
      if (vals.length) m[s.id] = Math.min(...vals);
    }
    return m;
  }, [rows, strengths]);
  const sorted = [...rows].sort((a, b) => (a.cells[sortBy] ?? Infinity) - (b.cells[sortBy] ?? Infinity));
  const fmt = (v: number | null) => (v == null ? "–" : "£" + v.toFixed(unit === "mg" || unit === "dose" || unit === "week" ? 2 : v % 1 ? 2 : 0));
  return (
    <div data-island="matrix" data-props={JSON.stringify({ strengths, rows, units, packDays, dosesPerPack, packLabel })}>
      <div className="toolbar">
        <div className="seg" role="group" aria-label="Price unit">
          {units.map((u) => (
            <button key={u} aria-pressed={u === unit} onClick={() => setUnit(u)}>{unitLabel[u]}</button>
          ))}
        </div>
        <span className="small muted">{unit === "pack" ? packLabel : unit === "week" ? "Pack price spread over the weeks it lasts" : unit === "dose" ? "Pack price divided by doses in the pack" : "Price per dose divided by the strength in mg"}</span>
      </div>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Provider</th>
              {strengths.map((s) => (
                <th key={s.id} className="num">
                  <button onClick={() => setSortBy(s.id)} aria-label={`Sort by ${s.label ?? s.id}`}>{s.label ?? s.id}{sortBy === s.id ? " ↓" : ""}</button>
                </th>
              ))}
              <th />
            </tr>
          </thead>
          <tbody>
            {sorted.map((r) => (
              <tr key={r.provider}>
                <td>
                  <a className="pname" href={r.url}>{r.providerName}</a>
                  <div className="small">{r.verified ? <span className="tag ok">Registered</span> : <span className="tag">Checking register</span>} {r.offer && <span className="tag warn">{r.offer}</span>}</div>
                </td>
                {strengths.map((s) => {
                  const raw = r.cells[s.id];
                  const isBest = raw != null && raw === best[s.id];
                  return (
                    <td key={s.id} className="num" style={isBest ? { color: "var(--coral-ink)", fontWeight: 800 } : undefined}>
                      {fmt(conv(s.id, raw))}
                    </td>
                  );
                })}
                <td><a className="btn sm ghost" href={r.url}>Details</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="note" style={{ marginTop: 10 }}>Cheapest at each strength in coral. Tap a strength to sort. Prices are the provider&apos;s standard price; codes and first-order deals are shown separately.</p>
    </div>
  );
}
