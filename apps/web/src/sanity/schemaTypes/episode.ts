import { defineField, defineType } from "sanity";
import { imageWithAlt, richText, slugFrom } from "./shared";

export const episode = defineType({
  name: "episode",
  title: "Episode",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    slugFrom(),
    defineField({
      name: "programme",
      type: "string",
      initialValue: "moments-of-wisdom",
      options: {
        list: [
          { title: "Moments of Wisdom", value: "moments-of-wisdom" },
          { title: "Teaching (on demand)", value: "teaching" },
          { title: "DKCN News", value: "news" },
          { title: "Music (Divine Keys Media)", value: "music-videos" },
          { title: "Live Worship — services and recorded concerts (Divine Keys Media)", value: "worship" },
        ],
        layout: "radio",
      },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "artist",
      title: "Artist, worship group, worship centre or venue",
      type: "string",
      hidden: ({ document }) => !["music-videos", "worship"].includes(String(document?.programme)),
    }),
    defineField({ name: "date", title: "Broadcast date", type: "date", validation: (r) => r.required() }),
    defineField({ name: "videoUrl", title: "YouTube link", type: "url", description: "Paste the YouTube video link." }),
    defineField({ name: "summary", type: "text", rows: 3 }),
    imageWithAlt("thumbnail", "Thumbnail (optional — the YouTube thumbnail is used if empty)"),
    richText("body", "Notes"),
  ],
  orderings: [{ title: "Newest first", name: "dateDesc", by: [{ field: "date", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "date", media: "thumbnail" } },
});
