import { unzipSync, strFromU8 } from "fflate";
import type { ImportBlock, ImportTable } from "../import/chapters/types";

/*
 * Reads a Word (.docx) manuscript in the browser and splits it into the parts
 * of a book, in the same shape as the converted manuscripts that Import
 * chapters loads (ImportChapter in import/chapters/types.ts), so the Studio's
 * "Upload manuscript" tool can preview and import a book without a Claude chat.
 *
 * What it relies on: Word's built-in heading styles. Heading 1 = a new part of
 * the book (its title), Heading 2 = heading, Heading 3–6 = subheading. Without
 * any Heading 1, short lines such as "Chapter One", "Introduction" or
 * "Conclusion" that are bold or centred start the parts instead.
 *
 * Kept: bold, italics, underline, strike-through, superscripts (note numbers),
 * links, bulleted and numbered lists, quotes (Word "Quote" styles), line breaks,
 * pictures (with Word's alt text) and Word tables (merged cells too). Captions
 * ("Caption" style, or lines starting "Figure 1" / "Table 1") go with their
 * picture or table.
 *
 * Left out, with a warning: text in text boxes and shapes, footnotes, comments,
 * deleted tracked changes, pictures in formats browsers can't show (EMF/WMF).
 *
 * Pure code (no Sanity, no DOM globals): the XML parser is passed in, so it
 * can be tested in Node.
 */

export type PartKind = "chapter" | "introduction" | "conclusion" | "front" | "skip";

/** A picture from the manuscript, before upload: `media` is its path inside the .docx. */
export type ManuscriptFigure = { _type: "image"; _key: string; media: string; alt: string; caption?: string };
export type ManuscriptBlock = ImportBlock | ManuscriptFigure | ImportTable;

export type ManuscriptPart = {
  key: string;
  /** The heading as written in Word. */
  heading: string;
  kind: PartKind;
  title: string;
  /** Section of the book, e.g. "Part Two: …" (set from a section heading above). */
  part?: string;
  body: ManuscriptBlock[];
};

export type ManuscriptMedia = { data: Uint8Array; contentType: string; name: string };

export type Manuscript = {
  parts: ManuscriptPart[];
  media: Record<string, ManuscriptMedia>;
  /** First lines of the pages before the first part (title page, copyright, contents) — not imported. */
  skippedStart: string[];
  warnings: string[];
  /** How parts were found: Word's Heading 1 style, or lines such as "Chapter One". */
  foundBy: "heading1" | "chapterLines" | "none";
};

export type XmlParser = (xml: string) => Document;

const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
const R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";

// ---------- small XML helpers (namespace-aware, work with DOMParser and xmldom) ----------

type El = Element;
const kids = (e: El): El[] => {
  const out: El[] = [];
  for (let n = e.firstChild; n; n = n.nextSibling) if (n.nodeType === 1) out.push(n as El);
  return out;
};
const ln = (e: El) => e.localName ?? e.nodeName.replace(/^.*:/, "");
const kid = (e: El | undefined | null, name: string) => (e ? kids(e).find((k) => ln(k) === name) : undefined);
const wattr = (e: El | undefined | null, name: string) => {
  if (!e) return null;
  return e.getAttributeNS(W, name) ?? e.getAttribute(`w:${name}`);
};
const rattr = (e: El, name: string) => e.getAttributeNS(R, name) ?? e.getAttribute(`r:${name}`);
/** All descendants with this local name (any namespace). */
const descendants = (e: El, name: string): El[] => {
  const out: El[] = [];
  const walk = (x: El) => {
    for (const k of kids(x)) {
      if (ln(k) === name) out.push(k);
      walk(k);
    }
  };
  walk(e);
  return out;
};
/** A toggle such as <w:b/>, <w:b w:val="0"/>. */
const on = (e: El | undefined) => {
  if (!e) return undefined;
  const v = wattr(e, "val");
  return !(v === "0" || v === "false" || v === "none");
};

// ---------- styles, numbering, relationships ----------

type StyleInfo = { name: string; basedOn?: string; outline?: number; bold?: boolean; italic?: boolean; numbered?: boolean };

function readStyles(doc: Document | null) {
  const styles = new Map<string, StyleInfo>();
  if (!doc) return styles;
  for (const s of descendants(doc.documentElement, "style")) {
    const id = wattr(s, "styleId");
    if (!id) continue;
    const pPr = kid(s, "pPr");
    const rPr = kid(s, "rPr");
    const outline = wattr(kid(pPr, "outlineLvl"), "val");
    styles.set(id, {
      name: wattr(kid(s, "name"), "val") ?? id,
      basedOn: wattr(kid(s, "basedOn"), "val") ?? undefined,
      outline: outline != null ? Number(outline) : undefined,
      bold: on(kid(rPr, "b")),
      italic: on(kid(rPr, "i")),
      numbered: !!kid(pPr, "numPr"),
    });
  }
  return styles;
}

/** Follows basedOn until `pick` gives a value. */
function styleLookup<T>(styles: Map<string, StyleInfo>, id: string | null | undefined, pick: (s: StyleInfo) => T | undefined): T | undefined {
  const seen = new Set<string>();
  while (id && !seen.has(id)) {
    seen.add(id);
    const s = styles.get(id);
    if (!s) return undefined;
    const v = pick(s);
    if (v !== undefined) return v;
    id = s.basedOn;
  }
  return undefined;
}

/** numId → level → "bullet" | "number". */
function readNumbering(doc: Document | null) {
  const formats = new Map<string, Map<number, string>>();
  if (!doc) return formats;
  const abstract = new Map<string, Map<number, string>>();
  for (const a of descendants(doc.documentElement, "abstractNum")) {
    const levels = new Map<number, string>();
    for (const lvl of kids(a).filter((k) => ln(k) === "lvl")) levels.set(Number(wattr(lvl, "ilvl") ?? 0), wattr(kid(lvl, "numFmt"), "val") ?? "decimal");
    abstract.set(wattr(a, "abstractNumId") ?? "", levels);
  }
  for (const n of descendants(doc.documentElement, "num")) {
    const id = wattr(n, "numId");
    const a = wattr(kid(n, "abstractNumId"), "val");
    if (id && a && abstract.has(a)) formats.set(id, abstract.get(a)!);
  }
  return formats;
}

function readRels(doc: Document | null) {
  const rels = new Map<string, { target: string; external: boolean }>();
  if (!doc) return rels;
  for (const r of descendants(doc.documentElement, "Relationship")) {
    const id = r.getAttribute("Id");
    const target = r.getAttribute("Target");
    if (id && target) rels.set(id, { target, external: r.getAttribute("TargetMode") === "External" });
  }
  return rels;
}

// ---------- text helpers ----------

const SMALL_WORDS = new Set(["a", "an", "and", "as", "at", "but", "by", "for", "from", "in", "into", "nor", "of", "on", "or", "the", "to", "with", "vs"]);

/** "SIGNS OF THE TIMES" → "Signs of the Times". Text with lower-case letters is left as written. */
export function titleCase(text: string): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (/[a-z]/.test(t)) return t;
  let first = true;
  return t
    .toLowerCase()
    .split(" ")
    .map((w, i, all) => {
      const prev = all[i - 1] ?? "";
      const afterColon = /[:–—-]$/.test(prev);
      const roman = /^[ivxlc]+[.):]?$/.test(w) && w.replace(/[^ivxlc]/g, "").length <= 4 && /^(part|section|pillar|chapter|book|volume)$/.test(prev.replace(/[^a-z]/g, ""));
      let out: string;
      if (roman) out = w.toUpperCase();
      else if (!first && !afterColon && i !== all.length - 1 && SMALL_WORDS.has(w)) out = w;
      else out = w.replace(/^([^a-z]*)([a-z])/, (_m, p: string, c: string) => p + c.toUpperCase()).replace(/-([a-z])/g, (_m, c: string) => "-" + c.toUpperCase());
      first = false;
      return out;
    })
    .join(" ");
}

export function slugify(text: string): string {
  return (
    text
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[’'`]/g, "")
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 96)
      .replace(/-+$/g, "") || "part"
  );
}

const NUMBER_WORDS = "one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty(?:[- ](?:one|two|three|four|five|six|seven|eight|nine))?|thirty";
const CHAPTER_LABEL = new RegExp(`^chapter\\s+(?:\\d+|[ivxlc]+|${NUMBER_WORDS})\\b\\s*[:.–—-]?\\s*`, "i");
const SECTION_LABEL = new RegExp(`^(?:part|section|pillar|book)\\s+(?:\\d+|[ivxlc]+|${NUMBER_WORDS})\\b`, "i");

/** Decides what kind of part a heading starts, and its title. */
export function classifyHeading(heading: string): { kind: PartKind; title: string; joinPrevious?: boolean } {
  const text = titleCase(heading);
  const bare = text.replace(/[.:]+$/, "").trim();
  const lower = bare.toLowerCase();
  if (/^(about the author|about the publisher|other books|books by|also by|more books|contents|table of contents|copyright)\b/.test(lower)) return { kind: "skip", title: bare };
  if (/^(dedication|acknowledge?ments?|preface|foreword|prologue|author[’']?s note|a note from the author|epigraph)\b/.test(lower)) return { kind: "front", title: bare };
  if (/^introduction\b/.test(lower)) {
    const rest = bare.replace(/^introduction\s*[:.–—-]?\s*/i, "");
    return { kind: "introduction", title: rest || "Introduction" };
  }
  if (/^(conclusion|epilogue|afterword|final words?)\b/.test(lower)) {
    const rest = /^conclusion\b/.test(lower) ? bare.replace(/^conclusion\s*[:.–—-]?\s*/i, "") : "";
    return { kind: "conclusion", title: rest || bare.replace(/^(\w)/, (c) => c.toUpperCase()) };
  }
  if (/^(notes|endnotes|references|bibliography)$/.test(lower)) return { kind: "chapter", title: bare, joinPrevious: true };
  const title = bare.replace(CHAPTER_LABEL, "").trim();
  return { kind: "chapter", title: title || bare };
}

// ---------- main ----------

const PICTURE_TYPES: Record<string, string> = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", bmp: "image/bmp" };

type Para = {
  kind: "para";
  level: number; // 0 = body, 1–3 = heading level (1 = new part)
  style: string;
  listItem?: "bullet" | "number";
  listLevel?: number;
  caption: boolean;
  allBold: boolean;
  centred: boolean;
  text: string;
  block: ImportBlock;
  figures: ManuscriptFigure[];
};
type Item = Para | { kind: "table"; table: ImportTable };

export function parseDocx(file: ArrayBuffer | Uint8Array, parseXml: XmlParser): Manuscript {
  let zip: Record<string, Uint8Array>;
  try {
    zip = unzipSync(file instanceof Uint8Array ? file : new Uint8Array(file));
  } catch {
    throw new Error("This file can't be opened as a Word document. Save it in Word as “Word Document (.docx)” and try again.");
  }
  const xml = (path: string) => (zip[path] ? parseXml(strFromU8(zip[path])) : null);
  const document = xml("word/document.xml");
  if (!document) throw new Error("This doesn't look like a Word (.docx) file: it has no document inside. If it is an older .doc file, open it in Word and save it as .docx.");

  const styles = readStyles(xml("word/styles.xml"));
  const numbering = readNumbering(xml("word/numbering.xml"));
  const rels = readRels(xml("word/_rels/document.xml.rels"));

  let keyCount = 0;
  const key = () => `m${(keyCount++).toString(36).padStart(5, "0")}`;
  const warnings: string[] = [];
  const counts = { textBoxes: 0, footnotes: 0, comments: 0, deletions: 0, badPictures: 0, missingAlt: 0, mathText: 0 };
  const media: Record<string, ManuscriptMedia> = {};
  let figuresLost = 0;

  const styleName = (id: string | null | undefined) => (id ? (styles.get(id)?.name ?? id) : "Normal");
  const headingLevel = (pPr: El | undefined): number => {
    const direct = wattr(kid(pPr, "outlineLvl"), "val");
    const id = wattr(kid(pPr, "pStyle"), "val");
    const byName = styleLookup(styles, id, (s) => {
      const m = /^heading\s*(\d)$/i.exec(s.name);
      return m ? Number(m[1]) : undefined;
    });
    if (byName) return byName;
    const idMatch = id ? /^heading(\d)$/i.exec(id) : null;
    if (idMatch) return Number(idMatch[1]);
    const outline = direct != null ? Number(direct) : styleLookup(styles, id, (s) => s.outline);
    return outline != null && outline < 9 ? outline + 1 : 0;
  };

  /** Adds a picture from a relationship id; returns the figure or null. */
  const figureFrom = (rid: string | null, alt: string): ManuscriptFigure | null => {
    if (!rid) return null;
    const rel = rels.get(rid);
    if (!rel || rel.external) return null;
    const path = rel.target.startsWith("/") ? rel.target.slice(1) : `word/${rel.target.replace(/^\.\//, "")}`;
    const ext = path.split(".").pop()?.toLowerCase() ?? "";
    const type = PICTURE_TYPES[ext];
    if (!type || !zip[path]) {
      counts.badPictures++;
      return null;
    }
    media[path] = { data: zip[path], contentType: type, name: path.split("/").pop() ?? path };
    if (!alt) counts.missingAlt++;
    return { _type: "image", _key: key(), media: path, alt };
  };

  /** Pictures inside a w:drawing or w:pict (text boxes are counted, not read). */
  const figuresIn = (e: El): ManuscriptFigure[] => {
    const boxes = descendants(e, "txbxContent").length;
    if (boxes) {
      counts.textBoxes += boxes;
      return [];
    }
    const docPr = descendants(e, "docPr")[0];
    const alt = (docPr?.getAttribute("descr") || docPr?.getAttribute("title") || "").trim();
    const out: ManuscriptFigure[] = [];
    for (const blip of descendants(e, "blip")) {
      const f = figureFrom(rattr(blip, "embed"), alt);
      if (f) out.push(f);
    }
    if (!out.length)
      for (const img of descendants(e, "imagedata")) {
        const f = figureFrom(rattr(img, "id"), (img.getAttribute("o:title") ?? "").trim());
        if (f) out.push(f);
      }
    return out;
  };

  function readParagraph(p: El): Para {
    const pPr = kid(p, "pPr");
    const styleId = wattr(kid(pPr, "pStyle"), "val");
    const name = styleName(styleId);
    const level = headingLevel(pPr);
    const block: ImportBlock = { _type: "block", _key: key(), style: "normal", markDefs: [], children: [] };
    const figures: ManuscriptFigure[] = [];
    const styleBold = styleLookup(styles, styleId, (s) => s.bold) ?? false;
    const styleItalic = styleLookup(styles, styleId, (s) => s.italic) ?? false;
    let boldChars = 0;
    let textChars = 0;

    const addText = (text: string, marks: string[]) => {
      if (!text) return;
      const last = block.children[block.children.length - 1];
      if (last && last.marks.join() === marks.join()) last.text += text;
      else block.children.push({ _type: "span", _key: key(), text, marks });
    };

    const readRun = (r: El, linkKey?: string) => {
      const rPr = kid(r, "rPr");
      const rStyle = wattr(kid(rPr, "rStyle"), "val");
      const bold = on(kid(rPr, "b")) ?? styleLookup(styles, rStyle, (s) => s.bold) ?? styleBold;
      const italic = on(kid(rPr, "i")) ?? styleLookup(styles, rStyle, (s) => s.italic) ?? styleItalic;
      const underline = (() => {
        const u = kid(rPr, "u");
        return !!u && wattr(u, "val") !== "none";
      })();
      const strike = on(kid(rPr, "strike")) ?? false;
      const vert = wattr(kid(rPr, "vertAlign"), "val");
      const marks: string[] = [];
      // Headings carry their own weight; don't mark them bold.
      if (bold && level === 0) marks.push("strong");
      if (italic) marks.push("em");
      if (underline && !linkKey) marks.push("underline");
      if (strike) marks.push("strike-through");
      if (vert === "superscript") marks.push("sup");
      if (linkKey) marks.push(linkKey);
      for (const c of kids(r)) {
        const n = ln(c);
        let text = "";
        if (n === "t") text = c.textContent ?? "";
        else if (n === "tab" || n === "ptab") text = " ";
        else if (n === "br") text = wattr(c, "type") === "page" || wattr(c, "type") === "column" ? "" : "\n";
        else if (n === "cr") text = "\n";
        else if (n === "noBreakHyphen") text = "-";
        else if (n === "drawing" || n === "pict" || n === "object") figures.push(...figuresIn(c));
        else if (n === "AlternateContent") {
          const choice = kid(c, "Choice") ?? kid(c, "Fallback");
          if (choice) for (const d of kids(choice)) if (["drawing", "pict"].includes(ln(d))) figures.push(...figuresIn(d));
        } else if (n === "footnoteReference" || n === "endnoteReference") counts.footnotes++;
        else if (n === "commentReference") counts.comments++;
        if (text) {
          textChars += text.trim().length;
          if (bold) boldChars += text.trim().length;
          addText(text, marks);
        }
      }
    };

    const readInline = (e: El, linkKey?: string) => {
      for (const c of kids(e)) {
        const n = ln(c);
        if (n === "r") readRun(c, linkKey);
        else if (n === "hyperlink") {
          const rel = rattr(c, "id");
          const href = rel ? rels.get(rel)?.target : undefined;
          if (href && /^(https?:|mailto:)/i.test(href)) {
            const k = key();
            block.markDefs.push({ _type: "link", _key: k, href });
            readInline(c, k);
          } else readInline(c, linkKey);
        } else if (n === "ins" || n === "smartTag" || n === "customXml" || n === "fldSimple" || n === "bdo" || n === "dir") readInline(c, linkKey);
        else if (n === "sdt") {
          const content = kid(c, "sdtContent");
          if (content) readInline(content, linkKey);
        } else if (n === "del") counts.deletions++;
        else if (n === "oMath" || n === "oMathPara") {
          counts.mathText++;
          addText(c.textContent ?? "", []);
        }
      }
    };
    readInline(p);

    // Tidy the text: no spaces at the ends, single spaces inside.
    for (const s of block.children) s.text = s.text.replace(/[  ]{2,}/g, " ").replace(/ *\n */g, "\n");
    if (block.children.length) {
      block.children[0].text = block.children[0].text.replace(/^[\s]+/, "");
      const last = block.children[block.children.length - 1];
      last.text = last.text.replace(/[\s]+$/, "");
    }
    block.children = block.children.filter((s) => s.text);
    // Marks on whitespace-only spans don't matter; drop link defs no span uses.
    block.markDefs = (block.markDefs as { _key: string }[]).filter((d) => block.children.some((s) => s.marks.includes(d._key)));

    const text = block.children.map((s) => s.text).join("");
    const numPr = kid(pPr, "numPr");
    const numId = wattr(kid(numPr, "numId"), "val");
    const ilvl = Number(wattr(kid(numPr, "ilvl"), "val") ?? 0);
    let listItem: Para["listItem"];
    if (numId && numId !== "0" && level === 0) {
      const fmt = numbering.get(numId)?.get(ilvl) ?? "decimal";
      listItem = fmt === "bullet" || fmt === "none" ? "bullet" : "number";
    } else if (/^list bullet/i.test(name)) listItem = "bullet";
    else if (/^list number/i.test(name)) listItem = "number";
    const centred = wattr(kid(pPr, "jc"), "val") === "center";
    const caption = /caption/i.test(name) || (level === 0 && text.length < 220 && /^(fig(ure)?\.?|table)\s*\d+\s*[:.–—-]/i.test(text));
    if (level === 0 && /quote/i.test(name)) block.style = "blockquote";
    return {
      kind: "para",
      level,
      style: name,
      listItem,
      listLevel: listItem ? ilvl + 1 : undefined,
      caption,
      allBold: textChars > 0 && boldChars === textChars,
      centred,
      text,
      block,
      figures,
    };
  }

  function readTable(tbl: El): ImportTable {
    type Cell = ImportTable["rows"][number]["cells"][number];
    const rows: ImportTable["rows"] = [];
    // Grid column → the cell that started a vertical merge there.
    const openMerge = new Map<number, Cell>();
    let rowIndex = 0;
    for (const tr of kids(tbl).filter((k) => ln(k) === "tr")) {
      const header = !!kid(kid(tr, "trPr"), "tblHeader");
      const cells: Cell[] = [];
      let col = 0;
      const cellsXml = kids(tr).flatMap((k) => (ln(k) === "tc" ? [k] : ln(k) === "sdt" ? kids(kid(k, "sdtContent") ?? k).filter((c) => ln(c) === "tc") : []));
      const allBold: boolean[] = [];
      for (const tc of cellsXml) {
        const tcPr = kid(tc, "tcPr");
        const span = Number(wattr(kid(tcPr, "gridSpan"), "val") ?? 1);
        const vMerge = kid(tcPr, "vMerge");
        const vVal = vMerge ? (wattr(vMerge, "val") ?? "continue") : null;
        if (vVal === "continue") {
          const above = openMerge.get(col);
          if (above) above.rowSpan = (above.rowSpan ?? 1) + 1;
          col += span;
          continue;
        }
        const paras = descendants(tc, "p").map(readParagraph);
        figuresLost += paras.reduce((n, p) => n + p.figures.length, 0);
        const lines = paras.map((p) => p.text).filter(Boolean);
        const cell: Cell = { _type: "tableCell", _key: key(), text: lines.join("\n") };
        if (lines.length && paras.filter((p) => p.text).every((p) => p.listItem)) cell.bullets = true;
        if (span > 1) cell.colSpan = span;
        if (header) cell.header = true;
        allBold.push(paras.filter((p) => p.text).length > 0 && paras.filter((p) => p.text).every((p) => p.allBold));
        if (vVal === "restart") openMerge.set(col, cell);
        else for (let c = col; c < col + span; c++) openMerge.delete(c);
        cells.push(cell);
        col += span;
      }
      // A first row in bold all through is the column headings.
      if (rowIndex === 0 && !header && cells.length > 1 && allBold.every(Boolean)) for (const c of cells) c.header = true;
      if (cells.length) rows.push({ _type: "tableRow", _key: key(), cells });
      rowIndex++;
    }
    return { _type: "dataTable", _key: key(), rows };
  }

  // Walk the body in order (content controls opened up).
  const items: Item[] = [];
  const walk = (parent: El) => {
    for (const c of kids(parent)) {
      const n = ln(c);
      if (n === "p") items.push(readParagraph(c));
      else if (n === "tbl") items.push({ kind: "table", table: readTable(c) });
      else if (n === "sdt") {
        const content = kid(c, "sdtContent");
        // Word's automatic table of contents sits in a content control: leave it out.
        if (content && !descendants(c, "docPartGallery").some((g) => /table of contents/i.test(wattr(g, "val") ?? ""))) walk(content);
      } else if (n === "customXml" || n === "ins") walk(c);
    }
  };
  const body = kid(document.documentElement, "body");
  if (body) walk(body);

  // Which paragraphs start a part.
  const paras = items.filter((i): i is Para => i.kind === "para");
  let foundBy: Manuscript["foundBy"] = "heading1";
  let starts = new Set(paras.filter((p) => p.level === 1 && p.text && !/^toc/i.test(p.style)).map((p) => p.block._key));
  if (!starts.size) {
    foundBy = "chapterLines";
    const line = new RegExp(`^(chapter\\s+(\\d+|[ivxlc]+|${NUMBER_WORDS})\\b.*|introduction|conclusion|preface|foreword|dedication|acknowledge?ments?|epilogue)[.:]?$`, "i");
    starts = new Set(paras.filter((p) => p.text.length <= 90 && line.test(p.text.trim()) && (p.allBold || p.centred || p.level > 0)).map((p) => p.block._key));
    if (!starts.size) foundBy = "none";
  }

  // Build the parts.
  const skippedStart: string[] = [];
  const rawParts: { heading: string; body: ManuscriptBlock[]; captions: Set<string> }[] = [];
  let current: (typeof rawParts)[number] | null = null;
  if (foundBy === "none") {
    current = { heading: "Whole manuscript", body: [], captions: new Set() };
    rawParts.push(current);
  }
  for (const item of items) {
    if (item.kind === "table") {
      if (current) current.body.push(item.table);
      continue;
    }
    if (/^(toc|table of figures|title|subtitle)/i.test(item.style)) {
      if (!current && item.text) skippedStart.push(item.text);
      continue;
    }
    if (starts.has(item.block._key)) {
      current = { heading: item.text, body: [], captions: new Set() };
      rawParts.push(current);
      if (item.figures.length) current.body.push(...item.figures);
      continue;
    }
    if (!current) {
      if (item.text) skippedStart.push(item.text);
      continue;
    }
    current.body.push(...item.figures);
    if (!item.text) continue;
    const b = item.block;
    if (item.level === 2) b.style = "h2";
    else if (item.level >= 3) b.style = "h3";
    else if (item.level === 1) b.style = "h2"; // a Heading 1 not used as a part (chapter-line mode)
    if (b.style !== "normal" && b.style !== "blockquote") for (const s of b.children) s.marks = s.marks.filter((m) => m !== "strong");
    if (b.style === "h2" || b.style === "h3") for (const s of b.children) s.text = s.text.replace(/\n/g, " ");
    if (b.style.startsWith("h") && !/[a-z]/.test(item.text) && b.children.length === 1) b.children[0].text = titleCase(b.children[0].text);
    if (item.listItem) {
      b.listItem = item.listItem;
      b.level = item.listLevel;
    }
    if (item.caption) current.captions.add(b._key);
    current.body.push(b);
  }

  // Captions go with the picture or table next to them.
  for (const part of rawParts) {
    const out: ManuscriptBlock[] = [];
    const list = part.body;
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      if (b._type === "block" && part.captions.has(b._key)) {
        const text = b.children.map((s) => s.text).join("").replace(/\s+/g, " ").trim();
        const prev = out[out.length - 1];
        const next = list[i + 1];
        const isTable = /^table/i.test(text);
        if (prev && (prev._type === "image" || prev._type === "dataTable") && !prev.caption && !(isTable && next?._type === "dataTable")) {
          prev.caption = text;
          continue;
        }
        if (next && (next._type === "image" || next._type === "dataTable") && !next.caption) {
          next.caption = text;
          continue;
        }
      }
      out.push(b);
    }
    part.body = out;
  }

  // Headings → kinds, titles and sections; join empty headings to the next.
  const parts: ManuscriptPart[] = [];
  let section: string | undefined;
  let carry: ManuscriptBlock[] = [];
  let pendingLabel: string | null = null;
  for (const raw of rawParts) {
    const heading = raw.heading.replace(/\s+/g, " ").trim();
    if (SECTION_LABEL.test(heading)) {
      section = titleCase(heading).replace(/\s*[-–—]\s*/, ": ").replace(/[.]$/, "");
      // "PART ONE" alone, title on the next heading: wait for it.
      carry.push(...raw.body);
      continue;
    }
    // "CHAPTER ONE" as its own heading, title in the next heading.
    if (!raw.body.length && CHAPTER_LABEL.test(heading) && heading.replace(CHAPTER_LABEL, "").trim() === "") {
      pendingLabel = heading;
      continue;
    }
    const c = classifyHeading(pendingLabel && !CHAPTER_LABEL.test(heading) ? `${pendingLabel} ${heading}` : heading);
    pendingLabel = null;
    const body = [...carry, ...raw.body];
    carry = [];
    if (c.joinPrevious && parts.length) {
      const prev = parts[parts.length - 1];
      prev.body.push({ _type: "block", _key: key(), style: "h2", markDefs: [], children: [{ _type: "span", _key: key(), text: c.title, marks: [] }] }, ...body);
      continue;
    }
    parts.push({
      key: key(),
      heading,
      kind: c.kind,
      title: c.title,
      part: c.kind === "chapter" ? section : undefined,
      body,
    });
    // Sections end at the conclusion or the back pages.
    if (c.kind === "conclusion" || c.kind === "skip") section = undefined;
  }
  if (carry.length && parts.length) parts[parts.length - 1].body.push(...carry);

  // Fallback mode found only part names: drop the "Whole manuscript" wrapper when empty.
  const result = parts.filter((p) => p.body.length || p.kind !== "skip" || p.title);

  if (foundBy === "none") warnings.push("No chapters were found: the manuscript has no Heading 1 paragraphs and no lines such as “Chapter One”. Apply Word’s Heading 1 style to each chapter title (see the manuscript guide), or split the parts below by hand.");
  if (foundBy === "chapterLines") warnings.push("The manuscript doesn’t use Word’s Heading 1 style, so parts were found from lines such as “Chapter One” or “Introduction”. Check the list carefully.");
  if (counts.textBoxes) warnings.push(`${counts.textBoxes} text box${counts.textBoxes === 1 ? "" : "es"} or shape${counts.textBoxes === 1 ? "" : "s"} with text — that text is not included. Move body text out of text boxes in Word, or use the chat route for this book.`);
  if (counts.footnotes) warnings.push(`${counts.footnotes} footnote${counts.footnotes === 1 ? "" : "s"} or endnote${counts.footnotes === 1 ? "" : "s"} — not included. Type them as a “Notes” section at the end of the chapter or book.`);
  if (counts.deletions) warnings.push("The manuscript has tracked changes. Deleted text is left out and inserted text kept; accept or reject all changes in Word first to be sure.");
  if (counts.comments) warnings.push(`${counts.comments} comment${counts.comments === 1 ? "" : "s"} in the manuscript — not included.`);
  if (counts.badPictures) warnings.push(`${counts.badPictures} picture${counts.badPictures === 1 ? "" : "s"} in a format the site can’t show (e.g. EMF/WMF drawings) — left out. Save them as PNG or JPEG and insert them again.`);
  if (figuresLost) warnings.push(`${figuresLost} picture${figuresLost === 1 ? "" : "s"} inside tables — left out (tables keep only text).`);
  if (counts.mathText) warnings.push("Equations are included as plain text.");

  return { parts: result, media, skippedStart: skippedStart.slice(0, 12), warnings, foundBy };
}

// ---------- after the owner's edits ----------

export type NumberedPart = ManuscriptPart & { number: number; slug: string };

/**
 * Order numbers as the site expects: parts before the introduction -n…-1, the
 * introduction 0, chapters 1…, the conclusion after the last chapter. Parts set
 * to "skip" are left out. Web addresses are unique within the book.
 */
export function numberParts(parts: ManuscriptPart[], slugs: Record<string, string> = {}): NumberedPart[] {
  const kept = parts.filter((p) => p.kind !== "skip");
  const fronts = kept.filter((p) => p.kind === "front").length;
  let front = -fronts;
  let next = 1;
  const used = new Set<string>();
  return kept.map((p) => {
    let number: number;
    if (p.kind === "front") number = front++;
    else if (p.kind === "introduction") number = 0;
    else number = next++;
    let base = slugs[p.key] || (p.kind === "introduction" ? "introduction" : p.kind === "conclusion" ? "conclusion" : slugify(p.title));
    base = slugify(base);
    let slug = base;
    for (let i = 2; used.has(slug); i++) slug = `${base}-${i}`;
    used.add(slug);
    return { ...p, number, slug };
  });
}

/** Problems that stop an import. */
export function checkParts(parts: NumberedPart[]): string[] {
  const problems: string[] = [];
  if (!parts.length) problems.push("There is nothing to import: every part is left out.");
  if (parts.filter((p) => p.kind === "introduction").length > 1) problems.push("Only one part can be the introduction.");
  if (parts.filter((p) => p.kind === "conclusion").length > 1) problems.push("Only one part can be the conclusion.");
  const intro = parts.findIndex((p) => p.kind === "introduction");
  if (intro >= 0 && parts.slice(intro).some((p) => p.kind === "front")) problems.push("A preface, dedication or acknowledgements part must come before the introduction.");
  if (parts.some((p) => !p.title.trim())) problems.push("Every part needs a title.");
  if (parts.some((p) => !p.body.length)) problems.push(`Empty part${parts.filter((p) => !p.body.length).length === 1 ? "" : "s"}: ${parts.filter((p) => !p.body.length).map((p) => p.title || "(untitled)").join(", ")} — join ${parts.filter((p) => !p.body.length).length === 1 ? "it" : "them"} to the next part or leave ${parts.filter((p) => !p.body.length).length === 1 ? "it" : "them"} out.`);
  return problems;
}

/** Words in a part (for the preview). */
export function wordCount(body: ManuscriptBlock[]): number {
  let n = 0;
  for (const b of body) {
    const text = b._type === "block" ? b.children.map((s) => s.text).join("") : b._type === "dataTable" ? b.rows.flatMap((r) => r.cells.map((c) => c.text)).join(" ") : "";
    n += text.split(/\s+/).filter(Boolean).length;
  }
  return n;
}
