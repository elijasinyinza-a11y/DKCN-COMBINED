"""Draws the figures of Digital Assets and the Kingdom Wealth Transfer (DKSE Vol 3), Dec 2026.

The manuscript has four Word SmartArt diagrams with placeholder captions ("Fig xxx"). These are
original redrawings of the same content, labelled and captioned for the online reader:
  fig-01  Types of digital wallets (hot: desktop, mobile, web; cold: hardware, paper)
  fig-02  The layers of blockchain technology (layers 0-3, what each does, examples from ch 1)
  fig-03  The five entry points of a window of wealth (steps, ch 3)
  fig-04  Where we are now with digital assets (same steps; investigative, news, utility marked)
Run: python3 draw.py <output folder>   (needs: pip install cairocffi)
"""
import sys
import cairocffi as cairo

OUT = sys.argv[1] if len(sys.argv) > 1 else "."
INK = (0.08, 0.067, 0.05)
MUTED = (0.38, 0.34, 0.29)
IVORY = (0.984, 0.973, 0.949)
NAVY = (0.11, 0.19, 0.36)
NAVY_L = (0.86, 0.89, 0.95)
GOLD = (0.80, 0.62, 0.22)
GOLD_D = (0.57, 0.38, 0.04)
GOLD_L = (0.97, 0.92, 0.78)
GREY_L = (0.90, 0.89, 0.86)
WHITE = (1, 1, 1)
SANS = "Fira Sans"


def canvas(w, h):
    s = cairo.ImageSurface(cairo.FORMAT_RGB24, w, h)
    c = cairo.Context(s)
    c.set_source_rgb(*IVORY)
    c.paint()
    c.set_line_join(cairo.LINE_JOIN_ROUND)
    return s, c


def text(c, x, y, t, size=28, color=INK, align="left", bold=False, italic=False):
    c.select_font_face(SANS, cairo.FONT_SLANT_ITALIC if italic else cairo.FONT_SLANT_NORMAL,
                       cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL)
    c.set_font_size(size)
    for i, line in enumerate(t.split("\n")):
        adv = c.text_extents(line)[4]
        dx = {"left": 0, "center": -adv / 2, "right": -adv}[align]
        c.move_to(x + dx, y + i * size * 1.3)
        c.set_source_rgb(*color)
        c.show_text(line)


def rrect(c, x, y, w, h, r, fill=None, stroke=None, lw=3):
    c.new_sub_path()
    c.arc(x + w - r, y + r, r, -1.5708, 0)
    c.arc(x + w - r, y + h - r, r, 0, 1.5708)
    c.arc(x + r, y + h - r, r, 1.5708, 3.1416)
    c.arc(x + r, y + r, r, 3.1416, 4.7124)
    c.close_path()
    if fill:
        c.set_source_rgb(*fill)
        c.fill_preserve()
    if stroke:
        c.set_source_rgb(*stroke)
        c.set_line_width(lw)
        c.stroke()
    c.new_path()


def fig1():
    s, c = canvas(1400, 760)
    text(c, 700, 70, "Digital wallets", 44, NAVY, "center", bold=True)
    text(c, 700, 118, "Where the keys to your digital assets are kept", 28, MUTED, "center", italic=True)
    cols = [
        ("HOT WALLETS", "Connected to the internet", NAVY, NAVY_L, WHITE,
         [("Desktop wallets", "software on your computer"), ("Mobile wallets", "apps on your phone"), ("Web wallets", "used in a web browser")]),
        ("COLD WALLETS", "Kept offline", GOLD_D, GOLD_L, WHITE,
         [("Hardware wallets", "a small offline device"), ("Paper wallets", "keys printed or written down")]),
    ]
    for i, (title, sub, dark, light, fg, items) in enumerate(cols):
        x = 80 + i * 650
        rrect(c, x, 170, 590, 120, 22, fill=dark)
        text(c, x + 295, 228, title, 38, fg, "center", bold=True)
        text(c, x + 295, 268, sub, 26, fg, "center")
        for j, (name, note) in enumerate(items):
            y = 320 + j * 130
            rrect(c, x, y, 590, 108, 18, fill=light, stroke=dark, lw=2.5)
            text(c, x + 36, y + 50, name, 32, INK, bold=True)
            text(c, x + 36, y + 86, note, 26, MUTED)
    text(c, 700, 735, "Custodial and non-custodial wallets can each be hot or cold.", 26, MUTED, "center", italic=True)
    s.write_to_png(f"{OUT}/fig-01.png")


def fig2():
    s, c = canvas(1400, 910)
    text(c, 700, 70, "The layers of blockchain technology", 44, NAVY, "center", bold=True)
    layers = [
        ("Layer 3", "Functionality", "Protocols, frameworks and tools for applications (dApps), e.g. DeFi", 0.95),
        ("Layer 2", "Efficiency and scalability", "Faster, cheaper processing for layer 1 networks\nPolygon, Arbitrum, Optimism, zkSync", 0.80),
        ("Layer 1", "Foundation", "Validates transactions by consensus and stores the record\nBitcoin, Ethereum, XRP, Solana, Cardano, BNB Chain", 0.65),
        ("Layer 0", "Infrastructure", "Base on which layer 1 networks are built; lets them work together\nPolkadot, Cosmos, Avalanche, LayerZero", 0.50),
    ]
    for i, (name, role, desc, shade) in enumerate(layers):
        y = 120 + i * 185
        rrect(c, 70, y, 260, 160, 18, fill=NAVY)
        text(c, 200, y + 95, name, 42, WHITE, "center", bold=True)
        rrect(c, 360, y, 970, 160, 18, fill=WHITE, stroke=NAVY, lw=2.5)
        text(c, 395, y + 52, role, 30, NAVY, bold=True)
        text(c, 395, y + 95, desc, 26, INK)
    text(c, 700, 875, "Each layer is built on the one below it.", 26, MUTED, "center", italic=True)
    s.write_to_png(f"{OUT}/fig-02.png")


STAGES = ["Discovery", "Investigative", "News", "Utility/\nmaturity", "Scarcity"]


def steps(c, marked=()):
    base, w, rise = 760, 236, 112
    for i, name in enumerate(STAGES):
        x = 70 + i * (w + 12)
        top = base - (i + 1) * rise
        on = i in marked
        rrect(c, x, top, w, base - top, 14, fill=NAVY if on else GREY_L, stroke=NAVY, lw=3)
        text(c, x + w / 2, top + 50, str(i + 1), 40, GOLD if on else NAVY, "center", bold=True)
        text(c, x + w / 2, top + 92, name, 28, WHITE if on else INK, "center", bold=True)
    # arrow along the steps
    c.set_source_rgb(*GOLD_D)
    c.set_line_width(5)
    c.move_to(110, base - 210); c.line_to(1250, base - 670); c.stroke()
    c.move_to(1214, 96); c.line_to(1250, 90); c.line_to(1226, 118); c.stroke()


def fig3():
    s, c = canvas(1400, 860)
    text(c, 700, 70, "The five entry points of a window of wealth", 44, NAVY, "center", bold=True)
    steps(c)
    text(c, 700, 820, "The later you enter, the more you must invest to gain more.", 28, MUTED, "center", italic=True)
    s.write_to_png(f"{OUT}/fig-03.png")


def fig4():
    s, c = canvas(1400, 900)
    text(c, 700, 70, "Where we are now with digital assets", 44, NAVY, "center", bold=True)
    steps(c, marked=(1, 2, 3))
    # bracket under the marked stages
    x1, x2, y = 70 + 248 + 10, 70 + 3 * 248 + 226, 790
    c.set_source_rgb(*GOLD_D)
    c.set_line_width(4)
    c.move_to(x1, y); c.line_to(x1, y + 20); c.line_to(x2, y + 20); c.line_to(x2, y); c.stroke()
    text(c, (x1 + x2) / 2, y + 66, "We are here (December 2025)", 32, GOLD_D, "center", bold=True)
    s.write_to_png(f"{OUT}/fig-04.png")


if __name__ == "__main__":
    fig1(); fig2(); fig3(); fig4()
