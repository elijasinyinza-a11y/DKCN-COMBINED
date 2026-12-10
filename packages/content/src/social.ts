import type { SiteSettings } from "./types";

/**
 * DKCN's social accounts, edited in Studio → Site settings → Social links.
 * A platform only appears on the site once its link is filled in.
 */
export const socialPlatforms = [
  { key: "youtube", label: "YouTube" },
  { key: "facebook", label: "Facebook" },
  { key: "whatsappChannel", label: "WhatsApp channel" },
  { key: "instagram", label: "Instagram" },
  { key: "tiktok", label: "TikTok" },
  { key: "x", label: "X" },
  { key: "linkedin", label: "LinkedIn" },
] as const;

export type SocialKey = (typeof socialPlatforms)[number]["key"];
export type SocialLinks = Partial<Record<SocialKey, string>>;

/** Platforms with a link set, in display order. */
export function activeSocials(settings: Pick<SiteSettings, "socials"> | null | undefined): Array<{ key: SocialKey; label: string; url: string }> {
  const links = settings?.socials ?? {};
  return socialPlatforms.flatMap((p) => {
    const url = links[p.key]?.trim();
    return url && /^https:\/\//.test(url) ? [{ key: p.key, label: p.label, url }] : [];
  });
}

/** Digits of a WhatsApp number in international format ("+260 97 123 4567" → "260971234567"), or null. */
export function whatsappDigits(number: string | null | undefined): string | null {
  const digits = (number ?? "").replace(/\D/g, "");
  return digits.length >= 9 && digits.length <= 15 ? digits : null;
}

/** A click-to-chat link for the ministry's WhatsApp number, with an optional prefilled message. */
export function whatsappChatHref(number: string | null | undefined, text?: string): string | null {
  const digits = whatsappDigits(number);
  if (!digits) return null;
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
