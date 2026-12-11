"use client";

import { useCallback, useEffect, useState } from "react";
import { useClient } from "sanity";
import { Badge, Button, Card, Flex, Heading, Stack, Text } from "@sanity/ui";
import { bookChapters } from "../import/chapters";
import type { ImportBookChapters, ImportChapter } from "../import/chapters/types";

/*
 * Adds the chapters converted from a proofread manuscript to its DKSE volume.
 * Never overwrites: a chapter already in the volume (same web address) is left
 * as it is, so Studio edits are safe. To replace a chapter with a corrected
 * conversion, delete it in the Studio first, then import again.
 */

const volumeId = (b: ImportBookChapters) => `dkseVolume-${b.volume}`;
const chapterId = (b: ImportBookChapters, c: ImportChapter) => `dkseChapter-${b.volume}-${c.slug}`;

type State = { volumeThere: boolean; have: Set<string>; status?: "working" | "error"; note?: string };

export function ChaptersImport() {
  const client = useClient({ apiVersion: "2025-10-01" });
  const [state, setState] = useState<Record<number, State>>({});

  const check = useCallback(async () => {
    const next: Record<number, State> = {};
    for (const b of bookChapters) {
      const res = await client.fetch<{ volume: number; slugs: string[] }>(
        `{"volume": count(*[_id in [$vol, "drafts." + $vol]]), "slugs": *[_type == "dkseChapter" && volume._ref == $vol].slug.current}`,
        { vol: volumeId(b) },
      );
      next[b.volume] = { volumeThere: res.volume > 0, have: new Set(res.slugs) };
    }
    setState(next);
  }, [client]);

  useEffect(() => {
    check().catch((e) => console.error(e));
  }, [check]);

  const importBook = useCallback(
    async (b: ImportBookChapters) => {
      const s = state[b.volume];
      if (!s) return;
      setState((r) => ({ ...r, [b.volume]: { ...s, status: "working" } }));
      try {
        // One chapter per request keeps each request small.
        for (const c of b.chapters) {
          if (s.have.has(c.slug)) continue;
          await client.createIfNotExists({
            _id: chapterId(b, c),
            _type: "dkseChapter",
            volume: { _type: "reference", _ref: volumeId(b) },
            kind: c.kind,
            number: c.number,
            title: c.title,
            slug: { _type: "slug", current: c.slug },
            body: c.body,
          });
        }
        await check();
      } catch (e) {
        setState((r) => ({ ...r, [b.volume]: { ...s, status: "error", note: e instanceof Error ? e.message : "Failed" } }));
      }
    },
    [client, check, state],
  );

  return (
    <Stack gap={4}>
      <Stack gap={3}>
        <Heading size={2}>Import chapters</Heading>
        <Text muted size={2}>
          Chapters converted from each proofread manuscript. Import the book above first. Chapters already in the volume are left as they are; to replace one
          with a corrected version, delete it in the Studio and import again.
        </Text>
      </Stack>
      <Card radius={2} border>
        <Stack>
          {bookChapters.map((b, i) => {
            const s = state[b.volume];
            const missing = s ? b.chapters.filter((c) => !s.have.has(c.slug)).length : 0;
            return (
              <Card key={b.volume} padding={3} borderTop={i > 0}>
                <Flex gap={3} align="center">
                  <Stack gap={2} flex={1}>
                    <Text weight="semibold">
                      Volume {b.volume}: {b.title}
                    </Text>
                    <Text muted size={1}>
                      {b.chapters.length} parts ({b.chapters.map((c) => (c.kind === "chapter" ? c.number : c.kind === "introduction" ? "Intro" : "Conclusion")).join(", ")})
                      {s?.note ? ` — ${s.note}` : ""}
                    </Text>
                  </Stack>
                  {!s ? (
                    <Text muted size={1}>
                      Checking…
                    </Text>
                  ) : !s.volumeThere ? (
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
