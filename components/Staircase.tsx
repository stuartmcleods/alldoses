"use client";
import { useEffect, useRef, useState } from "react";

export type Step = { label: string; price: number | null; provider: string | null };
export type Series = { id: string; name: string; unit: string; steps: Step[] };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function drawStair(svg: SVGSVGElement, steps: Step[]) {
  const W = svg.clientWidth, H = svg.clientHeight;
  if (!W || !H) return;
  const vals = steps.map((s) => s.price ?? 0);
  const max = Math.max(...vals, 1);
  const n = steps.length, padB = 34, padT = 50, gap = W < 420 ? 4 : 8;
  const bw = (W - gap * (n - 1)) / n;
  const narrow = bw < 62;
  let out = `<defs><linearGradient id="sg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2d55d6"/><stop offset="1" stop-color="#0e2a85"/></linearGradient></defs>`;
  const minV = Math.min(...vals.filter((v) => v > 0));
  steps.forEach((s, i) => {
    const x = i * (bw + gap);
    const h = s.price ? Math.max(18, ((H - padT - padB) * s.price) / max) : 0;
    const y = H - padB - h;
    if (s.price) {
      out += `<rect x="${x}" y="${y}" width="${bw}" height="${h}" rx="6" fill="url(#sg)"/>`;
      out += `<rect x="${x}" y="${y}" width="${bw}" height="4" rx="2" fill="#8fb0ff"/>`;
      const p = "£" + Math.round(s.price);
      out += `<text x="${x + bw / 2}" y="${y - 10}" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="${narrow ? 13 : 17}" fill="${s.price === minV ? "#d63a14" : "#0c1630"}">${p}</text>`;
      if (!narrow && s.provider) out += `<text x="${x + bw / 2}" y="${y + 22}" text-anchor="middle" font-size="11.5" fill="#cfdcff">${esc(s.provider.length > 12 ? s.provider.slice(0, 11) + "…" : s.provider)}</text>`;
    }
    out += `<text x="${x + bw / 2}" y="${H - 12}" text-anchor="middle" font-size="${narrow ? 11.5 : 13}" font-weight="600" fill="#4a5672">${esc(s.label)}</text>`;
  });
  svg.innerHTML = out;
}

export default function Staircase({ series }: { series: Series[] }) {
  const [i, setI] = useState(0);
  const ref = useRef<SVGSVGElement>(null);
  const cur = series[i];
  useEffect(() => {
    const s = ref.current;
    if (!s) return;
    const draw = () => drawStair(s, cur.steps);
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(s);
    return () => ro.disconnect();
  }, [cur]);
  return (
    <div className="stair" data-island="stair" data-props={JSON.stringify({ series })}>
      {series.length > 1 && (
        <div className="stair-tabs" role="group" aria-label="Choose a treatment">
          {series.map((s, k) => (
            <button key={s.id} aria-pressed={k === i} onClick={() => setI(k)}>{s.name}</button>
          ))}
        </div>
      )}
      <div className="stair-head">
        <strong>Cheapest price at each step of the {cur.name} ladder</strong>
        <span>{cur.unit}</span>
      </div>
      <div className="fig"><svg ref={ref} role="img" aria-label={`${cur.name} cheapest price by strength`} /></div>
    </div>
  );
}
