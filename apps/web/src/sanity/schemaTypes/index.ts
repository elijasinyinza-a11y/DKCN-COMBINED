import { episode } from "./episode";
import { book, bookChapter } from "./book";
import { missionArea, missionStory } from "./missions";
import { article, page, siteSettings, testimony } from "./content";
import { dailyKey, dkseChapter, dkseVolume } from "./dkse";
import { wisdomQuote } from "./wisdom";

export const schemaTypes = [siteSettings, dailyKey, wisdomQuote, dkseVolume, dkseChapter, episode, book, bookChapter, missionArea, missionStory, article, testimony, page];
