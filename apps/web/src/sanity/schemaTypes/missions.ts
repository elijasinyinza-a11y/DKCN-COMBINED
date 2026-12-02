import { defineField, defineType } from "sanity";
import { imageWithAlt, richText, slugFrom } from "./shared";

export const missionArea = defineType({
  name: "missionArea",
  title: "Mission area",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    slugFrom(),
    defineField({ name: "summary", type: "text", rows: 2, validation: (r) => r.required() }),
    imageWithAlt(),
    richText(),
    defineField({ name: "order", title: "Display order", type: "number", initialValue: 10 }),
  ],
  orderings: [{ title: "Display order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "summary", media: "image" } },
});

export const missionStory = defineType({
  name: "missionStory",
  title: "Mission story",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    slugFrom(),
    defineField({ name: "area", title: "Mission area", type: "reference", to: [{ type: "missionArea" }], validation: (r) => r.required() }),
    defineField({ name: "date", type: "date", validation: (r) => r.required() }),
    defineField({ name: "excerpt", type: "text", rows: 3 }),
    imageWithAlt(),
    richText(),
  ],
  preview: { select: { title: "title", subtitle: "area.title", media: "image" } },
});
