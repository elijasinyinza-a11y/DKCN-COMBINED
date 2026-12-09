import { defineField, defineType } from "sanity";
import { imageWithAlt, richText, slugFrom } from "./shared";

export const article = defineType({
  name: "article",
  title: "Article",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    slugFrom(),
    defineField({ name: "date", type: "date", validation: (r) => r.required() }),
    defineField({ name: "excerpt", type: "text", rows: 3 }),
    imageWithAlt(),
    richText(),
  ],
  preview: { select: { title: "title", subtitle: "date", media: "image" } },
});

export const testimony = defineType({
  name: "testimony",
  title: "Testimony",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "location", type: "string" }),
    defineField({ name: "text", type: "text", rows: 6, validation: (r) => r.required() }),
    defineField({ name: "date", type: "date" }),
    defineField({
      name: "approved",
      title: "Approved for the website",
      type: "boolean",
      initialValue: false,
      description: "Only approved testimonies are shown.",
    }),
    defineField({
      name: "submittedEmail",
      title: "Submitted by (email)",
      type: "string",
      readOnly: true,
      description: "Filled in when someone shares a testimony on the website. Never shown on the site.",
    }),
  ],
  preview: { select: { title: "name", subtitle: "location" } },
});

/** Simple pages: Statement of Faith, Where Your Gift Goes, Publish With Us, Privacy, Terms. */
export const page = defineType({
  name: "page",
  title: "Page",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      title: "Web address",
      type: "slug",
      description:
        "Use one of: statement-of-faith, where-your-gift-goes, publish-with-us, privacy, terms.",
      validation: (r) => r.required(),
    }),
    defineField({ name: "intro", type: "text", rows: 2 }),
    richText(),
  ],
});

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  fields: [
    defineField({
      name: "nextBroadcast",
      title: "Next broadcast",
      type: "string",
      description: 'Shown in the home page badge, e.g. "Sundays at 18:00 CAT".',
    }),
    defineField({ name: "liveStreamUrl", title: "Live stream link", type: "url" }),
    {
      ...imageWithAlt("heroImage", "Home page hero image"),
      description: "The large photo at the top of the home page. Landscape works best. Leave empty to use the default worship photo.",
    },
    defineField({
      name: "givingAmounts",
      title: "Suggested giving amounts (ZMW)",
      type: "array",
      of: [{ type: "number", validation: (r) => r.required().integer().min(1) }],
      description: "Buttons on the Give and Partner pages, in kwacha. Givers can always type their own amount. Leave empty to use K50, K100, K200, K500.",
      validation: (r) => r.max(6),
    }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});
