"use client";

import { useCallback, useEffect, useState } from "react";
import { useClient } from "sanity";
import { Badge, Button, Card, Flex, Heading, Stack, Text } from "@sanity/ui";
import { bookChapters } from "../import/chapters";
import type { ImportBookChapters, ImportChapter } from "../import/chapters/types";

/*
 * Adds the chapters converted from a proofread manuscript to its DKSE volume
 * (dkseChapter) or, for other books, to its Bookstore listing (bookChapter).
 * Never overwrites: a chapter already in the volume (same web address) is left
 * as it is, so Studio edits are safe. To replace a chapter with a corrected
 * conversion, delete it in the Studio first, then import again.
 */

const isVolume = (b: ImportBookChapters): b is ImportBookChapters & { volume: number } => typeof b.volume === "number";
/** One key per manuscript: "volume-2" or "book-<slug>". */
const targetKey = (b: ImportBookChapters) => (isVolume(b) ? `volume-${b.volume}` : `book-${b.book}`);
/** The document the chapters hang from (created by Import books). */
const parentId = (b: ImportBookChapters) => (isVolume(b) ? `dkseVolume-${b.volume}` : `book-${b.book}`);
const chapterType = (b: ImportBookChapters) => (isVolume(b) ? "dkseChapter" : "bookChapter");
const parentField = (b: ImportBookChapters) => (isVolume(b) ? "volume" : "book");
const chapterId = (b: ImportBookChapters, c: ImportChapter) => (isVolume(b) ? `dkseChapter-${b.volume}-${c.slug}` : `bookChapter-${b.book}-${c.slug}`);

type Client = ReturnType<typeof useClient>;

/** Uploads a chapter's figures (pictures under public/import/figures) and returns the body with image references. */
async function withUploadedFigures(client: Client, body: ImportChapter["body"]) {
  const out = [];
  for (const block of body) {
    if (block._type !== "image") {
      out.push(block);
      continue;
    }
    const res = await fetch(block.file);
    if (!res.ok) throw new Error(`Figure not found: ${block.file}`);
    // Sanity keeps one copy of identical files, so importing again doesn't duplicate figures.
    const asset = await client.assets.upload("image", await res.blob(), { filename: block.file.split("/").pop() });
    out.push({
      _type: "image",
      _key: block._key,
      asset: { _type: "reference", _ref: asset._id },
      alt: block.alt,
      ...(block.caption ? { caption: block.caption } : {}),
    });
  }
  return out;
}

type State = { parentThere: boolean; have: Set<string>; status?: "working" | "error"; note?: string };

export function ChaptersImport() {
  const client = useClient({ apiVersion: "2025-10-01" });
  const [state, setState] = useState<Record<string, State>>({});

  const check = useCallback(async () => {
    const next: Record<string, State> = {};
    for (const b of bookChapters) {
      const res = await client.fetch<{ parent: number; slugs: string[] }>(
        `{"parent": count(*[_id in [$parent, "drafts." + $parent]]), "slugs": *[_type == $type && references($parent)].slug.current}`,
        { parent: parentId(b), type: chapterType(b) },
      );
      next[targetKey(b)] = { parentThere: res.parent > 0, have: new Set(res.slugs) };
    }
    setState(next);
  }, [client]);

  useEffect(() => {
    check().catch((e) => console.error(e));
  }, [check]);

  const importBook = useCallback(
    async (b: ImportBookChapters) => {
      const k = targetKey(b);
      const s = state[k];
      if (!s) return;
      setState((r) => ({ ...r, [k]: { ...s, status: "working" } }));
      try {
        // One chapter per request keeps each request small.
        for (const c of b.chapters) {
          if (s.have.has(c.slug)) continue;
          await client.createIfNotExists({
            _id: chapterId(b, c),
            _type: chapterType(b),
            [parentField(b)]: { _type: "reference", _ref: parentId(b) },
            kind: c.kind,
            number: c.number,
            title: c.title,
            ...(c.part ? { part: c.part } : {}),
            slug: { _type: "slug", current: c.slug },
            body: await withUploadedFigures(client, c.body),
          });
        }
        await check();
      } catch (e) {
        setState((r) => ({ ...r, [k]: { ...s, status: "error", note: e instanceof Error ? e.message : "Failed" } }));
      }
    },
    [client, check, state],
  );

  return (
    <Stack gap={4}>
      <Stack gap={3}>
        <Heading size={2}>Import chapters</Heading>
        <Text muted size={2}>
          Chapters converted from each proofread manuscript. Import the book above first. Chapters already there are left as they are; to replace one
          with a corrected version, delete it in the Studio and import again. DKSE chapters appear under DKSE → Chapters by volume; other books&apos; under
          Book chapters.
        </Text>
      </Stack>
      <Card radius={2} border>
        <Stack>
          {bookChapters.map((b, i) => {
            const s = state[targetKey(b)];
            const missing = s ? b.chapters.filter((c) => !s.have.has(c.slug)).length : 0;
            return (
              <Card key={targetKey(b)} padding={3} borderTop={i > 0}>
                <Flex gap={3} align="center">
                  <Stack gap={2} flex={1}>
                    <Text weight="semibold">
                      {isVolume(b) ? `Volume ${b.volume}: ` : ""}
                      {b.title}
                    </Text>
                    <Text muted size={1}>
                      {b.chapters.length} parts ({b.chapters.map((c) => (c.kind === "chapter" ? c.number : c.kind === "introduction" ? "Intro" : c.kind === "front" ? c.title : "Conclusion")).join(", ")})
                      {s?.note ? ` — ${s.note}` : ""}
                    </Text>
                  </Stack>
                  {!s ? (
                    <Text muted size={1}>
                      Checking…
                    </Text>
                  ) : !s.parentThere ? (
                    <Badge tone="caution">Import the book first</Badge>
                  ) : missing === 0 ? (
                    <Badge tone="positive">Imported</Badge>
                  ) : (
                    <Button
                      text={`Add ${missing} chapter${missing === 1 ? "" : "s"}`}
                      tone="primary"
                      loading={s.status === "working"}
                      disabled={s.status === "working"}
                      onClick={() => importBook(b)}
                    />
                  )}
                </Flex>
              </Card>
            );
          })}
        </Stack>
      </Card>
    </Stack>
  );
}
