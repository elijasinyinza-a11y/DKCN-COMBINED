"""Converter for DKSE manuscripts laid out with "Chapter One" lines (first used for
The Power of the Wilderness, Vol 9). Chosen by "layout": "chapterWords" in
scripts/manuscripts/books/<target>.json (volume-<n>.json for a DKSE volume).

Rules:
  - Before "INTRODUCTION", only the parts named in "frontMatter" (e.g. DEDICATION, PREFACE)
    are kept, numbered below 0. A centred italic line in the front matter (an epigraph page)
    becomes a quote. "CONTENTS" ends the front matter; the title and copyright pages are skipped.
  - "INTRODUCTION" (centred, large): the introduction (0); its title is "introductionTitle"
    from the JSON (the manuscript's own contents line), or "Introduction".
  - "Chapter One" … (a line of at least "chapterLineSize"): chapter N; the centred capital
    lines after it (one or two) are its title.
  - "CONCLUSION": the conclusion (last chapter + 1), titled "conclusionTitle" or "Conclusion".
  - A centred line equal to "endAt" (e.g. PERSONAL STUDY NOTES) ends the book.
  - Centred capital lines are headings (h2). Centred italic lines are subheadings (h3).
  - Numbered items (Word lists) that are short and italic, with text between them, are
    numbered subheadings (h3, "(1) …", "(i) …"). Items that run together are a list.
    Long items with text between them are paragraphs starting with their label.
  - Indented paragraphs under an item (no number) are ordinary paragraphs.
  - "romanLabels": every numbered point is labelled (i), (ii) … (Money at the Gate's style).
  - "epigraphFirst": the front-matter epigraph opens its part instead of closing it.
  - Drop capitals are joined back to their paragraph; drawings (ornaments) are left out.
  - "corrections" in the JSON fix typos (exact text, applied before headings are cased).
"""
import re
from lxml import etree

import convert_docx as cd

q, ns = cd.q, cd.ns

WORD_NUMBERS = {w: i for i, w in enumerate(
    "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen".split())}


def convert(z, config):
    corrections = config.get("corrections", [])

    def fix(t):
        for a, b in corrections:
            t = t.replace(a, b)
        return t

    doc = etree.fromstring(z.read("word/document.xml"))
    numbering = cd.load_numbering(z)
    paras = [p for p in doc.find("w:body", ns).iter(q("p")) if not cd.in_txbx(p)]
    front_names = [n.upper() for n in config.get("frontMatter", [])]
    chapter_size = config.get("chapterLineSize", 36)
    end_at = config.get("endAt", "").upper()

    # read every paragraph once
    items = []
    for p in paras:
        props = cd.para_props(p)
        spans = []
        for s in cd.spans_of(p):
            s["text"] = fix(s["text"])
            if not s["text"].strip():
                s["marks"] = []  # a bold or italic space carries no emphasis
            if spans and spans[-1]["marks"] == s["marks"]:
                spans[-1]["text"] += s["text"]
            elif s["text"]:
                spans.append(s)
        text = re.sub(r"\s+", " ", "".join(s["text"] for s in spans)).strip()
        rs = [r for r in cd.runs_of(p) if cd.run_text(r).strip()]
        italic = bool(rs) and all(cd.is_on(r.find("w:rPr", ns), "i") for r in rs)
        raw = "".join(cd.run_text(r) for r in cd.runs_of(p))
        items.append({"props": props, "spans": spans, "text": text, "size": cd.max_size(p), "italic": italic,
                      "lead_space": raw[:1].isspace()})

    parts, ch, warnings = [], None, []
    state = "start"  # start -> front -> contents -> body
    drop = ""
    counters = {}
    front_number = -len(front_names)

    def new_part(kind, number, title):
        nonlocal ch, counters
        ch = {"kind": kind, "number": number, "title": title, "body": []}
        parts.append(ch)
        counters = {}

    def add(block):
        ch["body"].append(block)

    def label_for(num):
        numId, ilvl = num
        fmt, lvltext, start = numbering.get(numId, {}).get(ilvl, ("decimal", "%1.", 1))
        counters[numId] = counters.get(numId, start - 1) + 1
        n = counters[numId]
        if fmt == "bullet":
            return None, fmt
        if config.get("romanLabels"):
            # one style for every numbered point, as in Money at the Gate: (i), (ii) …
            return f"({cd.roman(n)})", fmt
        lab = cd.roman(n) if "Roman" in fmt else (chr(96 + n) if "Letter" in fmt else str(n))
        if fmt.startswith("upper"):
            lab = lab.upper()
        return lvltext.replace("%1", lab), fmt

    i = 0
    while i < len(items):
        it = items[i]
        props, spans, text, size = it["props"], it["spans"], it["text"], it["size"]
        i += 1
        if not text:
            continue
        upper = text.upper()
        centred = props["center"]

        # where are we?
        if centred and size >= 28 and upper in front_names:
            front_number_now = front_number + front_names.index(upper)
            new_part("front", front_number_now, cd.title_case(text))
            state = "front"
            continue
        if centred and size >= 28 and upper == "CONTENTS":
            state = "contents"
            continue
        if centred and size >= 28 and upper == "INTRODUCTION":
            new_part("introduction", 0, config.get("introductionTitle", "Introduction"))
            state = "body"
            continue
        m = re.fullmatch(r"Chapter (\w+)", text)
        if m and size >= chapter_size and m.group(1).lower() in WORD_NUMBERS:
            title_lines = []
            while i < len(items) and (not items[i]["text"] or (items[i]["props"]["center"] and items[i]["text"] == items[i]["text"].upper() and items[i]["size"] >= 28)):
                if items[i]["text"]:
                    title_lines.append(items[i]["text"])
                i += 1
            new_part("chapter", WORD_NUMBERS[m.group(1).lower()], cd.title_case(" ".join(title_lines)))
            state = "body"
            continue
        if centred and size >= 28 and upper == "CONCLUSION":
            new_part("conclusion", max(p["number"] for p in parts) + 1, config.get("conclusionTitle", "Conclusion"))
            state = "body"
            continue
        if end_at and centred and upper == end_at:
            break
        if state in ("start", "contents") or ch is None:
            continue

        if props["drop"]:
            drop += text
            continue
        if drop:
            # " remember" after a drop capital "I" is "I remember"
            gap = " " if it["lead_space"] else ""
            spans[0]["text"] = drop + gap + spans[0]["text"].lstrip()
            text = drop + gap + text.lstrip()
            drop = ""

        if state == "front":
            if centred and it["italic"]:
                block = {"style": "blockquote", "spans": [{"text": text, "marks": []}]}
                if config.get("epigraphFirst"):
                    ch["body"].insert(0, block)  # the epigraph opens the part
                else:
                    add(block)
            else:
                add({"style": "normal", "spans": spans})
            continue

        # headings
        if centred and text == upper and re.search(r"[A-Z]", text):
            add({"style": "h2", "spans": [{"text": cd.title_case(text), "marks": []}]})
            counters = {}
            continue
        if centred and it["italic"]:
            add({"style": "h3", "spans": [{"text": text, "marks": []}]})
            continue

        # numbered items
        if props["num"]:
            label, fmt = label_for(props["num"])
            nxt = next((x for x in items[i:] if x["text"]), None)
            runs_on = nxt is not None and nxt["props"]["num"] and nxt["props"]["num"][0] == props["num"][0]
            prev = ch["body"][-1] if ch["body"] else None
            runs_from = prev is not None and prev.get("numId") == props["num"][0] and prev.get("listItem")
            short = len(text.split()) <= 14
            if not runs_on and not runs_from and it["italic"] and short and label:
                add({"style": "h3", "spans": [{"text": f"{label} {text}", "marks": []}]})
                continue
            if runs_on or runs_from or fmt == "bullet":
                add({"style": "normal", "listItem": "bullet" if fmt == "bullet" else "number", "level": 1,
                     "spans": spans, "numId": props["num"][0]})
                continue
            spans = [{"text": label + " ", "marks": []}] + spans
            add({"style": "normal", "spans": spans})
            continue

        add({"style": "normal", "spans": spans})

    if drop:
        warnings.append(f"drop capital {drop!r} not joined")
    return parts, warnings


def to_portable_text(parts, key):
    out = []
    for c in parts:
        slug = c["kind"] if c["kind"] in ("introduction", "conclusion") else cd.slugify(c["title"])
        blocks = []
        for n, b in enumerate(c["body"]):
            bk = key(slug, n)
            children = [{"_type": "span", "_key": key(bk, j), "text": s["text"], "marks": s["marks"]} for j, s in enumerate(b["spans"])]
            block = {"_type": "block", "_key": bk, "style": b["style"], "markDefs": [], "children": children}
            if b.get("listItem"):
                block["listItem"] = b["listItem"]
                block["level"] = b["level"]
            blocks.append(block)
        out.append({"number": c["number"], "kind": c["kind"], "title": c["title"], "slug": slug, "body": blocks})
    return out
