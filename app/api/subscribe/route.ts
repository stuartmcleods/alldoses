import { createClient } from "@supabase/supabase-js";

export async function POST(req: Request) {
  let body: { email?: string; product?: string; consent?: boolean };
  try { body = await req.json(); } catch { return Response.json({ error: "Bad request" }, { status: 400 }); }
  const email = String(body.email ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return Response.json({ error: "Enter a valid email" }, { status: 400 });
  const product = String(body.product ?? "all").slice(0, 40);
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.warn("Subscribe: Supabase not configured; sign-up not stored");
    return Response.json({ ok: true, stored: false });
  }
  const sb = createClient(url, key, { auth: { persistSession: false } });
  const { error } = await sb.from("subscribers").upsert({ email, product, consent_at: new Date().toISOString(), source: "alldoses" }, { onConflict: "email,product" });
  if (error) { console.error(error); return Response.json({ error: "Could not save" }, { status: 500 }); }
  return Response.json({ ok: true, stored: true });
}
