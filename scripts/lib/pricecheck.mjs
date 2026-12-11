// Pure helpers for the daily price checker (no network). Tested in tests/pricecheck.test.mjs.

/** Strip scripts, styles and tags; decode the entities that matter for prices. */
export function pageText(html) {
  return html
    .replace(/<script\b(?![^>]*application\/ld\+json)[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&pound;|&#163;|&#xa3;/gi, "£")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ");
}

/** Every £ amount on the page, plus bare decimals inside JSON-LD/data ("price": 159.99). */
export function amounts(text) {
  const out = new Set();
  for (const m of text.matchAll(/£\s?(\d{1,4}(?:,\d{3})*(?:\.\d{1,2})?)/g)) out.add(Number(m[1].replace(/,/g, "")));
  for (const m of text.matchAll(/"(?:price|lowPrice|highPrice|amount)"\s*:\s*"?(\d{1,4}(?:\.\d{1,2})?)"?/g)) out.add(Number(m[1]));
  return [...out].filter((n) => n > 0 && n < 5000).sort((a, b) => a - b);
}

/**
 * Compare stored rows from one page with the amounts found on it.
 * confirmed: the stored price is on the page. missing: it isn't (price may have changed).
 */
export function compare(rows, found) {
  const has = (n) => found.some((f) => Math.abs(f - n) < 0.005);
  return rows.map((r) => {
    if (has(r.price)) return { ...r, result: "confirmed" };
    const near = found.filter((f) => f > r.price * 0.6 && f < r.price * 1.4).slice(0, 6);
    return { ...r, result: "missing", candidates: near };
  });
}

/** Minimal robots.txt check for our user agent, falling back to the * group. */
export function robotsAllows(robotsTxt, url, agent = "AllDosesPriceCheck") {
  const path = new URL(url).pathname;
  const groups = [];
  let cur = null;
  for (const raw of robotsTxt.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, "").trim();
    const m = line.match(/^([a-z-]+)\s*:\s*(.*)$/i);
    if (!m) continue;
    const [, k, v] = m;
    if (/^user-agent$/i.test(k)) {
      if (!cur || cur.rules.length) groups.push((cur = { agents: [], rules: [] }));
      cur.agents.push(v.toLowerCase());
    } else if (cur && /^(dis)?allow$/i.test(k)) cur.rules.push({ allow: /^allow$/i.test(k), path: v });
  }
  const pick = groups.find((g) => g.agents.some((a) => a !== "*" && agent.toLowerCase().includes(a))) ?? groups.find((g) => g.agents.includes("*"));
  if (!pick) return true;
  let best = { len: -1, allow: true };
  for (const r of pick.rules) {
    if (!r.path) continue;
    const re = new RegExp("^" + r.path.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$/, "$"));
    if (re.test(path) && r.path.length > best.len) best = { len: r.path.length, allow: r.allow };
  }
  return best.allow;
}

export function markdown(results, meta) {
  const conf = results.filter((r) => r.result === "confirmed").length;
  const miss = results.filter((r) => r.result === "missing");
  const errs = meta.pages.filter((p) => p.error);
  const lines = [
    `# Daily price check, ${meta.date}`, "",
    `- **${conf} of ${results.length}** stored prices confirmed on the provider's page.`,
    `- **${miss.length}** not found (price may have changed, or the page builds prices in a way we can't read).`,
    `- **${errs.length} of ${meta.pages.length}** pages could not be checked.`, "",
  ];
  if (miss.length) {
    lines.push("## Not found: please review", "", "| Provider | Product | Strength | Stored | Prices on page near it | Page |", "|---|---|---|---|---|---|");
    for (const r of miss) lines.push(`| ${r.provider} | ${r.product} | ${r.strength} | £${r.price} | ${r.candidates.length ? r.candidates.map((c) => "£" + c).join(", ") : "none"} | [link](${r.sourceUrl}) |`);
    lines.push("");
  }
  if (errs.length) {
    lines.push("## Pages not checked", "");
    for (const p of errs) lines.push(`- ${p.url}: ${p.error}`);
  }
  return lines.join("\n");
}
