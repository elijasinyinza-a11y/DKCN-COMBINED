import Image from "next/image";
import { PortableText, type PortableTextComponents } from "next-sanity";
import { imageUrl, type RichText as RichTextValue, type SanityImage } from "@dkcn/content";

type Figure = SanityImage & { caption?: string };
type Cell = { _key: string; text?: string; bullets?: boolean; header?: boolean; rowSpan?: number; colSpan?: number };
type Table = { _key: string; caption?: string; rows?: { _key: string; cells?: Cell[] }[] };

/** Width and height from a Sanity image reference ("image-<id>-1200x800-png"). */
function imageSize(image: SanityImage): { width: number; height: number } | null {
  const m = /-(\d+)x(\d+)-[a-z]+$/.exec(image.asset?._ref ?? "");
  return m ? { width: Number(m[1]), height: Number(m[2]) } : null;
}

function CellContent({ cell }: { cell: Cell }) {
  const lines = (cell.text ?? "").split("\n").filter((l) => l.trim());
  if (cell.bullets && lines.length) {
    return (
      <ul className="list-disc space-y-1 pl-4">
        {lines.map((l, i) => (
          <li key={i}>{l}</li>
        ))}
      </ul>
    );
  }
  return lines.map((l, i) => (
    <span key={i} className="block">
      {l}
    </span>
  ));
}

/** A table from a book chapter: real table markup, scrolls sideways on small screens. */
function DataTable({ value }: { value: Table }) {
  const rows = value.rows ?? [];
  if (!rows.length) return null;
  return (
    <figure className="my-8">
      {/* Focusable so keyboard users can scroll a wide table. */}
      <div role="region" aria-label={value.caption ?? "Table"} tabIndex={0} className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full min-w-[520px] border-collapse text-left text-[15px] leading-snug">
          {value.caption && <caption className="sr-only">{value.caption}</caption>}
          <tbody>
            {rows.map((row, r) => (
              <tr key={row._key} className="border-t border-line first:border-t-0">
                {(row.cells ?? []).map((cell) => {
                  const props = { rowSpan: cell.rowSpan ?? undefined, colSpan: cell.colSpan ?? undefined };
                  if (cell.header) {
                    const scope = r === 0 ? "col" : "row";
                    return (
                      <th key={cell._key} scope={scope} {...props} className={`border-r border-line px-3 py-2 align-top font-semibold text-text last:border-r-0 ${r === 0 ? "bg-sand" : "bg-ivory"}`}>
                        <CellContent cell={cell} />
                      </th>
                    );
                  }
                  return (
                    <td key={cell._key} {...props} className="border-r border-line px-3 py-2 align-top text-muted last:border-r-0">
                      <CellContent cell={cell} />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Visible caption stays put while a wide table scrolls; screen readers get the table's own caption. */}
      {value.caption && (
        <figcaption aria-hidden="true" className="mt-3 text-center text-sm italic text-muted">
          {value.caption}
        </figcaption>
      )}
    </figure>
  );
}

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
    sup: ({ children }) => <sup className="text-[0.7em]">{children}</sup>,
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
    image: ({ value }: { value: Figure }) => {
      const size = imageSize(value);
      const width = Math.min(size?.width ?? 1200, 1400);
      const src = imageUrl(value, width);
      if (!src) return null;
      const height = size ? Math.round((size.height * width) / size.width) : 800;
      const full = imageUrl(value, Math.min(size?.width ?? 2400, 2400));
      return (
        <figure className="my-8">
          <Image src={src} alt={value.alt ?? ""} width={width} height={height} sizes="(min-width: 768px) 680px, 100vw" className="mx-auto h-auto max-h-[75vh] w-auto max-w-full rounded-xl" />
          {(value.caption || full) && (
            <figcaption className="mt-3 flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1 text-center text-sm text-muted">
              {value.caption && <span className="italic">{value.caption}</span>}
              {full && value.caption && (
                <a href={full} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold not-italic">
                  View full size<span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
            </figcaption>
          )}
        </figure>
      );
    },
    dataTable: ({ value }: { value: Table }) => <DataTable value={value} />,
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
