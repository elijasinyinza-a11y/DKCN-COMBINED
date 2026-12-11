"""Clean redraws of figures whose Word rendering is unreadable at web size.
Labels, structure and colours follow the manuscript exactly; only the text is made legible."""
import math, subprocess, os
from xml.sax.saxutils import escape

LIGHT = "#b9d7fe"   # Word's recolour: accent1 tint 45%, sat 400% (sampled from the render)
INK = "#22282f"
ARROW = "#95adcd"
FONT = "Carlito, Calibri, sans-serif"
OUT = "figs"


def text(x, y, s, size=18, weight=400, anchor="middle", fill=INK, underline=False):
    deco = ' text-decoration="underline"' if underline else ""
    return f'<text x="{x:.1f}" y="{y:.1f}" font-family="{FONT}" font-size="{size}" font-weight="{weight}" text-anchor="{anchor}" fill="{fill}"{deco}>{escape(s)}</text>'


def lines(x, y, rows, size=18, lh=1.2, **kw):
    """Centred block of lines around y."""
    top = y - (len(rows) - 1) * size * lh / 2 + size * 0.35
    return "".join(text(x, top + i * size * lh, r, size, **kw) for i, r in enumerate(rows))


def wrap(s, width, size):
    words, out, cur = s.split(" "), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if len(t) * size * 0.5 > width and cur:
            out.append(cur)
            cur = w
        else:
            cur = t
    return out + [cur]


def save(name, w, h, body):
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><rect width="{w}" height="{h}" fill="#fff"/>{body}</svg>'
    path = f"{OUT}/{name}.svg"
    open(path, "w").write(svg)
    subprocess.run(["rsvg-convert", "-z", "2", path, "-o", f"{OUT}/{name}.png"], check=True)
    os.remove(path)


def arrow_marker():
    return (
        '<defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
        f'<path d="M0,0 L10,5 L0,10 z" fill="{INK}"/></marker></defs>'
    )


# Fig 7: Elements of the GOLD® framework
def fig7():
    boxes = [("Leadership Philosophy", "#ed7d31"), ("Personal Growth Habits", "#a5a5a5"), ("Progress Assessment", "#ffc000"), ("Coaching and mentoring", "#4472c4")]
    bw, bh, gap, x0, y0 = 160, 120, 50, 10, 10
    b = ""
    for i, (label, col) in enumerate(boxes):
        x = x0 + i * (bw + gap)
        b += f'<rect x="{x}" y="{y0}" width="{bw}" height="{bh}" rx="10" fill="{col}"/>'
        b += lines(x + bw / 2, y0 + bh / 2, wrap(label, bw - 24, 22), 22, fill="#1d1b19")
        if i < 3:
            ax = x + bw + 12
            b += f'<path d="M{ax},{y0+bh/2-9} h12 v-9 l14,18 l-14,18 v-9 h-12 z" fill="{col}"/>'
    save("fig-07", x0 * 2 + 4 * bw + 3 * gap, bh + 20, b)


# Fig 9: The Business Navigation Compass
def fig9():
    cx, cy, R, r = 270, 240, 230, 128
    b = f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="{LIGHT}" stroke="{INK}" stroke-width="3"/>'
    b += f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{LIGHT}" stroke="{INK}" stroke-width="3"/>'
    for a in (45, 135, 225, 315):
        t = math.radians(a)
        b += f'<line x1="{cx+r*math.cos(t):.1f}" y1="{cy+r*math.sin(t):.1f}" x2="{cx+R*math.cos(t):.1f}" y2="{cy+R*math.sin(t):.1f}" stroke="{INK}" stroke-width="3"/>'
    mid = (R + r) / 2
    for lab, dx, dy in (("VALUE", 0, -1), ("CAPITAL", 1, 0), ("CUSTOMER", 0, 1), ("PEOPLE", -1, 0)):
        b += text(cx + dx * mid, cy + dy * mid + 8, lab, 22, 700)
    for lab, dx, dy in (("NORTH", 0, -1), ("EAST", 1, 0), ("SOUTH", 0, 1), ("WEST", -1, 0)):
        b += text(cx + dx * 92, cy + dy * 92 + 6, lab, 17)
    # four-way arrow
    s, h, w = 9, 22, 46  # half shaft width, head half-width, arm length to head base
    poly = []
    for k in range(4):  # up, right, down, left (clockwise)
        for x, y in ((-s, -w), (-h, -w), (0, -w - 22), (h, -w), (s, -w), (s, -s)):
            for _ in range(k):
                x, y = -y, x
            poly.append((cx + x, cy + y))
    b += '<polygon points="' + " ".join(f"{x:.1f},{y:.1f}" for x, y in poly) + f'" fill="#fff" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round"/>'
    save("fig-09", 540, 480, b)


# Fig 10: The Six levels of decision making
def fig10():
    boxes = [
        ("Principle", ["Value", "Customer", "Capital", "People"]),
        ("Process", ["Technology", "Infrastructure"]),
        ("People", ["Organisational structure", "People skills", "behaviours and attitudes"]),
        ("Policy", ["Investment", "Labour", "Statutory", "Regulatory", "Industrial relations", "Asset management"]),
        ("Procedures", ["Standard operating procedures"]),
        ("Practices", ["Organisational culture"]),
    ]
    bw, gap, y0, bh, x0 = 158, 16, 70, 250, 10
    b = ""
    tip = x0 + 5 * (bw + gap) - gap + 40
    head = tip - 150
    b += f'<polygon points="0,150 {head},150 {head},12 {tip},195 {head},378 {head},240 0,240" fill="{ARROW}"/>'
    for i, (title, items) in enumerate(boxes):
        x = x0 + i * (bw + gap) + (40 if i == 5 else 0)
        b += f'<rect x="{x}" y="{y0}" width="{bw}" height="{bh}" rx="14" fill="{LIGHT}" stroke="{INK}" stroke-width="1.5"/>'
        y = y0 + 38
        b += text(x + bw / 2, y, title, 22, 700, underline=True)
        y += 32
        for it in items:
            for j, ln in enumerate(wrap(it, bw - 30, 18)):
                b += text(x + 12 + (14 if j else 0), y, ("– " if j == 0 else "") + ln, 18, anchor="start")
                y += 22
            y += 3
    save("fig-10", x0 + 6 * (bw + gap) + 40, 390, b)


# Fig 13: Standard performance criteria of the organisational structure
def fig13():
    above = {0: ["Product/", "customer"], 2: ["Functional", "Departments"], 4: ["Skills/", "Job", "Descriptions"]}
    below = {1: ["Process"], 3: ["Structure", "Layout"], 5: ["Positions/", "people"]}
    w, cy = 900, 170
    b = f'<polygon points="10,{cy-36} 760,{cy-36} 760,{cy-80} 880,{cy} 760,{cy+80} 760,{cy+36} 10,{cy+36} 50,{cy}" fill="{ARROW}"/>'
    for i in range(6):
        x = 110 + i * 125
        b += f'<circle cx="{x}" cy="{cy}" r="20" fill="{LIGHT}" stroke="{INK}" stroke-width="2"/>'
        if i in above:
            rows = above[i]
            b += "".join(text(x, cy - 52 - (len(rows) - 1 - k) * 24, r, 20) for k, r in enumerate(rows))
        else:
            b += "".join(text(x, cy + 66 + k * 24, r, 20) for k, r in enumerate(below[i]))
    save("fig-13", w, 300, b)


# Fig 14: The benefits of organisational structure optimisation
def fig14():
    b = arrow_marker()
    st = f'stroke="{INK}" stroke-width="2"'

    def diamond(cx, cy, rw, rh, label):
        out = f'<polygon points="{cx},{cy-rh} {cx+rw},{cy} {cx},{cy+rh} {cx-rw},{cy}" fill="#fff" {st}/>'
        out += f'<rect x="{cx-58}" y="{cy-20}" width="116" height="40" fill="{LIGHT}"/>'
        return out + text(cx, cy + 7, label, 19)

    def boxed(x, y, w, h, rows):
        out = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#fff" {st}/>'
        out += f'<rect x="{x+10}" y="{y+10}" width="{w-20}" height="{h-20}" fill="{LIGHT}"/>'
        return out + lines(x + w / 2, y + h / 2, rows, 19)

    def line(x1, y1, x2, y2, both=True):
        m = 'marker-end="url(#a)"' + (' marker-start="url(#a)"' if both else "")
        return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" {st} {m}/>'

    cx = 560
    b += diamond(cx, 70, 130, 58, "PRINCIPLE")
    b += diamond(cx, 220, 110, 66, "PROCESS")
    b += line(cx, 130, cx, 152)
    b += boxed(150, 165, 240, 110, ["AUTOMATION AND", "COMPUTER BASED", "APPLICATIONS"])
    b += line(392, 220, 448, 220)
    b += boxed(cx - 130, 315, 260, 110, ["OPTIMISED", "ORGANISATIONAL", "STRUCTURE (PEOPLE)"])
    b += line(cx, 288, cx, 313)
    outcomes = [["Improved", "Efficiency"], ["Improved", "product/service", "quality"], ["Reduced", "production", "costs"], ["Reduced", "labour costs"], ["Improved staff", "retention"]]
    xs = [110 + i * 170 for i in range(5)]
    b += f'<line x1="{cx}" y1="425" x2="{cx}" y2="455" {st}/><line x1="{xs[0]}" y1="455" x2="{xs[-1]}" y2="455" {st}/>'
    for x, rows in zip(xs, outcomes):
        b += line(x, 455, x, 488, both=False)
        b += f'<ellipse cx="{x}" cy="540" rx="80" ry="50" fill="#fff" {st}/>' + lines(x, 540, rows, 19)
    save("fig-14", 900, 600, b)


if __name__ == "__main__":
    for f in (fig7, fig9, fig10, fig13, fig14):
        f()
    print("ok")
