import "server-only";

const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://alldoses.com";
export const siteUrl = site;

type Mail = { to: string; subject: string; html: string; text: string; unsubscribeUrl?: string };

/** Sends through Resend's REST API. Without RESEND_API_KEY it logs and returns sent: false. */
export async function sendEmail(m: Mail): Promise<{ sent: boolean; id?: string; error?: string }> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.ALERTS_FROM ?? "AllDoses <alerts@alldoses.com>";
  if (!key) {
    console.warn(`Email not sent (no RESEND_API_KEY): ${m.subject} -> ${m.to.replace(/(.).*@/, "$1***@")}`);
    return { sent: false, error: "not-configured" };
  }
  const headers: Record<string, string> = {};
  if (m.unsubscribeUrl) {
    headers["List-Unsubscribe"] = `<${m.unsubscribeUrl}>`;
    headers["List-Unsubscribe-Post"] = "List-Unsubscribe=One-Click";
  }
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({ from, to: [m.to], subject: m.subject, html: m.html, text: m.text, headers }),
  });
  const body = await r.json().catch(() => ({}));
  return r.ok ? { sent: true, id: body.id } : { sent: false, error: body.message ?? String(r.status) };
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function layout(title: string, bodyHtml: string, unsubscribeUrl?: string) {
  return `<!doctype html><html><body style="margin:0;background:#f3f6fd;font-family:Arial,Helvetica,sans-serif;color:#0c1630">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:12px">
<tr><td style="background:#0e2a85;color:#fff;padding:18px 24px;border-radius:12px 12px 0 0;font-size:20px;font-weight:bold">All<span style="color:#8fb0ff">Doses</span></td></tr>
<tr><td style="padding:24px"><h1 style="font-size:22px;margin:0 0 14px">${esc(title)}</h1>${bodyHtml}</td></tr>
<tr><td style="padding:16px 24px;font-size:12px;color:#4a5672;border-top:1px solid #dfe5f2">Price information only, not medical advice. Always check the final price with the provider.${unsubscribeUrl ? ` <a href="${unsubscribeUrl}" style="color:#4a5672">Unsubscribe</a>.` : ""}</td></tr>
</table></td></tr></table></body></html>`;
}
export { esc };
