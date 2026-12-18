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
    defineField({
      ...imageWithAlt("mockup", "3D mockup image (optional)"),
      description:
        "Leave empty and the site draws a 3D book from the cover. Upload a 3D mockup (portrait, about 2:3, transparent background) to show it instead.",
    }),
    defineField({ name: "description", title: "Short description", type: "text", rows: 3 }),
    defineField({ name: "pullQuote", title: "Pull quote", type: "text", rows: 2, description: "A short line from the book, shown on its page. No quotation marks needed." }),
    richText("body", "Full description"),
    defineField({
      name: "formats",
      title: "Format labels",
      description:
        "Only adds Print / Digital to the Formats line in the book's Details. It doesn't put the book on sale: the paperback and ebook prices below do that.",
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

/**
 * A bundle of books sold together at one price (owner, 18 Dec 2026), e.g. a
 * set of DKSE volumes. Shown in the Bookstore under Bundles and on each
 * included book's page.
 */
export const bookBundle = defineType({
  name: "bookBundle",
  title: "Book bundle",
  type: "document",
  fields: [
    defineField({
      name: "visibility",
      title: "On the site",
      type: "string",
      options: { list: [{ title: "Shown", value: "shown" }, { title: "Hidden", value: "hidden" }], layout: "radio" },
      initialValue: "shown",
    }),
    defineField({ name: "title", type: "string", description: "e.g. DKSE Volumes 1–3", validation: (r) => r.required() }),
    slugFrom(),
    defineField({
      name: "format",
      title: "Format",
      type: "string",
      options: {
        list: [
          { title: "Paperback set (ordered on WhatsApp for now)", value: "paperback" },
          { title: "Ebook set (bought on the site; each book is then the buyer's to download and read)", value: "ebook" },
        ],
        layout: "radio",
      },
      initialValue: "paperback",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "books",
      title: "Books in the bundle",
      type: "array",
      of: [{ type: "reference", to: [{ type: "book" }] }],
      description: "Two or more books. Each must have a price in this format for the bundle to be ordered; until then it shows as coming soon.",
      validation: (r) => r.required().min(2).unique(),
    }),
    defineField({
      name: "priceZmw",
      title: "Bundle price (ZMW)",
      type: "number",
      description: "The site shows the saving against buying the books one by one.",
      validation: (r) => r.required().min(1).precision(2),
    }),
    defineField({ name: "description", title: "Short description", type: "text", rows: 3 }),
    defineField({ name: "order", title: "Order in the Bookstore", type: "number", description: "Lower numbers come first." }),
  ],
  preview: {
    select: { title: "title", format: "format", price: "priceZmw", visibility: "visibility", media: "books.0.cover" },
    prepare: ({ title, format, price, visibility, media }) => ({
      title,
      subtitle: [visibility === "hidden" ? "Hidden" : null, format === "ebook" ? "Ebook set" : "Paperback set", price ? `K${price}` : null].filter(Boolean).join(" · "),
      media,
    }),
  },
});
