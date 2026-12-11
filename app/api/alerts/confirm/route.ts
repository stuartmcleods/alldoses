import { adminClient } from "@/lib/supabaseAdmin";
import { siteUrl } from "@/lib/email";

const uuid = /^[0-9a-f-]{36}$/i;
export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get("token") ?? "";
  const sb = adminClient();
  if (sb && uuid.test(token)) await sb.from("subscribers").update({ confirmed_at: new Date().toISOString() }).eq("confirm_token", token).is("confirmed_at", null);
  return Response.redirect(`${siteUrl}/alerts/confirmed`, 303);
}
