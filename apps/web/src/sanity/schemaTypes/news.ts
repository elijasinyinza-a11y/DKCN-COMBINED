import { defineArrayMember, defineField, defineType } from "sanity";
import { imageWithAlt, richText, slugFrom } from "./shared";

/** A written DKCN News story, shown on /watch/news. */
export const newsStory = defineType({
  name: "newsStory",
  title: "DKCN News story",
  type: "document",
  fields: [
    defineField({ name: "title", title: "Headline", type: "string", validation: (r) => r.required().max(120) }),
    slugFrom(),
    defineField({ name: "date", type: "date", validation: (r) => r.required() }),
    defineField({
      name: "section",
      type: "string",
      options: {
        list: [
          { title: "Zambia", value: "zambia" },
          { title: "Africa", value: "africa" },
          { title: "World", value: "world" },
          { title: "Business and tech", value: "business" },
          { title: "Church", value: "church" },
          { title: "Community", value: "community" },
        ],
        layout: "radio",
      },
      validation: (r) => r.required(),
    }),
    defineField({ name: "place", title: "Place (dateline)", type: "string", description: "Where the story happened, e.g. Nchelenge." }),
    defineField({ name: "byline", type: "string", initialValue: "DKCN News Desk" }),
    defineField({
      name: "summary",
      type: "text",
      rows: 3,
      description: "One or two sentences: the news itself. Shown in lists and shared links.",
      validation: (r) => r.required().max(300),
    }),
    imageWithAlt(),
    defineField({
      name: "videoUrl",
      title: "Video (YouTube link)",
      type: "url",
      description: "If DKCN filmed this story, paste its YouTube link. The video plays in place of the picture, and the story is listed under Videos.",
    }),
    defineField({
      name: "videoCredit",
      title: "Video credit",
      type: "string",
      description: "Only when the video is not DKCN's own: who made it and where, e.g. Bloomberg Television on YouTube.",
      hidden: ({ document }) => !document?.videoUrl,
    }),
    richText(),
    defineField({
      name: "sources",
      type: "array",
      description: "Every story names where its facts came from. Two independent sources, or one primary document.",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "name", type: "string", validation: (r) => r.required() }),
            defineField({ name: "url", title: "Link", type: "url" }),
            defineField({ name: "date", type: "date" }),
          ],
          preview: { select: { title: "name", subtitle: "url" } },
        }),
      ],
      validation: (r) => r.required().min(1),
    }),
    defineField({
      name: "kind",
      type: "string",
      initialValue: "news",
      options: {
        list: [
          { title: "News", value: "news" },
          { title: "Kingdom Perspective (opinion)", value: "perspective" },
        ],
        layout: "radio",
      },
    }),
    defineField({
      name: "correction",
      type: "text",
      rows: 2,
      description: "If the story is corrected, say what changed and when. Shown at the foot of the story.",
    }),
  ],
  orderings: [{ title: "Newest first", name: "dateDesc", by: [{ field: "date", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "date", media: "image" } },
});
