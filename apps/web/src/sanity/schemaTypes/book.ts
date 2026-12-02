import { defineField, defineType } from "sanity";
import { imageWithAlt, richText, slugFrom } from "./shared";

export const book = defineType({
  name: "book",
  title: "Book",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    slugFrom(),
    defineField({ name: "author", type: "string" }),
    defineField({ name: "edition", type: "string", description: "e.g. January 2027 edition" }),
    imageWithAlt("cover", "Cover"),
    defineField({ name: "description", title: "Short description", type: "text", rows: 3 }),
    richText("body", "Full description"),
    defineField({
      name: "formats",
      type: "array",
      of: [{ type: "string" }],
      options: { list: [{ title: "Print", value: "print" }, { title: "Digital", value: "digital" }] },
    }),
    defineField({ name: "priceZmw", title: "Price (ZMW)", type: "number", validation: (r) => r.min(0) }),
    defineField({ name: "buyUrl", title: "Order link", type: "url", description: "Where to order until online checkout is added." }),
    defineField({ name: "featured", title: "Feature on the home page", type: "boolean", initialValue: false }),
    defineField({ name: "publishedAt", type: "date" }),
  ],
  preview: { select: { title: "title", subtitle: "edition", media: "cover" } },
});
