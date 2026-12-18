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
      description: "The photo behind the top of the home page (and shown in place of the video when there is none). Landscape works best. Leave empty to use the default worship photo.",
    },
    defineField({
      name: "homeVideo",
      title: "Home page video",
      type: "reference",
      to: [{ type: "episode" }],
      description: "The video beside the motto at the top of the home page. Choose any episode with a YouTube link. Leave empty to show the latest episode that has a video.",
    }),
    defineField({
      name: "givingAmounts",
      title: "Suggested giving amounts (ZMW)",
      type: "array",
      of: [{ type: "number", validation: (r) => r.required().integer().min(1) }],
      description: "Buttons on the Give and Partner pages, in kwacha. Givers can always type their own amount. Leave empty to use K50, K100, K200, K500.",
      validation: (r) => r.max(6),
    }),
    defineField({
      name: "socials",
      title: "Social links",
      type: "object",
      description: "Full web addresses starting with https://. Each one appears in the footer and on the Contact page once it's filled in; leave empty to hide it.",
      options: { collapsible: true, collapsed: false },
      fields: [
        { name: "youtube", title: "YouTube channel", type: "url" },
        { name: "facebook", title: "Facebook page", type: "url" },
        { name: "whatsappChannel", title: "WhatsApp channel", type: "url" },
        { name: "instagram", title: "Instagram", type: "url" },
        { name: "tiktok", title: "TikTok", type: "url" },
        { name: "x", title: "X (Twitter)", type: "url" },
        { name: "linkedin", title: "LinkedIn", type: "url" },
      ].map((f) => defineField({ ...f, validation: (r) => r.uri({ scheme: ["https"] }) })),
    }),
    defineField({
      name: "whatsappNumber",
      title: "WhatsApp number",
      type: "string",
      description:
        'For the "Chat on WhatsApp" buttons on the Contact page and book pages, in international format, e.g. +260 97 123 4567. Leave empty to hide the buttons.',
      validation: (r) =>
        r.custom((v) => {
          if (!v) return true;
          const digits = String(v).replace(/\D/g, "");
          return /^\+?[\d\s()-]+$/.test(String(v)) && digits.length >= 9 && digits.length <= 15
            ? true
            : "Use international format with the country code, e.g. +260 97 123 4567.";
        }),
    }),
    defineField({
      name: "subscriptionPrices",
      title: "Library subscription prices (ZMW)",
      type: "object",
      description:
        "One subscription opens every ebook in the library online. Each plan is paid in one go. Subscriptions stay closed (the site says \"coming soon\") until the monthly price is set. A longer plan left empty costs the monthly price × its months; set it lower to offer a saving. The 7-day pass is offered only when its price is set (suggested: about 35–40% of the monthly price).",
      options: { collapsible: true, collapsed: false },
      fields: [
        { name: "weekPass", title: "7-day pass" },
        { name: "monthly", title: "1 month" },
        { name: "threeMonths", title: "3 months" },
        { name: "sixMonths", title: "6 months" },
        { name: "twelveMonths", title: "12 months" },
      ].map((f) => defineField({ ...f, type: "number", validation: (r) => r.min(1).precision(2) })),
    }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});
