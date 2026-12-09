import { ImageResponse } from "next/og";
import { site } from "@dkcn/content";
import { OgFrame, ogContentType, ogFonts, ogSize, ogTitleStyle } from "@/lib/og";

export const alt = `${site.name} — ${site.motto}`;
export const size = ogSize;
export const contentType = ogContentType;

/** Default share image for every page that doesn't have its own. */
export default async function Image() {
  const title = site.motto;
  const sub = "Watch · Read · Bookstore · Global Missions";
  return new ImageResponse(
    (
      <OgFrame footer="Free to watch and read" motto={false}>
        <div style={{ ...ogTitleStyle, fontSize: 96 }}>{title}</div>
        <div style={{ display: "flex", fontSize: 30, color: "#B8AC96" }}>{sub}</div>
      </OgFrame>
    ),
    { ...size, ...(await ogFonts(`${title}${sub}${site.name}Free to watch and read`)) },
  );
}
