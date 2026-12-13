import { defineArrayMember, defineField, defineType } from "sanity";
import { richText } from "./shared";

/**
 * City Builders' Circle (owner, 13 Dec 2026): a paid membership that trains
 * entrepreneurs and strengthens networking. Applications, approvals and
 * payments live in Supabase; the page copy, prices, training and meetings
 * live here.
 *
 * Note: the Sanity dataset is readable without a login, like the library's
 * chapters. Members-only items (lesson videos, meeting links, the WhatsApp
 * community link) are shown on the site only to members, but use unlisted
 * YouTube videos and a community that asks admins to approve new members.
 */
export const circleSettings = defineType({
  name: "circleSettings",
  title: "City Builders' Circle settings",
  type: "document",
  fields: [
    defineField({
      name: "prices",
      title: "Membership prices (ZMW)",
      type: "object",
      description:
        "Membership includes the library subscription for as long as it runs. Joining stays closed (the site says \"coming soon\") until at least one price is set and online payment is connected. Set one or both.",
      options: { collapsible: true, collapsed: false },
      fields: [
        { name: "monthly", title: "1 month" },
        { name: "yearly", title: "12 months" },
      ].map((f) => defineField({ ...f, type: "number", validation: (r) => r.min(1).precision(2) })),
    }),
    defineField({
      name: "intro",
      title: "Page introduction",
      type: "text",
      rows: 3,
      description: "Shown at the top of /city-builders. Leave empty to use the standard wording (training for entrepreneurs and networking).",
    }),
    defineField({
      name: "whoFor",
      title: "Who it is for",
      type: "text",
      rows: 3,
      description: "Leave empty to use the standard wording.",
    }),
    { ...richText("about", "More about the Circle"), description: "Optional longer text on the page." },
    defineField({
      name: "setReading",
      title: "Set reading",
      type: "array",
      description: "Books members are encouraged to read. Membership includes the library, so books with chapters online open for them.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "book" }] })],
      validation: (r) => r.unique(),
    }),
    defineField({
      name: "whatsappCommunity",
      title: "Members' WhatsApp community link",
      type: "url",
      description:
        "Shown in the members' area only, e.g. https://chat.whatsapp.com/… Set the community so that admins approve new members, since anyone given the link could ask to join.",
      validation: (r) => r.uri({ scheme: ["https"] }),
    }),
  ],
  preview: { prepare: () => ({ title: "City Builders' Circle settings" }) },
});

export const circleTrack = defineType({
  name: "circleTrack",
  title: "Training track",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", description: "e.g. Starting a business", validation: (r) => r.required().max(80) }),
    defineField({ name: "order", title: "Order", type: "number", description: "Tracks are shown from lowest to highest.", validation: (r) => r.required().integer().min(0) }),
    defineField({ name: "summary", type: "text", rows: 2 }),
  ],
  orderings: [{ title: "Order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "title", order: "order" }, prepare: ({ title, order }) => ({ title, subtitle: order != null ? `Track ${order}` : undefined }) },
});

export const circleLesson = defineType({
  name: "circleLesson",
  title: "Training lesson",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required().max(120) }),
    defineField({ name: "track", type: "reference", to: [{ type: "circleTrack" }], validation: (r) => r.required() }),
    defineField({ name: "order", title: "Order in the track", type: "number", validation: (r) => r.required().integer().min(0) }),
    defineField({
      name: "videoUrl",
      title: "YouTube link",
      type: "url",
      description: "Use an unlisted YouTube video so it is seen only through the members' area.",
      validation: (r) => r.uri({ scheme: ["https"] }),
    }),
    defineField({ name: "duration", title: "Length", type: "string", description: "e.g. 12 min" }),
    defineField({ name: "summary", type: "text", rows: 3 }),
    defineField({ name: "reading", title: "Related book", type: "reference", to: [{ type: "book" }], description: "Optional: a book to read with this lesson." }),
    richText("notes", "Lesson notes"),
    defineField({
      name: "ready",
      title: "Show to members",
      type: "boolean",
      initialValue: true,
      description: "Untick to keep a lesson hidden while it's being prepared.",
    }),
  ],
  orderings: [{ title: "Track, then order", name: "trackOrder", by: [{ field: "track.order", direction: "asc" }, { field: "order", direction: "asc" }] }],
  preview: {
    select: { title: "title", track: "track.title", order: "order", ready: "ready" },
    prepare: ({ title, track, order, ready }) => ({ title, subtitle: [track, order != null ? `#${order}` : null, ready === false ? "Hidden" : null].filter(Boolean).join(" · ") }),
  },
});

export const circleMeeting = defineType({
  name: "circleMeeting",
  title: "Members' meeting",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required().max(120) }),
    defineField({ name: "startsAt", title: "Date and time", type: "datetime", validation: (r) => r.required() }),
    defineField({
      name: "joinUrl",
      title: "Link to join (Zoom or YouTube)",
      type: "url",
      description: "Shown to members before and during the meeting.",
      validation: (r) => r.uri({ scheme: ["https"] }),
    }),
    defineField({
      name: "recordingUrl",
      title: "Recording (YouTube link)",
      type: "url",
      description: "Add after the meeting. Use an unlisted video.",
      validation: (r) => r.uri({ scheme: ["https"] }),
    }),
    defineField({ name: "summary", type: "text", rows: 3 }),
  ],
  orderings: [{ title: "Date, newest first", name: "dateDesc", by: [{ field: "startsAt", direction: "desc" }] }],
  preview: {
    select: { title: "title", startsAt: "startsAt", rec: "recordingUrl" },
    prepare: ({ title, startsAt, rec }) => ({
      title,
      subtitle: [startsAt ? new Date(startsAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lusaka" }) : null, rec ? "Recorded" : null]
        .filter(Boolean)
        .join(" · "),
    }),
  },
});
