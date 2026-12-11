export type ImportBlock = {
  _type: "block";
  _key: string;
  style: string;
  markDefs: unknown[];
  listItem?: string;
  level?: number;
  children: { _type: "span"; _key: string; text: string; marks: string[] }[];
};

/** A figure. `file` is a picture under public/ that Import chapters uploads (e.g. "/import/figures/<book>/fig-01.png"). */
export type ImportFigure = { _type: "image"; _key: string; file: string; alt: string; caption?: string };

export type ImportTable = {
  _type: "dataTable";
  _key: string;
  caption?: string;
  rows: {
    _type: "tableRow";
    _key: string;
    cells: { _type: "tableCell"; _key: string; text: string; bullets?: boolean; header?: boolean; rowSpan?: number; colSpan?: number }[];
  }[];
};

/** A chapter converted from a proofread Word manuscript (scripts/manuscripts/convert_docx.py). */
export type ImportChapter = {
  number: number;
  kind: "chapter" | "introduction" | "conclusion" | "front";
  title: string;
  slug: string;
  /** Named section of the book the chapter belongs to, e.g. "Pillar I: Leadership". */
  part?: string;
  body: (ImportBlock | ImportFigure | ImportTable)[];
};

/**
 * One converted manuscript: either a DKSE volume (by number) or another
 * Bookstore book (by its web address, e.g. "business-beyond-the-strategic-plan").
 */
export type ImportBookChapters = { title: string; chapters: ImportChapter[] } & ({ volume: number; book?: never } | { book: string; volume?: never });
