import pymupdf, re, sys, os
d = pymupdf.open("pdf/bbtsp.pdf")
FIGS = {1:18, 2:46, 3:60, 4:62, 5:63, 6:66, 7:149, 9:168, 11:186, 12:216, 15:294}
os.makedirs("figs", exist_ok=True)
for n, pno in FIGS.items():
    page = d[pno-1]
    W, H = page.rect.width, page.rect.height
    blocks = page.get_text("dict")["blocks"]
    cap = None
    for b in blocks:
        if b["type"] != 0: continue
        t = " ".join(s["text"] for l in b["lines"] for s in l["spans"])
        if re.match(rf"\s*Fig(ure)?\.? ?{n}\b", t): cap = pymupdf.Rect(b["bbox"])
    assert cap, n
    # body text above the caption: wide blocks
    top = 50
    for b in blocks:
        if b["type"] != 0: continue
        r = pymupdf.Rect(b["bbox"])
        if not "".join(sp["text"] for l in b["lines"] for sp in l["spans"]).strip(): continue
        if r.y1 <= cap.y0 - 2 and r.width > 0.55 * (W - 100) and r.y0 > 45:
            # is it a figure label? figure labels are short; wide block = body
            top = max(top, r.y1)
    band = pymupdf.Rect(0, top + 1, W, cap.y0 - 1)
    rects = []
    for dr in page.get_drawings():
        r = dr["rect"]
        if r.intersects(band) and r.y0 >= band.y0 - 1 and r.y1 <= band.y1 + 1: rects.append(r)
    for img in page.get_image_info():
        r = pymupdf.Rect(img["bbox"])
        if r.intersects(band): rects.append(r & band)
    for b in blocks:
        if b["type"] == 0:
            r = pymupdf.Rect(b["bbox"])
            if r.y0 >= band.y0 and r.y1 <= band.y1: rects.append(r)
    u = rects[0]
    for r in rects[1:]: u |= r
    u = (u + (-6, -6, 6, 6)) & page.rect
    page.get_pixmap(dpi=220, clip=u).save(f"figs/fig-{n:02}.png")
    print(n, pno, [round(x) for x in u], len(rects))
