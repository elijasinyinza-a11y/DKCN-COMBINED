"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useClient } from "sanity";
import { Badge, Box, Button, Card, Flex, Heading, Select, Stack, Text, TextInput } from "@sanity/ui";
import {
  checkParts,
  numberParts,
  parseDocx,
  slugify,
  wordCount,
  type Manuscript,
  type ManuscriptBlock,
  type ManuscriptPart,
  type NumberedPart,
  type PartKind,
} from "../manuscript/docx";

/*
 * Studio → Upload manuscript. Loads a book's chapters straight from its Word
 * (.docx) manuscript, without a Claude chat: choose the Bookstore book, upload
 * the file, check and fix the parts in the preview, then import. Creates the
 * same documents as Import chapters (dkseChapter-<vol>-<slug> for a DKSE
 * volume, bookChapter-<book>-<slug> otherwise) with the editor's own login.
 *
 * Add-only by default (chapters already in the Studio are left alone); "Replace
 * this book's chapters" deletes the book's chapters first.
 *
 * Proofreading is not done here — proofread in Word first (or with the chat
 * route for difficult books: scripts/manuscripts/convert_docx.py).
 */

const API = "2025-10-01";

type BookRow = { _id: string; title: string; slug?: string; volume?: { _id: string; number: number } | null };
type Target = { label: string; type: "dkseChapter" | "bookChapter"; parentId: string; parentField: "volume" | "book"; idPrefix: string; readHref: string };
type Existing = { _id: string; slug?: string; title?: string };

const targetFor = (b: BookRow): Target | null => {
  if (b.volume)
    return {
      label: `DKSE Volume ${b.volume.number}: ${b.title}`,
      type: "dkseChapter",
      parentId: b.volume._id.replace(/^drafts\./, ""),
      parentField: "volume",
      idPrefix: `dkseChapter-${b.volume.number}-`,
      readHref: `/read/volumes`,
    };
  if (!b.slug) return null;
  return {
    label: b.title,
    type: "bookChapter",
    parentId: b._id.replace(/^drafts\./, ""),
    parentField: "book",
    idPrefix: `bookChapter-${b.slug}-`,
    readHref: `/read/books/${b.slug}`,
  };
};

const KIND_OPTIONS: { value: PartKind; title: string }[] = [
  { value: "front", title: "Before the introduction (dedication, preface…)" },
  { value: "introduction", title: "Introduction" },
  { value: "chapter", title: "Chapter" },
  { value: "conclusion", title: "Conclusion" },
  { value: "skip", title: "Leave out (title page, about the author…)" },
];

const orderLabel = (p: NumberedPart | undefined, kind: PartKind) =>
  kind === "skip" || !p ? "Left out" : p.kind === "front" ? "Front" : p.kind === "introduction" ? "Intro" : p.kind === "conclusion" ? "Conclusion" : `Chapter ${p.number}`;

const errorText = (e: unknown) => (e instanceof Error ? e.message : String(e));

function Field({ label, children, flex }: { label: string; children: ReactNode; flex?: number }) {
  // @sanity/ui's Label has no htmlFor: wrap the input in a native label instead.
  return (
    <label style={{ display: "block", flex: flex ?? 1, minWidth: 160 }}>
      <Box marginBottom={2}>
        <Text size={1} weight="semibold">
          {label}
        </Text>
      </Box>
      {children}
    </label>
  );
}

/** Plain preview of a part's text, figures and tables. */
function BodyPreview({ body, pictures, onAlt }: { body: ManuscriptBlock[]; pictures: Record<string, string>; onAlt: (key: string, alt: string) => void }) {
  // Running numbers for numbered lists, per level, reset by anything that isn't a list item.
  const numbers = new Map<string, number>();
  let counters: number[] = [];
  for (const b of body) {
    if (b._type !== "block" || !b.listItem) {
      counters = [];
      continue;
    }
    const lvl = b.level ?? 1;
    counters = counters.slice(0, lvl);
    counters[lvl - 1] = (counters[lvl - 1] ?? 0) + 1;
    numbers.set(b._key, counters[lvl - 1]);
  }
  return (
    <Stack gap={3} style={{ maxHeight: 480, overflow: "auto", paddingRight: 8 }}>
      {body.map((b) => {
        if (b._type === "image")
          return (
            <Card key={b._key} padding={3} radius={2} tone={b.alt ? "default" : "caution"} border>
              <Stack gap={3}>
                {pictures[b.media] && <img src={pictures[b.media]} alt="" style={{ maxWidth: 320, maxHeight: 220, objectFit: "contain", alignSelf: "flex-start" }} />}
                {b.caption && (
                  <Text size={1} muted>
                    Caption: {b.caption}
                  </Text>
                )}
                <Field label="Alternative text (describe what the picture shows)">
                  <TextInput value={b.alt} onChange={(e) => onAlt(b._key, e.currentTarget.value)} placeholder="e.g. Diagram of the five pillars…" />
                </Field>
              </Stack>
            </Card>
          );
        if (b._type === "dataTable")
          return (
            <Card key={b._key} padding={3} radius={2} border>
              <Stack gap={2}>
                <Text size={1} weight="semibold">
                  Table{b.caption ? ` — ${b.caption}` : ""}
                </Text>
                <div style={{ overflowX: "auto" }}>
                  <table style={{ borderCollapse: "collapse", fontSize: 12 }}>
                    <tbody>
                      {b.rows.map((r) => (
                        <tr key={r._key}>
                          {r.cells.map((c) => {
                            const Cell = c.header ? "th" : "td";
                            return (
                              <Cell key={c._key} rowSpan={c.rowSpan} colSpan={c.colSpan} style={{ border: "1px solid #ccc", padding: 4, verticalAlign: "top", whiteSpace: "pre-line" }}>
                                {c.text}
                              </Cell>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Stack>
            </Card>
          );
        const text = b.children.map((s, i) => {
          let node: ReactNode = s.text;
          if (s.marks.includes("sup")) node = <sup>{node}</sup>;
          if (s.marks.includes("em")) node = <em>{node}</em>;
          if (s.marks.includes("strong")) node = <strong>{node}</strong>;
          if (s.marks.some((m) => !["sup", "em", "strong", "underline", "strike-through"].includes(m))) node = <u>{node}</u>;
          return <span key={i}>{node}</span>;
        });
        const size = b.style === "h2" ? 3 : b.style === "h3" ? 2 : 1;
        const prefix = b.listItem ? `${"  ".repeat((b.level ?? 1) - 1)}${b.listItem === "bullet" ? "• " : `${numbers.get(b._key) ?? 1}. `}` : "";
        return (
          <Box key={b._key} paddingLeft={b.style === "blockquote" ? 4 : b.listItem ? 3 * (b.level ?? 1) : 0} style={b.style === "blockquote" ? { borderLeft: "3px solid #92600A" } : undefined}>
            <Text size={size} weight={b.style.startsWith("h") ? "semibold" : "regular"} style={{ whiteSpace: "pre-line" }}>
              {prefix}
              {text}
            </Text>
          </Box>
        );
      })}
    </Stack>
  );
}

export function UploadManuscriptTool() {
  const client = useClient({ apiVersion: API });
  const [books, setBooks] = useState<BookRow[] | null>(null);
  const [bookId, setBookId] = useState("");
  const [existing, setExisting] = useState<Existing[] | null>(null);
  const [fileName, setFileName] = useState("");
  const [manuscript, setManuscript] = useState<Manuscript | null>(null);
  const [parts, setParts] = useState<ManuscriptPart[]>([]);
  const [slugs, setSlugs] = useState<Record<string, string>>({});
  const [open, setOpen] = useState<string | null>(null);
  const [mode, setMode] = useState<"add" | "replace">("add");
  const [confirmReplace, setConfirmReplace] = useState(false);
  const [readError, setReadError] = useState("");
  const [progress, setProgress] = useState<{ state: "working" | "done" | "error"; text: string } | null>(null);
  const [showGuide, setShowGuide] = useState(false);

  // Books with their DKSE volume, if any.
  useEffect(() => {
    client
      .fetch<BookRow[]>(
        `*[_type == "book" && !(_id in path("drafts.**"))] | order(title asc) {
          _id, title, "slug": slug.current,
          "volume": *[_type == "dkseVolume" && book._ref == ^._id && !(_id in path("drafts.**"))] | order(number asc)[0]{ _id, number }
        }`,
      )
      .then(setBooks)
      .catch((e) => setReadError(`Couldn't load the Bookstore books: ${errorText(e)}`));
  }, [client]);

  const book = books?.find((b) => b._id === bookId);
  const target = book ? targetFor(book) : null;

  const loadExisting = useCallback(async () => {
    if (!target) return setExisting(null);
    setExisting(
      await client.fetch<Existing[]>(`*[_type == $type && ${target.parentField}._ref == $parent] { _id, "slug": slug.current, title }`, {
        type: target.type,
        parent: target.parentId,
      }),
    );
  }, [client, target?.type, target?.parentId, target?.parentField]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setExisting(null);
    loadExisting().catch((e) => setReadError(errorText(e)));
  }, [loadExisting]);

  // Picture previews.
  const pictures = useMemo(() => {
    const out: Record<string, string> = {};
    if (manuscript) for (const [path, m] of Object.entries(manuscript.media)) out[path] = URL.createObjectURL(new Blob([m.data as BlobPart], { type: m.contentType }));
    return out;
  }, [manuscript]);
  useEffect(() => () => Object.values(pictures).forEach((u) => URL.revokeObjectURL(u)), [pictures]);

  const onFile = async (file: File | undefined) => {
    setReadError("");
    setProgress(null);
    setManuscript(null);
    setParts([]);
    setSlugs({});
    if (!file) return;
    setFileName(file.name);
    if (!/\.docx$/i.test(file.name)) {
      setReadError("Choose a Word file ending in .docx. For an older .doc file, open it in Word and use Save As → Word Document (.docx).");
      return;
    }
    try {
      const m = parseDocx(await file.arrayBuffer(), (xml) => new DOMParser().parseFromString(xml, "application/xml"));
      setManuscript(m);
      setParts(m.parts);
    } catch (e) {
      setReadError(errorText(e));
    }
  };

  const numbered = useMemo(() => numberParts(parts, slugs), [parts, slugs]);
  const byKey = useMemo(() => new Map(numbered.map((p) => [p.key, p])), [numbered]);
  const problems = useMemo(() => checkParts(numbered), [numbered]);
  const existingSlugs = new Set((existing ?? []).map((e) => e.slug));
  const missingAlt = numbered.reduce((n, p) => n + p.body.filter((b) => b._type === "image" && !b.alt.trim()).length, 0);
  const toAdd = mode === "replace" ? numbered : numbered.filter((p) => !existingSlugs.has(p.slug));

  const update = (key: string, patch: Partial<ManuscriptPart>) => setParts((ps) => ps.map((p) => (p.key === key ? { ...p, ...patch } : p)));
  const move = (key: string, by: -1 | 1) =>
    setParts((ps) => {
      const i = ps.findIndex((p) => p.key === key);
      const j = i + by;
      if (i < 0 || j < 0 || j >= ps.length) return ps;
      const next = [...ps];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  /** Joins a part to the one before it, its title becoming a heading there. */
  const joinPrevious = (key: string) =>
    setParts((ps) => {
      const i = ps.findIndex((p) => p.key === key);
      if (i <= 0) return ps;
      const prev = ps[i - 1];
      const part = ps[i];
      const heading: ManuscriptBlock = {
        _type: "block",
        _key: `${part.key}h`,
        style: "h2",
        markDefs: [],
        children: [{ _type: "span", _key: `${part.key}s`, text: part.title, marks: [] }],
      };
      const next = [...ps];
      next[i - 1] = { ...prev, body: [...prev.body, heading, ...part.body] };
      next.splice(i, 1);
      return next;
    });
  const setAlt = (partKey: string, figKey: string, alt: string) =>
    setParts((ps) => ps.map((p) => (p.key === partKey ? { ...p, body: p.body.map((b) => (b._type === "image" && b._key === figKey ? { ...b, alt } : b)) } : p)));

  const runImport = async () => {
    if (!target || !manuscript) return;
    setProgress({ state: "working", text: "Starting…" });
    try {
      // 1. Pictures first (Sanity keeps one copy of identical files).
      const uploaded = new Map<string, string>();
      const paths = [...new Set(toAdd.flatMap((p) => p.body.flatMap((b) => (b._type === "image" ? [b.media] : []))))];
      for (const [i, path] of paths.entries()) {
        setProgress({ state: "working", text: `Uploading picture ${i + 1} of ${paths.length}…` });
        const m = manuscript.media[path];
        const asset = await client.assets.upload("image", new Blob([m.data as BlobPart], { type: m.contentType }), { filename: `${slugify(book?.title ?? "book")}-${m.name}` });
        uploaded.set(path, asset._id);
      }
      const docs = toAdd.map((p) => ({
        _id: `${target.idPrefix}${p.slug}`,
        _type: target.type,
        [target.parentField]: { _type: "reference", _ref: target.parentId },
        kind: p.kind,
        number: p.number,
        title: p.title.trim(),
        ...(p.part?.trim() ? { part: p.part.trim() } : {}),
        slug: { _type: "slug", current: p.slug },
        body: p.body.map((b) =>
          b._type === "image"
            ? { _type: "image", _key: b._key, asset: { _type: "reference", _ref: uploaded.get(b.media)! }, alt: b.alt.trim(), ...(b.caption ? { caption: b.caption } : {}) }
            : b,
        ),
      }));
      // 2. Replace: delete the book's chapters (published and drafts).
      if (mode === "replace" && existing?.length) {
        setProgress({ state: "working", text: `Deleting ${existing.length} chapter${existing.length === 1 ? "" : "s"} now in the Studio…` });
        const tx = client.transaction();
        for (const e of existing) {
          const id = e._id.replace(/^drafts\./, "");
          tx.delete(id).delete(`drafts.${id}`);
        }
        await tx.commit({ visibility: "async" });
      }
      // 3. One chapter per request keeps each request small.
      for (const [i, doc] of docs.entries()) {
        setProgress({ state: "working", text: `Adding part ${i + 1} of ${docs.length}: ${doc.title}…` });
        if (mode === "replace") await client.createOrReplace(doc);
        else await client.createIfNotExists(doc);
      }
      await loadExisting();
      setConfirmReplace(false);
      setProgress({ state: "done", text: `Done: ${docs.length} part${docs.length === 1 ? "" : "s"} imported${paths.length ? ` with ${paths.length} picture${paths.length === 1 ? "" : "s"}` : ""}.` });
    } catch (e) {
      await loadExisting().catch(() => undefined);
      setProgress({
        state: "error",
        text: `Stopped: ${errorText(e)}. Anything already added stays; run the import again to add the rest${mode === "replace" ? " (choose “Add missing parts”)" : ""}.`,
      });
    }
  };

  const canImport = !!target && !!manuscript && problems.length === 0 && toAdd.length > 0 && progress?.state !== "working" && (mode === "add" || confirmReplace);
  const step = (n: number, title: string) => (
    <Heading size={1} as="h2">
      {n}. {title}
    </Heading>
  );

  return (
    <Box padding={[3, 4, 5]} style={{ maxWidth: 1000 }}>
      <Stack gap={5}>
        <Stack gap={3}>
          <Heading size={3} as="h1">
            Upload manuscript
          </Heading>
          <Text muted size={2}>
            Load a book’s chapters from its proofread Word (.docx) file. Choose the book, upload the file, check the parts, then import. Nothing is saved until you press
            Import.
          </Text>
          <Box>
            <Button mode="bleed" tone="primary" text={showGuide ? "Hide the manuscript guide" : "How to prepare the Word file"} onClick={() => setShowGuide((s) => !s)} />
          </Box>
          {showGuide && (
            <Card padding={4} radius={2} tone="primary" border>
              <Stack gap={3}>
                <Text size={1}>
                  <strong>Chapter titles:</strong> give every part of the book Word’s <strong>Heading 1</strong> style (Home → Styles): Dedication, Preface,
                  Acknowledgements, Introduction, each chapter, Conclusion. A part’s title runs from its Heading 1 to the next one. “Chapter 3: Title” or “Chapter
                  Three” then the title as a second Heading 1 both work; the chapter number comes from the order.
                </Text>
                <Text size={1}>
                  <strong>Sections:</strong> a Heading 1 such as “Part Two: The Seven Diseases” (or Section / Pillar) becomes the section name of the chapters after it.
                </Text>
                <Text size={1}>
                  <strong>Inside chapters:</strong> Heading 2 for headings, Heading 3 for subheadings; Word’s own bullet and numbering buttons for lists; the
                  “Quote” style for quotations; bold, italics and superscript note numbers are kept.
                </Text>
                <Text size={1}>
                  <strong>Pictures and tables:</strong> insert pictures as PNG or JPEG in line with the text and fill in their alt text (right-click → View Alt Text);
                  put the caption (“Figure 1: …”) just below the picture in the “Caption” style. Use real Word tables, not pictures of tables.
                </Text>
                <Text size={1}>
                  <strong>Avoid:</strong> body text in text boxes or shapes, footnotes (type notes as a “Notes” heading at the end instead), and unaccepted tracked
                  changes. Everything before the first Heading 1 (title page, copyright, contents) is left out.
                </Text>
                <Text size={1}>
                  <a href="/import/manuscript-template.docx" download>
                    Download the Word template
                  </a>{" "}
                  — styles already set, with an example of each part.
                </Text>
                <Text size={1} muted>
                  Books with unusual layouts (big chapter numbers, text boxes, drawings made in Word) can still go through the chat route.
                </Text>
              </Stack>
            </Card>
          )}
        </Stack>

        <Stack gap={3}>
          {step(1, "Choose the book")}
          {!books ? (
            <Text muted>Loading the Bookstore…</Text>
          ) : (
            <Field label="Bookstore book">
              <Select
                value={bookId}
                onChange={(e) => {
                  setBookId(e.currentTarget.value);
                  setProgress(null);
                  setMode("add");
                  setConfirmReplace(false);
                }}
              >
                <option value="">Choose a book…</option>
                {books.map((b) => (
                  <option key={b._id} value={b._id} disabled={!targetFor(b)}>
                    {b.volume ? `DKSE Vol ${b.volume.number}: ` : ""}
                    {b.title}
                    {!targetFor(b) ? " (needs a web address)" : ""}
                  </option>
                ))}
              </Select>
            </Field>
          )}
          {books && !books.length && <Text muted>No books yet — run Import books first, or add the book under Bookstore.</Text>}
          {target && (
            <Text size={1} muted>
              Chapters go to {target.type === "dkseChapter" ? "DKSE → Chapters by volume" : "Book chapters"}.{" "}
              {existing == null ? "Checking what’s there…" : existing.length ? `${existing.length} chapter${existing.length === 1 ? " is" : "s are"} already in the Studio for this book.` : "This book has no chapters in the Studio yet."}
            </Text>
          )}
        </Stack>

        <Stack gap={3}>
          {step(2, "Upload the Word file")}
          <label style={{ display: "block" }}>
            <Box marginBottom={2}>
              <Text size={1} weight="semibold">
                Manuscript (.docx)
              </Text>
            </Box>
            <input
              type="file"
              accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={(e) => onFile(e.currentTarget.files?.[0])}
              style={{ fontSize: 14 }}
            />
          </label>
          {readError && (
            <Card padding={3} radius={2} tone="critical" border>
              <Text size={1}>{readError}</Text>
            </Card>
          )}
        </Stack>

        {manuscript && (
          <Stack gap={4}>
            {step(3, "Check the parts")}
            <Text size={1} muted>
              {fileName}: {numbered.length} part{numbered.length === 1 ? "" : "s"} to import, {numbered.reduce((n, p) => n + wordCount(p.body), 0).toLocaleString()} words,{" "}
              {Object.keys(manuscript.media).length} picture{Object.keys(manuscript.media).length === 1 ? "" : "s"}. Fix titles, kinds and sections; move or join parts;
              open a part to read it and fill in picture descriptions.
            </Text>
            {manuscript.skippedStart.length > 0 && (
              <Text size={1} muted>
                Left out before the first part: {manuscript.skippedStart.slice(0, 6).map((t) => `“${t.length > 50 ? `${t.slice(0, 50)}…` : t}”`).join(", ")}
                {manuscript.skippedStart.length > 6 ? "…" : ""}
              </Text>
            )}
            {manuscript.warnings.map((w) => (
              <Card key={w} padding={3} radius={2} tone="caution" border>
                <Text size={1}>{w}</Text>
              </Card>
            ))}
            <Card radius={2} border>
              <Stack>
                {parts.map((p, i) => {
                  const n = byKey.get(p.key);
                  const words = wordCount(p.body);
                  const figures = p.body.filter((b) => b._type === "image").length;
                  const tables = p.body.filter((b) => b._type === "dataTable").length;
                  const there = n && existingSlugs.has(n.slug);
                  return (
                    <Card key={p.key} padding={3} borderTop={i > 0} tone={p.kind === "skip" ? "transparent" : "default"}>
                      <Stack gap={3}>
                        <Flex gap={2} align="center" wrap="wrap">
                          <Badge tone={p.kind === "skip" ? "default" : "primary"}>{orderLabel(n, p.kind)}</Badge>
                          <Text size={1} muted>
                            {words.toLocaleString()} words{figures ? ` · ${figures} picture${figures === 1 ? "" : "s"}` : ""}
                            {tables ? ` · ${tables} table${tables === 1 ? "" : "s"}` : ""} · Word heading: “{p.heading}”
                          </Text>
                          {there && p.kind !== "skip" && <Badge tone="caution">{mode === "replace" ? "Will be replaced" : "Already in the Studio — skipped"}</Badge>}
                        </Flex>
                        <Flex gap={3} wrap="wrap">
                          <Field label="Title" flex={2}>
                            <TextInput value={p.title} onChange={(e) => update(p.key, { title: e.currentTarget.value })} />
                          </Field>
                          <Field label="Part of the book">
                            <Select value={p.kind} onChange={(e) => update(p.key, { kind: e.currentTarget.value as PartKind })}>
                              {KIND_OPTIONS.map((o) => (
                                <option key={o.value} value={o.value}>
                                  {o.title}
                                </option>
                              ))}
                            </Select>
                          </Field>
                        </Flex>
                        {p.kind !== "skip" && (
                          <Flex gap={3} wrap="wrap">
                            <Field label="Section of the book (optional)" flex={2}>
                              <TextInput value={p.part ?? ""} placeholder="e.g. Part Two: The Seven Diseases" onChange={(e) => update(p.key, { part: e.currentTarget.value || undefined })} />
                            </Field>
                            <Field label="Web address">
                              <TextInput
                                value={slugs[p.key] ?? ""}
                                placeholder={n?.slug}
                                onChange={(e) => {
                                  const v = e.currentTarget.value;
                                  setSlugs((s) => ({ ...s, [p.key]: v }));
                                }}
                              />
                            </Field>
                          </Flex>
                        )}
                        <Flex gap={2} wrap="wrap">
                          <Button mode="ghost" fontSize={1} padding={2} text={open === p.key ? "Hide text" : "Show text"} onClick={() => setOpen(open === p.key ? null : p.key)} />
                          <Button mode="ghost" fontSize={1} padding={2} text="Move up" disabled={i === 0} onClick={() => move(p.key, -1)} />
                          <Button mode="ghost" fontSize={1} padding={2} text="Move down" disabled={i === parts.length - 1} onClick={() => move(p.key, 1)} />
                          <Button
                            mode="ghost"
                            fontSize={1}
                            padding={2}
                            text="Join to the part above"
                            disabled={i === 0}
                            title="Its title becomes a heading at the end of the part above"
                            onClick={() => joinPrevious(p.key)}
                          />
                        </Flex>
                        {open === p.key && <BodyPreview body={p.body} pictures={pictures} onAlt={(k, alt) => setAlt(p.key, k, alt)} />}
                      </Stack>
                    </Card>
                  );
                })}
              </Stack>
            </Card>
            {missingAlt > 0 && (
              <Card padding={3} radius={2} tone="caution" border>
                <Text size={1}>
                  {missingAlt} picture{missingAlt === 1 ? " has" : "s have"} no description. Open the part (Show text) and describe what each picture shows, for readers who
                  can’t see it.
                </Text>
              </Card>
            )}
          </Stack>
        )}

        {manuscript && (
          <Stack gap={3}>
            {step(4, "Import")}
            {!target && <Text muted>Choose the book first (step 1).</Text>}
            {target && existing && existing.length > 0 && (
              <Stack gap={2}>
                <label style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                  <input type="radio" name="mode" checked={mode === "add"} onChange={() => setMode("add")} />
                  <Text size={1}>
                    <strong>Add missing parts</strong> — parts whose web address is already in the Studio are left as they are (Studio edits are safe).
                  </Text>
                </label>
                <label style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                  <input type="radio" name="mode" checked={mode === "replace"} onChange={() => setMode("replace")} />
                  <Text size={1}>
                    <strong>Replace this book’s chapters</strong> — deletes the {existing.length} chapter{existing.length === 1 ? "" : "s"} now in the Studio for this book,
                    including any edits made there, then imports this manuscript.
                  </Text>
                </label>
                {mode === "replace" && (
                  <Card padding={3} radius={2} tone="critical" border>
                    <label style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                      <input type="checkbox" checked={confirmReplace} onChange={(e) => setConfirmReplace(e.currentTarget.checked)} />
                      <Text size={1}>
                        I understand this deletes {existing.length} chapter{existing.length === 1 ? "" : "s"} of {target.label} and can’t be undone here.
                      </Text>
                    </label>
                  </Card>
                )}
              </Stack>
            )}
            {problems.map((pr) => (
              <Card key={pr} padding={3} radius={2} tone="critical" border>
                <Text size={1}>{pr}</Text>
              </Card>
            ))}
            {target && problems.length === 0 && toAdd.length === 0 && <Text muted>Every part is already in the Studio. To load this file instead, choose “Replace this book’s chapters”.</Text>}
            <Flex gap={3} align="center" wrap="wrap">
              <Button
                tone={mode === "replace" ? "critical" : "primary"}
                text={target ? `${mode === "replace" ? "Replace with" : "Import"} ${toAdd.length} part${toAdd.length === 1 ? "" : "s"}` : "Import"}
                disabled={!canImport}
                loading={progress?.state === "working"}
                onClick={runImport}
              />
              {progress && (
                <Text size={1} muted={progress.state === "working"}>
                  <span role="status">{progress.text}</span>
                </Text>
              )}
            </Flex>
            {progress?.state === "done" && target && (
              <Text size={1}>
                Check the chapters on the site:{" "}
                <a href={target.type === "bookChapter" ? target.readHref : `/read/volumes`} target="_blank" rel="noopener">
                  open the reader
                </a>{" "}
                (allow a minute for the site to refresh).
              </Text>
            )}
          </Stack>
        )}
      </Stack>
    </Box>
  );
}
