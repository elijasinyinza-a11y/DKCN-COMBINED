import { defineArrayMember, defineField, defineType } from "sanity";

/** One cell of a table in rich text. Lines are separated by line breaks. */
export const tableCell = defineType({
  name: "tableCell",
  title: "Cell",
  type: "object",
  fields: [
    defineField({ name: "text", type: "text", rows: 3, description: "Put each line or list item on its own line." }),
    defineField({ name: "bullets", title: "Show the lines as a bulleted list", type: "boolean", initialValue: false }),
    defineField({ name: "header", title: "Heading cell", type: "boolean", initialValue: false, description: "Column headings in the first row, or a row heading in the first column." }),
    defineField({ name: "rowSpan", title: "Rows spanned", type: "number", validation: (r) => r.integer().min(1) }),
    defineField({ name: "colSpan", title: "Columns spanned", type: "number", validation: (r) => r.integer().min(1) }),
  ],
  preview: { select: { title: "text" } },
});

export const tableRow = defineType({
  name: "tableRow",
  title: "Row",
  type: "object",
  fields: [defineField({ name: "cells", type: "array", of: [defineArrayMember({ type: "tableCell" })] })],
  preview: { select: { cells: "cells" }, prepare: ({ cells }) => ({ title: (cells ?? []).map((c: { text?: string }) => (c.text ?? "").split("\n")[0]).join(" | ") }) },
});

/** A table in rich text (book chapters). Shown as a real, scrollable table with its caption. */
export const dataTable = defineType({
  name: "dataTable",
  title: "Table",
  type: "object",
  fields: [
    defineField({ name: "caption", type: "string", description: "e.g. Table 1: Predominant attributes for the three leadership orientations" }),
    defineField({ name: "rows", type: "array", of: [defineArrayMember({ type: "tableRow" })] }),
  ],
  preview: { select: { title: "caption", rows: "rows" }, prepare: ({ title, rows }) => ({ title: title ?? "Table", subtitle: `${(rows ?? []).length} rows` }) },
});

/** Rich text with headings, lists, links, figures and tables. */
export const richText = (name = "body", title = "Body") =>
  defineField({
    name,
    title,
    type: "array",
    of: [
      defineArrayMember({
        type: "block",
        styles: [
          { title: "Normal", value: "normal" },
          { title: "Heading", value: "h2" },
          { title: "Subheading", value: "h3" },
          { title: "Quote", value: "blockquote" },
        ],
        marks: {
          decorators: [
            { title: "Strong", value: "strong" },
            { title: "Emphasis", value: "em" },
            { title: "Underline", value: "underline" },
            { title: "Strike", value: "strike-through" },
            { title: "Code", value: "code" },
            { title: "Superscript (note number)", value: "sup" },
          ],
          annotations: [
            {
              name: "link",
              type: "object",
              title: "Link",
              fields: [{ name: "href", type: "url", title: "URL", validation: (r) => r.uri({ allowRelative: true, scheme: ["http", "https", "mailto", "tel"] }) }],
            },
          ],
        },
      }),
      defineArrayMember({
        type: "image",
        title: "Image or figure",
        options: { hotspot: true },
        fields: [
          { name: "alt", type: "string", title: "Alternative text", description: "Describe what the image shows for readers who can't see it." },
          { name: "caption", type: "string", title: "Caption", description: "Optional, e.g. Fig. 1: The 5 Pillars of Organisational Transformation" },
        ],
      }),
      defineArrayMember({ type: "dataTable" }),
    ],
  });

export const imageWithAlt = (name = "image", title = "Image") =>
  defineField({
    name,
    title,
    type: "image",
    options: { hotspot: true },
    fields: [{ name: "alt", type: "string", title: "Alternative text", description: "Describe the image for screen readers." }],
  });

export const slugFrom = (source = "title") =>
  defineField({
    name: "slug",
    title: "Web address",
    type: "slug",
    options: { source, maxLength: 96 },
    validation: (r) => r.required(),
  });
