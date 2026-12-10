import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";

export type Article = { slug: string; title: string; description: string; date: string; kind: string; product?: string; body: string };
const dir = path.join(process.cwd(), "content", "news");

function parse(file: string): Article {
  const raw = fs.readFileSync(path.join(dir, file), "utf8");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const meta: Record<string, string> = {};
  for (const line of (m?.[1] ?? "").split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { slug: file.replace(/\.md$/, ""), title: meta.title, description: meta.description, date: meta.date, kind: meta.kind ?? "News", product: meta.product, body: m?.[2] ?? raw };
}

export function articles(): Article[] {
  return fs.readdirSync(dir).filter((f) => f.endsWith(".md")).map(parse).sort((a, b) => b.date.localeCompare(a.date));
}
export function article(slug: string) { return articles().find((a) => a.slug === slug); }
export function html(md: string) { return marked.parse(md, { async: false }) as string; }
