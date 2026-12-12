import type { ImportBookChapters } from "./types";
import * as moneyAtTheGate from "./money-at-the-gate";
import * as digitalAssets from "./digital-assets";
import * as businessBeyondTheStrategicPlan from "./business-beyond-the-strategic-plan";
import * as termitesInTheGuestroom from "./termites-in-the-guestroom";
import * as powerOfTheWilderness from "./power-of-the-wilderness";
import * as realisingTheAfricanEconomicDream from "./realising-the-african-economic-dream";
import * as tenSuccessLessons from "./ten-success-lessons";
import * as growUpGoUp from "./grow-up-go-up";
import * as lifeBeyondJob from "./life-beyond-job";
import * as secretPlace from "./secret-place";
import * as kingdomPrinciplesWealthCreation from "./kingdom-principles-wealth-creation";
import * as truthUntold from "./truth-untold";

/**
 * Books whose chapters are ready to import, one entry per converted manuscript.
 * DKSE volumes: { volume: <n>, … }. Other books: { book: "<bookstore slug>", … }.
 */
export const bookChapters: ImportBookChapters[] = [
  { volume: moneyAtTheGate.volume, title: "Money at the Gate", chapters: moneyAtTheGate.chapters },
  { volume: digitalAssets.volume, title: "Digital Assets and the Kingdom Wealth Transfer", chapters: digitalAssets.chapters },
  { volume: powerOfTheWilderness.volume, title: "The Power of the Wilderness", chapters: powerOfTheWilderness.chapters },
  { book: businessBeyondTheStrategicPlan.book, title: "Business Beyond the Strategic Plan", chapters: businessBeyondTheStrategicPlan.chapters },
  { book: termitesInTheGuestroom.book, title: "Termites in the Guestroom", chapters: termitesInTheGuestroom.chapters },
  { book: realisingTheAfricanEconomicDream.book, title: "Realising the African Economic Dream", chapters: realisingTheAfricanEconomicDream.chapters },
  { book: tenSuccessLessons.book, title: "10 Success Lessons Zambian Youths Must Learn from the Chinese", chapters: tenSuccessLessons.chapters },
  { book: growUpGoUp.book, title: "Grow Up to Go Up", chapters: growUpGoUp.chapters },
  { book: lifeBeyondJob.book, title: "Life Beyond the Job", chapters: lifeBeyondJob.chapters },
  { book: secretPlace.book, title: "The Secret Place of God", chapters: secretPlace.chapters },
  { book: kingdomPrinciplesWealthCreation.book, title: "Kingdom Principles of Wealth Creation", chapters: kingdomPrinciplesWealthCreation.chapters },
  { book: truthUntold.book, title: "Truth Untold", chapters: truthUntold.chapters },
];
