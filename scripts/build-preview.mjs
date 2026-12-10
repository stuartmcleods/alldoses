// Builds preview/dist/index.html: the whole site as one file with hash routing,
// for sharing as a claude.ai artifact. Needs the site running: npm run build && npm start
import fs from "node:fs";
const base = process.env.PREVIEW_BASE ?? "http://localhost:3000";
const sitemap = await (await fetch(base + "/sitemap.xml")).text();
const routes = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
const hash = (r) => r.replace(/^\//, "").replace(/\./g, "-").replace(/[^a-zA-Z0-9-]+/g, "-");
const pick = (html, tag) => html.match(new RegExp(`<${tag}[\\s>][\\s\\S]*?</${tag}>`))?.[0] ?? "";
const relink = (html) => html.replace(/href="(\/[^"#]*)"/g, (_, p) => `href="#${hash(p === "/" ? "/uk" : p)}"`);
let header = "", footer = "", tpl = "";
for (const r of routes) {
  const html = await (await fetch(base + r)).text();
  if (!header) { header = relink(pick(html, "header")); footer = relink(pick(html, "footer")); }
  const main = pick(html, "main").replace(/^<main>|<\/main>$/g, "").replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "");
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "AllDoses";
  tpl += `<template id="r-${hash(r)}" data-title="${title}">${relink(main)}</template>\n`;
}
const css = fs.readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const islands = fs.readFileSync(new URL("../preview/islands.js", import.meta.url), "utf8");
const out = `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>AllDoses preview</title>
<meta name="claude:search" content="A working preview of AllDoses, a UK price comparison website for licensed GLP-1 weight-loss treatments and TRT. Visitors compare pharmacy prices by pack, week, dose and mg, work out a full course cost, check pharmacy registrations and read price news. Blue and white consumer comparison site with staircase price charts.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@700;800&display=swap" rel="stylesheet">
<style>${css}
.pv-bar{background:#0c1630;color:#cfdcff;font-size:13px;text-align:center;padding:6px 12px}</style></head><body>
<div class="pv-bar">Preview of alldoses.com with prices checked 10 December 2026. Links between pages work; sign-ups are not stored.</div>
${header}<main id="app"></main>${footer}
${tpl}
<script>${islands}
{
  const app = document.getElementById("app");
  window.__relink = (root) => { for (const a of root.querySelectorAll('a[href^="/"]')) a.setAttribute("href", "#" + a.getAttribute("href").slice(1).replace(/\\./g, "-").replace(/[^a-zA-Z0-9-]+/g, "-")); };
  const show = () => {
    const id = (location.hash.slice(1) || "uk");
    const t = document.getElementById("r-" + id) || document.getElementById("r-uk");
    app.innerHTML = ""; app.appendChild(t.content.cloneNode(true));
    document.title = t.dataset.title;
    for (const a of document.querySelectorAll(".nav a")) a.getAttribute("href") === "#" + id ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
    window.__hydrate(app); window.scrollTo(0, 0);
  };
  addEventListener("hashchange", show); show();
}
</script></body></html>`;
fs.mkdirSync(new URL("../preview/dist/", import.meta.url), { recursive: true });
fs.writeFileSync(new URL("../preview/dist/index.html", import.meta.url), out);
console.log(`preview/dist/index.html: ${routes.length} pages, ${(out.length / 1024).toFixed(0)} KB`);
