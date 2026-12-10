// Vanilla versions of the site's interactive parts, for the single-file preview only.
{
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const gbp = (n, dp) => n == null ? "–" : "£" + Number(n).toLocaleString("en-GB", { minimumFractionDigits: dp ?? (Number.isInteger(n) ? 0 : 2), maximumFractionDigits: dp ?? 2 });

  function drawStair(svg, steps) {
    const W = svg.clientWidth, H = svg.clientHeight;
    if (!W || !H) return;
    const vals = steps.map((s) => s.price || 0), max = Math.max(...vals, 1), minV = Math.min(...vals.filter((v) => v > 0));
    const n = steps.length, padB = 34, padT = 50, gap = W < 420 ? 4 : 8, bw = (W - gap * (n - 1)) / n, narrow = bw < 62;
    let out = '<defs><linearGradient id="sg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2d55d6"/><stop offset="1" stop-color="#0e2a85"/></linearGradient></defs>';
    steps.forEach((s, i) => {
      const x = i * (bw + gap), h = s.price ? Math.max(18, ((H - padT - padB) * s.price) / max) : 0, y = H - padB - h;
      if (s.price) {
        out += `<rect x="${x}" y="${y}" width="${bw}" height="${h}" rx="6" fill="url(#sg)"/><rect x="${x}" y="${y}" width="${bw}" height="4" rx="2" fill="#8fb0ff"/>`;
        out += `<text x="${x + bw / 2}" y="${y - 10}" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="${narrow ? 13 : 17}" fill="${s.price === minV ? "#d63a14" : "#0c1630"}">£${Math.round(s.price)}</text>`;
        if (!narrow && s.provider) out += `<text x="${x + bw / 2}" y="${y + 22}" text-anchor="middle" font-size="11.5" fill="#cfdcff">${esc(s.provider.length > 12 ? s.provider.slice(0, 11) + "…" : s.provider)}</text>`;
      }
      out += `<text x="${x + bw / 2}" y="${H - 12}" text-anchor="middle" font-size="${narrow ? 11.5 : 13}" font-weight="600" fill="#4a5672">${esc(s.label)}</text>`;
    });
    svg.innerHTML = out;
  }

  function stair(el, { series }) {
    let i = 0;
    const svg = el.querySelector("svg"), btns = [...el.querySelectorAll(".stair-tabs button")];
    const draw = () => {
      const cur = series[i];
      el.querySelector(".stair-head strong").textContent = `Cheapest price at each step of the ${cur.name} ladder`;
      el.querySelector(".stair-head span").textContent = cur.unit;
      btns.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
      drawStair(svg, cur.steps);
    };
    btns.forEach((b, k) => b.addEventListener("click", () => { i = k; draw(); }));
    const ro = new ResizeObserver(draw); ro.observe(svg); draw();
  }

  function matrix(el, P) {
    let unit = P.units[0], sortBy = P.strengths[0].id;
    const label = { pack: "Per pack", week: "Per week", dose: "Per dose", mg: "Per mg" };
    const conv = (sid, v) => {
      if (v == null) return null;
      if (unit === "pack") return v;
      if (unit === "week") return v / (P.packDays / 7);
      if (!P.dosesPerPack) return null;
      if (unit === "dose") return v / P.dosesPerPack;
      const mg = P.strengths.find((s) => s.id === sid).mg; return mg ? v / P.dosesPerPack / mg : null;
    };
    const best = {};
    for (const s of P.strengths) { const v = P.rows.map((r) => r.cells[s.id]).filter((x) => x != null); if (v.length) best[s.id] = Math.min(...v); }
    const seg = el.querySelector(".seg"), note = el.querySelector(".toolbar .small"), thead = el.querySelector("thead tr"), tbody = el.querySelector("tbody");
    const render = () => {
      seg.innerHTML = P.units.map((u) => `<button data-u="${u}" aria-pressed="${u === unit}">${label[u]}</button>`).join("");
      note.textContent = unit === "pack" ? P.packLabel : unit === "week" ? "Pack price spread over the weeks it lasts" : unit === "dose" ? "Pack price divided by doses in the pack" : "Price per dose divided by the strength in mg";
      thead.innerHTML = "<th>Provider</th>" + P.strengths.map((s) => `<th class="num"><button data-s="${esc(s.id)}">${esc(s.label || s.id)}${sortBy === s.id ? " ↓" : ""}</button></th>`).join("") + "<th></th>";
      const rows = [...P.rows].sort((a, b) => (a.cells[sortBy] ?? Infinity) - (b.cells[sortBy] ?? Infinity));
      const dp = unit === "pack" ? undefined : 2;
      tbody.innerHTML = rows.map((r) => `<tr><td><a class="pname" href="${esc(r.url)}">${esc(r.providerName)}</a><div class="small">${r.verified ? '<span class="tag ok">Registered</span>' : '<span class="tag">Checking register</span>'} ${r.offer ? `<span class="tag warn">${esc(r.offer)}</span>` : ""}</div></td>` +
        P.strengths.map((s) => { const raw = r.cells[s.id]; const b = raw != null && raw === best[s.id]; return `<td class="num"${b ? ' style="color:var(--coral-ink);font-weight:800"' : ""}>${gbp(conv(s.id, raw), dp)}</td>`; }).join("") +
        `<td><a class="btn sm ghost" href="${esc(r.url)}">Details</a></td></tr>`).join("");
      window.__relink && window.__relink(tbody);
    };
    el.addEventListener("click", (e) => {
      const u = e.target.closest("[data-u]"), s = e.target.closest("[data-s]");
      if (u) { unit = u.dataset.u; render(); } else if (s) { sortBy = s.dataset.s; render(); }
    });
    render();
  }

  function calc(el, { products, initial }) {
    let pid = initial || products[0].id, packs = 6, offers = false;
    const panel = el.querySelector(".panel"), bars = el.querySelector(".bars");
    panel.innerHTML = `<label>Treatment<select>${products.map((p) => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join("")}</select></label>
      <label><span class="len"></span><input type="range" min="1" max="12" value="6" style="min-height:44px"></label>
      <label style="display:flex;gap:10px;align-items:center"><input type="checkbox" style="width:22px;height:22px"> Take off first-order discounts</label>
      <div class="small muted lad"></div><div><div class="small muted">Cheapest full course</div><div class="big"></div><div class="small who"></div></div>`;
    const sel = panel.querySelector("select"), rng = panel.querySelector("input[type=range]"), chk = panel.querySelector("input[type=checkbox]");
    sel.value = pid;
    const render = () => {
      const p = products.find((x) => x.id === pid);
      const plan = Array.from({ length: packs }, (_, i) => p.ladder[i] ?? p.maintenance);
      const rows = p.providers.map((pr) => {
        const missing = [...new Set(plan.filter((s) => pr.prices[s] == null))];
        const sum = plan.reduce((a, s) => a + (pr.prices[s] ?? 0), 0) - (offers ? pr.firstOff : 0);
        return { name: pr.name, total: missing.length ? null : Math.round(sum * 100) / 100, missing };
      }).sort((a, b) => (a.total ?? Infinity) - (b.total ?? Infinity));
      const priced = rows.filter((r) => r.total != null), max = Math.max(...priced.map((r) => r.total), 1), best = priced[0], worst = priced[priced.length - 1];
      panel.querySelector(".len").textContent = `Length of course: ${packs} packs (about ${Math.round((packs * p.packDays) / 7)} weeks)`;
      panel.querySelector(".lad").textContent = "Ladder: " + plan.join(" → ");
      panel.querySelector(".big").textContent = best ? gbp(Math.round(best.total), 0) : "–";
      panel.querySelector(".who").textContent = best ? `at ${best.name}${worst && worst !== best ? `, £${Math.round(worst.total - best.total).toLocaleString("en-GB")} less than the dearest` : ""}` : "";
      bars.innerHTML = rows.map((r, k) => `<div class="bar${k === 0 && r.total != null ? " best" : ""}"><span>${esc(r.name)}</span><div class="track"><div class="fill" style="width:${r.total ? (r.total / max) * 100 : 0}%"></div></div><span class="v">${r.total != null ? gbp(Math.round(r.total), 0) : `<span class="muted small">No ${esc(r.missing.join(", "))} price</span>`}</span></div>`).join("");
    };
    sel.addEventListener("change", () => { pid = sel.value; render(); });
    rng.addEventListener("input", () => { packs = +rng.value; render(); });
    chk.addEventListener("change", () => { offers = chk.checked; render(); });
    render();
  }

  function signup(form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const p = document.createElement("p"); p.className = "done";
      p.textContent = "Preview only: on the live site this adds you to the price-drop alerts.";
      form.replaceWith(p);
    });
  }

  window.__hydrate = (root) => {
    for (const el of root.querySelectorAll("[data-island]")) {
      const kind = el.dataset.island, props = el.dataset.props ? JSON.parse(el.dataset.props) : null;
      if (kind === "stair") stair(el, props); else if (kind === "matrix") matrix(el, props); else if (kind === "calc") calc(el, props); else if (kind === "signup") signup(el);
    }
  };
}
