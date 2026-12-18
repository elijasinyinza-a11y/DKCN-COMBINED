import type { StructureResolver } from "sanity/structure";

/** Studio sidebar, grouped the way the website's menu is. */
export const structure: StructureResolver = (S) =>
  S.list()
    .title("DKCN")
    .items([
      S.listItem().title("Site settings").id("siteSettings").child(S.document().schemaType("siteSettings").documentId("siteSettings")),
      S.divider(),
      S.listItem()
        .title("DKSE")
        .id("dkse")
        .child(
          S.list()
            .title("Divine Keys for Spiritual Exploits")
            .items([
              S.listItem()
                .title("Daily keys")
                .child(S.documentTypeList("dailyKey").title("Daily keys").defaultOrdering([{ field: "date", direction: "desc" }])),
              S.listItem()
                .title("Wisdom quotes")
                .child(S.documentTypeList("wisdomQuote").title("Wisdom quotes").defaultOrdering([{ field: "number", direction: "asc" }])),
              S.listItem()
                .title("Volumes")
                .child(S.documentTypeList("dkseVolume").title("Volumes").defaultOrdering([{ field: "number", direction: "asc" }])),
              S.listItem()
                .title("Chapters by volume")
                .child(
                  S.documentTypeList("dkseVolume")
                    .title("Choose a volume")
                    .defaultOrdering([{ field: "number", direction: "asc" }])
                    .child((volumeId) =>
                      S.documentList()
                        .title("Chapters")
                        .schemaType("dkseChapter")
                        .filter('_type == "dkseChapter" && volume._ref == $volumeId')
                        .params({ volumeId })
                        .defaultOrdering([{ field: "number", direction: "asc" }])
                        .initialValueTemplates([S.initialValueTemplateItem("dkseChapter-in-volume", { volumeId })]),
                    ),
                ),
            ]),
        ),
      S.listItem()
        .title("Watch")
        .id("watch")
        .child(
          S.list()
            .title("Watch")
            .items([
              S.listItem()
                .title("Moments of Wisdom")
                .child(S.documentList().title("Moments of Wisdom").filter('_type == "episode" && programme == "moments-of-wisdom"').defaultOrdering([{ field: "date", direction: "desc" }])),
              S.listItem()
                .title("DKCN News videos")
                .child(S.documentList().title("DKCN News videos").filter('_type == "episode" && programme == "news"').defaultOrdering([{ field: "date", direction: "desc" }])),
              S.documentTypeListItem("newsStory").title("DKCN News stories"),
              S.listItem().title("All episodes").child(S.documentTypeList("episode").title("All episodes")),
            ]),
        ),
      S.documentTypeListItem("article").title("Articles"),
      S.documentTypeListItem("book").title("Bookstore"),
      S.documentTypeListItem("bookBundle").title("Book bundles"),
      S.listItem()
        .title("Book chapters (other books)")
        .id("bookChapters")
        .child(
          S.documentList()
            .title("Choose a book")
            .schemaType("book")
            // DKSE volumes' books keep their chapters under DKSE.
            .filter('_type == "book" && count(*[_type == "dkseVolume" && book._ref == ^._id]) == 0')
            .defaultOrdering([{ field: "title", direction: "asc" }])
            .child((bookId) =>
              S.documentList()
                .title("Chapters")
                .schemaType("bookChapter")
                .filter('_type == "bookChapter" && book._ref == $bookId')
                .params({ bookId })
                .defaultOrdering([{ field: "number", direction: "asc" }])
                .initialValueTemplates([S.initialValueTemplateItem("bookChapter-in-book", { bookId })]),
            ),
        ),
      S.listItem()
        .title("Missions")
        .id("missions")
        .child(
          S.list()
            .title("Missions")
            .items([S.documentTypeListItem("missionArea").title("Mission areas"), S.documentTypeListItem("missionStory").title("Mission stories")]),
        ),
      S.listItem()
        .title("City Builders' Circle")
        .id("circle")
        .child(
          S.list()
            .title("City Builders' Circle")
            .items([
              S.listItem().title("Settings (prices, benefits, page, WhatsApp)").id("circleSettings").child(S.document().schemaType("circleSettings").documentId("circleSettings")),
              S.listItem()
                .title("Training tracks")
                .id("circleTracks")
                .child(S.documentTypeList("circleTrack").title("Training tracks").defaultOrdering([{ field: "order", direction: "asc" }])),
              S.listItem()
                .title("Lessons by track")
                .id("circleLessons")
                .child(
                  S.documentTypeList("circleTrack")
                    .title("Choose a track")
                    .defaultOrdering([{ field: "order", direction: "asc" }])
                    .child((trackId) =>
                      S.documentList()
                        .title("Lessons")
                        .schemaType("circleLesson")
                        .filter('_type == "circleLesson" && track._ref == $trackId')
                        .params({ trackId })
                        .defaultOrdering([{ field: "order", direction: "asc" }])
                        .initialValueTemplates([S.initialValueTemplateItem("circleLesson-in-track", { trackId })]),
                    ),
                ),
              S.listItem()
                .title("Meetings")
                .id("circleMeetings")
                .child(S.documentTypeList("circleMeeting").title("Meetings").defaultOrdering([{ field: "startsAt", direction: "desc" }])),
              S.listItem()
                .title("Conferences and seminars")
                .id("circleEvents")
                .child(S.documentTypeList("circleEvent").title("Conferences and seminars").defaultOrdering([{ field: "startsAt", direction: "desc" }])),
              S.listItem()
                .title("Business opportunities (Premium)")
                .id("circleOpportunities")
                .child(S.documentTypeList("circleOpportunity").title("Business opportunities").defaultOrdering([{ field: "postedOn", direction: "desc" }])),
            ]),
        ),
      S.documentTypeListItem("testimony").title("Testimonies"),
      S.documentTypeListItem("page").title("Pages"),
    ]);
