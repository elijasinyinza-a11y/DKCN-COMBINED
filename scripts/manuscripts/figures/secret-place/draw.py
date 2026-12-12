"""Draws the figures of The Secret Place of God (original drawings, Dec 2026).

The manuscript's pictures were small web images (one with a watermark); these replace them with
labelled drawings that follow the Bible's description (Exodus 25-27, 30, Leviticus 24).
Fig 5 (altar of incense) was added on 12 Dec 2026 at the owner's request; fig6() (the ark) is kept
in the script but not used — the owner left the ark out.
Run: python3 draw.py <output folder>   (needs: pip install cairocffi)
"""
import math, sys
import cairocffi as cairo

OUT = sys.argv[1] if len(sys.argv) > 1 else "."
INK = (0.08, 0.067, 0.05)
MUTED = (0.33, 0.29, 0.24)
IVORY = (0.984, 0.973, 0.949)
SAND = (0.953, 0.918, 0.855)
LINEN = (1, 1, 1)
GOLD = (0.80, 0.62, 0.22)
GOLD_D = (0.57, 0.38, 0.04)
GOLD_L = (0.93, 0.83, 0.55)
BRONZE = (0.62, 0.40, 0.22)
WOOD = (0.55, 0.40, 0.25)
BLUE = (0.18, 0.27, 0.55)
PURPLE = (0.42, 0.22, 0.45)
SCARLET = (0.70, 0.16, 0.16)
BREAD = (0.87, 0.72, 0.47)
FLAME = (0.98, 0.70, 0.18)
SANS = "Fira Sans"


def canvas(w, h):
    s = cairo.ImageSurface(cairo.FORMAT_RGB24, w, h)
    c = cairo.Context(s)
    c.set_source_rgb(*IVORY)
    c.paint()
    c.set_line_join(cairo.LINE_JOIN_ROUND)
    c.set_line_cap(cairo.LINE_CAP_ROUND)
    return s, c


def text(c, x, y, t, size=28, color=INK, align="left", bold=False, italic=False):
    c.select_font_face(SANS, cairo.FONT_SLANT_ITALIC if italic else cairo.FONT_SLANT_NORMAL,
                       cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL)
    c.set_font_size(size)
    lines = t.split("\n")
    for i, line in enumerate(lines):
        adv = c.text_extents(line)[4]
        dx = {"left": 0, "center": -adv / 2, "right": -adv}[align]
        c.move_to(x + dx, y + i * size * 1.25)
        c.set_source_rgb(*color)
        c.show_text(line)


def rect(c, x, y, w, h, fill=None, stroke=INK, lw=3):
    c.rectangle(x, y, w, h)
    if fill:
        c.set_source_rgb(*fill)
        c.fill_preserve()
    c.set_source_rgb(*stroke)
    c.set_line_width(lw)
    c.stroke()


def leader(c, x1, y1, x2, y2, color=MUTED):
    c.set_source_rgb(*color)
    c.set_line_width(2)
    c.move_to(x1, y1)
    c.line_to(x2, y2)
    c.stroke()
    c.arc(x2, y2, 5, 0, 2 * math.pi)
    c.fill()


def badge(c, x, y, n, r=24):
    c.arc(x, y, r, 0, 2 * math.pi)
    c.set_source_rgb(*INK)
    c.fill()
    text(c, x, y + r * 0.38, str(n), size=r * 1.1, color=IVORY, align="center", bold=True)


def screen(c, x, y, w, h, n=6):
    """Woven blue, purple and scarlet (gate, door and veil)."""
    cols = [BLUE, PURPLE, SCARLET]
    vertical = h > w
    for i in range(n):
        c.set_source_rgb(*cols[i % 3])
        if vertical:
            c.rectangle(x, y + h * i / n, w, h / n + 0.5)
        else:
            c.rectangle(x + w * i / n, y, w / n + 0.5, h)
        c.fill()
    rect(c, x, y, w, h, lw=2)


# ---------------------------------------------------------------- Fig 1: plan of the tabernacle
def fig1():
    W, H = 1600, 1060
    s, c = canvas(W, H)
    u = 13  # pixels per cubit; the court is 100 x 50 cubits (Exodus 27:9-18)
    x0, y0 = 150, 190
    cw, ch = 100 * u, 50 * u
    # court
    rect(c, x0, y0, cw, ch, fill=SAND, lw=0.1)
    # linen fence with posts
    c.set_source_rgb(*LINEN)
    c.set_line_width(10)
    c.rectangle(x0, y0, cw, ch)
    c.stroke()
    rect(c, x0 - 5, y0 - 5, cw + 10, ch + 10, lw=2)
    rect(c, x0 + 5, y0 + 5, cw - 10, ch - 10, lw=1.2, stroke=MUTED)
    for i in range(0, 101, 5):
        for yy in (y0, y0 + ch):
            c.arc(x0 + i * u, yy, 6, 0, 2 * math.pi)
            c.set_source_rgb(*BRONZE)
            c.fill()
    for j in range(0, 51, 5):
        for xx in (x0, x0 + cw):
            c.arc(xx, y0 + j * u, 6, 0, 2 * math.pi)
            c.set_source_rgb(*BRONZE)
            c.fill()
    # gate on the east (right), 20 cubits wide
    screen(c, x0 + cw - 7, y0 + 15 * u, 14, 20 * u, n=9)
    # tent: Most Holy Place 10 x 10, Holy Place 20 x 10 (west half of the court)
    tx, ty = x0 + 20 * u, y0 + 20 * u
    rect(c, tx, ty, 10 * u, 10 * u, fill=GOLD, lw=3)            # Most Holy Place
    rect(c, tx + 10 * u, ty, 20 * u, 10 * u, fill=GOLD_L, lw=3)  # Holy Place
    screen(c, tx + 10 * u - 5, ty, 10, 10 * u, n=6)              # veil
    screen(c, tx + 30 * u - 5, ty, 10, 10 * u, n=6)              # door of the tent
    # ark
    rect(c, tx + 3.2 * u, ty + 4.1 * u, 3.6 * u, 1.8 * u, fill=GOLD_D, lw=2)
    # table (north = top), lampstand (south), altar of incense before the veil
    rect(c, tx + 17 * u, ty + 1.3 * u, 3.5 * u, 1.8 * u, fill=WOOD, lw=2)
    c.arc(tx + 18.8 * u, ty + 8 * u, 0.9 * u, 0, 2 * math.pi)
    c.set_source_rgb(*GOLD_D); c.fill()
    rect(c, tx + 12 * u, ty + 4.3 * u, 1.4 * u, 1.4 * u, fill=GOLD_D, lw=2)
    # laver and bronze altar (5 x 5 cubits)
    lx, ly = x0 + 62 * u, y0 + 25 * u
    c.arc(lx, ly, 1.6 * u, 0, 2 * math.pi)
    c.set_source_rgb(*BRONZE); c.fill_preserve()
    c.set_source_rgb(*INK); c.set_line_width(2); c.stroke()
    rect(c, x0 + 75 * u, y0 + 22.5 * u, 5 * u, 5 * u, fill=BRONZE, lw=2)
    # section badges
    badge(c, x0 + 88 * u, y0 + 9 * u, 1)
    badge(c, tx + 22 * u, ty + 5 * u, 2, r=20)
    badge(c, tx + 5 * u, ty + 1.9 * u, 3, r=18)
    # labels
    text(c, W / 2, 70, "Looking down on the tabernacle and its court", size=34, bold=True, align="center")
    text(c, W / 2, 115, "Exodus 25–27 · north at the top · the gate faces east", size=24, color=MUTED, align="center")
    leader(c, tx + 18.75 * u, ty + 1.3 * u, tx + 18.75 * u, y0 + 8 * u)
    text(c, tx + 18.75 * u, y0 + 7 * u, "Table of showbread", size=24, align="center")
    leader(c, tx + 18.8 * u, ty + 8.9 * u, tx + 18.8 * u, y0 + 41 * u)
    text(c, tx + 18.8 * u, y0 + 43.3 * u, "Golden lampstand", size=24, align="center")
    leader(c, tx + 12.7 * u, ty + 5.7 * u, tx + 12.7 * u, y0 + 36.5 * u)
    text(c, tx + 12.7 * u, y0 + 38.8 * u, "Altar of incense", size=24, align="center")
    leader(c, tx + 5 * u, ty + 5.9 * u, tx - 2 * u, y0 + 41 * u)
    text(c, tx - 2 * u, y0 + 43.3 * u, "Ark of the covenant", size=24, align="center")
    leader(c, tx + 10 * u, ty, tx + 5 * u, y0 + 8 * u)
    text(c, tx + 5 * u, y0 + 7 * u, "Veil", size=24, align="center")
    leader(c, lx, ly - 1.6 * u, lx, y0 + 13 * u)
    text(c, lx, y0 + 12 * u, "Bronze laver", size=24, align="center")
    leader(c, x0 + 77.5 * u, y0 + 27.5 * u, x0 + 77.5 * u, y0 + 36.5 * u)
    text(c, x0 + 77.5 * u, y0 + 38.8 * u, "Bronze altar", size=24, align="center")
    leader(c, x0 + cw - 7, y0 + 35 * u, x0 + 90 * u, y0 + 43 * u)
    text(c, x0 + cw - 20, y0 + 45.3 * u, "Gate – the only way in", size=24, align="right")
    # key
    ky = y0 + ch + 75
    items = [(1, "The court of the tabernacle"), (2, "The Holy Place"), (3, "The Holy of Holies")]
    xs = [x0 + 40, x0 + 520, x0 + 900]
    for (n, t), xx in zip(items, xs):
        badge(c, xx, ky, n, r=20)
        text(c, xx + 34, ky + 9, t, size=27)
    # compass
    cx, cy = x0 + cw - 10, 95
    c.set_source_rgb(*INK); c.set_line_width(3)
    c.move_to(cx, cy + 28); c.line_to(cx, cy - 24); c.stroke()
    c.move_to(cx - 10, cy - 12); c.line_to(cx, cy - 30); c.line_to(cx + 10, cy - 12); c.close_path(); c.fill()
    text(c, cx, cy - 38, "N", size=24, bold=True, align="center")
    s.write_to_png(f"{OUT}/fig-01.png")


# ---------------------------------------------------------------- Fig 2: inside the Holy Place
def lampstand(c, cx, base_y, h, lw=7, flames=True):
    """Centre stem, three branches on each side, seven lamps (Exodus 25:31-37)."""
    top = base_y - h
    c.set_source_rgb(*GOLD_D)
    c.set_line_width(lw)
    c.move_to(cx, base_y - h * 0.08); c.line_to(cx, top); c.stroke()
    lamps = [(cx, top)]
    for k in (1, 2, 3):
        r = h * 0.14 * k
        # each pair of branches as one half-ellipse from lamp to lamp
        c.save()
        c.translate(cx, top)
        c.scale(r, r * 1.1)
        c.arc(0, 0, 1, 0, math.pi)
        c.restore()
        c.set_line_width(lw)
        c.stroke()
        lamps += [(cx - r, top), (cx + r, top)]
    # almond-blossom knobs on the stem
    for f in (0.35, 0.55, 0.75):
        c.arc(cx, top + h * f * 0.9, lw * 1.1, 0, 2 * math.pi)
        c.set_source_rgb(*GOLD_D); c.fill()
    # base
    c.move_to(cx - h * 0.2, base_y); c.line_to(cx + h * 0.2, base_y)
    c.line_to(cx + h * 0.06, base_y - h * 0.1); c.line_to(cx - h * 0.06, base_y - h * 0.1); c.close_path()
    c.set_source_rgb(*GOLD); c.fill_preserve()
    c.set_source_rgb(*GOLD_D); c.set_line_width(2); c.stroke()
    for (lx, ly) in lamps:
        c.move_to(lx - lw * 1.6, ly); c.line_to(lx + lw * 1.6, ly)
        c.line_to(lx + lw * 0.9, ly - lw * 1.3); c.line_to(lx - lw * 0.9, ly - lw * 1.3); c.close_path()
        c.set_source_rgb(*GOLD); c.fill_preserve()
        c.set_source_rgb(*GOLD_D); c.set_line_width(2); c.stroke()
        if flames:
            c.move_to(lx, ly - lw * 4.2)
            c.curve_to(lx + lw * 1.2, ly - lw * 2.6, lx + lw * 0.8, ly - lw * 1.4, lx, ly - lw * 1.4)
            c.curve_to(lx - lw * 0.8, ly - lw * 1.4, lx - lw * 1.2, ly - lw * 2.6, lx, ly - lw * 4.2)
            c.set_source_rgb(*FLAME); c.fill()
    return lamps


def showbread_table(c, x, y, w, h, loaves=True, poles=True):
    """Side view: table top with gold crown, legs, rings and poles; two piles of six loaves."""
    top = y
    # loaves
    if loaves:
        lw_, lh = w * 0.30, h * 0.085
        for px in (x + w * 0.27, x + w * 0.73):
            for i in range(6):
                yy = top - (i + 1) * lh * 1.02
                c.new_path(); c.save(); c.translate(px, yy + lh / 2); c.scale(lw_ / 2, lh / 2)
                c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
                c.set_source_rgb(*BREAD); c.fill_preserve()
                c.set_source_rgb(*BRONZE); c.set_line_width(1.5); c.stroke()
    # crown (moulding) and top
    rect(c, x - w * 0.03, top, w * 1.06, h * 0.07, fill=GOLD, stroke=GOLD_D, lw=2)
    rect(c, x, top + h * 0.07, w, h * 0.09, fill=GOLD_L, stroke=GOLD_D, lw=2)
    # legs
    for lx in (x + w * 0.04, x + w * 0.88):
        rect(c, lx, top + h * 0.16, w * 0.08, h * 0.84, fill=GOLD, stroke=GOLD_D, lw=2)
    # rings and pole
    if poles:
        ry = top + h * 0.32
        for lx in (x + w * 0.08, x + w * 0.92):
            c.arc(lx, ry, h * 0.035, 0, 2 * math.pi)
            c.set_source_rgb(*GOLD_D); c.set_line_width(3); c.stroke()
        c.set_source_rgb(*WOOD); c.set_line_width(h * 0.03)
        c.move_to(x - w * 0.25, ry); c.line_to(x + w * 1.25, ry); c.stroke()


def fig2():
    W, H = 1600, 1000
    s, c = canvas(W, H)
    text(c, W / 2, 70, "Inside the Holy Place, looking in from the door towards the veil", size=34, bold=True, align="center")
    text(c, W / 2, 115, "Exodus 26:33-35; 30:6", size=24, color=MUTED, align="center")
    # room
    floor = 800
    rect(c, 140, 170, 1320, floor - 170, fill=(0.97, 0.93, 0.83), stroke=GOLD_D, lw=3)
    # boards on the side walls (gold-covered)
    for i in range(1, 12):
        c.set_source_rgb(*GOLD_L); c.set_line_width(2)
        c.move_to(140 + i * 110, 170); c.line_to(140 + i * 110, 245); c.stroke()
    # veil across the back
    vx, vy, vw, vh = 330, 250, 940, 470
    screen(c, vx, vy, vw, vh, n=15)
    text(c, W / 2, vy + 50, "Veil", size=30, color=IVORY, align="center", bold=True)
    text(c, W / 2, vy + 88, "behind it: the Holy of Holies", size=24, color=IVORY, align="center", italic=True)
    # floor
    c.set_source_rgb(*SAND); c.rectangle(140, floor - 80, 1320, 80); c.fill()
    rect(c, 140, 170, 1320, floor - 170, stroke=GOLD_D, lw=3)
    # lampstand (left = south)
    lampstand(c, 400, floor - 40, 360, lw=9)
    # altar of incense (centre, before the veil)
    ax, aw, ah = W / 2 - 55, 110, 210
    rect(c, ax, floor - 40 - ah, aw, ah, fill=GOLD, stroke=GOLD_D, lw=3)
    rect(c, ax - 8, floor - 40 - ah, aw + 16, 22, fill=GOLD_L, stroke=GOLD_D, lw=2)
    for hx in (ax - 6, ax + aw - 6):
        rect(c, hx, floor - 40 - ah - 20, 12, 20, fill=GOLD_D, stroke=GOLD_D, lw=1)
    for k, dx in enumerate((-18, 0, 18)):
        c.set_source_rgba(0.55, 0.5, 0.45, 0.55); c.set_line_width(5)
        bx = W / 2 + dx
        c.move_to(bx, floor - 40 - ah - 30)
        c.curve_to(bx + 25, floor - ah - 120, bx - 25, floor - ah - 170, bx + 10, floor - ah - 230)
        c.stroke()
    # table of showbread (right = north)
    showbread_table(c, 1040, floor - 230, 300, 190, poles=False)
    # labels
    for x, t in ((400, "Golden lampstand\n(south side, on your left)"),
                 (W / 2, "Altar of incense\n(before the veil)"),
                 (1190, "Table of showbread\n(north side, on your right)")):
        text(c, x, floor + 60, t, size=26, align="center")
    text(c, W / 2, H - 40, "The priest entered from the east, so the table stood on his right and the lampstand on his left.",
         size=23, color=MUTED, align="center", italic=True)
    s.write_to_png(f"{OUT}/fig-02.png")


# ---------------------------------------------------------------- Fig 3: table of showbread
def fig3():
    W, H = 1400, 1000
    s, c = canvas(W, H)
    text(c, W / 2, 70, "The table of showbread", size=36, bold=True, align="center")
    text(c, W / 2, 112, "Acacia wood overlaid with pure gold · Exodus 25:23-30; Leviticus 24:5-9", size=24, color=MUTED, align="center")
    x, y, w, h = 400, 470, 600, 380
    showbread_table(c, x, y, w, h)
    # labels
    text(c, W / 2, 178, "Twelve loaves in two rows of six, renewed every Sabbath", size=25, align="center")
    leader(c, x + w * 1.03, y + 10, 1140, 470)
    text(c, 1150, 478, "Gold crown (rim)", size=25)
    leader(c, x + w * 0.92, y + h * 0.32 + 14, 1140, 610)
    text(c, 1150, 618, "Rings and poles\nfor carrying", size=25)
    leader(c, x - w * 0.22, y + h * 0.32, 235, 500)
    text(c, 235, 450, "Poles of acacia wood\noverlaid with gold", size=25, align="center")
    text(c, W / 2, y + h + 70, "Size: 2 cubits long, 1 cubit wide, 1½ cubits high (about 90 × 45 × 70 cm)", size=24, color=MUTED, align="center")
    s.write_to_png(f"{OUT}/fig-03.png")


# ---------------------------------------------------------------- Fig 4: golden lampstand
def fig4():
    W, H = 1400, 1100
    s, c = canvas(W, H)
    text(c, W / 2, 70, "The golden lampstand", size=36, bold=True, align="center")
    text(c, W / 2, 112, "Beaten from one piece of pure gold · Exodus 25:31-40", size=24, color=MUTED, align="center")
    cx, base = W / 2, 960
    lamps = lampstand(c, cx, base, 640, lw=14)
    top = base - 640
    leader(c, cx, top - 60, cx, 185)
    text(c, cx, 175, "Seven lamps", size=26, align="center")
    r3 = 640 * 0.14 * 3
    leader(c, cx + r3 * 0.95, top + r3 * 0.45, 1170, 420)
    text(c, 1175, 428, "Six branches,\nthree on each side", size=26)
    leader(c, cx, top + 640 * 0.55 * 0.9, 330, 700)
    text(c, 320, 690, "Centre stem with\nalmond-blossom knobs", size=26, align="right")
    leader(c, cx - 70, base - 20, 330, 900)
    text(c, 320, 908, "Base", size=26, align="right")
    text(c, W / 2, H - 50, "Kept burning with pure olive oil (Exodus 27:20-21)", size=24, color=MUTED, align="center", italic=True)
    s.write_to_png(f"{OUT}/fig-04.png")


# ---------------------------------------------------------------- shared: a box in oblique view
def box(c, x, y, w, h, d, front=GOLD, top=GOLD_L, side=GOLD_D, lw=2.5):
    """Front face at (x, y, w, h); depth d goes up and to the right. Returns the top face corners."""
    dx, dy = d * 0.75, -d * 0.55
    # side
    c.move_to(x + w, y); c.line_to(x + w + dx, y + dy); c.line_to(x + w + dx, y + h + dy); c.line_to(x + w, y + h); c.close_path()
    c.set_source_rgb(*side); c.fill_preserve(); c.set_source_rgb(*GOLD_D); c.set_line_width(lw); c.stroke()
    # top
    c.move_to(x, y); c.line_to(x + dx, y + dy); c.line_to(x + w + dx, y + dy); c.line_to(x + w, y); c.close_path()
    c.set_source_rgb(*top); c.fill_preserve(); c.set_source_rgb(*GOLD_D); c.stroke()
    rect(c, x, y, w, h, fill=front, stroke=GOLD_D, lw=lw)
    return dx, dy


def smoke(c, x, y, height, spread=26):
    for dx in (-spread * 0.7, 0, spread * 0.7):
        c.set_source_rgba(0.55, 0.5, 0.45, 0.5); c.set_line_width(6)
        c.move_to(x + dx, y)
        c.curve_to(x + dx + spread, y - height * 0.35, x + dx - spread, y - height * 0.65, x + dx + spread * 0.4, y - height)
        c.stroke()


# ---------------------------------------------------------------- Fig 5: altar of incense
def fig5():
    W, H = 1400, 1100
    s, c = canvas(W, H)
    text(c, W / 2, 70, "The altar of incense", size=36, bold=True, align="center")
    text(c, W / 2, 112, "Acacia wood overlaid with pure gold · Exodus 30:1-10; 37:25-28", size=24, color=MUTED, align="center")
    x, w, h, d = 560, 230, 460, 150
    y = 920 - h
    dx, dy = box(c, x, y, w, h, d)
    # gold crown (moulding) round the top
    rect(c, x - 10, y, w + 20, 30, fill=GOLD_L, stroke=GOLD_D, lw=2)
    c.move_to(x + w + 10, y); c.line_to(x + w + 10 + dx, y + dy); c.line_to(x + w + 10 + dx, y + dy + 30); c.line_to(x + w + 10, y + 30); c.close_path()
    c.set_source_rgb(*GOLD); c.fill_preserve(); c.set_source_rgb(*GOLD_D); c.set_line_width(2); c.stroke()
    # four horns at the corners of the top
    for hx, hy in ((x, y), (x + w, y), (x + dx, y + dy), (x + w + dx, y + dy)):
        c.move_to(hx - 14, hy); c.curve_to(hx - 14, hy - 30, hx - 4, hy - 44, hx + 6, hy - 52)
        c.curve_to(hx + 4, hy - 38, hx + 14, hy - 22, hx + 14, hy); c.close_path()
        c.set_source_rgb(*GOLD); c.fill_preserve(); c.set_source_rgb(*GOLD_D); c.set_line_width(2); c.stroke()
    # burning coals and incense smoke
    c.set_source_rgb(0.85, 0.35, 0.12)
    for k in range(5):
        c.arc(x + 50 + k * 35 + dx * 0.5, y + dy * 0.5, 9, 0, 2 * math.pi); c.fill()
    smoke(c, x + w / 2 + dx / 2, y + dy / 2 - 20, 230)
    # rings under the crown and a pole
    ry = y + 70
    c.arc(x + w * 0.5, ry, 13, 0, 2 * math.pi); c.set_source_rgb(*GOLD_D); c.set_line_width(4); c.stroke()
    c.set_source_rgb(*WOOD); c.set_line_width(14)
    c.move_to(x - 200, ry + 2); c.line_to(x + w * 0.5 - 14, ry + 2); c.stroke()
    rect(c, x - 200, ry - 6, 6, 16, fill=GOLD_D, stroke=GOLD_D, lw=1)
    # labels
    leader(c, x + 6, y - 50, 400, 300)
    text(c, 390, 290, "Four horns,\none at each corner", size=25, align="right")
    leader(c, x + w + 10, y + 15, 1050, 420)
    text(c, 1060, 428, "Gold crown (moulding)\nround the top", size=25)
    leader(c, x - 120, ry + 2, 330, 560)
    text(c, 320, 568, "Gold rings under the crown\nand poles for carrying", size=25, align="right")
    leader(c, x + w / 2 + dx / 2 + 40, y + dy / 2 - 160, 1010, 230)
    text(c, 1020, 238, "Sweet incense burned on it\nevery morning and evening", size=25)
    leader(c, x + w + dx * 0.6, y + h * 0.6, 1050, 760)
    text(c, 1060, 768, "1 cubit square, 2 cubits high\n(about 45 × 45 × 90 cm)", size=25)
    text(c, W / 2, H - 50, "It stood in the Holy Place, before the veil that hid the ark (Exodus 30:6)", size=24, color=MUTED, align="center", italic=True)
    s.write_to_png(f"{OUT}/fig-05.png")


# ---------------------------------------------------------------- Fig 6: ark of the covenant
def _bez(p0, p1, p2, p3, t):
    m = 1 - t
    return (m**3 * p0[0] + 3 * m * m * t * p1[0] + 3 * m * t * t * p2[0] + t**3 * p3[0],
            m**3 * p0[1] + 3 * m * m * t * p1[1] + 3 * m * t * t * p2[1] + t**3 * p3[1])


def _gold(c, x0, y0, x1, y1, light=1.0):
    g = cairo.LinearGradient(x0, y0, x1, y1)
    g.add_color_stop_rgb(0, *[min(1, v * light) for v in (0.99, 0.90, 0.62)])
    g.add_color_stop_rgb(0.45, *[min(1, v * light) for v in GOLD])
    g.add_color_stop_rgb(1, *[v * light for v in GOLD_D])
    return g


def _fill(c, src, stroke=GOLD_D, lw=1.6):
    c.set_source(src) if isinstance(src, cairo.Pattern) else c.set_source_rgb(*src)
    c.fill_preserve()
    c.set_source_rgb(*stroke); c.set_line_width(lw); c.stroke()


def cherub(c, x, base_y, facing, size, tip_u, back=False):
    """A cherub of beaten gold kneeling at one end of the mercy seat, head bowed towards it, its
    tall wings sweeping up and forward so that the two cherubim's wingtips meet above the centre
    (Exodus 25:18-20; 37:7-9). Original drawing. `back` draws only the far wing (behind the body)."""
    f = facing
    P = lambda u, v: (x + f * u * size, base_y - v * size)

    def poly(pts, src, lw=1.6):
        c.move_to(*P(*pts[0]))
        for q in pts[1:]:
            if len(q) == 6:
                c.curve_to(*P(q[0], q[1]), *P(q[2], q[3]), *P(q[4], q[5]))
            else:
                c.line_to(*P(*q))
        c.close_path()
        _fill(c, src, lw=lw)

    def wing(root, ctrl1, ctrl2, tip, width, feather, light):
        """Spine from the shoulder to the tip; upper (leading) edge smooth, lower edge in feathers."""
        pts = [_bez(root, ctrl1, ctrl2, tip, i / 40) for i in range(41)]
        def normal(i):
            a, b2 = pts[max(0, i - 1)], pts[min(40, i + 1)]
            du, dv = b2[0] - a[0], b2[1] - a[1]
            n = math.hypot(du, dv) or 1
            return -dv / n, du / n          # points to the upper/outer side
        x0, y0 = P(*root); x1, y1 = P(*tip)
        grad = _gold(c, x0, y1 - size * 0.2, x0, y0 + size * 0.3, light)
        # long flight feathers along the lower edge, drawn first (under the coverts)
        for k in range(14, 0, -1):
            t = k / 14
            i = int(t * 40)
            u, v = pts[i]; nu, nv = normal(i)
            L = feather * (0.25 + 1.05 * t)          # short near the shoulder, long towards the tip
            # feathers point back and down from the spine
            du, dv = pts[max(0, i - 6)][0] - u, pts[max(0, i - 6)][1] - v
            n = math.hypot(du, dv) or 1
            du, dv = du / n, dv / n
            bu, bv = du * 0.80 - nu * 0.60, dv * 0.80 - nv * 0.60
            wdt = feather * 0.16
            base1 = (u + du * wdt, v + dv * wdt); base2 = (u - du * wdt, v - dv * wdt)
            end = (u + bu * L, v + bv * L)
            poly([base1, (base1[0] + bu * L * 0.6, base1[1] + bv * L * 0.6, end[0] + du * wdt * 0.5, end[1] + dv * wdt * 0.5, end[0], end[1]),
                  (end[0] - du * wdt * 0.2, end[1] - dv * wdt * 0.2, base2[0] + bu * L * 0.5, base2[1] + bv * L * 0.5, base2[0], base2[1])],
                 grad, lw=1.2)
            c.set_source_rgba(*GOLD_D, 0.7); c.set_line_width(1)
            c.move_to(*P(u, v)); c.line_to(*P(u + bu * L * 0.92, v + bv * L * 0.92)); c.stroke()
        # wing body (coverts): band between leading edge and spine
        upper = []
        for i in range(41):
            u, v = pts[i]; nu, nv = normal(i)
            wd = width * (1 - (i / 40) ** 2 * 0.75)
            upper.append((u + nu * wd, v + nv * wd))
        lower = [pts[i] for i in range(40, -1, -1)]
        poly(upper + lower, grad)
        # rows of small scalloped covert feathers
        for row in (0.25, 0.55, 0.85):
            for i in range(2, 38, 3):
                u, v = pts[i]; nu, nv = normal(i)
                wd = width * (1 - (i / 40) ** 2 * 0.75) * row
                cx, cy = P(u + nu * wd, v + nv * wd)
                r = size * 0.022 * (1.2 - row * 0.4)
                ang = math.atan2(-(nv) , f * nu)  # opening away from the leading edge
                c.new_path(); c.arc(cx, cy, r, ang + math.pi * 0.15, ang + math.pi * 0.85)
                c.set_source_rgba(*GOLD_D, 0.45); c.set_line_width(1.2); c.stroke()

    tip = (tip_u, 1.34)
    if back:
        wing((-0.10, 0.74), (-0.20, 1.10), (0.10, 1.38), (tip[0] - 0.12, tip[1] + 0.14), 0.12, 0.30, 0.82)
        return
    # kneeling body in a long robe, sitting back on its heels, knee forward
    poly([(-0.22, 0.0), (-0.30, 0.10, -0.28, 0.26, -0.20, 0.34), (-0.13, 0.48, -0.11, 0.58, -0.07, 0.63),
          (0.00, 0.67, 0.08, 0.67, 0.12, 0.62), (0.16, 0.55, 0.14, 0.42, 0.16, 0.34),
          (0.26, 0.28, 0.42, 0.22, 0.50, 0.14), (0.53, 0.08, 0.52, 0.02, 0.50, 0.0)],
         _gold(c, *P(-0.25, 0.65), *P(0.45, 0.0)))
    # robe folds and the line of the thigh
    c.set_source_rgba(*GOLD_D, 0.75); c.set_line_width(1.5)
    for (u0, v0, u1, v1, bend) in ((-0.20, 0.04, -0.12, 0.50, -0.04), (-0.08, 0.03, -0.03, 0.42, -0.03),
                                   (0.05, 0.03, 0.06, 0.28, 0.02), (0.20, 0.02, 0.22, 0.20, 0.02), (0.34, 0.02, 0.36, 0.14, 0.02)):
        c.move_to(*P(u0, v0)); c.curve_to(*P(u0 + bend, v0 + (v1 - v0) * 0.4), *P(u1 + bend, v0 + (v1 - v0) * 0.7), *P(u1, v1)); c.stroke()
    c.move_to(*P(0.14, 0.30)); c.curve_to(*P(0.28, 0.26), *P(0.40, 0.20), *P(0.49, 0.13)); c.stroke()
    # forearm raised, hands together in prayer before the chest (as on the book's cover)
    poly([(-0.02, 0.58), (0.04, 0.46, 0.10, 0.40, 0.18, 0.40), (0.22, 0.44, 0.24, 0.52, 0.24, 0.60),
          (0.21, 0.63), (0.18, 0.55, 0.16, 0.48, 0.12, 0.48), (0.08, 0.50, 0.04, 0.55, 0.02, 0.61)],
         _gold(c, *P(-0.02, 0.62), *P(0.24, 0.40), 1.06))
    c.set_source_rgba(*GOLD_D, 0.8); c.set_line_width(1.3)
    c.move_to(*P(0.215, 0.62)); c.line_to(*P(0.23, 0.47)); c.stroke()
    # head bowed towards the mercy seat: face in profile, hair to the neck
    hx, hy = P(0.10, 0.76)
    c.save(); c.translate(hx, hy); c.rotate(f * 0.45); c.scale(size * 0.092, size * 0.115)
    c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
    _fill(c, _gold(c, hx - size * 0.08, hy - size * 0.1, hx + size * 0.08, hy + size * 0.08, 1.08))
    poly([(0.03, 0.84), (0.10, 0.88, 0.17, 0.84, 0.17, 0.80), (0.10, 0.80, 0.06, 0.76, 0.04, 0.68),
          (0.00, 0.66), (-0.02, 0.74, -0.01, 0.80, 0.03, 0.84)], _gold(c, *P(0.0, 0.88), *P(0.12, 0.66), 0.88))
    # brow, nose and chin on the face
    c.set_source_rgba(*GOLD_D, 0.8); c.set_line_width(1.4)
    c.move_to(*P(0.155, 0.775)); c.line_to(*P(0.175, 0.735)); c.line_to(*P(0.155, 0.725)); c.stroke()
    # near wing
    wing((-0.14, 0.68), (-0.24, 1.02), (0.08, 1.26), tip, 0.15, 0.34, 1.0)


def fig6():
    W, H = 1700, 1200
    s, c = canvas(W, H)
    text(c, W / 2, 70, "The ark of the covenant", size=36, bold=True, align="center")
    text(c, W / 2, 112, "Acacia wood overlaid with pure gold · Exodus 25:10-22", size=24, color=MUTED, align="center")
    x, w, h, d = 570, 520, 280, 190
    y = 1000 - h
    ry = y + h - 55
    c.set_source_rgb(*WOOD); c.set_line_width(16)
    c.move_to(x - 190 + d * 0.75, ry - d * 0.55); c.line_to(x + w + 190 + d * 0.75, ry - d * 0.55); c.stroke()
    dx, dy = box(c, x, y, w, h, d)
    # corner posts, feet and a decorated panel on the front
    for px in (x, x + w - 34):
        rect(c, px, y + 26, 34, h - 26, fill=GOLD_L, stroke=GOLD_D, lw=1.5)
        rect(c, px - 4, y + h, 42, 22, fill=GOLD_D, stroke=GOLD_D, lw=1)
    rect(c, x + 60, y + 60, w - 120, h - 130, stroke=GOLD_D, lw=1.5)
    rect(c, x + 72, y + 72, w - 144, h - 154, fill=(0.83, 0.65, 0.27), stroke=GOLD_D, lw=1)
    rect(c, x + 34, y + 38, w - 68, 10, fill=GOLD_L, stroke=GOLD_D, lw=1)
    c.set_source_rgb(*WOOD); c.set_line_width(16)
    c.move_to(x - 190, ry); c.line_to(x + w + 190, ry); c.stroke()
    for rx in (x + 40, x + w - 40):
        c.arc(rx, ry, 17, 0, 2 * math.pi); c.set_source_rgb(*GOLD_D); c.set_line_width(5); c.stroke()
    # gold moulding and the mercy seat (lid) of pure gold
    rect(c, x - 8, y, w + 16, 26, fill=GOLD_L, stroke=GOLD_D, lw=2)
    c.move_to(x - 8, y); c.line_to(x - 8 + dx, y + dy); c.line_to(x + w + 8 + dx, y + dy); c.line_to(x + w + 8, y); c.close_path()
    c.set_source_rgb(*GOLD_L); c.fill_preserve(); c.set_source_rgb(*GOLD_D); c.set_line_width(2); c.stroke()
    # two cherubim at the two ends, facing one another, wingtips meeting above the centre
    cy = y + dy * 0.5
    S = 250
    lx, rx2 = x + 75 + dx * 0.5, x + w - 75 + dx * 0.5
    tip = ((rx2 - lx) / 2 - 28) / S          # a small gap between the wingtips
    for xx, f in ((lx, 1), (rx2, -1)):
        cherub(c, xx, cy, f, S, tip, back=True)
    for xx, f in ((lx, 1), (rx2, -1)):
        cherub(c, xx, cy, f, S, tip)
    # labels
    leader(c, lx - 40, cy - S * 1.05, 390, 330)
    text(c, 380, 300, "Two cherubim of beaten gold,\nfacing each other, their wings\nspread over the mercy seat", size=25, align="right")
    leader(c, x + w + dx * 0.7, y + dy * 0.7, 1330, 640)
    text(c, 1340, 648, "Mercy seat:\nthe lid of pure gold", size=25)
    leader(c, x + w + 150, ry, 1330, 880)
    text(c, 1340, 888, "Rings at its four feet;\nthe poles were never\nremoved", size=25)
    leader(c, x + w * 0.25, y + h * 0.55, 390, 700)
    text(c, 380, 680, "Kept inside: the two\ntablets of the testimony\n(Exodus 25:16; Hebrews 9:4)", size=25, align="right")
    text(c, W / 2, 1075, "Size: 2½ cubits long, 1½ cubits wide, 1½ cubits high (about 113 × 68 × 68 cm)", size=24, color=MUTED, align="center")
    text(c, W / 2, H - 50, "It stood in the Holy of Holies, behind the veil (Exodus 26:33-34)", size=24, color=MUTED, align="center", italic=True)
    s.write_to_png(f"{OUT}/fig-06.png")

if __name__ == "__main__":
    fig1(); fig2(); fig3(); fig4(); fig5()
    # fig6() (ark of the covenant) was drawn on 12 Dec but the owner chose to leave it out
