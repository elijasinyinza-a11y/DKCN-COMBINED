"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useClient } from "sanity";
import { Badge, Box, Button, Card, Flex, Heading, Label, Radio, Stack, Text, TextInput } from "@sanity/ui";
import { wisdomBookSlug, wisdomQuotes, type LibraryQuote } from "../import/wisdomQuotes";

/*
 * Studio page for the daily keys:
 * 1. Add the wisdom quotes committed in import/wisdomQuotes.ts to the library.
 *    Quotes already in the Studio are never overwritten (edits made there win).
 * 2. Schedule keys: fill empty days with library quotes. Days that already
 *    have a key are never touched. Quotes not used yet go first; once every
 *    ready quote has been used, the ones used longest ago come round again.
 */

const bookId = `book-${wisdomBookSlug}`;
const quoteId = (n: number) => `wisdomQuote-${n}`;
const MAX_DAYS = 366;

type LibraryRow = { _id: string; number: number; quote: string; ready?: boolean; uses: number; lastUsed?: string };
type State = { hasBook: boolean; existing: Set<string>; library: LibraryRow[]; lastKey?: string };
type PlanRow = { date: string; quote?: LibraryRow; taken: boolean };

const key = () => Math.random().toString(36).slice(2, 10);
const toBlocks = (paras: string[]) =>
  paras.map((text) => ({ _type: "block", _key: key(), style: "normal", markDefs: [], children: [{ _type: "span", _key: key(), text, marks: [] }] }));

function todayInZambia() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lusaka", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}
function addDays(iso: string, n: number) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function shuffle<T>(a: T[]) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
const short = (s: string, n = 90) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export function KeysTool() {
  const client = useClient({ apiVersion: "2025-10-01" });
  const [state, setState] = useState<State | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [start, setStart] = useState("");
  const [days, setDays] = useState("30");
  const [order, setOrder] = useState<"book" | "shuffle">("book");
  const [plan, setPlan] = useState<PlanRow[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    const ids = wisdomQuotes.map((q) => quoteId(q.number));
    const r = await client.fetch<{ hasBook: boolean; existing: string[]; library: LibraryRow[]; lastKey?: string }>(
      `{
        "hasBook": count(*[_id == $bookId]) > 0,
        "existing": *[_id in $ids || _id in $drafts]._id,
        "library": *[_type == "wisdomQuote" && !(_id in path("drafts.**"))] | order(number asc){
          _id, number, quote, ready,
          "uses": count(*[_type == "dailyKey" && references(^._id)]),
          "lastUsed": *[_type == "dailyKey" && references(^._id)] | order(date desc)[0].date
        },
        "lastKey": *[_type == "dailyKey"] | order(date desc)[0].date
      }`,
      { bookId, ids, drafts: ids.map((id) => `drafts.${id}`) },
    );
    const existing = new Set(r.existing.map((id) => id.replace(/^drafts\./, "")));
    setState({ hasBook: r.hasBook, existing, library: r.library, lastKey: r.lastKey });
    setStart((s) => {
      if (s) return s;
      const today = todayInZambia();
      return r.lastKey && r.lastKey >= today ? addDays(r.lastKey, 1) : today;
    });
  }, [client]);

  useEffect(() => {
    load().catch((e) => setError(e instanceof Error ? e.message : "Couldn't load the library"));
  }, [load]);

  const missing = useMemo(() => (state ? wisdomQuotes.filter((q) => !state.existing.has(quoteId(q.number))) : []), [state]);
  const ready = useMemo(() => (state ? state.library.filter((q) => q.ready !== false) : []), [state]);

  const addQuotes = useCallback(async () => {
    if (!state) return;
    setAdding(true);
    setError(null);
    try {
      const tx = client.transaction();
      for (const q of wisdomQuotes as LibraryQuote[]) {
        const book = { _type: "reference", _ref: bookId };
        if (!state.existing.has(quoteId(q.number))) {
          tx.createIfNotExists({
            _id: quoteId(q.number),
            _type: "wisdomQuote",
            number: q.number,
            quote: q.quote,
            interpretation: toBlocks(q.interpretation),
            scripture: q.scripture,
            ready: q.ready !== false,
            book,
          });
        } else {
          tx.patch(quoteId(q.number), (p) => p.setIfMissing({ book }));
        }
      }
      await tx.commit();
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Adding the quotes failed");
    }
    setAdding(false);
  }, [client, load, state]);

  const preview = useCallback(async () => {
    setMessage(null);
    setError(null);
    const n = Math.min(MAX_DAYS, Math.max(1, Math.floor(Number(days) || 0)));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) return setError("Choose a start date.");
    if (!ready.length) return setError("There are no ready quotes in the library yet.");
    const end = addDays(start, n - 1);
    const takenDates = new Set(await client.fetch<string[]>(`*[_type == "dailyKey" && date >= $start && date <= $end].date`, { start, end }));
    const unused = ready.filter((q) => q.uses === 0);
    const used = ready.filter((q) => q.uses > 0).sort((a, b) => (a.lastUsed ?? "").localeCompare(b.lastUsed ?? "") || a.number - b.number);
    const pool = [...(order === "shuffle" ? shuffle(unused) : unused), ...used];
    const rows: PlanRow[] = [];
    let i = 0;
    for (let d = 0; d < n; d++) {
      const date = addDays(start, d);
      if (takenDates.has(date)) rows.push({ date, taken: true });
      else rows.push({ date, taken: false, quote: pool[i++ % pool.length] });
    }
    setPlan(rows);
  }, [client, days, order, ready, start]);

  const save = useCallback(async () => {
    if (!plan) return;
    setSaving(true);
    setError(null);
    try {
      const todo = plan.filter((r) => !r.taken && r.quote);
      const tx = client.transaction();
      for (const r of todo) {
        tx.createIfNotExists({ _id: `dailyKey-${r.date}`, _type: "dailyKey", date: r.date, quote: { _type: "reference", _ref: r.quote!._id } });
      }
      await tx.commit();
      setMessage(`Scheduled ${todo.length} key${todo.length === 1 ? "" : "s"} from ${todo[0]?.date ?? start} to ${todo.at(-1)?.date ?? start}.`);
      setPlan(null);
      setStart("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Scheduling failed");
    }
    setSaving(false);
  }, [client, load, plan, start]);

  const toFill = plan?.filter((r) => !r.taken).length ?? 0;

  return (
    <Box padding={5} style={{ maxWidth: 880 }}>
      <Stack gap={5}>
        <Stack gap={3}>
          <Heading size={3}>Daily keys</Heading>
          <Text muted size={2}>
            Keys come from the wisdom quotes library (DKSE → Wisdom quotes). Each scheduled day points to a quote, so a correction made to the quote shows on
            every day that uses it. Keys you write by hand are never changed.
          </Text>
        </Stack>

        {error && (
          <Card padding={3} radius={2} tone="critical" border>
            <Text>{error}</Text>
          </Card>
        )}
        {!state && !error && <Text muted>Checking the library…</Text>}

        {state && (
          <Card padding={4} radius={2} border>
            <Stack gap={4}>
              <Heading size={1}>1. Wisdom quotes library</Heading>
              <Text size={2}>
                {state.library.length} quote{state.library.length === 1 ? "" : "s"} in the library, {ready.length} ready to use.{" "}
                {missing.length ? `${missing.length} new quote${missing.length === 1 ? "" : "s"} from the book can be added.` : "All quotes sent so far are added."}
              </Text>
              {!state.hasBook && missing.length > 0 && (
                <Text size={1} muted>
                  First add the book &ldquo;Wisdom for Living a Victorious Life&rdquo; with the Import books tool, so the quotes can link to it.
                </Text>
              )}
              <Flex>
                <Button
                  text={missing.length ? `Add ${missing.length} quote${missing.length === 1 ? "" : "s"}` : "Library is up to date"}
                  tone="primary"
                  disabled={!state.hasBook || adding || missing.length === 0}
                  loading={adding}
                  onClick={addQuotes}
                />
              </Flex>
            </Stack>
          </Card>
        )}

        {state && (
          <Card padding={4} radius={2} border>
            <Stack gap={4}>
              <Heading size={1}>2. Schedule keys</Heading>
              <Text size={2} muted>
                {state.lastKey ? `Keys are scheduled up to ${state.lastKey}.` : "No keys are scheduled yet."} Empty days get a quote; days that already have a key
                are left alone. If a day is ever empty, the site keeps showing the most recent key.
              </Text>
              <Flex gap={4} wrap="wrap" align="flex-end">
                <Stack gap={2}>
                  <label htmlFor="keys-start"><Label>Start date</Label></label>
                  <TextInput id="keys-start" type="date" value={start} onChange={(e) => (setStart(e.currentTarget.value), setPlan(null))} />
                </Stack>
                <Stack gap={2}>
                  <label htmlFor="keys-days"><Label>Number of days</Label></label>
                  <TextInput
                    id="keys-days"
                    type="number"
                    min={1}
                    max={MAX_DAYS}
                    value={days}
                    onChange={(e) => (setDays(e.currentTarget.value), setPlan(null))}
                  />
                </Stack>
                <Stack gap={2}>
                  <Label as="p">Order of new quotes</Label>
                  <Flex gap={4}>
                    <Flex as="label" gap={2} align="center">
                      <Radio name="keys-order" checked={order === "book"} onChange={() => (setOrder("book"), setPlan(null))} />
                      <Text size={1}>Book order</Text>
                    </Flex>
                    <Flex as="label" gap={2} align="center">
                      <Radio name="keys-order" checked={order === "shuffle"} onChange={() => (setOrder("shuffle"), setPlan(null))} />
                      <Text size={1}>Shuffle</Text>
                    </Flex>
                  </Flex>
                </Stack>
                <Button text="Preview" mode="ghost" disabled={!ready.length} onClick={preview} />
              </Flex>
              {!ready.length && <Text size={1} muted>Add the quotes first (step 1).</Text>}

              {message && (
                <Card padding={3} radius={2} tone="positive" border>
                  <Text>{message}</Text>
                </Card>
              )}

              {plan && (
                <Stack gap={3}>
                  <Flex gap={3} align="center">
                    <Button
                      text={toFill ? `Schedule ${toFill} key${toFill === 1 ? "" : "s"}` : "Nothing to schedule"}
                      tone="primary"
                      disabled={saving || toFill === 0}
                      loading={saving}
                      onClick={save}
                    />
                    <Button text="Cancel" mode="bleed" onClick={() => setPlan(null)} />
                  </Flex>
                  <Card radius={2} border>
                    <Stack>
                      {plan.map((r, i) => (
                        <Card key={r.date} padding={3} borderTop={i > 0}>
                          <Flex gap={3} align="center">
                            <Box style={{ width: 96, flexShrink: 0 }}>
                              <Text size={1} weight="semibold">
                                {r.date}
                              </Text>
                            </Box>
                            <Box flex={1}>
                              <Text size={1} muted={r.taken}>
                                {r.taken ? "Already has a key — left as it is" : `${r.quote!.number}. ${short(r.quote!.quote)}`}
                              </Text>
                            </Box>
                            {!r.taken && r.quote!.uses > 0 && <Badge>Used before</Badge>}
                          </Flex>
                        </Card>
                      ))}
                    </Stack>
                  </Card>
                </Stack>
              )}
            </Stack>
          </Card>
        )}
      </Stack>
    </Box>
  );
}
