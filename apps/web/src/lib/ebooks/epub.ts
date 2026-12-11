import "server-only";
import { createHash } from "node:crypto";
import { strToU8, zipSync, type Zippable } from "fflate";
import { chapterLabel, imageUrl, type EbookBook, type EbookChapter, type RichText, type SanityImage } from "@dkcn/content";

/**
 * Builds a buyer's personal EPUB 3 from the chapters in the online reader.
 * Every copy carries the buyer's name and email on its title page and at the
 * top of each chapter ("social DRM"): the file opens anywhere, but a shared
 * copy shows whose it is. Works on phones, tablets, e-readers and Kindle (via
 * Send to Kindle). Includes figures, tables and notes; also an NCX contents
 * file for older readers.
 */

export type Buyer = { name: string | null; email: string; purchasedAt: Date };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const MEDIA: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/gif": "gif", "image/webp": "webp", "image/svg+xml": "svg" };

type Img = { id: string; href: string; type: string; data: Uint8Array };

async function fetchImage(image: SanityImage, width: number, id: string): Promise<Img | null> {
  const url = imageUrl(image, width);
  if (!url) return null;
  try {
    const res = await fetch(url, { headers: { Accept: "image/png,image/jpeg,image/gif;q=0.9" } });
    const type = (res.headers.get("content-type") ?? "").split(";")[0];
    if (!res.ok || !MEDIA[type]) return null;
    return { id, href: `images/${id}.${MEDIA[type]}`, type, data: new Uint8Array(await res.arrayBuffer()) };
  } catch (e) {
    console.error("[epub] image fetch failed", e);
    return null;
  }
}

// ---------- Portable Text → XHTML ----------

type Span = { _type: "span"; text: string; marks?: string[] };
type Block = { _type: string; _key: string; style?: string; listItem?: string; level?: number; children?: Span[]; markDefs?: { _key: string; _type: string; href?: string }[] };
type Cell = { text?: string; bullets?: boolean; header?: boolean; rowSpan?: number; colSpan?: number };
type Table = { caption?: string; rows?: { cells?: Cell[] }[] };
type Figure = SanityImage & { _key: string; caption?: string };

const DECORATORS: Record<string, string> = { strong: "strong", em: "em", underline: "u", "strike-through": "s", code: "code", sup: "sup" };

function spansHtml(b: Block): string {
  const defs = new Map((b.markDefs ?? []).map((d) => [d._key, d]));
  return (b.children ?? [])
    .map((s) => {
      let html = esc(s.text ?? "").replace(/\n/g, "<br/>");
      for (const m of s.marks ?? []) {
        if (DECORATORS[m]) html = `<${DECORATORS[m]}>${html}</${DECORATORS[m]}>`;
        else {
          const href = defs.get(m)?.href;
          if (href && /^(https?:|mailto:)/.test(href)) html = `<a href="${esc(href)}">${html}</a>`;
        }
      }
      return html;
    })
    .join("");
}

function tableHtml(t: Table): string {
  const rows = t.rows ?? [];
  if (!rows.length) return "";
  const cell = (c: Cell, r: number) => {
    const lines = (c.text ?? "").split("\n").filter((l) => l.trim());
    const inner = c.bullets ? `<ul>${lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>` : lines.map(esc).join("<br/>");
    const attrs = `${c.rowSpan ? ` rowspan="${c.rowSpan}"` : ""}${c.colSpan ? ` colspan="${c.colSpan}"` : ""}`;
    return c.header ? `<th scope="${r === 0 ? "col" : "row"}"${attrs}>${inner}</th>` : `<td${attrs}>${inner}</td>`;
  };
  return `<table>${t.caption ? `<caption>${esc(t.caption)}</caption>` : ""}<tbody>${rows
    .map((row, r) => `<tr>${(row.cells ?? []).map((c) => cell(c, r)).join("")}</tr>`)
    .join("")}</tbody></table>`;
}

function bodyHtml(body: RichText | undefined, figure: (f: Figure) => string): string {
  const out: string[] = [];
  const open: { tag: string; level: number }[] = []; // open lists, outermost first
  const closeTo = (level: number) => {
    while (open.length && open[open.length - 1].level > level) out.push(`</li></${open.pop()!.tag}>`);
  };
  for (const raw of body ?? []) {
    const b = raw as unknown as Block;
    if (b._type === "block" && b.listItem) {
      const level = b.level ?? 1;
      const tag = b.listItem === "number" ? "ol" : "ul";
      closeTo(level);
      const top = open[open.length - 1];
      if (top && top.level === level && top.tag !== tag) {
        out.push(`</li></${open.pop()!.tag}>`);
      }
      const cur = open[open.length - 1];
      if (cur && cur.level === level) out.push(`</li><li>${spansHtml(b)}`);
      else {
        out.push(`<${tag}><li>${spansHtml(b)}`);
        open.push({ tag, level });
      }
      continue;
    }
    closeTo(0);
    if (b._type === "block") {
      const style = b.style ?? "normal";
      const tag = style === "h2" ? "h2" : style === "h3" ? "h3" : style === "blockquote" ? "blockquote" : "p";
      const inner = spansHtml(b);
      out.push(tag === "blockquote" ? `<blockquote><p>${inner}</p></blockquote>` : `<${tag}>${inner}</${tag}>`);
    } else if (b._type === "image") out.push(figure(raw as unknown as Figure));
    else if (b._type === "dataTable") out.push(tableHtml(raw as unknown as Table));
  }
  closeTo(0);
  return out.join("\n");
}

// ---------- Package ----------

const page = (title: string, body: string, lang = "en-GB") => `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="${lang}" lang="${lang}">
<head><meta charset="UTF-8"/><title>${esc(title)}</title><link rel="stylesheet" type="text/css" href="styles.css"/></head>
<body>
${body}
</body>
</html>`;

const CSS = `body { font-family: Georgia, "Times New Roman", serif; line-height: 1.55; margin: 0 5%; }
h1, h2, h3 { font-family: Georgia, serif; line-height: 1.25; page-break-after: avoid; }
h1 { font-size: 1.8em; margin: 0.4em 0 1em; }
h2 { font-size: 1.35em; margin: 1.6em 0 0.6em; }
h3 { font-size: 1.12em; margin: 1.3em 0 0.5em; }
p { margin: 0 0 0.9em; text-align: left; }
.label { font-family: sans-serif; font-size: 0.75em; letter-spacing: 0.12em; text-transform: uppercase; color: #92600a; margin: 1.5em 0 0; }
.owner { font-family: sans-serif; font-size: 0.7em; color: #6b6257; border-bottom: 1px solid #ddd; padding-bottom: 0.4em; margin: 0.5em 0 1.2em; }
blockquote { margin: 1.2em 0; padding-left: 1em; border-left: 3px solid #92600a; font-style: italic; }
figure { margin: 1.4em 0; text-align: center; page-break-inside: avoid; }
figure img { max-width: 100%; height: auto; }
figcaption, caption { font-size: 0.85em; font-style: italic; color: #555; margin-top: 0.4em; }
table { border-collapse: collapse; width: 100%; margin: 1.4em 0; font-size: 0.85em; }
th, td { border: 1px solid #bbb; padding: 0.3em 0.45em; vertical-align: top; text-align: left; }
th { background: #f3ede1; }
td ul, th ul { margin: 0; padding-left: 1.1em; }
sup { font-size: 0.7em; line-height: 0; }
nav ol { list-style: none; padding-left: 1em; }
nav li { margin: 0.3em 0; }
.cover { text-align: center; margin: 0; padding: 0; }
.cover img { max-width: 100%; max-height: 100%; }
.titlepage { text-align: center; margin-top: 3em; }
.titlepage .notice { font-family: sans-serif; font-size: 0.8em; color: #6b6257; margin-top: 3em; border: 1px solid #ddd; padding: 0.8em; }`;

export type BuiltEpub = { data: Uint8Array; filename: string };

export async function buildEpub(book: EbookBook & { chapters: EbookChapter[] }, buyer: Buyer): Promise<BuiltEpub> {
  const files: Zippable = {};
  const images: Img[] = [];
  const author = book.author ?? "Apostle Elijah Sinyinza";
  const ownerName = buyer.name?.trim() || buyer.email;
  const date = buyer.purchasedAt.toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "Africa/Lusaka" });
  const ownerLine = `This copy belongs to ${esc(ownerName)}${buyer.name ? ` (${esc(buyer.email)})` : ""} · Purchased ${esc(date)} · For personal use only`;
  // Stable per buyer and book, so a re-download replaces the same book in a reading app.
  const uid = createHash("sha256").update(`${book.slug}|${buyer.email}`).digest("hex");
  const identifier = `urn:uuid:${uid.slice(0, 8)}-${uid.slice(8, 12)}-4${uid.slice(13, 16)}-a${uid.slice(17, 20)}-${uid.slice(20, 32)}`;

  // Cover
  const cover = book.cover ? await fetchImage(book.cover, 1600, "cover") : null;
  if (cover) images.push(cover);

  // Chapters, fetching each figure once
  let figN = 0;
  const chapters: { id: string; href: string; title: string; label: string; part?: string | null; html: string }[] = [];
  for (const [i, c] of book.chapters.entries()) {
    const figs: Promise<Img | null>[] = [];
    const placeholders: string[] = [];
    // First pass: collect figures in order so each gets an id
    for (const raw of c.body ?? []) {
      if ((raw as { _type: string })._type === "image") {
        figN += 1;
        figs.push(fetchImage(raw as unknown as SanityImage, 1400, `fig${figN}`));
        placeholders.push((raw as { _key: string })._key);
      }
    }
    const fetched = await Promise.all(figs);
    const byKey = new Map<string, Img | null>(placeholders.map((k, j) => [k, fetched[j]]));
    fetched.forEach((img) => img && images.push(img));
    const figure = (f: Figure) => {
      const img = byKey.get(f._key);
      const cap = f.caption ? `<figcaption>${esc(f.caption)}</figcaption>` : "";
      return img ? `<figure><img src="${img.href}" alt="${esc(f.alt ?? "")}"/>${cap}</figure>` : cap ? `<p><em>[${esc(f.caption!)}]</em></p>` : "";
    };
    const label = chapterLabel(c);
    const id = `ch${String(i + 1).padStart(2, "0")}`;
    const eyebrow = c.kind === "front" ? "" : `<p class="label">${esc(c.part ? `${c.part} · ${label}` : label)}</p>`;
    const html = page(
      c.title,
      `<section epub:type="${c.kind === "front" ? "frontmatter" : c.kind === "conclusion" ? "conclusion" : c.kind === "introduction" ? "introduction" : "chapter"}">
${eyebrow}<h1>${esc(c.title)}</h1>
<p class="owner">${ownerLine}</p>
${c.scripture ? `<p><strong>${esc(c.scripture)}</strong></p>` : ""}
${bodyHtml(c.body, figure)}
</section>`,
    );
    chapters.push({ id, href: `${id}.xhtml`, title: c.title, label, part: c.part, html });
  }

  // Title page
  const titleHtml = page(
    book.title,
    `<section class="titlepage" epub:type="titlepage">
<h1>${esc(book.title)}</h1>
${book.subtitle ? `<p><em>${esc(book.subtitle)}</em></p>` : ""}
<p>${esc(author)}</p>
<p>Divine Keys Publishing</p>
<p class="notice">This ebook was purchased by <strong>${esc(ownerName)}</strong>${buyer.name ? ` (${esc(buyer.email)})` : ""} on ${esc(date)}.<br/>It is licensed for their personal use. Please do not copy or share it.<br/>Thank you for supporting Divine Keys Publishing.</p>
</section>`,
  );

  // Contents (nav for EPUB 3, NCX for older readers); chapters grouped under their section
  const navItems: string[] = [];
  let currentPart: string | null | undefined;
  for (const c of chapters) {
    const text = esc(c.label === c.title ? c.title : `${c.label}: ${c.title}`);
    if (c.part !== currentPart) {
      if (currentPart) navItems.push("</ol></li>");
      if (c.part) navItems.push(`<li><span>${esc(c.part)}</span><ol>`);
      currentPart = c.part;
    }
    navItems.push(`<li><a href="${c.href}">${text}</a></li>`);
  }
  if (currentPart) navItems.push("</ol></li>");
  const nav = page(
    "Contents",
    `<nav epub:type="toc" id="toc"><h1>Contents</h1><ol>
<li><a href="title.xhtml">Title page</a></li>
${navItems.join("\n")}
</ol></nav>`,
  );
  const ncx = `<?xml version="1.0" encoding="UTF-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1"><head><meta name="dtb:uid" content="${identifier}"/></head>
<docTitle><text>${esc(book.title)}</text></docTitle>
<navMap>${chapters
    .map((c, i) => `<navPoint id="np${i + 1}" playOrder="${i + 1}"><navLabel><text>${esc(c.label === c.title ? c.title : `${c.label}: ${c.title}`)}</text></navLabel><content src="${c.href}"/></navPoint>`)
    .join("")}</navMap></ncx>`;

  const coverPage = cover
    ? page("Cover", `<section class="cover" epub:type="cover"><img src="${cover.href}" alt="${esc(`Cover of ${book.title}`)}"/></section>`)
    : null;

  const modified = new Date().toISOString().replace(/\.\d+Z$/, "Z");
  const manifest = [
    `<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>`,
    `<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>`,
    `<item id="css" href="styles.css" media-type="text/css"/>`,
    coverPage ? `<item id="coverpage" href="cover.xhtml" media-type="application/xhtml+xml"/>` : "",
    `<item id="title" href="title.xhtml" media-type="application/xhtml+xml"/>`,
    ...chapters.map((c) => `<item id="${c.id}" href="${c.href}" media-type="application/xhtml+xml"/>`),
    ...images.map((img) => `<item id="${img.id}" href="${img.href}" media-type="${img.type}"${img.id === "cover" ? ` properties="cover-image"` : ""}/>`),
  ].filter(Boolean);
  const spine = [coverPage ? `<itemref idref="coverpage" linear="no"/>` : "", `<itemref idref="title"/>`, `<itemref idref="nav"/>`, ...chapters.map((c) => `<itemref idref="${c.id}"/>`)].filter(Boolean);
  const opf = `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid" xml:lang="en-GB">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="bookid">${identifier}</dc:identifier>
<dc:title>${esc(book.title)}</dc:title>
<dc:creator>${esc(author)}</dc:creator>
<dc:publisher>Divine Keys Publishing</dc:publisher>
<dc:language>en-GB</dc:language>
${book.description ? `<dc:description>${esc(book.description)}</dc:description>` : ""}
<dc:rights>Licensed to ${esc(ownerName)} for personal use. All rights reserved.</dc:rights>
<meta property="dcterms:modified">${modified}</meta>
${cover ? `<meta name="cover" content="cover"/>` : ""}
</metadata>
<manifest>
${manifest.join("\n")}
</manifest>
<spine toc="ncx">
${spine.join("\n")}
</spine>
</package>`;

  // The mimetype file must come first and be stored uncompressed.
  files["mimetype"] = [strToU8("application/epub+zip"), { level: 0 }];
  files["META-INF/container.xml"] = strToU8(
    `<?xml version="1.0" encoding="UTF-8"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>`,
  );
  files["OEBPS/content.opf"] = strToU8(opf);
  files["OEBPS/nav.xhtml"] = strToU8(nav);
  files["OEBPS/toc.ncx"] = strToU8(ncx);
  files["OEBPS/styles.css"] = strToU8(CSS);
  files["OEBPS/title.xhtml"] = strToU8(titleHtml);
  if (coverPage) files["OEBPS/cover.xhtml"] = strToU8(coverPage);
  for (const c of chapters) files[`OEBPS/${c.href}`] = strToU8(c.html);
  // Pictures are already compressed.
  for (const img of images) files[`OEBPS/${img.href}`] = [img.data, { level: 0 }];

  const data = zipSync(files, { level: 6 });
  const filename = `${book.title.replace(/[^\p{L}\p{N} ._-]+/gu, "").replace(/\s+/g, " ").trim() || book.slug}.epub`;
  return { data, filename };
}
