import Image from "next/image";
import { PortableText, type PortableTextComponents } from "next-sanity";
import { imageUrl, type RichText as RichTextValue, type SanityImage } from "@dkcn/content";

const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p className="mb-5 leading-relaxed">{children}</p>,
    h2: ({ children }) => <h2 className="mb-4 mt-10 font-display text-3xl font-semibold text-text">{children}</h2>,
    h3: ({ children }) => <h3 className="mb-3 mt-8 font-display text-2xl font-bold text-text">{children}</h3>,
    blockquote: ({ children }) => (
      <blockquote className="my-8 border-l-2 border-gold pl-6 font-display text-2xl leading-snug text-text">{children}</blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => <ul className="mb-5 list-disc space-y-2 pl-6">{children}</ul>,
    number: ({ children }) => <ol className="mb-5 list-decimal space-y-2 pl-6">{children}</ol>,
  },
  marks: {
    link: ({ value, children }) => {
      const href: string = value?.href ?? "#";
      const external = /^https?:/.test(href);
      return (
        <a href={href} className="underline underline-offset-2" {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {children}
        </a>
      );
    },
  },
  types: {
    image: ({ value }: { value: SanityImage }) => {
      const src = imageUrl(value, 1200);
      if (!src) return null;
      return (
        <figure className="my-8">
          <Image src={src} alt={value.alt ?? ""} width={1200} height={800} className="h-auto w-full rounded-xl" />
        </figure>
      );
    },
  },
};

/** Renders CMS rich text with the site's typography. */
export function RichText({ value }: { value?: RichTextValue }) {
  if (!value?.length) return null;
  return (
    <div className="max-w-[68ch] text-[17px] text-muted">
      <PortableText value={value} components={components} />
    </div>
  );
}
