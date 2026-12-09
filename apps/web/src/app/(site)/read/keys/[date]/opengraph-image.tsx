import { ImageResponse } from "next/og";
import { formatDate, getKeyByDate } from "@dkcn/content";
import { OgFrame, clip, ogContentType, ogFonts, ogQuoteStyle, ogSize, ogTitleStyle } from "@/lib/og";

export const alt = "Daily key from Divine Keys for Spiritual Exploits";
export const size = ogSize;
export const contentType = ogContentType;

/** Share image for one daily key: its title and the key itself. */
export default async function Image({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params;
  const k = await getKeyByDate(date);
  const title = clip(k?.title ?? "Divine Keys for Spiritual Exploits", 70);
  const quote = k ? `“${clip(k.key, 150)}”` : "";
  const footer = k ? formatDate(k.date, { weekday: true }) : "Daily keys";
  return new ImageResponse(
    (
      <OgFrame eyebrow="Divine Keys for Spiritual Exploits" footer={footer}>
        <div style={{ ...ogTitleStyle, fontSize: title.length > 40 ? 64 : 76 }}>{title}</div>
        {quote && <div style={ogQuoteStyle}>{quote}</div>}
      </OgFrame>
    ),
    { ...size, ...(await ogFonts(`${title}${quote}${footer}Divine Keys for Spiritual ExploitsDemonstrating Kingdom Reality.`)) },
  );
}
