import { defineArrayMember, defineField } from "sanity";

/** Rich text with headings, lists, links and images. */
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
        options: { hotspot: true },
        fields: [{ name: "alt", type: "string", title: "Alternative text" }],
      }),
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
