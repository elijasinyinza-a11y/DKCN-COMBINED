import { defineField, defineType } from "sanity";
import { imageWithAlt, richText, slugFrom } from "./shared";

/** A DKSE volume (one edition of the handbook). */
export const dkseVolume = defineType({
  name: "dkseVolume",
  title: "DKSE volume",
  type: "document",
  fields: [
    defineField({ name: "number", title: "Volume number", type: "number", validation: (r) => r.required().integer().min(1) }),
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    slugFrom(),
    defineField({ name: "subtitle", type: "string" }),
    defineField({ name: "period", title: "Edition / period", type: "string", description: "e.g. January–June 2027" }),
    imageWithAlt("cover", "Cover"),
    defineField({ name: "description", type: "text", rows: 3 }),
    defineField({ name: "book", title: "Bookstore listing", type: "reference", to: [{ type: "book" }], description: "Optional: link to the print edition in the bookstore." }),
  ],
  orderings: [{ title: "Volume number", name: "number", by: [{ field: "number", direction: "asc" }] }],
  preview: {
    select: { number: "number", title: "title", period: "period", media: "cover" },
    prepare: ({ number, title, period, media }) => ({ title: `Vol. ${number ?? "?"} — ${title ?? ""}`, subtitle: period, media }),
  },
});

/**
 * The fields every chapter shares, whether it belongs to a DKSE volume or to
 * another book in the library (bookChapter in book.ts).
 */
export const chapterPartFields = (container: "volume" | "book") => [
  defineField({
    name: "kind",
    title: "Part of the book",
    type: "string",
    options: {
      list: [
        { title: "Chapter", value: "chapter" },
        { title: "Introduction", value: "introduction" },
        { title: "Conclusion", value: "conclusion" },
        { title: "Before the introduction (preface, acknowledgements)", value: "front" },
      ],
      layout: "radio",
      direction: "horizontal",
    },
    initialValue: "chapter",
    description: "Introductions and conclusions are shown by name instead of a chapter number; a preface or acknowledgements by their own title.",
  }),
  defineField({
    name: "number",
    title: container === "volume" ? "Order in the volume" : "Order in the book",
    type: "number",
    description: `Chapters use their chapter number. The introduction is 0; the conclusion comes after the last chapter (e.g. 9 after 8 chapters). A preface or acknowledgements come before the introduction: -1, -2…`,
    validation: (r) =>
      r
        .required()
        .integer()
        .custom((n, ctx) => {
          const kind = ctx.document?.kind ?? "chapter";
          if (typeof n !== "number") return true;
          if (kind === "front") return n < 0 ? true : "Parts before the introduction are numbered below 0 (-1, -2…).";
          if (n < 0) return "Only parts before the introduction are numbered below 0.";
          return n === 0 && kind !== "introduction" ? "Only the introduction can be 0." : true;
        }),
  }),
  defineField({ name: "title", type: "string", validation: (r) => r.required() }),
  defineField({
    name: "part",
    title: "Section of the book (optional)",
    type: "string",
    description: "For books divided into named sections, e.g. \"Pillar I: Leadership\". Chapter lists group chapters under it.",
  }),
  defineField({
    name: "slug",
    title: "Web address",
    type: "slug",
    // Unique within its own volume or book only, so every book can have an "introduction".
    options: {
      source: "title",
      maxLength: 96,
      isUnique: async (slug, ctx) => {
        const doc = ctx.document as { _id: string; _type: string } & Record<string, { _ref?: string } | undefined>;
        const id = doc._id.replace(/^drafts\./, "");
        const ref = doc[container]?._ref;
        if (!ref) return true;
        const clash = await ctx.getClient({ apiVersion: "2025-10-01" }).fetch<number>(
          `count(*[_type == $type && slug.current == $slug && ${container}._ref == $ref && !(_id in [$id, $draft])])`,
          { type: doc._type, slug, ref, id, draft: `drafts.${id}` },
        );
        return clash === 0;
      },
    },
    validation: (r) => r.required(),
  }),
  defineField({ name: "scripture", title: "Key scripture (reference)", type: "string", description: "e.g. Isaiah 22:22" }),
  defineField({ name: "summary", type: "text", rows: 2 }),
  richText(),
];

/** "Introduction: …", "Conclusion: …" or "3. …" in Studio lists. */
export const chapterPreviewTitle = (number?: number, kind?: string, title?: string) =>
  kind === "front" ? title ?? "" : kind === "introduction" ? `Introduction: ${title ?? ""}` : kind === "conclusion" ? `Conclusion: ${title ?? ""}` : `${number ?? "?"}. ${title ?? ""}`;

/** A chapter inside a volume. */
export const dkseChapter = defineType({
  name: "dkseChapter",
  title: "DKSE chapter",
  type: "document",
  fields: [
    defineField({ name: "volume", type: "reference", to: [{ type: "dkseVolume" }], validation: (r) => r.required() }),
    ...chapterPartFields("volume"),
  ],
  orderings: [{ title: "Chapter number", name: "number", by: [{ field: "number", direction: "asc" }] }],
  preview: {
    select: { number: "number", kind: "kind", title: "title", vol: "volume.number" },
    prepare: ({ number, kind, title, vol }) => ({ title: chapterPreviewTitle(number, kind, title), subtitle: vol ? `Volume ${vol}` : undefined }),
  },
});

/** The key for one day. Only keys dated today or earlier are shown on the site. */
export const dailyKey = defineType({
  name: "dailyKey",
  title: "Daily key",
  type: "document",
  fields: [
    defineField({
      name: "date",
      type: "date",
      description: "The day this key appears (Zambia time). Schedule ahead freely — future keys stay hidden until their day.",
      validation: (r) =>
        r.required().custom(async (value, ctx) => {
          if (!value) return true;
          const id = (ctx.document?._id ?? "").replace(/^drafts\./, "");
          const client = ctx.getClient({ apiVersion: "2025-10-01" });
          const clash = await client.fetch<number>(
            `count(*[_type == "dailyKey" && date == $date && !(_id in [$id, $draft])])`,
            { date: value, id, draft: `drafts.${id}` },
          );
          return clash > 0 ? "Another key is already scheduled for this date." : true;
        }),
    }),
    defineField({
      name: "quote",
      title: "Wisdom quote",
      type: "reference",
      to: [{ type: "wisdomQuote" }],
      description:
        "Choose a quote from the library and the key, reflection and scripture come from it. Anything typed in the fields below is shown instead of the quote's text.",
    }),
    defineField({
      name: "title",
      type: "string",
      description: "Optional with a quote (shown as \"Wisdom Quote N\").",
      validation: (r) => r.custom((v, ctx) => (v || ctx.document?.quote ? true : "Required unless a wisdom quote is chosen.")),
    }),
    defineField({
      name: "key",
      title: "The key",
      type: "text",
      rows: 3,
      description: "The short statement shown on the home page. Leave empty to use the quote.",
      validation: (r) => r.max(320).custom((v, ctx) => (v || ctx.document?.quote ? true : "Required unless a wisdom quote is chosen.")),
    }),
    defineField({ name: "scripture", title: "Scripture reference", type: "string", description: "e.g. Matthew 16:19" }),
    defineField({ name: "scriptureText", title: "Scripture text", type: "text", rows: 3, description: "Include the translation, e.g. (KJV)." }),
    richText("body", "Reflection"),
    defineField({ name: "declaration", title: "Prayer or declaration", type: "text", rows: 4 }),
    defineField({ name: "chapter", title: "From chapter (optional)", type: "reference", to: [{ type: "dkseChapter" }] }),
  ],
  orderings: [{ title: "Date, newest first", name: "dateDesc", by: [{ field: "date", direction: "desc" }] }],
  preview: {
    select: { title: "title", date: "date", n: "quote.number", q: "quote.quote" },
    prepare: ({ title, date, n, q }) => ({ title: title ?? (n ? `Wisdom Quote ${n} — ${q ?? ""}` : "Untitled key"), subtitle: date }),
  },
});
