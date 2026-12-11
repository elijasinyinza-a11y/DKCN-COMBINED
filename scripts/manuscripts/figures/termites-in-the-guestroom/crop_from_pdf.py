"""Crop each captioned figure of Termites in the Guestroom from the Word-exported PDF (300 dpi):
the region between the caption and the text above it. Usage: crop_from_pdf.py <book.pdf> <out-dir>
The PNGs were then reduced to 64 colours and saved as fig-NN.png in public/import/figures/termites-in-the-guestroom/."""
import subprocess, re, sys
from PIL import Image, ImageOps
import numpy as np
pdf, out = sys.argv[1], sys.argv[2]  # the book's PDF (Word export), output folder
DPI=300; S=DPI/72
FIG={1:12,2:14,3:34,4:37,5:45,6:58,7:67,8:106,9:109,10:113,11:115}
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
    crop.save(f'{out}/fig-{n}.png'); print(n,page,crop.size, 'top pt',round(top/S),'bottom pt',round(bottom/S))
