import "server-only";

/**
 * Transactional email through Resend (resend.com). Optional: until
 * RESEND_API_KEY and EMAIL_FROM are set, emails are skipped (and logged)
 * and everything else keeps working — form entries are still saved.
 */
const apiKey = process.env.RESEND_API_KEY ?? "";
const from = process.env.EMAIL_FROM ?? ""; // e.g. "DKCN <noreply@your-domain>"
const replyTo = process.env.EMAIL_REPLY_TO ?? "";

export const isEmailConfigured = apiKey.startsWith("re_") && from.includes("@");

/** Where team notifications go. */
export const teamInbox = process.env.TEAM_INBOX_EMAIL ?? "";

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

type Email = { to: string | string[]; subject: string; html: string; text: string; replyTo?: string };

/** Send one email. Returns true if Resend accepted it. Never throws. */
export async function sendEmail({ to, subject, html, text, replyTo: reply }: Email): Promise<boolean> {
  const recipients = (Array.isArray(to) ? to : [to]).filter(Boolean);
  if (!recipients.length) return false;
  if (!isEmailConfigured) {
    console.info(`[email] not configured — skipped "${subject}"`);
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: recipients, subject, html, text, reply_to: reply || replyTo || undefined }),
    });
    if (!res.ok) console.error("[email] Resend error", res.status, await res.text());
    return res.ok;
  } catch (error) {
    console.error("[email] send failed", error);
    return false;
  }
}

/** Escape user-supplied text before putting it in an HTML email. */
export function esc(s: string | null | undefined): string {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** Wrap email content in the DKCN look (paper background, ink text, red accent, square corners; matches the website). */
export function layout(title: string, bodyHtml: string): string {
  return `<!doctype html><html><body style="margin:0;background:#F4F2ED;font-family:Inter,Arial,sans-serif;color:#0B0E10">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:2px;border:1px solid #D8D8D2">
<tr><td style="padding:24px 32px 16px;background:#0B0E10;border-bottom:3px solid #EF343A">
<div style="font-family:Inter,Arial,Helvetica,sans-serif;font-size:26px;font-weight:800;letter-spacing:-1px;line-height:1;color:#ffffff">DKCN<span style="display:inline-block;width:3px;height:19px;margin-left:4px;background:#EF343A;vertical-align:-1px"></span></div>
<div style="font-size:10px;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:#B3BDBC;padding-top:6px">Divine Keys Christian Network</div>
</td></tr>
<tr><td style="padding:24px 32px 32px;font-size:15px;line-height:1.6">
<div style="font-size:11px;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:#A9262B;padding-bottom:8px">Demonstrating Kingdom Reality</div>
<h1 style="font-family:'Cormorant Garamond',Georgia,serif;font-size:28px;font-weight:600;line-height:1.15;margin:0 0 16px">${esc(title)}</h1>
${bodyHtml}
</td></tr></table>
<p style="font-size:12px;color:#4F4F4F;margin-top:16px"><a href="${siteUrl}" style="color:#A9262B">${siteUrl.replace(/^https?:\/\//, "")}</a></p>
</td></tr></table></body></html>`;
}

/** A red button for links in emails (same style as the website's buttons). */
export function button(href: string, label: string): string {
  return `<p style="margin:24px 0"><a href="${esc(href)}" style="background:#A9262B;color:#ffffff;text-decoration:none;padding:13px 24px;border-radius:2px;font-size:13px;font-weight:700;letter-spacing:1px;text-transform:uppercase;display:inline-block">${esc(label)}</a></p>`;
}
