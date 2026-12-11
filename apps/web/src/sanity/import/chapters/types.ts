/** A chapter converted from a proofread Word manuscript (scripts/manuscripts/convert_docx.py). */
export type ImportChapter = {
  number: number;
  kind: "chapter" | "introduction" | "conclusion";
  title: string;
  slug: string;
  body: {
    _type: "block";
    _key: string;
    style: string;
    markDefs: unknown[];
    listItem?: string;
    level?: number;
    children: { _type: "span"; _key: string; text: string; marks: string[] }[];
  }[];
};

export type ImportBookChapters = { volume: number; title: string; chapters: ImportChapter[] };
