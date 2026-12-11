"use client";

import { useCallback, useEffect, useState } from "react";
import { useClient } from "sanity";
import { Badge, Box, Button, Card, Flex, Heading, Stack, Text } from "@sanity/ui";
import { catalogue, catalogueAuthor, type CatalogueBook } from "../import/catalogue";
import { ChaptersImport } from "./ChaptersImport";

/*
 * Studio page that loads the book catalogue from the old DKSE app:
 * a Bookstore listing (with cover) for every book, and a DKSE volume for
 * the numbered volumes. It never overwrites anything already in the Studio:
 * existing documents are skipped, except that a missing cover is added and a
 * cover imported from an older catalogue file (replacesCovers) is replaced.
 */

const bookId = (b: CatalogueBook) => `book-${b.slug}`;
const volumeId = (b: CatalogueBook) => `dkseVolume-${b.volume}`;

type Row = { status: "new" | "partial" | "done" | "working" | "error"; note?: string };
type Existing = { _id: string; hasCover: boolean; coverFile?: string | null; hasText?: boolean };

/** No cover yet, or the cover came from an older catalogue file this book replaces. */
const coverNeeded = (b: CatalogueBook, d?: Pick<Existing, "hasCover" | "coverFile">) =>
  !!b.cover && (!d || !d.hasCover || (!!d.coverFile && !!b.replacesCovers?.includes(d.coverFile)));

export function ImportTool() {
  const client = useClient({ apiVersion: "2025-10-01" });
  const [rows, setRows] = useState<Record<string, Row>>({});
  const [running, setRunning] = useState(false);
  const [checked, setChecked] = useState(false);

  const check = useCallback(async () => {
    const ids = catalogue.flatMap((b) => [bookId(b), ...(b.volume ? [volumeId(b)] : [])]);
    const found = await client.fetch<Existing[]>(`*[_id in $ids || _id in $drafts]{_id, "hasCover": defined(cover.asset), "coverFile": cover.asset->originalFilename, "hasText": defined(description)}`, {
      ids,
      drafts: ids.map((id) => `drafts.${id}`),
    });
    const has = new Map(found.map((d) => [d._id.replace(/^drafts\./, ""), d]));
    const hasText = new Map(found.map((d) => [d._id.replace(/^drafts\./, ""), d.hasText]));
    const next: Record<string, Row> = {};
    for (const b of catalogue) {
      const bookThere = has.has(bookId(b));
      const volThere = !b.volume || has.has(volumeId(b));
      const covers = !coverNeeded(b, has.get(bookId(b))) && (!b.volume || !coverNeeded(b, has.get(volumeId(b))));
      const text = !b.description || hasText.get(bookId(b)) !== false;
      next[b.slug] = bookThere && volThere && covers && text ? { status: "done" } : bookThere || (b.volume && has.has(volumeId(b))) ? { status: "partial" } : { status: "new" };
    }
    setRows(next);
    setChecked(true);
  }, [client]);

  useEffect(() => {
    check().catch((e) => console.error(e));
  }, [check]);

  const importOne = useCallback(
    async (b: CatalogueBook, hasFeatured: boolean) => {
      const existing = await client.fetch<Existing[]>(`*[_id in $ids]{_id, "hasCover": defined(cover.asset), "coverFile": cover.asset->originalFilename}`, {
        ids: [bookId(b), `drafts.${bookId(b)}`, ...(b.volume ? [volumeId(b), `drafts.${volumeId(b)}`] : [])],
      });
      const byId = new Map(existing.map((d) => [d._id, d]));
      const needCover = (id: string) => coverNeeded(b, byId.get(id));

      let assetId: string | null = null;
      if (b.cover && (needCover(bookId(b)) || (b.volume && needCover(volumeId(b))))) {
        const res = await fetch(b.cover);
        if (!res.ok) throw new Error(`Cover not found (${b.cover})`);
        const asset = await client.assets.upload("image", await res.blob(), { filename: b.cover.split("/").pop() });
        assetId = asset._id;
      }
      const cover = assetId ? { _type: "image", asset: { _type: "reference", _ref: assetId }, alt: `Cover of ${b.title}` } : undefined;

      const tx = client.transaction();
      if (!byId.has(bookId(b))) {
        tx.createIfNotExists({
          _id: bookId(b),
          _type: "book",
          title: b.title,
          slug: { _type: "slug", current: b.slug },
          subtitle: b.subtitle,
          series: b.series,
          author: catalogueAuthor,
          cover,
          description: b.description,
          pullQuote: b.pullQuote,
          featured: !!b.featured && !hasFeatured,
        });
      } else {
        // Already imported: add a missing cover and any catalogue text it's
        // missing. Never overwrites what's there.
        tx.patch(bookId(b), (p) => {
          const text = {
            ...(b.subtitle ? { subtitle: b.subtitle } : {}),
            ...(b.description ? { description: b.description } : {}),
            ...(b.pullQuote ? { pullQuote: b.pullQuote } : {}),
          };
          const q = p.setIfMissing(text);
          return cover && needCover(bookId(b)) ? q.set({ cover }) : q;
        });
      }
      if (b.volume) {
        if (!byId.has(volumeId(b))) {
          tx.createIfNotExists({
            _id: volumeId(b),
            _type: "dkseVolume",
            number: b.volume,
            title: b.title,
            slug: { _type: "slug", current: b.slug },
            subtitle: b.subtitle,
            cover,
            description: b.description,
            book: { _type: "reference", _ref: bookId(b) },
          });
        } else if (cover && needCover(volumeId(b))) {
          tx.patch(volumeId(b), (p) => p.set({ cover }));
        }
      }
      await tx.commit();
    },
    [client],
  );

  const importAll = useCallback(async () => {
    setRunning(true);
    const hasFeatured = (await client.fetch<number>(`count(*[_type == "book" && featured == true && !(_id in path("drafts.**"))])`)) > 0;
    for (const b of catalogue) {
      if (rows[b.slug]?.status === "done") continue;
      setRows((r) => ({ ...r, [b.slug]: { status: "working" } }));
      try {
        await importOne(b, hasFeatured);
        setRows((r) => ({ ...r, [b.slug]: { status: "done" } }));
      } catch (e) {
        setRows((r) => ({ ...r, [b.slug]: { status: "error", note: e instanceof Error ? e.message : "Failed" } }));
      }
    }
    setRunning(false);
  }, [client, importOne, rows]);

  const remaining = catalogue.filter((b) => rows[b.slug]?.status !== "done").length;

  return (
    <Box padding={5} style={{ maxWidth: 880 }}>
      <Stack gap={5}>
        <Stack gap={3}>
          <Heading size={3}>Import books</Heading>
          <Text muted size={2}>
            Adds the {catalogue.length} books in the catalogue: each gets a Bookstore listing with its cover, and the{" "}
            {catalogue.filter((b) => b.volume).length} numbered volumes also get a DKSE volume in the Read section. Anything already in the Studio is left as it
            is. Chapters are added below, one book at a time.
          </Text>
        </Stack>
        <Flex gap={3} align="center">
          <Button
            text={remaining ? `Import ${remaining} book${remaining === 1 ? "" : "s"}` : "Everything is imported"}
            tone="primary"
            disabled={!checked || running || remaining === 0}
            loading={running}
            onClick={importAll}
          />
          {!checked && <Text muted>Checking what's already in the Studio…</Text>}
        </Flex>
        <Card radius={2} border>
          <Stack>
            {catalogue.map((b, i) => {
              const row = rows[b.slug];
              return (
                <Card key={b.slug} padding={3} borderTop={i > 0}>
                  <Flex gap={3} align="center">
                    {b.cover ? (
                      <img src={b.cover} alt="" width={36} height={54} style={{ objectFit: "cover", borderRadius: 2 }} />
                    ) : (
                      <div style={{ width: 36, height: 54, borderRadius: 2, background: "#14110D" }} />
                    )}
                    <Stack gap={2} flex={1}>
                      <Text weight="semibold">{b.title}</Text>
                      <Text muted size={1}>
                        {b.volume ? `DKSE Volume ${b.volume}` : b.series}
                        {b.cover ? "" : " · cover to come"}
                        {row?.note ? ` — ${row.note}` : ""}
                      </Text>
                    </Stack>
                    <Badge
                      tone={row?.status === "done" ? "positive" : row?.status === "error" ? "critical" : row?.status === "working" ? "primary" : "default"}
                    >
                      {row?.status === "done"
                        ? "Imported"
                        : row?.status === "working"
                          ? "Importing…"
                          : row?.status === "error"
                            ? "Failed"
                            : row?.status === "partial"
                              ? "Partly there"
                              : "Not yet"}
                    </Badge>
                  </Flex>
                </Card>
              );
            })}
          </Stack>
        </Card>
        <ChaptersImport />
      </Stack>
    </Box>
  );
}
