#!/usr/bin/env python3
"""Convert a proofread Word manuscript into chapters for the online reader.

Usage:
  python3 scripts/manuscripts/convert_docx.py <manuscript.docx> <volume-number | book-slug> <out.ts>

  A number targets a DKSE volume (dkseVolume-<n>); anything else is the Bookstore
  slug of another book (book-<slug>), read at /read/books/<slug>.

  If scripts/manuscripts/books/<slug>.json (volume-<n>.json for a volume) exists, it can
  choose another layout ("layout": "headings" -> layout_headings.py, "chapterWords" ->
  layout_chapter_words.py) and gives each figure its picture and
  description, and any table to type in place of a picture of a table.

Rules (from the old DKSE app's importDocx.js, adapted to the manuscripts):
  - Everything before "Introduction" (title, copyright, contents, epigraph) is skipped.
  - "Introduction" / "Conclusion" (large centred) start those sections; the next line is
    their title. Introduction is number 0, Conclusion is the last chapter + 1.
  - A large centred number starts a chapter; the next line is its title.
  - Centred bold lines are section headings (h2); a heading broken over two lines is joined.
  - Roman-numbered list items are subheadings (h3) with their "(i)" label kept.
  - Decimal lists (devotional prayers) and bullets become lists.
  - Italic and bold runs keep their emphasis (scripture is italic in the manuscripts).
  - Drop capitals are joined back to their paragraph.
  - Text boxes become highlighted quotes; text boxes starting "ABOUT" (back pages) end the book.
"""
import hashlib, json, re, sys, zipfile
from lxml import etree

W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
MC = "http://schemas.openxmlformats.org/markup-compatibility/2006"
q = lambda t: "{%s}%s" % (W, t)
ns = {"w": W}

SMALL = {"a", "an", "and", "as", "at", "but", "by", "for", "in", "into", "of", "on", "or", "the", "to", "vs", "with", "from"}


def title_case(s: str) -> str:
    if s != s.upper():
        return s
    words = s.lower().split(" ")
    out = []
    for i, w in enumerate(words):
        core = w.strip("“”\"'(?:!.,")
        if i > 0 and core in SMALL:
            out.append(w)
        else:
            # capitalise first letter, and letters after hyphens
            out.append(re.sub(r"(^|[-“\"(])([a-z’'])", lambda m: m.group(1) + m.group(2).upper(), w))
    return " ".join(out)


def slugify(s: str) -> str:
    s = s.lower().replace("’", "").replace("'", "")
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def in_txbx(el) -> bool:
    for a in el.iterancestors():
        if a.tag == q("txbxContent") or a.tag == "{%s}Fallback" % MC:
            return True
    return False


def run_text(r) -> str:
    out = []
    for el in r:
        if el.tag == q("t"):
            out.append(el.text or "")
        elif el.tag in (q("tab"), q("br"), q("cr")):
            out.append(" ")
    return "".join(out)


def para_props(p):
    pPr = p.find("w:pPr", ns)
    jc = pPr.find("w:jc", ns) if pPr is not None else None
    num = pPr.find("w:numPr", ns) if pPr is not None else None
    numId = None
    if num is not None and num.find("w:numId", ns) is not None:
        numId = (num.find("w:numId", ns).get(q("val")), (num.find("w:ilvl", ns).get(q("val")) if num.find("w:ilvl", ns) is not None else "0"))
    style = pPr.find("w:pStyle", ns) if pPr is not None else None
    return {
        "center": jc is not None and jc.get(q("val")) == "center",
        "num": numId,
        "style": style.get(q("val")) if style is not None else "",
        "drop": pPr is not None and pPr.find("w:framePr", ns) is not None,
    }


def runs_of(p):
    """Direct runs of the paragraph (incl. inside hyperlinks/ins), excluding text boxes."""
    return [r for r in p.iter(q("r")) if not in_txbx(r) and r.getparent().tag != q("del")]


def is_on(rPr, tag):
    if rPr is None:
        return False
    el = rPr.find("w:" + tag, ns)
    return el is not None and el.get(q("val")) not in ("0", "false")


def spans_of(p):
    spans = []
    for r in runs_of(p):
        t = run_text(r)
        if not t:
            continue
        rPr = r.find("w:rPr", ns)
        marks = [m for m, tag in (("strong", "b"), ("em", "i")) if is_on(rPr, tag)]
        if spans and spans[-1]["marks"] == marks:
            spans[-1]["text"] += t
        else:
            spans.append({"text": t, "marks": marks})
    # tidy whitespace
    for s in spans:
        s["text"] = re.sub(r"[  ]{2,}", " ", s["text"])
    if spans:
        spans[0]["text"] = spans[0]["text"].lstrip()
        spans[-1]["text"] = spans[-1]["text"].rstrip()
    return [s for s in spans if s["text"]]


def max_size(p):
    sz = [int(s.get(q("val"))) for r in runs_of(p) for s in r.findall("w:rPr/w:sz", ns) if run_text(r).strip()]
    return max(sz) if sz else 0


def all_bold(p):
    rs = [r for r in runs_of(p) if run_text(r).strip()]
    return bool(rs) and all(is_on(r.find("w:rPr", ns), "b") for r in rs)


def txbx_texts(p):
    out = []
    for tb in p.iter(q("txbxContent")):
        if any(a.tag == "{%s}Fallback" % MC for a in tb.iterancestors()):
            continue
        lines = [re.sub(r"\s+", " ", "".join(t.text or "" for t in pp.iter(q("t")))).strip() for pp in tb.iter(q("p"))]
        txt = " ".join(l for l in lines if l)
        if txt:
            out.append(txt)
    return out


def load_numbering(z):
    try:
        x = etree.fromstring(z.read("word/numbering.xml"))
    except KeyError:
        return {}
    abstract = {}
    for a in x.findall("w:abstractNum", ns):
        lv = {}
        for l in a.findall("w:lvl", ns):
            fmt = l.find("w:numFmt", ns)
            txt = l.find("w:lvlText", ns)
            st = l.find("w:start", ns)
            lv[l.get(q("ilvl"))] = (
                fmt.get(q("val")) if fmt is not None else "decimal",
                txt.get(q("val")) if txt is not None else "%1.",
                int(st.get(q("val"))) if st is not None else 1,
            )
        abstract[a.get(q("abstractNumId"))] = lv
    nums = {}
    for n in x.findall("w:num", ns):
        aid = n.find("w:abstractNumId", ns).get(q("val"))
        nums[n.get(q("numId"))] = abstract.get(aid, {})
    return nums


def roman(n: int) -> str:
    vals = [(10, "x"), (9, "ix"), (5, "v"), (4, "iv"), (1, "i")]
    out = ""
    for v, s in vals:
        while n >= v:
            out += s
            n -= v
    return out


def key(*parts) -> str:
    return hashlib.sha1("|".join(map(str, parts)).encode()).hexdigest()[:12]


def convert(path, volume):
    z = zipfile.ZipFile(path)
    doc = etree.fromstring(z.read("word/document.xml"))
    numbering = load_numbering(z)
    body = doc.find("w:body", ns)
    chapters = []
    ch = None
    expect_title = False
    drop = ""
    counters = {}
    last_heading_raw = None  # text of the previous paragraph if it was a heading
    done = False

    def add(block):
        ch["body"].append(block)

    for p in body.iter(q("p")):
        if done:
            break
        if in_txbx(p):
            continue
        props = para_props(p)
        spans = spans_of(p)
        text = "".join(s["text"] for s in spans).strip()
        size = max_size(p)

        # section starts
        if props["center"] and size >= 80 and re.fullmatch(r"\d{1,2}", text):
            ch = {"number": int(text), "kind": "chapter", "title": None, "body": []}
            chapters.append(ch)
            expect_title, counters, last_heading_raw = True, {}, None
            continue
        if props["center"] and size >= 40 and text in ("Introduction", "Conclusion"):
            kind = text.lower()
            number = 0 if kind == "introduction" else max(c["number"] for c in chapters) + 1
            ch = {"number": number, "kind": kind, "title": None, "body": []}
            chapters.append(ch)
            expect_title, counters, last_heading_raw = True, {}, None
            continue
        if ch is None:
            continue

        # text boxes: pull quotes, or back pages (end of book)
        boxes = txbx_texts(p)
        if boxes:
            if any(b.upper().startswith("ABOUT ") for b in boxes):
                done = True
                break
            for b in dict.fromkeys(boxes):
                add({"style": "blockquote", "spans": [{"text": b, "marks": []}]})

        if not text:
            continue
        if expect_title:
            ch["title"] = title_case(re.sub(r"\s+", " ", text))
            expect_title = False
            continue
        if props["drop"]:
            drop += text
            continue
        if drop:
            spans[0]["text"] = drop + spans[0]["text"]
            text = drop + text
            drop = ""

        # headings
        if props["center"] and all_bold(p) and text == text.upper() and re.search(r"[A-Z]", text):
            heading = re.sub(r"\s+", " ", text)
            prev = ch["body"][-1] if ch["body"] else None
            if prev and prev.get("style") == "h2" and last_heading_raw and re.search(r"\b(AND|THE|OF|FOR|TO|LAST)$", last_heading_raw):
                last_heading_raw = last_heading_raw + " " + heading
                prev["spans"] = [{"text": title_case(last_heading_raw), "marks": []}]
            else:
                last_heading_raw = heading
                add({"style": "h2", "spans": [{"text": title_case(heading), "marks": []}]})
            counters = {}
            continue
        last_heading_raw = None

        # lists
        if props["num"]:
            numId, ilvl = props["num"]
            fmt, lvltext, start = numbering.get(numId, {}).get(ilvl, ("decimal", "%1.", 1))
            if fmt in ("lowerRoman", "upperRoman", "lowerLetter", "upperLetter"):
                counters[numId] = counters.get(numId, start - 1) + 1
                n = counters[numId]
                label = roman(n) if "Roman" in fmt else chr(96 + n)
                if fmt.startswith("upper"):
                    label = label.upper()
                label = lvltext.replace("%1", label)
                add({"style": "h3", "spans": [{"text": f"{label} {text}", "marks": []}]})
                continue
            kind = "bullet" if fmt == "bullet" else "number"
            prev = ch["body"][-1] if ch["body"] else None
            # bullets inside a numbered list nest under the item before them, so numbering carries on
            level = 2 if kind == "bullet" and prev and prev.get("listItem") == "number" else (prev["level"] if kind == "bullet" and prev and prev.get("listItem") == "bullet" else 1)
            add({"style": "normal", "listItem": kind, "level": level, "spans": spans})
            continue
        if props["style"] == "ListParagraph" and ch["body"] and ch["body"][-1].get("listItem"):
            # continuation line of the previous list item
            prev = ch["body"][-1]
            prev["spans"][-1]["text"] += " "
            prev["spans"].extend(spans)
            continue

        add({"style": "normal", "spans": spans})

    # to Portable Text
    out = []
    for c in chapters:
        slug = c["kind"] if c["kind"] != "chapter" else slugify(c["title"])
        blocks = []
        for i, b in enumerate(c["body"]):
            bk = key(volume, slug, i)
            children = [{"_type": "span", "_key": key(bk, j), "text": s["text"], "marks": s["marks"]} for j, s in enumerate(b["spans"])]
            block = {"_type": "block", "_key": bk, "style": b["style"], "markDefs": [], "children": children}
            if b.get("listItem"):
                block["listItem"] = b["listItem"]
                block["level"] = b["level"]
            blocks.append(block)
        out.append({"number": c["number"], "kind": c["kind"], "title": c["title"], "slug": slug, "body": blocks})
    return out


def book_config(target):
    """scripts/manuscripts/books/<slug>.json, for books with their own layout, figures or tables."""
    import os
    name = f"volume-{target}" if str(target).isdigit() else target
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "books", f"{name}.json")
    return json.load(open(path, encoding="utf-8")) if os.path.exists(path) else None


if __name__ == "__main__":
    src, target, dest = sys.argv[1], sys.argv[2], sys.argv[3]
    if target.isdigit():
        volume, book = int(target), None
    elif re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", target):
        volume, book = None, target
    else:
        sys.exit(f"Not a volume number or a book slug: {target!r}")
    config = book_config(target)
    if config and config.get("layout") == "headings":
        import os
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import layout_headings

        parsed, warnings = layout_headings.convert(zipfile.ZipFile(src), config)
        chapters = layout_headings.to_portable_text(parsed, config, lambda *p: key(target, *p))
        for w in warnings:
            print("WARNING:", w)
    elif config and config.get("layout") == "chapterWords":
        import os
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import layout_chapter_words

        parsed, warnings = layout_chapter_words.convert(zipfile.ZipFile(src), config)
        chapters = layout_chapter_words.to_portable_text(parsed, lambda *p: key(target, *p))
        for w in warnings:
            print("WARNING:", w)
    else:
        chapters = convert(src, volume if volume is not None else book)

    def words(c):
        return sum(len(s["text"].split()) for b in c["body"] if b["_type"] == "block" for s in b["children"])

    total = sum(words(c) for c in chapters)
    for c in chapters:
        extra = sum(b["_type"] != "block" for b in c["body"])
        print(f'{c["number"]:>2} {c["kind"]:<12} {c["title"][:40]:<40} {len(c["body"]):>4} blocks {words(c):>6} words {100*words(c)/total:5.1f}%  {extra} fig/tbl  /{c["slug"]}')
    name = re.sub(r"\W", "", dest.split("/")[-1].rsplit(".", 1)[0].title())
    with open(dest, "w", encoding="utf-8") as f:
        f.write("// Generated by scripts/manuscripts/convert_docx.py — do not edit by hand; re-run the converter.\n")
        f.write('import type { ImportChapter } from "./types";\n\n')
        if volume is not None:
            f.write(f"export const volume = {volume};\n\n")
        else:
            f.write(f"export const book = {json.dumps(book)};\n\n")
        f.write("export const chapters: ImportChapter[] = ")
        f.write(json.dumps(chapters, ensure_ascii=False, indent=1))
        f.write(";\n")
