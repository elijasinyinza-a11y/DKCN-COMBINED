import { defineField, defineType } from "sanity";
import { imageWithAlt, richText, slugFrom } from "./shared";

export const book = defineType({
  name: "book",
  title: "Book",
  type: "document",
  fields: [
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
      type: "array",
      of: [{ type: "string" }],
      options: { list: [{ title: "Print", value: "print" }, { title: "Digital", value: "digital" }] },
    }),
    defineField({ name: "priceZmw", title: "Paperback price (ZMW)", type: "number", validation: (r) => r.min(0) }),
    defineField({ name: "buyUrl", title: "Paperback order link", type: "url", description: "Where to order the paperback until online checkout is added." }),
    defineField({ name: "featured", title: "Feature on the home page", type: "boolean", initialValue: false }),
    defineField({ name: "publishedAt", type: "date" }),
  ],
  preview: { select: { title: "title", subtitle: "series", media: "cover" } },
});
