/**
 * Shared look for generated share images (WhatsApp, Facebook, X previews).
 * Brand fonts are fetched from Google Fonts; if that fails the image still
 * renders with the default font.
 */
import type { ReactNode } from "react";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

// SEERWIRE-style palette (18 Dec redesign): ink, paper, brand reds.
const ink = "#0B0E10";
const ivory = "#F4F2ED";
const gold = "#FD6466";
const rule = "#EF343A";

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
  // Include upper-case forms: the eyebrow line is drawn in capitals.
  text = `${text}${text.toUpperCase()}`;
  const [display, body, heavy] = await Promise.all([
    loadGoogleFont("Cormorant Garamond", 600, text),
    loadGoogleFont("Inter", 600, text),
    loadGoogleFont("Inter", 800, "DKCN"),
  ]);
  const fonts: { name: string; data: ArrayBuffer; weight: 600 | 800; style: "normal" }[] = [];
  if (display) fonts.push({ name: "Cormorant", data: display, weight: 600, style: "normal" });
  if (body) fonts.push({ name: "Inter", data: body, weight: 600, style: "normal" });
  if (heavy) fonts.push({ name: "InterHeavy", data: heavy, weight: 800, style: "normal" });
  return fonts.length ? { fonts } : {};
}

/** The DKCN wordmark (heavy sans) with a short bright-red rule under it. */
function Mark() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", fontFamily: "InterHeavy", fontSize: 44, fontWeight: 800, letterSpacing: -2, lineHeight: 1, color: "#FFFFFF" }}>DKCN</div>
      <div style={{ display: "flex", width: 48, height: 4, background: rule }} />
    </div>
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
      <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
        <Mark />
        <div style={{ display: "flex", fontSize: 22, letterSpacing: 4, color: gold }}>
          {(eyebrow ?? "Divine Keys Christian Network").toUpperCase()}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>{children}</div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#B3BDBC" }}>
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
