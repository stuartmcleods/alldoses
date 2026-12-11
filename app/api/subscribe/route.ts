import { adminClient } from "@/lib/supabaseAdmin";
import { layout, sendEmail, siteUrl } from "@/lib/email";

export async function POST(req: Request) {
  let body: { email?: string; product?: string; consent?: boolean };
  try { body = await req.json(); } catch { return Response.json({ error: "Bad request" }, { status: 400 }); }
  const email = String(body.email ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return Response.json({ error: "Enter a valid email" }, { status: 400 });
  const product = String(body.product ?? "all").replace(/[^a-z0-9-]/g, "").slice(0, 40) || "all";
  const sb = adminClient();
  if (!sb) {
    console.warn("Subscribe: Supabase not configured; sign-up not stored");
    return Response.json({ ok: true, stored: false });
  }
  const { data, error } = await sb.from("subscribers")
    .upsert({ email, product, consent_at: new Date().toISOString(), source: "alldoses", unsubscribed_at: null }, { onConflict: "email,product" })
    .select("id, confirm_token, confirmed_at").single();
  if (error || !data) { console.error(error); return Response.json({ error: "Could not save" }, { status: 500 }); }
  if (!data.confirmed_at) {
    const link = `${siteUrl}/api/alerts/confirm?token=${data.confirm_token}`;
    const res = await sendEmail({
      to: email,
      subject: "Confirm your AllDoses price alerts",
      text: `Confirm your price alerts: ${link}\n\nIf you didn't ask for this, ignore this email.`,
      html: layout("Confirm your price alerts", `<p>Tap the button to start getting an email when a registered UK pharmacy cuts its price.</p><p><a href="${link}" style="display:inline-block;background:#1537a8;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:bold">Confirm my alerts</a></p><p style="font-size:13px;color:#4a5672">If you didn't ask for this, ignore this email and you won't hear from us.</p>`),
    });
    if (res.sent) await sb.from("alert_log").insert({ subscriber_id: data.id, kind: "confirm" });
  }
  return Response.json({ ok: true, stored: true });
}
