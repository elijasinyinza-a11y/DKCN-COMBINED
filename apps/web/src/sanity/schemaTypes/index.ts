import { episode } from "./episode";
import { book } from "./book";
import { missionArea, missionStory } from "./missions";
import { article, page, siteSettings, testimony } from "./content";
import { dailyKey, dkseChapter, dkseVolume } from "./dkse";

export const schemaTypes = [siteSettings, dailyKey, dkseVolume, dkseChapter, episode, book, missionArea, missionStory, article, testimony, page];
