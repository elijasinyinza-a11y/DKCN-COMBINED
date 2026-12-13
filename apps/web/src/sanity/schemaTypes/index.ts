import { episode } from "./episode";
import { book, bookChapter } from "./book";
import { missionArea, missionStory } from "./missions";
import { article, page, siteSettings, testimony } from "./content";
import { dailyKey, dkseChapter, dkseVolume } from "./dkse";
import { wisdomQuote } from "./wisdom";
import { circleEvent, circleLesson, circleMeeting, circleOpportunity, circleSettings, circleTrack } from "./circle";
import { dataTable, tableCell, tableRow } from "./shared";

export const schemaTypes = [siteSettings, dailyKey, wisdomQuote, dkseVolume, dkseChapter, episode, book, bookChapter, missionArea, missionStory, article, testimony, page, circleSettings, circleTrack, circleLesson, circleMeeting, circleEvent, circleOpportunity, dataTable, tableRow, tableCell];
