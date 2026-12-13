import { defineArrayMember, defineField, defineType } from "sanity";
import { richText } from "./shared";

/**
 * Premium opportunity areas and their activities (owner, 13 Dec 2026). Keep in
 * sync with OPPORTUNITY_AREAS in packages/content/src/circle.ts (schema files
 * don't import from @dkcn/content).
 */
const OPPORTUNITY_AREAS = [
  { kind: "investment", title: "Investment", activities: [["pitch", "Investor pitch session"], ["coInvestment", "Co-investment or joint venture"], ["seekingInvestors", "Business seeking investors"]] },
  {
    kind: "financing",
    title: "Financing",
    activities: [["introduction", "Introduction to a bank, microfinance or grant funder"], ["applicationHelp", "Help with a loan or grant application"], ["fundingCall", "Funding or grant call"]],
  },
  { kind: "tenders", title: "Tenders and contracts", activities: [["tender", "Tender or procurement notice"], ["supplyContract", "Supply contract"], ["subcontracting", "Subcontracting among members"]] },
  { kind: "partnerships", title: "Partnerships and mentoring", activities: [["partnerMatch", "Supplier or partner match"], ["marketLinkage", "Market linkage"], ["mentoring", "Business clinic or mentorship"]] },
] as const;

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
      title: "Yearly membership prices (ZMW)",
      type: "object",
      description:
        "Three categories, paid yearly (owner, 13 Dec 2026: Associate K300, General K1,000, Premium K2,500). A category with no price can't be paid for yet. Members can move up during the year by paying the difference. Paying stays closed (\"opens soon\") until online payment is connected.",
      options: { collapsible: true, collapsed: false },
      fields: [
        { name: "associate", title: "Associate membership, per year" },
        { name: "general", title: "General membership, per year" },
        { name: "premium", title: "Premium membership, per year" },
      ].map((f) => defineField({ ...f, type: "number", validation: (r) => r.min(1).precision(2) })),
    }),
    defineField({
      name: "associateBooks",
      title: "Library books for Associate members",
      type: "array",
      description:
        "Associate membership includes limited access to the library: these books open in full online for Associates. Other books stay at the free introduction and chapter 1. General and Premium members have the whole library.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "book" }] })],
      validation: (r) => r.unique(),
    }),
    defineField({
      name: "associateExtras",
      title: "More Associate benefits",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      description: "Optional extra lines for the Associate list. The page already lists the selected library books, the monthly online meeting, recorded training and downloadable materials, the directory and the WhatsApp community.",
    }),
    defineField({
      name: "generalExtras",
      title: "More General benefits",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      description: "Optional extra lines for the General list on the page (Premium members get these too). The page already lists the library, learning materials and training, conference and seminar discounts, the monthly meeting, the directory and the WhatsApp community.",
    }),
    defineField({
      name: "premiumExtras",
      title: "More Premium benefits",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      description: "Optional extra lines for the Premium list. The page already lists the four opportunity areas: investment, financing, tenders and contracts, partnerships and mentoring.",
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
      name: "files",
      title: "Learning materials",
      type: "array",
      description: "Handouts, templates or slides members can download (PDF, Word, Excel, PowerPoint).",
      of: [
        defineArrayMember({
          type: "object",
          name: "material",
          fields: [
            defineField({ name: "title", type: "string", validation: (r) => r.required().max(120) }),
            defineField({ name: "file", type: "file", options: { accept: ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx" }, validation: (r) => r.required() }),
          ],
          preview: { select: { title: "title" } },
        }),
      ],
    }),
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

export const circleEvent = defineType({
  name: "circleEvent",
  title: "Conference or seminar",
  type: "document",
  description: "Shown in the members' area with the members' discount.",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required().max(140) }),
    defineField({
      name: "kind",
      title: "Type",
      type: "string",
      options: { list: [{ title: "Conference", value: "conference" }, { title: "Seminar", value: "seminar" }, { title: "Workshop", value: "workshop" }, { title: "Other event", value: "other" }], layout: "radio" },
      initialValue: "conference",
      validation: (r) => r.required(),
    }),
    defineField({ name: "startsAt", title: "Starts", type: "datetime", validation: (r) => r.required() }),
    defineField({ name: "endsAt", title: "Ends", type: "datetime" }),
    defineField({ name: "place", title: "Where", type: "string", description: "Venue and town, or \"Online\"." }),
    defineField({ name: "summary", type: "text", rows: 3 }),
    defineField({ name: "infoUrl", title: "Details or registration link", type: "url", validation: (r) => r.uri({ scheme: ["https"] }) }),
    defineField({ name: "generalDiscount", title: "Discount for General members", type: "string", description: "e.g. 20% off, or K200 off. Associate members have no conference discount (they see that General and Premium members get one)." }),
    defineField({ name: "premiumDiscount", title: "Discount for Premium members", type: "string", description: "Leave empty if the same as General." }),
    defineField({ name: "howToClaim", title: "How members claim the discount", type: "text", rows: 2, description: "e.g. \"Give your DKCN email when you register\"." }),
  ],
  orderings: [{ title: "Date", name: "date", by: [{ field: "startsAt", direction: "asc" }] }],
  preview: {
    select: { title: "title", startsAt: "startsAt", kind: "kind" },
    prepare: ({ title, startsAt, kind }) => ({
      title,
      subtitle: [kind, startsAt ? new Date(startsAt).toLocaleDateString("en-GB", { dateStyle: "medium", timeZone: "Africa/Lusaka" }) : null].filter(Boolean).join(" · "),
    }),
  },
});

export const circleOpportunity = defineType({
  name: "circleOpportunity",
  title: "Business opportunity (Premium)",
  type: "document",
  description: "Shown to Premium members only, under four headings: Investment, Financing, Tenders and contracts, Partnerships and mentoring.",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required().max(140) }),
    defineField({
      name: "kind",
      title: "Area",
      type: "string",
      description: "The heading it appears under in the members' area.",
      options: { list: OPPORTUNITY_AREAS.map((a) => ({ title: a.title, value: a.kind })), layout: "radio" },
      validation: (r) =>
        r.required().custom((v) => (v === "business" ? "\"Business opportunity\" has been split into four areas: choose one (other business items usually fit Partnerships and mentoring)." : true)),
    }),
    defineField({
      name: "activity",
      title: "Activity",
      type: "string",
      description: "What kind of item this is. Choose one that belongs to the area above.",
      options: { list: OPPORTUNITY_AREAS.flatMap((a) => a.activities.map(([value, title]) => ({ title: `${a.title} — ${title}`, value }))) },
      validation: (r) =>
        r.required().custom((v, ctx) => {
          const kind = (ctx.document as { kind?: string } | undefined)?.kind;
          const area = OPPORTUNITY_AREAS.find((a) => a.kind === kind);
          if (!v || !area) return true;
          return area.activities.some(([value]) => value === v) ? true : `Choose an activity under ${area.title}.`;
        }),
    }),
    defineField({ name: "summary", type: "text", rows: 3, validation: (r) => r.required().max(400) }),
    richText("body", "Details"),
    defineField({ name: "howToRespond", title: "How to respond", type: "text", rows: 2, description: "e.g. who to contact and what to send." }),
    defineField({ name: "link", title: "Link (optional)", type: "url", validation: (r) => r.uri({ scheme: ["https"] }) }),
    defineField({ name: "postedOn", title: "Posted", type: "date", initialValue: () => new Date().toISOString().slice(0, 10), validation: (r) => r.required() }),
    defineField({ name: "closesOn", title: "Closes", type: "date", description: "Leave empty if open-ended. Hidden from members after this date." }),
    defineField({ name: "show", title: "Show to Premium members", type: "boolean", initialValue: true }),
  ],
  orderings: [{ title: "Newest first", name: "posted", by: [{ field: "postedOn", direction: "desc" }] }],
  preview: {
    select: { title: "title", kind: "kind", activity: "activity", closesOn: "closesOn", show: "show" },
    prepare: ({ title, kind, activity, closesOn, show }) => {
      const area = OPPORTUNITY_AREAS.find((a) => a.kind === kind);
      const act = area?.activities.find(([v]) => v === activity)?.[1];
      return { title, subtitle: [area?.title ?? kind, act, closesOn ? `closes ${closesOn}` : null, show === false ? "Hidden" : null].filter(Boolean).join(" · ") };
    },
  },
});
