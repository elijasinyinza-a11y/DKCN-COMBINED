import { defineField, defineType } from "sanity";
import { imageWithAlt, richText, slugFrom } from "./shared";
import { chapterPartFields, chapterPreviewTitle } from "./dkse";

export const book = defineType({
  name: "book",
  title: "Book",
  type: "document",
  fields: [
    defineField({
      name: "visibility",
      title: "On the site",
      type: "string",
      options: {
        list: [
          { title: "Shown", value: "shown" },
          { title: "Coming soon (listed in the Bookstore with a label; not readable or for sale yet)", value: "comingSoon" },
          { title: "Hidden (not on the site at all)", value: "hidden" },
        ],
        layout: "radio",
      },
      initialValue: "shown",
      description: "Changes show on the site within about a minute. Readers who already bought the ebook keep their downloads.",
    }),
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    slugFrom(),
    defineField({ name: "subtitle", type: "string" }),
    defineField({
      name: "series",
      title: "Bookstore section",
      type: "string",
      description: "Divine Keys for Spiritual Exploits is the series (shown in volume order); Wealth and Business and Kingdom Living are categories; anything else goes under General.",
      options: { list: ["Divine Keys for Spiritual Exploits", "Wealth and Business", "Kingdom Living", "General"], layout: "radio" },
      initialValue: "General",
    }),
    defineField({ name: "author", type: "string" }),
    defineField({ name: "edition", type: "string", description: "e.g. January 2027 edition" }),
    imageWithAlt("cover", "Cover"),
    defineField({ name: "description", title: "Short description", type: "text", rows: 3 }),
    defineField({ name: "pullQuote", title: "Pull quote", type: "text", rows: 2, description: "A short line from the book, shown on its page. No quotation marks needed." }),
    richText("body", "Full description"),
    defineField({
      name: "formats",
      title: "Format labels on the book page",
      description:
        "Only adds small Print / Digital labels on the book's page. It doesn't put the book on sale: the paperback and ebook prices below do that.",
      type: "array",
      of: [{ type: "string" }],
      options: { list: [{ title: "Print label", value: "print" }, { title: "Digital label", value: "digital" }] },
    }),
    defineField({ name: "priceZmw", title: "Paperback price (ZMW)", type: "number", validation: (r) => r.min(0) }),
    defineField({
      name: "ebookPriceZmw",
      title: "Ebook price (ZMW)",
      type: "number",
      description:
        "Price to buy this ebook on the site (EPUB download with the buyer's name, plus online reading for good). Leave empty to not sell it. Needs its chapters online.",
      validation: (r) => r.min(1).precision(2),
    }),
    defineField({ name: "buyUrl", title: "Paperback order link", type: "url", description: "Where to order the paperback until online checkout is added." }),
    defineField({ name: "featured", title: "Feature on the home page", type: "boolean", initialValue: false }),
    defineField({ name: "publishedAt", type: "date" }),
  ],
  preview: {
    select: { title: "title", series: "series", visibility: "visibility", media: "cover" },
    prepare: ({ title, series, visibility, media }) => ({
      title,
      subtitle: [visibility === "hidden" ? "Hidden" : visibility === "comingSoon" ? "Coming soon" : null, series].filter(Boolean).join(" · "),
      media,
    }),
  },
});

/**
 * A chapter of a book outside the DKSE series, read online at
 * /read/books/<book>/<chapter>. Same access rules as DKSE volumes: the
 * featured book is free in full, otherwise the introduction and chapter 1 are free and the
 * rest is for library subscribers.
 */
export const bookChapter = defineType({
  name: "bookChapter",
  title: "Book chapter",
  type: "document",
  fields: [
    defineField({
      name: "book",
      title: "Book",
      type: "reference",
      to: [{ type: "book" }],
      description: "DKSE volumes have their own chapters (DKSE → Chapters by volume).",
      validation: (r) => r.required(),
    }),
    ...chapterPartFields("book"),
  ],
  orderings: [{ title: "Chapter number", name: "number", by: [{ field: "number", direction: "asc" }] }],
  preview: {
    select: { number: "number", kind: "kind", title: "title", book: "book.title" },
    prepare: ({ number, kind, title, book }) => ({ title: chapterPreviewTitle(number, kind, title), subtitle: book }),
  },
});
