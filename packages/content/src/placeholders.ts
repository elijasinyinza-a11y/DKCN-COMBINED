/**
 * Shown until Sanity is connected (no NEXT_PUBLIC_SANITY_PROJECT_ID),
 * so the site always builds and previews. Text in [brackets] is placeholder.
 */
import type { Book, Episode, MissionArea } from "./types";

export const placeholderEpisodes: Episode[] = [
  { _id: "p-ep-1", slug: "latest", title: "[Episode title]", date: "[Date]", programme: "moments-of-wisdom" },
  { _id: "p-ep-2", slug: "previous-1", title: "[Previous episode title]", date: "[Date]", programme: "moments-of-wisdom" },
  { _id: "p-ep-3", slug: "previous-2", title: "[Previous episode title]", date: "[Date]", programme: "moments-of-wisdom" },
  { _id: "p-ep-4", slug: "previous-3", title: "[Previous episode title]", date: "[Date]", programme: "moments-of-wisdom" },
];

export const placeholderBooks: Book[] = [
  {
    _id: "p-book-1",
    slug: "divine-keys-for-spiritual-exploits",
    title: "Divine Keys for Spiritual Exploits",
    edition: "[Edition]",
    description: "The prophetic handbook, published twice a year in print and digital.",
    formats: ["print", "digital"],
    featured: true,
  },
];

/** Mission areas from the DKCN Concept Document (Global Missions). */
export const placeholderMissionAreas: MissionArea[] = [
  { _id: "p-ma-1", slug: "evangelism", title: "Global Evangelism", summary: "Crusades that carry the message of the Kingdom." },
  { _id: "p-ma-2", slug: "outreach", title: "Community Outreach", summary: "Programmes that serve communities where they are." },
  { _id: "p-ma-3", slug: "humanitarian", title: "Humanitarian Work", summary: "Food security, clean water, sanitation and medical access." },
  { _id: "p-ma-4", slug: "scholarships", title: "Scholarships", summary: "Support for university students." },
  { _id: "p-ma-5", slug: "kingdom-financing", title: "Kingdom Financing", summary: "Promoting Kingdom financing in the church." },
];
