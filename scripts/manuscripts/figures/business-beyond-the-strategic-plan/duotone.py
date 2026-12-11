import colorsys
from PIL import Image
import numpy as np
def lin(c): c=c/255; return np.where(c<=0.04045,c/12.92,((c+0.055)/1.055)**2.4)
def srgb(l): l=np.clip(l,0,1); return np.round(255*np.where(l<=0.0031308,l*12.92,1.055*l**(1/2.4)-0.055))
def hexc(h): return np.array([int(h[i:i+2],16) for i in (0,2,4)],float)
def satmod(c,m):
    h,l,s=colorsys.rgb_to_hls(*(c/255)); s=min(1,s*m); return np.array(colorsys.hls_to_rgb(h,l,s))*255
def shade(c,v): return srgb(lin(c)*v)
def tint(c,v): return srgb(lin(c)*v+(1-v))
A1=hexc("5B9BD5")
DARK_A1_SHADE=satmod(shade(A1,0.45),1.35)
LIGHT_A1_TINT=satmod(tint(A1,0.45),4.0)
def duotone(path, c1, c2, out, rotate=0, scale=1):
    im=Image.open(path).convert("RGBA")
    if scale!=1: im=im.resize((im.width*scale, im.height*scale), Image.LANCZOS)
    a=np.asarray(im).astype(float)
    L=(0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2])/255
    rgb=c1[None,None,:]*(1-L[...,None])+c2[None,None,:]*L[...,None]
    o=np.dstack([rgb,a[...,3:4]]).astype(np.uint8)
    im=Image.fromarray(o,"RGBA")
    bg=Image.new("RGBA",im.size,"white"); bg.alpha_composite(im); im=bg.convert("RGB")
    if rotate: im=im.rotate(rotate,expand=True)
    im.save(out)
if __name__=="__main__":
    print("dark",DARK_A1_SHADE,"light",LIGHT_A1_TINT)
