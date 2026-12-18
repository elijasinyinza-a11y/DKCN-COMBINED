import { episode } from "./episode";
import { book, bookBundle, bookChapter } from "./book";
import { missionArea, missionStory } from "./missions";
import { article, page, siteSettings, testimony } from "./content";
import { dailyKey, dkseChapter, dkseVolume } from "./dkse";
import { wisdomQuote } from "./wisdom";
import { newsStory } from "./news";
import { circleEvent, circleLesson, circleMeeting, circleOpportunity, circleSettings, circleTrack } from "./circle";
import { dataTable, tableCell, tableRow } from "./shared";

export const schemaTypes = [siteSettings, dailyKey, wisdomQuote, dkseVolume, dkseChapter, episode, newsStory, book, bookBundle, bookChapter, missionArea, missionStory, article, testimony, page, circleSettings, circleTrack, circleLesson, circleMeeting, circleEvent, circleOpportunity, dataTable, tableRow, tableCell];
