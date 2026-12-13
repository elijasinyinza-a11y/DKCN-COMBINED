"use client";

import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./src/sanity/schemaTypes";
import { structure } from "./src/sanity/structure";
import { ImportTool } from "./src/sanity/tools/ImportTool";
import { KeysTool } from "./src/sanity/tools/KeysTool";
import { UploadManuscriptTool } from "./src/sanity/tools/UploadManuscriptTool";

export default defineConfig({
  name: "dkcn",
  title: "DKCN Studio",
  basePath: "/studio",
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "",
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production",
  schema: {
    types: schemaTypes,
    // Site settings is a single document: hide it from "create new".
    templates: (templates) => [
      ...templates.filter((t) => t.schemaType !== "siteSettings" && t.schemaType !== "circleSettings"),
      {
        id: "circleLesson-in-track",
        title: "Lesson in this track",
        schemaType: "circleLesson",
        parameters: [{ name: "trackId", type: "string" }],
        value: (params: { trackId: string }) => ({ track: { _type: "reference", _ref: params.trackId } }),
      },
      // New chapter created from inside a volume's list starts linked to it.
      {
        id: "dkseChapter-in-volume",
        title: "Chapter in this volume",
        schemaType: "dkseChapter",
        parameters: [{ name: "volumeId", type: "string" }],
        value: (params: { volumeId: string }) => ({ volume: { _type: "reference", _ref: params.volumeId } }),
      },
      {
        id: "bookChapter-in-book",
        title: "Chapter in this book",
        schemaType: "bookChapter",
        parameters: [{ name: "bookId", type: "string" }],
        value: (params: { bookId: string }) => ({ book: { _type: "reference", _ref: params.bookId } }),
      },
    ],
  },
  document: {
    actions: (actions, ctx) =>
      ctx.schemaType === "siteSettings" || ctx.schemaType === "circleSettings" ? actions.filter((a) => !["delete", "duplicate", "unpublish"].includes(a.action ?? "")) : actions,
  },
  plugins: [structureTool({ structure })],
  tools: (prev) => [
    ...prev,
    { name: "import", title: "Import books", component: ImportTool },
    { name: "upload-manuscript", title: "Upload manuscript", component: UploadManuscriptTool },
    { name: "daily-keys", title: "Daily keys", component: KeysTool },
  ],
});
