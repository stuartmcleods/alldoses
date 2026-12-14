// Coverage report: how many known UK GLP-1/TRT providers we list, and the register pools still to screen.
// node scripts/registry/coverage.mjs > reports/coverage.md
import fs from "node:fs";
const j = (f) => JSON.parse(fs.readFileSync(new URL(`../../data/${f}`, import.meta.url)));
const known = j("registry/known-sellers.json").sellers;
const cqc = j("registry/cqc-remote.json");
const priced = known.filter((s) => s.status === "listed-with-prices");
const noPrice = known.filter((s) => s.status === "listed-no-prices");
const todo = known.filter((s) => s.status === "to-add");
const remote = cqc.providers.filter((p) => p.remote);
const kw = /weight|slim|hormone|testosterone|trt|men'?s health|metabolic|glp|jab|longevity/i;
const shortlist = cqc.providers.filter((p) => kw.test(p.provider) || kw.test(p.website ?? "") || p.locations.some((l) => kw.test(l.name)));
const pct = (a, b) => `${Math.round((a / b) * 100)}%`;
const lines = [
  `# AllDoses provider coverage, ${new Date().toISOString().slice(0, 10)}`, "",
  `**We list ${priced.length} of ${known.length} known UK providers with prices (${pct(priced.length, known.length)}).** ${noPrice.length} more are listed without prices yet, and ${todo.length} are known but not yet added.`, "",
  "## Where the names come from", "",
  `- **CQC register (England, online doctors):** ${cqc.providers.length} independent doctor and slimming-clinic providers in the pool; ${remote.length} are flagged for remote clinical advice; ${shortlist.length} have weight, hormone or men's health words in their name or website. Source: ${cqc.source}, file ${cqc.sourceFile}.`,
  "- **GPhC register (online pharmacies, UK-wide):** no free bulk download. The data subscription costs £400 a year and is limited to registration checks, so we check each pharmacy's number on the public register one by one.",
  "- **HIS (Scotland), HIW (Wales), RQIA (Northern Ireland):** search-only registers, checked by hand for providers we find.",
  "- **Search and other comparison sites:** used only to find names. Prices always come from the provider's own page.", "",
  `## Known providers not listed yet (${todo.length})`, "",
  "| Provider | Sells | Found via | CQC provider | Note |", "|---|---|---|---|---|",
  ...todo.map((s) => `| ${s.name} (${s.website}) | ${s.sells.join(", ")} | ${s.foundVia.join(", ")} | ${s.cqcProvider ?? "–"} | ${s.note ?? ""} |`), "",
  `## CQC shortlist to screen (${shortlist.length})`, "",
  ...shortlist.map((p) => `- ${p.provider}${p.website ? ` (${p.website})` : ""}${p.remote ? ", remote" : ""}`),
];
console.log(lines.join("\n"));
