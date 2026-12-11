// Daily (see vercel.json): emails confirmed subscribers about price drops in the last 24 hours.
import { adminClient } from "@/lib/supabaseAdmin";
import { esc, layout, sendEmail, siteUrl } from "@/lib/email";
import { getData } from "@/lib/data";

type Drop = { provider_id: string; product_id: string; strength_id: string; old_price: number; new_price: number };
type Sub = { id: number; email: string; product: string; unsub_token: string };

export async function GET(req: Request) {
  if (process.env.CRON_SECRET && req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const sb = adminClient();
  if (!sb) return Response.json({ ok: false, reason: "Supabase not configured" });
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const { data: drops, error } = await sb.rpc("recent_price_drops", { since });
  if (error) return Response.json({ ok: false, error: error.message }, { status: 500 });
  if (!drops?.length) return Response.json({ ok: true, drops: 0, sent: 0 });

  const d = await getData();
  const name = (id: string) => d.products.find((p) => p.id === id)?.brand ?? id;
  const slug = (id: string) => d.products.find((p) => p.id === id)?.urlSlug ?? "";
  const pv = (id: string) => d.providers.find((p) => p.id === id)?.name ?? id;

  const { data: subs } = await sb.from("subscribers").select("id,email,product,unsub_token")
    .not("confirmed_at", "is", null).is("unsubscribed_at", null)
    .or(`last_alerted_at.is.null,last_alerted_at.lt.${since}`);
  let sent = 0;
  for (const s of (subs ?? []) as Sub[]) {
    const mine = (drops as Drop[]).filter((x) => s.product === "all" || x.product_id === s.product);
    if (!mine.length) continue;
    const unsub = `${siteUrl}/api/alerts/unsubscribe?token=${s.unsub_token}`;
    const rows = mine.slice(0, 12).map((x) => `<tr><td style="padding:8px 0;border-bottom:1px solid #dfe5f2"><a href="${siteUrl}/uk/${slug(x.product_id)}/${esc(x.strength_id)}" style="color:#0c1630;font-weight:bold">${esc(name(x.product_id))} ${esc(x.strength_id)}</a><br><span style="font-size:13px;color:#4a5672">${esc(pv(x.provider_id))}</span></td><td align="right" style="padding:8px 0;border-bottom:1px solid #dfe5f2;white-space:nowrap"><s style="color:#4a5672">£${x.old_price}</s> <b style="color:#c4300f">£${x.new_price}</b></td></tr>`).join("");
    const text = mine.slice(0, 12).map((x) => `${name(x.product_id)} ${x.strength_id} at ${pv(x.provider_id)}: £${x.old_price} -> £${x.new_price}`).join("\n");
    const res = await sendEmail({
      to: s.email, unsubscribeUrl: unsub,
      subject: mine.length === 1 ? `Price drop: ${name(mine[0].product_id)} ${mine[0].strength_id} now £${mine[0].new_price}` : `${mine.length} price drops on AllDoses today`,
      text: `${text}\n\nCompare all prices: ${siteUrl}/uk\nUnsubscribe: ${unsub}`,
      html: layout(mine.length === 1 ? "A price just dropped" : `${mine.length} prices just dropped`, `<table width="100%" cellpadding="0" cellspacing="0">${rows}</table><p style="margin-top:18px"><a href="${siteUrl}/uk" style="color:#1537a8">Compare every price</a></p>`, unsub),
    });
    if (res.sent) {
      sent++;
      await sb.from("subscribers").update({ last_alerted_at: new Date().toISOString() }).eq("id", s.id);
      await sb.from("alert_log").insert({ subscriber_id: s.id, kind: "price-drop", detail: { count: mine.length } });
    }
  }
  return Response.json({ ok: true, drops: drops.length, sent });
}
