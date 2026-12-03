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

/** Where team notifications go. Prayer requests can go to a separate inbox. */
export const teamInbox = process.env.TEAM_INBOX_EMAIL ?? "";
export const prayerInbox = process.env.PRAYER_INBOX_EMAIL || teamInbox;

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

/** Wrap email content in the DKCN look (ivory background, ink text, gold accent). */
export function layout(title: string, bodyHtml: string): string {
  return `<!doctype html><html><body style="margin:0;background:#FBF8F2;font-family:Inter,Arial,sans-serif;color:#14110D">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" style="max-width:560px;background:#ffffff;border-radius:12px;border:1px solid #e8dfcf">
<tr><td style="padding:28px 32px 8px;border-bottom:3px solid #92600A">
<div style="font-family:'Cormorant Garamond',Georgia,serif;font-size:22px;font-weight:700">Divine Keys Christian Network</div>
<div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#92600A;padding-bottom:12px">Demonstrating Kingdom Reality</div>
</td></tr>
<tr><td style="padding:24px 32px 32px;font-size:15px;line-height:1.6">
<h1 style="font-family:'Cormorant Garamond',Georgia,serif;font-size:26px;margin:0 0 16px">${esc(title)}</h1>
${bodyHtml}
</td></tr></table>
<p style="font-size:12px;color:#6b6257;margin-top:16px"><a href="${siteUrl}" style="color:#92600A">${siteUrl.replace(/^https?:\/\//, "")}</a></p>
</td></tr></table></body></html>`;
}

/** A gold button for links in emails. */
export function button(href: string, label: string): string {
  return `<p style="margin:24px 0"><a href="${esc(href)}" style="background:#92600A;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:8px;font-weight:600;display:inline-block">${esc(label)}</a></p>`;
}
