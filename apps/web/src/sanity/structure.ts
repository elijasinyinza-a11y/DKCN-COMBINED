import type { StructureResolver } from "sanity/structure";

/** Studio sidebar, grouped the way the website's menu is. */
export const structure: StructureResolver = (S) =>
  S.list()
    .title("DKCN")
    .items([
      S.listItem().title("Site settings").id("siteSettings").child(S.document().schemaType("siteSettings").documentId("siteSettings")),
      S.divider(),
      S.listItem()
        .title("Watch")
        .child(
          S.list()
            .title("Watch")
            .items([
              S.listItem()
                .title("Moments of Wisdom")
                .child(S.documentList().title("Moments of Wisdom").filter('_type == "episode" && programme == "moments-of-wisdom"').defaultOrdering([{ field: "date", direction: "desc" }])),
              S.listItem().title("All episodes").child(S.documentTypeList("episode").title("All episodes")),
            ]),
        ),
      S.documentTypeListItem("article").title("Articles"),
      S.documentTypeListItem("book").title("Bookstore"),
      S.listItem()
        .title("Missions")
        .child(
          S.list()
            .title("Missions")
            .items([S.documentTypeListItem("missionArea").title("Mission areas"), S.documentTypeListItem("missionStory").title("Mission stories")]),
        ),
      S.documentTypeListItem("testimony").title("Testimonies"),
      S.documentTypeListItem("page").title("Pages"),
    ]);
