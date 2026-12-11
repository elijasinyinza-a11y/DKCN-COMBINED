"""Crop each captioned figure of Termites in the Guestroom from the Word-exported PDF (300 dpi):
the region between the caption and the text above it. Usage: crop_from_pdf.py <book.pdf> <out-dir>
The PNGs were then reduced to 64 colours and saved as fig-NN.png in public/import/figures/termites-in-the-guestroom/."""
import subprocess, re, sys
from PIL import Image, ImageOps
import numpy as np
pdf, out = sys.argv[1], sys.argv[2]  # the book's PDF (Word export), output folder
DPI=300; S=DPI/72
FIG={1:12,2:14,3:34,4:37,5:45,6:58,7:67,8:106,9:109,10:113,11:115}

# Words repainted in the pictures (owner, 11 Dec 2026), on the cropped figure.
# (figure, search region in crop pixels (left, top, right, bottom), old word, new word).
# The old word is found as the dark ink inside the region; the new one is drawn in Carlito
# (metric twin of Calibri, the figures' font), sized so the old word would have the same
# width, centred on it and on its baseline, over the background colour around it.
REPAINT = [
    (1, (400, 254, 625, 300), "Bahaviours", "Behaviours"),
    (10, (120, 250, 340, 283), "Performance-", "Production-"),
    (11, (130, 272, 360, 309), "Performance-", "Production-"),
]
CARLITO = "/usr/share/fonts/truetype/crosextra/Carlito-Regular.ttf"


def repaint(path, n):
    from PIL import ImageDraw, ImageFont
    im = Image.open(path).convert("RGB")
    a = np.array(im)
    d = ImageDraw.Draw(im)
    for fig, (l, t, r, b), old, word in REPAINT:
        if fig != n:
            continue
        reg = a[t:b, l:r].max(axis=2) < 90  # black text only (not grey lines)
        ys, xs = np.where(reg)
        X0, X1, Y0, Y1 = l + xs.min(), l + xs.max(), t + ys.min(), t + ys.max()  # no descenders
        light = a[t:b, l:r].reshape(-1, 3)
        bg = tuple(int(v) for v in np.median(light[light.min(axis=1) > 180], axis=0))
        word_px = a[Y0 : Y1 + 1, X0 : X1 + 1].reshape(-1, 3)
        ink = tuple(int(v) for v in word_px[word_px.sum(axis=1).argsort()[: max(1, len(word_px) // 20)]].mean(axis=0))
        ref = ImageFont.truetype(CARLITO, 200)
        bx = ref.getbbox(old)
        size = 200 * (X1 - X0 + 1) / (bx[2] - bx[0])
        font = ImageFont.truetype(CARLITO, int(round(size)))
        d.rectangle((X0 - 3, Y0 - 3, X1 + 3, Y1 + 3), fill=bg)
        d.text(((X0 + X1) / 2, Y1 + 1), word, font=font, fill=ink, anchor="ms")
    im.save(path)
def caption_top(page,n):
    x=subprocess.run(['pdftotext','-f',str(page),'-l',str(page),'-bbox-layout',pdf,'-'],capture_output=True,text=True).stdout
    for m in re.finditer(r'<line xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</line>',x,re.S):
        words=re.findall(r'>([^<]+)</word>',m.group(5))
        t=' '.join(words)
        if re.match(rf'^(Fig|Figure)\.?\s*{n}\b',t): return float(m.group(2))
    raise SystemExit(f'no caption {n}')
for n,page in FIG.items():
    subprocess.run(['pdftoppm','-r',str(DPI),'-f',str(page),'-l',str(page),'-png','-singlefile',pdf,f'{out}/page{n}'])
    im=Image.open(f'{out}/page{n}.png').convert('L'); a=np.array(im)
    cy=int(caption_top(page,n)*S)-4
    dark=(a<200)
    rows=dark.any(axis=1)
    y=cy
    while y>0 and not rows[y]: y-=1     # gap above caption
    bottom=y
    gap=0; top=y
    while y>0:
        if rows[y]: gap=0; top=y
        else:
            gap+=1
            if gap>int((7 if n==1 else 16)*S): break
        y-=1
    box=a[top:bottom+1]
    cols=np.where((box<200).any(axis=0))[0]
    l,r=cols[0],cols[-1]
    pad=int(8*S)
    crop=Image.open(f'{out}/page{n}.png').convert('RGB').crop((max(0,l-pad),max(0,top-pad),min(a.shape[1],r+pad),min(a.shape[0],bottom+int(2*S))))
    crop.save(f'{out}/fig-{n}.png'); repaint(f'{out}/fig-{n}.png', n); print(n,page,crop.size, 'top pt',round(top/S),'bottom pt',round(bottom/S))
