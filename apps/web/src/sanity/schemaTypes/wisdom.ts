import { defineField, defineType } from "sanity";
import { richText } from "./shared";

/**
 * One quote from the wisdom quotes book. Daily keys point to a quote, so a
 * correction made here shows on every day that uses it.
 */
export const wisdomQuote = defineType({
  name: "wisdomQuote",
  title: "Wisdom quote",
  type: "document",
  fields: [
    defineField({
      name: "number",
      title: "Quote number",
      type: "number",
      description: "The number in the book.",
      validation: (r) =>
        r
          .required()
          .integer()
          .min(1)
          .custom(async (value, ctx) => {
            if (value == null) return true;
            const id = (ctx.document?._id ?? "").replace(/^drafts\./, "");
            const client = ctx.getClient({ apiVersion: "2025-10-01" });
            const clash = await client.fetch<number>(`count(*[_type == "wisdomQuote" && number == $n && !(_id in [$id, $draft])])`, {
              n: value,
              id,
              draft: `drafts.${id}`,
            });
            return clash > 0 ? "Another quote already has this number." : true;
          }),
    }),
    defineField({
      name: "quote",
      title: "The quote",
      type: "text",
      rows: 3,
      description: "Shown as the key on the home page and the key's page.",
      validation: (r) => r.required().max(320),
    }),
    richText("interpretation", "Interpretation"),
    defineField({ name: "scripture", title: "Scripture reference", type: "string", description: "Optional, e.g. Proverbs 4:7" }),
    defineField({ name: "category", type: "string", description: "Which of the book's four categories it belongs to." }),
    defineField({ name: "book", title: "From the book", type: "reference", to: [{ type: "book" }] }),
    defineField({
      name: "ready",
      title: "Ready to use as a daily key",
      type: "boolean",
      initialValue: true,
      description: "Turn off to keep this quote out of the schedule, for example while its interpretation is unfinished.",
    }),
  ],
  orderings: [{ title: "Quote number", name: "number", by: [{ field: "number", direction: "asc" }] }],
  preview: {
    select: { number: "number", quote: "quote", ready: "ready" },
    prepare: ({ number, quote, ready }) => ({
      title: `${number ?? "?"}. ${quote ?? ""}`,
      subtitle: ready === false ? "Not ready — kept out of the schedule" : undefined,
    }),
  },
});
