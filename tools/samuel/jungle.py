"""Finishes the jungle pictures: leaf colour carried past the leaf edges, and the ground and bark pictures
made from the ones the game already has (their relief pictures are shared with the originals)."""
import numpy as np
from PIL import Image
T='assets/tex/'
def box(c,r):
    for ax in (0,1):
        p=np.pad(c.astype(np.float64),[(r+1,r) if k==ax else (0,0) for k in (0,1)]).cumsum(ax);n=c.shape[ax]
        c=(np.take(p,range(2*r+1,2*r+1+n),ax)-np.take(p,range(n),ax))/(2*r+1)
    return c
# leaves
im=Image.open('/tmp/foliage_j.png').convert('RGBA');a=np.asarray(im).astype(np.float32)/255
rgb=a[...,:3]*a[...,3:];w=a[...,3].copy();out=a[...,:3].copy();fill=w>.5
acc,aw=rgb.copy(),w.copy()
for r in (2,4,8,16,32,64):
    f=lambda c:box(c,r)
    bw=f(w);bc=np.stack([f(rgb[...,k]) for k in range(3)],-1)
    ok=(~fill)&(bw>1e-3);out[ok]=(bc/np.maximum(bw,1e-4)[...,None])[ok];fill|=ok
out[~fill]=(.2,.28,.12)
Image.fromarray((np.dstack([out,a[...,3]])*255+.5).clip(0,255).astype(np.uint8),'RGBA').save(T+'foliage_j.webp',quality=88,method=6,exact=True)
# ground. src, colour it is pulled towards (mean sRGB), how far, contrast, saturation kept
def tone(src,dst,mean,con=1.,sat=.6,q=84):
    i=np.asarray(Image.open(T+src).convert('RGB')).astype(np.float32)/255;l=i@np.array([.3,.59,.11],np.float32);c=i-l[...,None]
    m=np.array(mean,np.float32)/255;k=(l/l.mean());k=1+(k-1)*con;o=m*k[...,None]+(c-c.mean((0,1)))*sat
    Image.fromarray((o.clip(0,1)*255).astype(np.uint8)).save(T+dst,quality=q,method=6)
tone('g0.webp','jg0.webp',(84,66,42),.80,.30)     # fallen leaves, damp brown
tone('ag1.webp','jg1.webp',(66,74,38),.95,.5)    # moss and creeping green
tone('g2.webp','jg2.webp',(62,50,36),1.0,.6)      # dark forest soil
tone('tg3.webp','jg3.webp',(84,96,46),1.0,.6)    # wet-season grass
tone('sg1.webp','jg4.webp',(112,80,54),1.2,.8)    # red volcanic dirt for the tracks
tone('ag5.webp','jg5.webp',(70,74,66),1.05,.5)    # dark lava rock gone green
# bark: smooth grey kapok, mossy, palm, fern stem, dark
tone('b1.webp','jb0.webp',(116,112,98),.9,.5);tone('b2.webp','jb1.webp',(84,84,62),1.0,1.)
tone('sb2.webp','jb2.webp',(112,100,82),1.,.6);tone('b3.webp','jb3.webp',(64,48,34),1.,.3);tone('b4.webp','jb4.webp',(72,70,50),1.1,1.)
