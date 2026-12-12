"""Converter for manuscripts laid out with "CHAPTER N" lines and Heading 1 titles
(first used for Business Beyond the Strategic Plan). Chosen by "layout": "headings"
in scripts/manuscripts/books/<slug>.json; the DKSE layout in convert_docx.py is unchanged.

Rules:
  - Before the Heading 1 "Introduction", only the parts named in "frontMatter" (e.g.
    Acknowledgements, Preface) are kept, as front matter numbered below 0; the title page,
    copyright page and contents are skipped.
  - "corrections" in the JSON fix typos (exact text, applied before headings are cased);
    "notes" can insert a missing note and renumber note superscripts in a chapter.
  - Heading 1 "Introduction": introduction (0); the next line is its title.
    "CHAPTER N" line: chapter N; the next Heading 1 is its title.
    Heading 1 "Conclusion - <title>": the conclusion (last chapter + 1).
    Heading 1 "PILLAR I-LEADERSHIP" (or similar): a named section ("Pillar I: Leadership")
    stored on the chapters that follow it.
  - A centred italic line straight after a title is the epigraph (quote).
  - Centred ALL-CAPS lines are headings (h2); consecutive ones are joined. A short centred
    line right after a heading is its subtitle ("First Action: Retraction", as h3).
  - "Chapter N Principles" lines are headings.
  - Figures (pictures and SmartArt) take their file and description from the book's JSON,
    keyed by caption ("fig-3", "table-2"). Captions come from the centred "Fig. N: …" line
    after the figure, or from a caption text box in the same paragraph. A table in the JSON
    replaces a picture of a table with a real one.
  - Word tables become tables (merged cells kept). Their caption follows them.
  - Text boxes become highlighted quotes. A text box starting "ABOUT " ends the book.
  - Options in the JSON for other manuscripts (first used for Termites in the Guestroom):
    "chapterNumberSize": a large centred number line of at least this size (half-points)
    starts chapter N; the next Heading 1 or centred line is its title.
    "frontMatterSize": smallest size of a front-matter heading (default 40).
    "headingSizes": centred lines of these sizes are headings (h2) even when not in capitals.
    "shapeFigures": drawings made of Word shapes (no picture inside) are figures too.
    "skipOrnaments": a picture with no caption before the first text of a chapter is a
    decoration and is left out.
    "italicSubheadings": italic roman/letter items can be subheadings too.
    "consistentLists": a lettered/roman list becomes subheadings only if every item reads
    as one (otherwise all stay paragraphs).
    "skipParagraphs": exact paragraph texts to leave out (a figure's title typed outside it).
    "appendToPrevious": exact paragraph texts that continue the paragraph before them.
    A drawing whose caption box is in the next paragraph counts as one figure.
  - Options first used for Digital Assets and the Kingdom Wealth Transfer (DKSE Vol 3), all off by default:
    "boxTableCaptions": a "Table N: …" caption in a text box under a table captions it.
    "tableCaptions": captions for uncaptioned tables, in order ([{"key": "table-2", "caption": …}]).
    "renumberTables": table keys whose first column (S/N) is renumbered 1, 2, 3….
    "boldLeadColon": glossary entries "Term" (bold) + ": text" get the colon inside the bold.
    "replaceBlocks": [{"contains" | with "exact"/"startsWith": true, "spans": [{text, marks}]}] rewrites
    a whole paragraph (scripture placeholders filled in with their italics, list items reordered).
  - Options first used for Truth Untold, all off by default:
    "partLineSize": part-name lines are this size and may have no letters ("666 –").
    "partSubtitleSize": the line under a part's name is kept in the part, after " — ".
    "joinHeadings": first lines of headings broken over two centred lines, joined to the next.
    "subtitleLines": regexes for a chapter subtitle ("(Second Pattern of “3”)") — epigraph at the
    start of the chapter, left out where the manuscript repeats it.
    "makeHeadings": [{"text", "as", "style"}] turns one paragraph or list item into a subheading.
  - Numbered lists broken up by paragraphs keep their numbers: short items become
    subheadings ("3. Determine your disciplines"), long ones paragraphs starting "3. ".
  - Roman/letter numbered items become subheadings "(i) …" when short, otherwise
    paragraphs starting "(i) ".
  - Note numbers (superscript digits) are kept as superscript; superscript o/O/0 after a
    number is a degree sign (360°). The NOTES section goes at the end of the conclusion,
    numbered, with web addresses as links.
"""
import json, re
from lxml import etree

W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
MC = "http://schemas.openxmlformats.org/markup-compatibility/2006"
A = "http://schemas.openxmlformats.org/drawingml/2006/main"
R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
DGM = "http://schemas.openxmlformats.org/drawingml/2006/diagram"
q = lambda t: "{%s}%s" % (W, t)
ns = {"w": W}


def in_box(el):
    """Inside a text box or the old-Word fallback copy of a drawing."""
    return any(a.tag in (q("txbxContent"), "{%s}Fallback" % MC) for a in el.iterancestors())


def is_on(rPr, tag):
    if rPr is None:
        return False
    el = rPr.find("w:" + tag, ns)
    return el is not None and el.get(q("val")) not in ("0", "false")


def run_text(r):
    out = []
    for el in r:
        if el.tag == q("t"):
            out.append(el.text or "")
        elif el.tag in (q("tab"), q("br"), q("cr")):
            out.append(" ")
    return "".join(out)


def runs_of(p):
    return [r for r in p.iter(q("r")) if not in_box(r) and r.getparent().tag != q("del")]


def spans_of(p, title_case=None):
    spans, prev_text = [], ""
    for r in runs_of(p):
        t = run_text(r)
        if not t:
            continue
        rPr = r.find("w:rPr", ns)
        va = rPr.find("w:vertAlign", ns) if rPr is not None else None
        sup = va is not None and va.get(q("val")) == "superscript"
        marks = [m for m, tag in (("strong", "b"), ("em", "i")) if is_on(rPr, tag)]
        if sup:
            core = t.strip()
            if core in ("o", "O", "0") and re.search(r"\d$", prev_text):
                t = "°" + (" " if t.endswith(" ") else "")
            elif re.fullmatch(r"\d+", core):
                # note number, as superscript
                if t.startswith(" ") and spans:
                    spans[-1]["text"] += " "
                spans.append({"text": core, "marks": ["sup"]})
                prev_text += core
                if t.endswith(" "):
                    spans.append({"text": " ", "marks": []})
                continue
        if spans and spans[-1]["marks"] == marks:
            spans[-1]["text"] += t
        else:
            spans.append({"text": t, "marks": marks})
        prev_text += t
    for s in spans:
        s["text"] = re.sub(r"[  ]{2,}", " ", s["text"])
    if spans:
        spans[0]["text"] = spans[0]["text"].lstrip()
        spans[-1]["text"] = spans[-1]["text"].rstrip()
    for s in spans:
        s["text"] = correct(s["text"])
    # merge neighbours with the same marks again (after whitespace tidy)
    out = []
    for s in spans:
        if not s["text"]:
            continue
        if out and out[-1]["marks"] == s["marks"]:
            out[-1]["text"] += s["text"]
        else:
            out.append(s)
    return out


def plain(spans):
    return "".join(s["text"] for s in spans).strip()


def max_size(p):
    sz = [int(s.get(q("val"))) for r in runs_of(p) for s in r.findall("w:rPr/w:sz", ns) if run_text(r).strip()]
    return max(sz) if sz else 0


def all_italic(p):
    rs = [r for r in runs_of(p) if run_text(r).strip()]
    return bool(rs) and all(is_on(r.find("w:rPr", ns), "i") for r in rs)


def all_bold(p):
    rs = [r for r in runs_of(p) if run_text(r).strip()]
    return bool(rs) and all(is_on(r.find("w:rPr", ns), "b") for r in rs)


def mostly_italic(p):
    """Italic apart from punctuation (a full stop left upright after an italic line)."""
    rs = [r for r in runs_of(p) if re.search(r"\w", run_text(r))]
    return bool(rs) and all(is_on(r.find("w:rPr", ns), "i") for r in rs)


def para_props(p):
    pPr = p.find("w:pPr", ns)
    get = lambda path: pPr.find(path, ns) if pPr is not None else None
    jc, num, style = get("w:jc"), get("w:numPr"), get("w:pStyle")
    numId = None
    if num is not None and num.find("w:numId", ns) is not None:
        ilvl = num.find("w:ilvl", ns)
        numId = (num.find("w:numId", ns).get(q("val")), ilvl.get(q("val")) if ilvl is not None else "0")
        if numId[0] == "0":
            numId = None
    return {
        "center": jc is not None and jc.get(q("val")) == "center",
        "num": numId,
        "style": style.get(q("val")) if style is not None else "",
        "drop": get("w:framePr") is not None,
    }


def box_texts(p):
    out = []
    for tb in p.iter(q("txbxContent")):
        if any(a.tag == "{%s}Fallback" % MC for a in tb.iterancestors()):
            continue
        lines = [re.sub(r"\s+", " ", "".join(t.text or "" for t in pp.iter(q("t")))).strip() for pp in tb.iter(q("p"))]
        txt = correct(" ".join(l for l in lines if l))
        if txt:
            out.append(txt)
    return list(dict.fromkeys(out))


SHAPES = [False]  # "shapeFigures" from the book's JSON
ORNAMENT_PX = [0]  # "ornamentMaxHeight": pictures this short (px) are decoration
ROMAN_LABELS = [False]  # "romanLabels": every numbered point labelled (i), (ii) …
SAME_LISTS = [False]  # "consistentLists" from the book's JSON
ITALIC_HEADS = [False]  # "italicSubheadings" from the book's JSON
SINGLE_HEADS = [False]  # "singleItemHeadings" from the book's JSON


WP = "http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"


def is_ornament(p):
    """A thin picture (a rule or flourish between sections), when "ornamentMaxHeight" is set."""
    if not ORNAMENT_PX[0]:
        return False
    sizes = [int(e.get("cy")) // 9525 for e in p.iter("{%s}extent" % WP)]
    return bool(sizes) and all(h <= ORNAMENT_PX[0] for h in sizes)


def has_figure(p):
    if is_ornament(p):
        return False
    for b in p.iter("{%s}blip" % A):
        if not any(a.tag == "{%s}Fallback" % MC for a in b.iterancestors()):
            return True
    if any(el.tag == "{%s}relIds" % DGM for el in p.iter()):
        return True
    if SHAPES[0]:
        return any(not in_box(d) for d in p.iter(q("drawing")))
    return False


CAPTION = re.compile(r"^(Fig(?:ure)?|Table)\.?\s*(\d+)\s*[:.]?\s*(.*)$", re.I)


def caption_of(text):
    """("fig-3", "Fig. 3: The Archer’s Concept") or None."""
    m = CAPTION.match(text.strip())
    if not m:
        return None
    kind = "table" if m.group(1).lower() == "table" else "fig"
    n, rest = int(m.group(2)), m.group(3).strip()
    label = f"Table {n}" if kind == "table" else f"Fig. {n}"
    return f"{kind}-{n}", f"{label}: {rest}" if rest else label


def load_numbering(z):
    try:
        x = etree.fromstring(z.read("word/numbering.xml"))
    except KeyError:
        return {}
    abstract = {}
    for a in x.findall("w:abstractNum", ns):
        lv = {}
        for l in a.findall("w:lvl", ns):
            fmt, txt, st = l.find("w:numFmt", ns), l.find("w:lvlText", ns), l.find("w:start", ns)
            lv[l.get(q("ilvl"))] = (
                fmt.get(q("val")) if fmt is not None else "decimal",
                txt.get(q("val")) if txt is not None else "%1.",
                int(st.get(q("val"))) if st is not None else 1,
            )
        abstract[a.get(q("abstractNumId"))] = lv
    nums = {}
    for n in x.findall("w:num", ns):
        nums[n.get(q("numId"))] = dict(abstract.get(n.find("w:abstractNumId", ns).get(q("val")), {}))
        for o in n.findall("w:lvlOverride", ns):
            so = o.find("w:startOverride", ns)
            lvl = o.get(q("ilvl"))
            if so is not None and lvl in nums[n.get(q("numId"))]:
                f, t, _ = nums[n.get(q("numId"))][lvl]
                nums[n.get(q("numId"))][lvl] = (f, t, int(so.get(q("val"))))
    return nums


def roman(n):
    out = ""
    for v, s in ((10, "x"), (9, "ix"), (5, "v"), (4, "iv"), (1, "i")):
        while n >= v:
            out += s
            n -= v
    return out


class Counter:
    """Word list numbering: counts per list and level; a higher level resets the deeper ones."""

    def __init__(self, numbering):
        self.numbering, self.counts = numbering, {}

    def next(self, numId, ilvl):
        fmt, text, start = self.numbering.get(numId, {}).get(ilvl, ("decimal", "%1.", 1))
        lv = int(ilvl)
        c = self.counts.setdefault(numId, {})
        c[lv] = c.get(lv, start - 1) + 1
        for deeper in [k for k in c if k > lv]:
            del c[deeper]
        n = c[lv]
        if fmt in ("lowerRoman", "upperRoman"):
            label = roman(n)
        elif fmt in ("lowerLetter", "upperLetter"):
            label = chr(96 + n)
        else:
            label = str(n)
        if fmt.startswith("upper"):
            label = label.upper()
        return fmt, text.replace("%1", label).replace("%" + str(lv + 1), label), n


def cell_lines(tc, counter):
    lines, bullets = [], 0
    for p in tc.findall("w:p", ns):
        props = para_props(p)
        t = plain(spans_of(p))
        if not t:
            continue
        if props["num"]:
            fmt, label, _ = counter.next(*props["num"])
            if fmt == "bullet":
                bullets += 1
            else:
                t = f"{label} {t}"
        if lines and lines[-1].endswith("/"):
            lines[-1] += t  # "Product/" + "customer relationship"
        else:
            lines.append(t)
    return lines, bullets


def convert_table(tbl, counter):
    grid = []  # rows of cells; each cell {text, bullets, rowSpan, colSpan}
    origin = {}  # column -> cell dict that a vertical merge continues
    for tr in tbl.findall("w:tr", ns):
        row, col = [], 0
        for tc in tr.findall("w:tc", ns):
            pr = tc.find("w:tcPr", ns)
            span = int(pr.find("w:gridSpan", ns).get(q("val"))) if pr is not None and pr.find("w:gridSpan", ns) is not None else 1
            vm = pr.find("w:vMerge", ns) if pr is not None else None
            if vm is not None and vm.get(q("val")) != "restart":
                if col in origin:
                    origin[col]["rowSpan"] = origin[col].get("rowSpan", 1) + 1
                col += span
                continue
            lines, bullets = cell_lines(tc, counter)
            bold = all(is_on(r.find("w:rPr", ns), "b") for r in tc.iter(q("r")) if run_text(r).strip()) and bool(lines)
            cell = {"text": "\n".join(lines), "bold": bold}
            if bullets and bullets * 2 >= len(lines):
                cell["bullets"] = True
            if span > 1:
                cell["colSpan"] = span
            if vm is not None:
                origin[col] = cell
            else:
                origin.pop(col, None)
            row.append(cell)
            col += span
        grid.append(row)
    # first row: column headings; a first column in bold: row headings
    for c in grid[0]:
        c["header"] = True
    if len(grid) > 1 and all(r and r[0]["bold"] for r in grid[1:] if r):
        for r in grid[1:]:
            if r:
                r[0]["header"] = True
    for r in grid:
        for c in r:
            c.pop("bold", None)
    return grid


KEEP_CAPS = {"DNA", "GOLD", "GOLD®", "SPC", "KPI", "KPIS", "ICT", "CEO", "PDPS", "SOP", "SOPS", "HR", "BNC"}


def title_case(s, small=frozenset("a an and as at but by for in into of on or the to vs with from".split())):
    if s != s.upper():
        return s
    out = []
    for i, w in enumerate(s.split(" ")):
        core = w.strip("“”\"'(?:!.,")
        if core.upper() in KEEP_CAPS or re.search(r"\d", core):
            out.append(w if core.upper() != "KPIS" else w.replace("KPIS", "KPIs"))
            continue
        w = w.lower()
        if i > 0 and core.lower() in small:
            out.append(w)
        else:
            out.append(re.sub(r"(^|[-“\"(/])([a-z’'])", lambda m: m.group(1) + m.group(2).upper(), w))
    return " ".join(out)


def tidy_heading(t):
    """Headings drop a trailing colon or full stop."""
    return re.sub(r"\s*[:.]$", "", t.strip())


WORD_NUMBERS = {w: i for i, w in enumerate(
    "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen "
    "sixteen seventeen eighteen nineteen twenty".split())}


def slugify(s):
    s = s.lower().replace("’", "").replace("'", "").replace("®", "")
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def is_caps_heading(text):
    letters = re.sub(r"[^A-Za-z]", "", text)
    return len(letters) >= 3 and text == text.upper()


URL = re.compile(r"https?://\S+")

CORRECTIONS = []  # [find, replace] pairs from the book's JSON


CASE_FIXES = []  # [find, replace] applied after headings are cased ("Re-Defined" -> "Re-defined")


def case_fix(t):
    for a, b in CASE_FIXES:
        t = t.replace(a, b)
    return t


SMALL = frozenset("a an and as at but by for in into of on or the to vs with from up".split())


def small_words(t):
    """"The Law Of The Eagle" -> "The Law of the Eagle" (first word and a label kept)."""
    words = t.split(" ")
    out = []
    for i, w in enumerate(words):
        first = i == 0 or (i == 1 and re.fullmatch(r"\(\w+\)|\d+\.", words[0]))
        last = i == len(words) - 1  # "Scenario A" keeps its letter
        out.append(w.lower() if not first and not last and w.lower() in SMALL and w[:1].isupper() else w)
    return " ".join(out)


REGEX_CORRECTIONS = []


def correct(t):
    for a, b in CORRECTIONS:
        t = t.replace(a, b)
    for a, b in REGEX_CORRECTIONS:
        t = re.sub(a, b, t)
    return t


def convert(z, config):
    CORRECTIONS[:] = config.get("corrections", [])
    # "regexCorrections": [pattern, replacement] — e.g. a word cut off at the end of a line ("wors$")
    REGEX_CORRECTIONS[:] = config.get("regexCorrections", [])
    CASE_FIXES[:] = config.get("caseFixes", [])
    SHAPES[0] = bool(config.get("shapeFigures"))
    SAME_LISTS[0] = bool(config.get("consistentLists"))
    ITALIC_HEADS[0] = bool(config.get("italicSubheadings"))
    SINGLE_HEADS[0] = bool(config.get("singleItemHeadings"))
    ORNAMENT_PX[0] = int(config.get("ornamentMaxHeight", 0))
    ROMAN_LABELS[0] = bool(config.get("romanLabels"))
    part_re = re.compile(config["partPattern"]) if config.get("partPattern") else None
    title_size = config.get("titleSize")  # centred lines this large after a chapter number: its title
    sections = config.get("sections", {})  # {"INTRODUCTION": {"kind": "introduction", "title": …}}
    skip_from = config.get("skipFrom", [])  # e.g. CONTENTS: skipped until the next part starts
    italic_subheads = bool(config.get("centredItalicSubheadings"))
    bold_subheads = bool(config.get("centredBoldSubheadings"))  # centred bold lines in sentence case = h2
    dedication_drop = bool(config.get("dedicationDropCap"))
    notes_start = config.get("notesStart")
    front = config.get("frontMatter", [])
    front_size = config.get("frontMatterSize", 40)
    number_size = config.get("chapterNumberSize")
    number_exact = bool(config.get("chapterNumberExact"))
    # "chapterPattern": {"regex": "^PRINCIPLE #(\\d+):?(.*)$", "offset": 1, "titlePrefix": "Principle {n}: "}
    #   any paragraph matching starts chapter n + offset; group 2 (or the next line) is its title
    chapter_cfg = config.get("chapterPattern")
    chapter_re = re.compile(chapter_cfg["regex"]) if chapter_cfg else None
    # "sectionChapters": Heading 1 lines that start a chapter ({"match", "chapter", "title"}) or
    #   set the section for later chapters and open the next one ({"match", "part", "opensChapter"})
    section_chapters = config.get("sectionChapters", [])
    # "manualNumberedSubheadings": bold "1. Wisdom" lines typed by hand = numbered subheadings
    manual_numbers = bool(config.get("manualNumberedSubheadings"))
    # "separateHeadings": caps headings never joined to the heading above ({"TEXT": "h2" | "h3"})
    separate = config.get("separateHeadings", {})
    # "lessonPattern": {"regex": "^LESSON\\s*#\\s*(\\d+)\\s*(.*)$", "label": "Lesson {n}"} — a text box with it
    #   is a highlighted quote starting "Lesson n:" in bold; a line with only the label is an h3
    lesson_cfg = config.get("lessonPattern")
    lesson_re = re.compile(lesson_cfg["regex"]) if lesson_cfg else None
    stop_at = config.get("stopAt", [])  # a line that ends the book (e.g. "OTHER BOOKS BY THE AUTHOR")  # only that size (the title page may have a bigger number)
    heading_sizes = config.get("headingSizes") or ([config["headingSize"]] if config.get("headingSize") else [])
    skip_ornaments = bool(config.get("skipOrnaments"))
    notes_cfg = config.get("notes", {})
    doc = etree.fromstring(z.read("word/document.xml"))
    counter = Counter(load_numbering(z))
    body = doc.find("w:body", ns)
    chapters, ch, part = [], None, None
    skipping, part_lines, title_lines = False, None, None
    expect_title, drop, done, in_notes = False, "", False, False
    note_n = 0
    last_heading = None  # (block, raw text) when the previous paragraph was a heading
    warnings = []

    def add(block):
        ch["body"].append(block)
        return block

    def new_part(kind, number, title=None):
        nonlocal ch, expect_title, last_heading
        ch = {"number": number, "kind": kind, "title": title, "part": part if kind == "chapter" else None, "body": []}
        chapters.append(ch)
        expect_title, last_heading = title is None, None

    def pending_media():
        for b in reversed(ch["body"][-3:]):
            if b["type"] in ("figure", "table") and not b.get("key"):
                return b
        return None

    for el in body:
        if done:
            break
        if el.tag == q("tbl"):
            if ch is not None and not in_notes:
                add({"type": "table", "rows": convert_table(el, counter)})
                last_heading = None
            continue
        if el.tag != q("p"):
            continue
        p = el
        props = para_props(p)
        spans = spans_of(p)
        text = plain(spans)

        # --- structure (options for books laid out without Word heading styles) ---
        size = max_size(p)
        if part_lines is not None:
            # lines naming a part ("PART ONE" / "ECONOMIC PROSPERITY" / "RE-DEFINED")
            # "partLineSize" (first used for Truth Untold): part lines are this size, and a line with
            # no lower-case letters counts too ("666 –" + "THE CODE OF THE ANTICHRIST")
            part_size = config.get("partLineSize")
            caps_line = is_caps_heading(text) or (part_size and text and not re.search(r"[a-z]", text))
            if text and props["center"] and size >= (part_size or title_size or 32) and caps_line:
                part_lines.append(re.sub(r"\s+", " ", text))
                continue
            if text:
                part = f"{part_lines[0]}: {title_case(' '.join(part_lines[1:]))}" if len(part_lines) > 1 else part_lines[0]
                part = case_fix(part)
                part_lines = None
                if props["center"] and (all_italic(p) or mostly_italic(p)) and not re.fullmatch(r"\d{1,2}", text):
                    continue  # a part's subtitle, e.g. "(Value Addition & Business Growth)"
                if config.get("partSubtitleSize") and props["center"] and size == config["partSubtitleSize"]:
                    # "partSubtitleSize": the line under a part's name is its subtitle, kept after a dash
                    part = case_fix(f"{part} — {re.sub(chr(92) + 's+', ' ', text).strip()}")
                    continue
        if part_re and text and props["center"] and part_re.fullmatch(re.sub(r"\s+", " ", text)):
            part_lines = [title_case(re.sub(r"\s+", " ", text))]
            skipping = False
            continue
        if title_lines is not None:
            if text and props["center"] and size >= title_size:
                title_lines.append(re.sub(r"\s+", " ", text))
                continue
            if text:
                m = re.fullmatch(r"Disease\s*#\s*(\d+)", title_lines[0], re.I)
                rest = title_case(" ".join(title_lines[1:] if m else title_lines))
                ch["title"] = case_fix(f"Disease {m.group(1)}: {rest}" if m else rest)
                title_lines, expect_title = None, False
        if text and props["center"] and text in sections:
            sec = sections[text]
            number = 0 if sec["kind"] == "introduction" else max(c["number"] for c in chapters) + 1
            new_part(sec["kind"], number, sec.get("title"))
            skipping = False
            continue
        if text and props["center"] and text in skip_from:
            skipping = True
            continue
        if dedication_drop and ch is None and props["drop"] and "DEDICATION" in front:
            new_part("front", front.index("DEDICATION") - len(front), "Dedication")
        if props["style"] == "Heading1":
            t = re.sub(r"\s+", " ", text).strip()
            sec = next((x for x in section_chapters if x["match"] == t), None)
            if sec and "chapter" in sec:
                new_part("chapter", sec["chapter"], sec["title"])
                continue
            if sec:
                part = sec["part"]
                new_part("chapter", sec["opensChapter"], None)
                ch["placeholder"], expect_title = True, False
                continue
            m = re.match(r"PILLAR\s+([IVX]+)\s*[-–]\s*(.+)$", t, re.I)
            if t.lower() == "introduction":
                new_part("introduction", 0, config.get("introductionTitle"))
                continue
            if t.lower().startswith("conclusion"):
                title = re.sub(r"^conclusion\s*[-–:]?\s*", "", t, flags=re.I) or "Conclusion"
                new_part("conclusion", max(c["number"] for c in chapters) + 1, correct(title))
                continue
            if m:
                part = f"Pillar {m.group(1).upper()}: {title_case(m.group(2).strip().upper())}"
                continue
            if ch is not None and expect_title:
                ch["title"] = case_fix(title_case(t))
                expect_title = False
                continue
        if text.strip() in front and (props["center"] or config.get("frontMatterAnyAlign")) and max_size(p) >= front_size and (ch is None or ch["kind"] == "front"):
            # front matter, shown before the introduction (numbered below 0)
            new_part("front", front.index(text.strip()) - len(front), case_fix(title_case(text.strip())))
            skipping = False
            continue
        m = re.fullmatch(r"CHAPTER\s+(\d+)", text)
        if m and not props["center"]:
            new_part("chapter", int(m.group(1)))
            continue
        if number_size and props["center"] and re.fullmatch(r"\d{1,2}", text) and (max_size(p) == number_size if number_exact else max_size(p) >= number_size):
            new_part("chapter", int(text))
            skipping = False
            if title_size:
                title_lines = []
            continue
        m = chapter_re.match(re.sub(r"\s+", " ", text).strip()) if chapter_re and text else None
        if m:
            n = int(m.group(1)) if m.group(1).isdigit() else WORD_NUMBERS[m.group(1).lower()]  # "Chapter one"
            number = n + chapter_cfg.get("offset", 0)
            rest = m.group(2).strip() if m.lastindex and m.lastindex >= 2 else ""
            if ch is not None and ch.get("placeholder") and ch["number"] == number:
                ch.pop("placeholder")
                ch["reopenAt"] = len(ch["body"])  # the section's opening text came first
            else:
                new_part("chapter", number)
            ch["prefix"] = chapter_cfg.get("titlePrefix", "").format(n=n)
            if rest:
                ch["title"], expect_title = case_fix(title_case(rest)), False
            elif title_size and chapter_cfg.get("titleLines"):
                title_lines = []  # "THE" + "SECRET PLACE OF GOD" on separate centred lines
            skipping = False
            continue
        if text and re.sub(r"\s+", " ", text).strip() in stop_at:
            break
        if ch is None or skipping:
            continue
        if text and text in config.get("skipParagraphs", []):
            continue  # e.g. a figure's title printed outside its drawing
        if text and text in config.get("appendToPrevious", []) and ch["body"] and "spans" in ch["body"][-1]:
            ch["body"][-1]["spans"] += [{"text": " ", "marks": []}] + spans  # "(i) From the intrinsic space" + "(Inherent …)"
            continue

        # --- figures and text boxes ---
        boxes = box_texts(p)
        if any(b.upper().startswith("ABOUT ") for b in boxes):
            done = True
            break
        if has_figure(p):
            if skip_ornaments and not text and not any(caption_of(b) for b in boxes) and not [b for b in ch["body"] if b["type"] != "figure"]:
                continue  # decoration under a chapter title
            fig = add({"type": "figure"})
            for b in boxes:
                cap = caption_of(b)
                if cap:
                    fig["key"], fig["caption"] = cap
            last_heading = None
            if not text:
                continue
        elif boxes:
            for b in boxes:
                cap_b = caption_of(correct(b)) if config.get("boxTableCaptions") else None
                target_b = pending_media() if cap_b else None
                if target_b is not None and target_b["type"] == "table":
                    target_b["key"], target_b["caption"] = cap_b  # "Table 1: …" in a text box under the table
                    continue
                lm = lesson_re.match(b) if lesson_re else None
                if lm:
                    label = lesson_cfg["label"].format(n=int(lm.group(1)))
                    rest = lm.group(2).strip()
                    add({"type": "block", "style": "blockquote", "spans": [{"text": f"{label}: ", "marks": ["strong"]}, {"text": rest[:1].upper() + rest[1:], "marks": []}]})
                else:
                    add({"type": "block", "style": "blockquote", "spans": [{"text": b, "marks": []}]})

        if not text:
            continue

        if title_lines is not None:
            continue
        if expect_title:
            ch["title"] = title_case(re.sub(r"\s+", " ", text))
            expect_title = False
            continue

        # captions
        cap = caption_of(text) if props["center"] else None
        if cap:
            target = pending_media()
            if target:
                target["key"], target["caption"] = cap
                title = cap[1].split(": ", 1)[-1].lower()
                last = ch["body"][-1]
                if last is not target and last.get("style") == "h2" and plain(last["spans"]).lower() == title:
                    ch["body"].pop()  # a title line above the caption, saying the same thing
                last_heading = None
                continue
            warnings.append(f"Caption without a figure or table: {text!r}")

        # epigraph attribution on its own line ("Peter Drucker")
        if len(ch["body"]) == 1 and ch["body"][0].get("epigraph") and props["center"] and len(text) <= 40:
            ch["body"][0]["spans"][0]["text"] += f" — {text}"
            continue
        # "subtitleLines" (first used for Truth Untold): regexes for a chapter's subtitle, e.g.
        # "(Second Pattern of “3”)" — kept as the epigraph at the start of the chapter, left out when
        # the manuscript repeats it further on
        if any(re.fullmatch(rx, text.strip()) for rx in config.get("subtitleLines", [])):
            if not [b for b in ch["body"] if b["type"] != "figure"]:
                add({"type": "block", "style": "blockquote", "epigraph": True, "spans": [{"text": re.sub(r"\s+", " ", text).strip(), "marks": []}]})
            continue
        # epigraph: centred italic line before any text of the chapter
        if not [b for b in ch["body"] if b["type"] != "figure"] and props["center"] and (all_italic(p) or (italic_subheads and mostly_italic(p))):
            add({"type": "block", "style": "blockquote", "epigraph": True, "spans": [{"text": re.sub(r"\s+", " ", text), "marks": []}]})
            continue

        if props["drop"]:
            drop += text
            continue
        if drop:
            # "I" + " started…" keeps its space; "O" + "ne…" joins
            first = next((run_text(r) for r in runs_of(p) if run_text(r)), "")
            gap = " " if first[:1].isspace() else ""
            spans[0]["text"] = drop + gap + spans[0]["text"]
            text = drop + gap + text
            drop = ""

        # notes at the end of the book
        if notes_start and not in_notes and text.startswith(notes_start):
            in_notes = True
            add({"type": "block", "style": "h2", "spans": [{"text": "Notes", "marks": []}]})
        if notes_start and in_notes:
            t = re.sub(r"\s+", " ", text)
            m = re.match(r"^(\d+)\s*(.*)$", t)
            if m:
                note_n += 1
                if int(m.group(1)) != note_n:
                    warnings.append(f"Note {m.group(1)} found where {note_n} was expected")
                add({"type": "block", "style": "normal", "spans": [{"text": f"{note_n}. {m.group(2)}", "marks": []}], "links": True})
            elif ch["body"] and ch["body"][-1].get("links"):
                ch["body"][-1]["spans"][0]["text"] += t  # a note broken over two lines
            continue
        if props["center"] and text.upper() == "NOTES":
            in_notes = True
            add({"type": "block", "style": "h2", "spans": [{"text": "Notes", "marks": []}]})
            continue
        if in_notes:
            if re.fullmatch(r"Chapter\s+\d+", text):
                for ins in notes_cfg.get("insert", []):
                    if ins["beforeHeading"] == text:
                        note_n += 1
                        add({"type": "block", "style": "normal", "spans": [{"text": f"{note_n}. {ins['text']}", "marks": []}], "links": True})
                add({"type": "block", "style": "h3", "spans": [{"text": text, "marks": []}]})
            else:
                if props["num"]:
                    note_n += 1
                    text = f"{note_n}. {text}"
                add({"type": "block", "style": "normal", "spans": [{"text": re.sub(r"\s+", " ", text), "marks": []}], "links": True})
            continue

        # headings
        raw_sep = re.sub(r"\s+", " ", text).strip()
        lm = lesson_re.fullmatch(raw_sep) if lesson_re else None
        if lm and not lm.group(2).strip():
            add({"type": "block", "style": "h3", "spans": [{"text": lesson_cfg["label"].format(n=int(lm.group(1))), "marks": []}]})
            last_heading = None
            continue
        if raw_sep in separate and props["center"]:
            add({"type": "block", "style": separate[raw_sep], "spans": [{"text": title_case(raw_sep), "marks": []}]})
            last_heading = None
            continue
        principles = re.fullmatch(r"chapter\s+\d+\s+principles", text, re.I)
        if props["center"] and not props["num"] and (principles or is_caps_heading(text)):
            raw = re.sub(r"\s+", " ", text)
            if last_heading and last_heading[0]["style"] == "h2" and not principles:
                block, prev_raw = last_heading
                joined = prev_raw + " " + raw
                block["spans"] = [{"text": title_case(joined), "marks": []}]
                last_heading = (block, joined)
                continue
            block = add({"type": "block", "style": "h2", "spans": [{"text": title_case(raw), "marks": []}]})
            last_heading = (block, raw)
            continue
        if last_heading and italic_subheads and props["center"] and text.startswith("(") and text.rstrip().endswith(")"):
            # "KNOWLEDGE CATALYSTS" + "(Our learning points)"
            block, prev_raw = last_heading
            block["spans"] = [{"text": f"{title_case(prev_raw)} {text.strip()}", "marks": []}]
            last_heading = None
            continue
        if last_heading and props["center"] and not props["num"] and len(text) <= 40 and not re.search(r"[.?!:]$", text):
            # subtitle of the heading just before ("FIRST ACTION" / "Retraction")
            block, prev_raw = last_heading
            block["style"] = "h3"
            block["spans"] = [{"text": f"{title_case(prev_raw)}: {text}", "marks": []}]
            last_heading = None
            continue
        last_heading = None

        if italic_subheads and props["center"] and not props["num"] and all_italic(p) and len(text) <= 120:
            add({"type": "block", "style": "h3", "spans": [{"text": re.sub(r"\s+", " ", text), "marks": []}]})
            continue

        if bold_subheads and props["center"] and not props["num"] and all_bold(p) and len(text) <= 120:
            add({"type": "block", "style": "h2", "spans": [{"text": re.sub(r"\s+", " ", text).strip(), "marks": []}]})
            continue

        # "boldSubheadings": short left-aligned lines in bold (not italic, no closing full stop) = h2
        if config.get("boldSubheadings") and not props["center"] and not props["num"] and all_bold(p) and not mostly_italic(p) \
                and len(text) <= 80 and not re.search(r"[.?!:;,]$", text):
            # a hand-typed "(iv) Product quality" among numbered points is a numbered subheading (h3)
            labelled = re.match(r"\([ivxlc]+\)\s", text)
            add({"type": "block", "style": "h3" if labelled else "h2", "spans": [{"text": re.sub(r"\s+", " ", text).strip(), "marks": []}]})
            continue

        # sentence-case headings, recognised by size
        if heading_sizes and props["center"] and not props["num"] and max_size(p) in heading_sizes and len(text) <= 120:
            add({"type": "block", "style": "h2", "spans": [{"text": re.sub(r"\s+", " ", text), "marks": []}]})
            continue

        mn = re.match(r"^(\d+)\.\s+(.+)$", text.strip()) if manual_numbers and not props["center"] and not props["num"] and all_bold(p) else None
        if mn and len(mn.group(2)) <= 90:
            n = int(mn.group(1))
            label = f"({roman(n)})" if ROMAN_LABELS[0] else f"{n}."
            add({"type": "block", "style": "h3", "spans": [{"text": f"{label} {title_case(mn.group(2).strip())}", "marks": []}]})
            continue

        # lists
        if props["num"]:
            fmt, label, n = counter.next(*props["num"])
            if fmt in ("lowerRoman", "upperRoman", "lowerLetter", "upperLetter"):
                add({"type": "block", "style": "normal", "roman": props["num"][0], "label": label, "n": n, "italic": all_italic(p), "spans": spans})
                continue
            kind = "bullet" if fmt == "bullet" else "number"
            add({"type": "block", "style": "normal", "listItem": kind, "ilvl": int(props["num"][1]), "numId": props["num"][0], "n": n, "spans": spans})
            continue
        # "listParagraphText": an indented ListParagraph without a number is its own paragraph
        # (the text under a numbered point), not the rest of the item above
        if props["style"] == "ListParagraph" and ch["body"] and ch["body"][-1].get("listItem") and not config.get("listParagraphText"):
            prev = ch["body"][-1]
            prev["spans"].append({"text": " ", "marks": []})
            prev["spans"].extend(spans)
            continue

        add({"type": "block", "style": "normal", "spans": spans})

    for c in chapters:
        if c.get("reopenAt") is not None and c["title"]:
            # a section's opening text sits in its first chapter: the chapter's own text gets a heading
            c["body"].insert(c.pop("reopenAt"), {"type": "block", "style": "h2", "spans": [{"text": c["title"], "marks": []}]})
        if c.get("prefix") is not None and c["title"]:
            c["title"] = c["prefix"] + c["title"]
        c.pop("prefix", None)
    for r in notes_cfg.get("renumber", []):
        for c in chapters:
            if c["kind"] == "chapter" and c["number"] == r["chapter"]:
                for b in c["body"]:
                    for sp in b.get("spans", []):
                        if "sup" in sp["marks"] and sp["text"].isdigit() and int(sp["text"]) >= r["from"]:
                            sp["text"] = str(int(sp["text"]) + r["by"])
    # "figureCaptions": captions for figures the manuscript leaves uncaptioned, in order of appearance
    # ([{"key": "fig-1", "caption": "Fig. 1: …"}]); the book's text introduces each one
    extra_caps = list(config.get("figureCaptions", []))
    for c in chapters:
        for b in c["body"]:
            if b["type"] == "figure" and not b.get("key") and extra_caps:
                cap = extra_caps.pop(0)
                b["key"], b["caption"] = cap["key"], cap["caption"]
    if extra_caps:
        warnings.append(f"figureCaptions left over: {[x['key'] for x in extra_caps]}")
    # "moveFigures": [{"key": "fig-2", "after": "…text of the paragraph it should follow…"}] — a figure
    # placed before the heading of the section it belongs to moves to where the text introduces it
    for mv in config.get("moveFigures", []):
        for c in chapters:
            figs = [b for b in c["body"] if b["type"] == "figure" and b.get("key") == mv["key"]]
            if not figs:
                continue
            c["body"].remove(figs[0])
            at = next((i for i, b in enumerate(c["body"]) if b.get("spans") and mv["after"] in plain(b["spans"])), None)
            if at is None:
                raise SystemExit(f"moveFigures: text not found for {mv['key']}: {mv['after']!r}")
            c["body"].insert(at + 1, figs[0])
    # "insertFigures": [{"key": "fig-5", "caption": "Fig. 5: …", "after": "…text of the paragraph…"}] — a
    # figure the manuscript has no picture for, placed after the paragraph that introduces it
    for ins in config.get("insertFigures", []):
        for c in chapters:
            at = next((i for i, b in enumerate(c["body"]) if b.get("spans") and ins["after"] in plain(b["spans"])), None)
            if at is not None:
                c["body"].insert(at + 1, {"type": "figure", "key": ins["key"], "caption": ins["caption"]})
                break
        else:
            raise SystemExit(f"insertFigures: text not found for {ins['key']}: {ins['after']!r}")
    joined_heads, made_heads = set(), set()
    for c in chapters:
        # a drawing whose caption box sits in the next paragraph: one figure
        body = c["body"]
        for i in range(len(body) - 2, -1, -1):
            if body[i]["type"] == "figure" and not body[i].get("key"):
                nxt = [b for b in body[i + 1 : i + 3] if b["type"] == "figure" and b.get("key")]
                if nxt:
                    del body[i]
        # "joinHeadings" (first used for Truth Untold): a heading broken over two centred lines,
        # named by its first line, is joined with the heading after it
        for first in config.get("joinHeadings", []):
            for i in range(len(body) - 1):
                a, b2 = body[i], body[i + 1]
                if a.get("style") == "h2" and b2.get("style") == "h2" and plain(a["spans"]) == first:
                    a["spans"] = [{"text": f"{first} {plain(b2['spans'])}", "marks": []}]
                    del body[i + 1]
                    joined_heads.add(first)
                    break
        # "makeHeadings" (first used for Truth Untold): a paragraph or list item, named by its exact
        # text, becomes a subheading — e.g. a first point typed as "1." among "(ii)…(vii)" subheadings
        for mh in config.get("makeHeadings", []):
            for b in body:
                if b.get("spans") and plain(b["spans"]) == mh["text"]:
                    for k in ("listItem", "ilvl", "numId", "n", "roman", "label", "italic"):
                        b.pop(k, None)
                    b["style"] = mh.get("style", "h3")
                    b["spans"] = [{"text": mh["as"], "marks": []}]
                    made_heads.add(mh["text"])
        fix_lists(c["body"])
        for b in c["body"]:
            if b.get("style") in ("h2", "h3"):
                t = case_fix(tidy_heading(plain(b["spans"])))
                if config.get("smallWordsInHeadings"):
                    t = small_words(t)
                b["spans"] = [{"text": t, "marks": []}]
        # "blockFixes": [{"contains": "…", "replace": [x, y]}] — x -> y only in the block containing that text
        # (for words that appear in more than one place, e.g. two quotes with the same heading)
        for b in c["body"]:
            for fx in config.get("blockFixes", []):
                text_b = plain(b["spans"]) if b.get("spans") else ""
                if text_b and (fx["contains"] in text_b if "contains" in fx else text_b.startswith(fx["startsWith"])):
                    for sp in b["spans"]:
                        sp["text"] = sp["text"].replace(*fx["replace"], 1)
        # "finalFixes": exact text fixed after labels are added ("(ix) What…" -> "(i) What…")
        for b in c["body"]:
            for x, y, *marks in config.get("finalFixes", []):
                final_fix(b, x, y, marks[0] if marks else None)
    # "tableCaptions": captions for tables the manuscript leaves uncaptioned, in order of appearance
    for first in set(config.get("joinHeadings", [])) - joined_heads:
        warnings.append(f"joinHeadings: not found: {first!r}")
    for mh in config.get("makeHeadings", []):
        if mh["text"] not in made_heads:
            warnings.append(f"makeHeadings: not found: {mh['text']!r}")
    extra_tabs = list(config.get("tableCaptions", []))
    for c in chapters:
        for b in c["body"]:
            if b["type"] == "table" and not b.get("key") and extra_tabs:
                cap = extra_tabs.pop(0)
                b["key"], b["caption"] = cap["key"], cap["caption"]
    # "renumberTables": table keys whose first column (S/N) is renumbered 1, 2, 3… (a list with gaps)
    for c in chapters:
        for b in c["body"]:
            if b["type"] == "table" and b.get("key") in config.get("renumberTables", []):
                for i, row in enumerate(b["rows"][1:], 1):
                    row[0]["text"] = str(i)
    if extra_tabs:
        warnings.append(f"tableCaptions left over: {[x['key'] for x in extra_tabs]}")
    for c in chapters:
        for b in c["body"]:
            sp = b.get("spans")
            if not sp:
                continue
            # "boldLeadColon": "Term" (bold) + ": text" -> "Term:" (bold) + " text" (glossary entries)
            if config.get("boldLeadColon") and len(sp) > 1 and "strong" in sp[0]["marks"] and sp[1]["text"].startswith(":"):
                sp[0]["text"] = sp[0]["text"].rstrip() + ":"
                sp[1]["text"] = " " + sp[1]["text"][1:].lstrip()
            # "replaceBlocks": [{"contains": "…", "spans": [{"text", "marks"}]}] — a whole paragraph rewritten
            # (scripture placeholders filled in, verses with their own italics, list items reordered)
            for rb in config.get("replaceBlocks", []):
                if rb.get("used"):
                    continue
                t_rb = plain(sp)
                if (t_rb == rb["contains"]) if rb.get("exact") else (t_rb.startswith(rb["contains"]) if rb.get("startsWith") else rb["contains"] in t_rb):
                    b["spans"] = [{"text": x["text"], "marks": list(x.get("marks", []))} for x in rb["spans"]]
                    rb["used"] = True
                    break
    left = [rb["contains"] for rb in config.get("replaceBlocks", []) if not rb.pop("used", False)]
    if left:
        warnings.append(f"replaceBlocks not found: {left}")
    # "insertBlocks": a short note added by the publisher, e.g. at the end of the Preface
    for ins in config.get("insertBlocks", []):
        for c in chapters:
            if c["title"] == ins["part"]:
                block = {"type": "block", "style": ins.get("style", "normal"), "spans": [{"text": ins["text"], "marks": ["em"] if ins.get("italic") else []}]}
                c["body"].insert(0 if ins.get("at") == "start" else len(c["body"]), block)
    return chapters, warnings


def final_fix(b, x, y, marks=None):
    """Replace x by y in a block, even when x runs across spans (they are merged, keeping the
    first span's marks, or the marks given as a third item, e.g. ["em"])."""
    spans = b.get("spans")
    if not spans or x not in plain(spans):
        return
    for sp in spans:
        if x in sp["text"]:
            sp["text"] = sp["text"].replace(x, y)
            return
    starts, pos = [], 0
    for sp in spans:
        starts.append(pos)
        pos += len(sp["text"])
    at = "".join(sp["text"] for sp in spans).find(x)
    i = max(k for k, st in enumerate(starts) if st <= at)
    j = max(k for k, st in enumerate(starts) if st < at + len(x))
    merged = {"text": "".join(sp["text"] for sp in spans[i : j + 1]).replace(x, y), "marks": spans[i]["marks"] if marks is None else marks}
    spans[i : j + 1] = [merged]


def is_item(b):
    return bool(b.get("listItem") or b.get("roman"))


def move_quotes_out_of_lists(body):
    """A pull quote placed between two list items goes after the list, so the list stays whole."""
    i = 0
    while i < len(body):
        b = body[i]
        if b.get("style") == "blockquote" and 0 < i < len(body) - 1 and is_item(body[i - 1]) and is_item(body[i + 1]):
            j = i + 1
            while j < len(body) and (is_item(body[j]) or body[j].get("style") == "blockquote"):
                j += 1
            quotes = [x for x in body[i:j] if x.get("style") == "blockquote"]
            items = [x for x in body[i:j] if x.get("style") != "blockquote"]
            body[i:j] = items + quotes
            i = j
        i += 1


def fix_roman(body):
    """(i), (ii)… items: runs of items together are a list (paragraphs keeping their labels);
    items with text between them are subheadings, unless they read as sentences."""
    groups = {}
    for i, b in enumerate(body):
        if b.get("roman"):
            groups.setdefault(b["roman"], []).append(i)
    for numId, idx in groups.items():
        together = all(body[k].get("roman") for k in range(idx[0], idx[-1] + 1))
        if SINGLE_HEADS[0] and len(idx) == 1:
            together = False  # "singleItemHeadings": a one-item list (Word restarted the numbering) reads like its neighbours
        short = lambda b: (ITALIC_HEADS[0] or not b["italic"]) and len(plain(b["spans"])) <= 120 and not plain(b["spans"]).endswith(".")
        # one list reads one way: subheadings only if every item reads as one
        all_short = all(short(body[i]) for i in idx) if SAME_LISTS[0] else True
        for i in idx:
            b = body[i]
            text = plain(b["spans"])
            heading = not together and all_short and short(b)
            if ROMAN_LABELS[0]:
                b["label"] = f"({roman(int(b['n']))})" if b.get("n") else b["label"]
            if heading:
                b.update(style="h3", spans=[{"text": tidy_heading(f"{b['label']} {title_case(text)}"), "marks": []}])
            else:
                b["spans"] = [{"text": b["label"] + " ", "marks": []}] + b["spans"]
            del b["roman"]


def fix_lists(body):
    """Numbered lists broken up by paragraphs keep their numbers (Portable Text lists restart at 1)."""
    move_quotes_out_of_lists(body)
    fix_roman(body)
    by_list = {}
    for i, b in enumerate(body):
        if b.get("listItem") == "number":
            by_list.setdefault(b["numId"], []).append(i)
    broken = set()
    for numId, idx in by_list.items():
        top = [i for i in idx if body[i]["ilvl"] == min(body[j]["ilvl"] for j in idx)]
        first = body[top[0]]
        # any non-list block between the first and last item, or a list continuing from an earlier chapter
        between = any(not body[k].get("listItem") for k in range(idx[0], idx[-1] + 1))
        if between or first["n"] != 1:
            broken.add(numId)
    prev_was_broken_item = False
    for b in body:
        if b.get("listItem") == "number" and b["numId"] in broken:
            text = plain(b["spans"])
            label = f"({roman(b['n'])})" if ROMAN_LABELS[0] else f"{b['n']}."
            if len(text) <= 90 and not re.search(r"[.!?]$", text):
                b.update(style="h3", spans=[{"text": tidy_heading(f"{label} {title_case(text)}"), "marks": []}])
            else:
                b["spans"] = [{"text": label + " ", "marks": ["strong"]}] + b["spans"]
            del b["listItem"]
            prev_was_broken_item = True
            continue
        if b.get("listItem"):
            # bullets under a numbered item nest one level down, so its numbering carries on
            b["level"] = 2 if b["listItem"] == "bullet" and b["ilvl"] > 0 else 1
        prev_was_broken_item = False


def to_portable_text(chapters, config, key):
    out = []
    figures, tables = config.get("figures", {}), config.get("tables", {})
    used = set()
    for c in chapters:
        slug = slugify(c["title"]) if c["kind"] in ("chapter", "front") else c["kind"]
        blocks = []
        for i, b in enumerate(c["body"]):
            bk = key(c["number"], slug, i)
            if b["type"] == "figure":
                k = b.get("key")
                if not k:
                    raise SystemExit(f"Figure without a caption in {c['title']!r} (block {i})")
                used.add(k)
                if k in tables:
                    blocks.append(make_table(tables[k]["rows"], b.get("caption"), bk, key))
                    continue
                if k not in figures:
                    raise SystemExit(f"No file/description for {k} in the book's JSON")
                f = figures[k]
                blocks.append({"_type": "image", "_key": bk, "file": f"{config['figureDir']}/{f['file']}", "alt": f["alt"], "caption": b.get("caption")})
                continue
            if b["type"] == "table":
                if not b.get("key") and config.get("uncaptionedTables"):
                    blocks.append(make_table(b["rows"], None, bk, key))
                    continue
                if not b.get("key"):
                    raise SystemExit(f"Table without a caption in {c['title']!r}")
                used.add(b["key"])
                blocks.append(make_table(b["rows"], b.get("caption"), bk, key))
                continue
            children, mark_defs = [], []
            j = 0
            for s in b["spans"]:
                parts = [(s["text"], None)]
                if b.get("links"):
                    parts, pos = [], 0
                    for m in URL.finditer(s["text"]):
                        url = m.group(0).rstrip(").,;")
                        end = m.start() + len(url)
                        if m.start() > pos:
                            parts.append((s["text"][pos:m.start()], None))
                        parts.append((url, url))
                        pos = end
                    if pos < len(s["text"]):
                        parts.append((s["text"][pos:], None))
                for t, href in parts:
                    marks = list(s["marks"])
                    if href:
                        mk = key(bk, "link", j)
                        mark_defs.append({"_type": "link", "_key": mk, "href": href})
                        marks.append(mk)
                    children.append({"_type": "span", "_key": key(bk, j), "text": t, "marks": marks})
                    j += 1
            block = {"_type": "block", "_key": bk, "style": b["style"], "markDefs": mark_defs, "children": children}
            if b.get("listItem"):
                block["listItem"], block["level"] = b["listItem"], b.get("level", 1)
            blocks.append(block)
        item = {"number": c["number"], "kind": c["kind"], "title": c["title"], "slug": slug}
        if c.get("part"):
            item["part"] = c["part"]
        item["body"] = blocks
        out.append(item)
    unused = set(figures) | set(tables)
    unused -= used
    if unused:
        raise SystemExit(f"In the JSON but not found in the manuscript: {sorted(unused)}")
    return out


def make_table(rows, caption, bk, key):
    t = {"_type": "dataTable", "_key": bk}
    if caption:
        t["caption"] = caption
    t["rows"] = []
    for r, row in enumerate(rows):
        rk = key(bk, "r", r)
        cells = []
        for c, cell in enumerate(row):
            out = {"_type": "tableCell", "_key": key(rk, c), "text": cell["text"]}
            for f in ("bullets", "header", "rowSpan", "colSpan"):
                if cell.get(f):
                    out[f] = cell[f]
            cells.append(out)
        t["rows"].append({"_type": "tableRow", "_key": rk, "cells": cells})
    return t
