import { adminClient } from "@/lib/supabaseAdmin";
import { siteUrl } from "@/lib/email";

const uuid = /^[0-9a-f-]{36}$/i;
async function unsubscribe(req: Request) {
  const token = new URL(req.url).searchParams.get("token") ?? "";
  const sb = adminClient();
  if (sb && uuid.test(token)) await sb.from("subscribers").update({ unsubscribed_at: new Date().toISOString() }).eq("unsub_token", token);
}
// Link in the email footer.
export async function GET(req: Request) {
  await unsubscribe(req);
  return Response.redirect(`${siteUrl}/alerts/unsubscribed`, 303);
}
// One-click unsubscribe from the mail client (RFC 8058).
export async function POST(req: Request) {
  await unsubscribe(req);
  return new Response(null, { status: 204 });
}
