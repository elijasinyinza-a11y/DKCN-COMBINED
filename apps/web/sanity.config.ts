"use client";

import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./src/sanity/schemaTypes";
import { structure } from "./src/sanity/structure";

export default defineConfig({
  name: "dkcn",
  title: "DKCN Studio",
  basePath: "/studio",
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "",
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production",
  schema: {
    types: schemaTypes,
    // Site settings is a single document: hide it from "create new".
    templates: (templates) => templates.filter((t) => t.schemaType !== "siteSettings"),
  },
  document: {
    actions: (actions, ctx) =>
      ctx.schemaType === "siteSettings" ? actions.filter((a) => !["delete", "duplicate", "unpublish"].includes(a.action ?? "")) : actions,
  },
  plugins: [structureTool({ structure })],
});
