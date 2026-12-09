/**
 * Shared look for generated share images (WhatsApp, Facebook, X previews).
 * Brand fonts are fetched from Google Fonts; if that fails the image still
 * renders with the default font.
 */
import type { ReactNode } from "react";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const ink = "#14110D";
const ivory = "#FBF8F2";
const gold = "#C9A65E";

async function loadGoogleFont(family: string, weight: number, text: string): Promise<ArrayBuffer | null> {
  try {
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:wght@${weight}&text=${encodeURIComponent(text)}`, { signal: AbortSignal.timeout(4000) })
    ).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    if (!url) return null;
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}

/** Fonts for ImageResponse; returns {} (default font) if they can't be fetched. */
export async function ogFonts(text: string) {
  const [display, body] = await Promise.all([
    loadGoogleFont("Cormorant Garamond", 600, text),
    loadGoogleFont("Inter", 600, text),
  ]);
  const fonts: { name: string; data: ArrayBuffer; weight: 600; style: "normal" }[] = [];
  if (display) fonts.push({ name: "Cormorant", data: display, weight: 600, style: "normal" });
  if (body) fonts.push({ name: "Inter", data: body, weight: 600, style: "normal" });
  return fonts.length ? { fonts } : {};
}

/** The DKCN key mark, drawn to match app/icon.svg. */
function Mark({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36">
      <rect width="36" height="36" rx="8" fill="#241F18" />
      <g fill="none" stroke={gold} strokeWidth="2.4" strokeLinecap="round">
        <circle cx="11" cy="18" r="6" />
        <path d="M17 18h14M26.5 18v4.5M30 18v3.5" />
      </g>
    </svg>
  );
}

/** Dark frame with the DKCN mark at the top and a footer line. */
export function OgFrame({ eyebrow, children, footer, motto = true }: { eyebrow?: string; children: ReactNode; footer: string; motto?: boolean }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: ink,
        color: ivory,
        padding: "64px 72px",
        fontFamily: "Inter",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <Mark />
        <div style={{ display: "flex", fontSize: 22, letterSpacing: 4, textTransform: "uppercase", color: gold }}>
          {eyebrow ?? "Divine Keys Christian Network"}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>{children}</div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#B8AC96" }}>
        <span>{footer}</span>
        {motto && <span style={{ color: gold }}>Demonstrating Kingdom Reality.</span>}
      </div>
    </div>
  );
}

export const ogTitleStyle = { fontFamily: "Cormorant", fontSize: 76, lineHeight: 1.05, fontWeight: 600 } as const;
export const ogQuoteStyle = { fontFamily: "Cormorant", fontSize: 44, lineHeight: 1.2, color: "#EADBB8" } as const;

/** Trim long text so it fits the image. */
export const clip = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s);
