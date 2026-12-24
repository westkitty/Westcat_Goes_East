from lib import *
from collections import deque
ref=F(168); room=np.load('room.npy'); empty=np.load('empty.npy'); chair=np.load('dark.npy')
def grow(m,r): return box(m.astype(np.float32)[...,None],r)[...,0]>1e-3
def shrink(m,r): return ~grow(~m,r)
def fill(m):
    """whatever can't be reached from the edge is inside"""
    out=~m; seen=np.zeros_like(m); q=deque()
    h,w=m.shape
    for x in range(w): 
        for y in (0,h-1):
            if out[y,x] and not seen[y,x]: seen[y,x]=1;q.append((y,x))
    for y in range(h):
        for x in (0,w-1):
            if out[y,x] and not seen[y,x]: seen[y,x]=1;q.append((y,x))
    while q:
        y,x=q.popleft()
        for a,b in((y+1,x),(y-1,x),(y,x+1),(y,x-1)):
            if 0<=a<h and 0<=b<w and out[a,b] and not seen[a,b]: seen[a,b]=1;q.append((a,b))
    return ~seen
def biggest(m,least):
    lab=np.zeros(m.shape,int);n=0;keep=np.zeros_like(m);h,w=m.shape
    for y,x in zip(*np.nonzero(m)):
        if lab[y,x]: continue
        n+=1;q=[(y,x)];lab[y,x]=n;i=0
        while i<len(q):
            a0,b0=q[i];i+=1
            for a,b in((a0+1,b0),(a0-1,b0),(a0,b0+1),(a0,b0-1)):
                if 0<=a<h and 0<=b<w and m[a,b] and not lab[a,b]: lab[a,b]=n;q.append((a,b))
        if len(q)>=least:
            for a,b in q: keep[a,b]=1
    return keep.astype(bool)
def half(rgba):
    a=rgba[...,3:]/255; p=rgba[...,:3]*a
    f=lambda z:(z[::2,::2]+z[1::2,::2]+z[::2,1::2]+z[1::2,1::2])/4
    a2=f(a); c=f(p)/np.maximum(a2,1e-3); return np.concatenate([c,(a2>.5)*255.],2)
def poly(P,X,Y):
    r=np.zeros(X.shape,bool)
    for (x0,y0),(x1,y1) in zip(P,P[1:]+P[:1]):
        if y0==y1: continue
        r^=((Y<y0)!=(Y<y1))&(X<x0+(Y-y0)*(x1-x0)/(y1-y0))
    return r
def cutout(img,m): return np.concatenate([img,m[...,None]*255.],2)
# lettering
X0,Y0,X1,Y1=360,36,960,264
w=ref[Y0:Y1,X0:X1]; r=room[Y0:Y1,X0:X1]
blue=(w[...,2]-w[...,0]>70)&(w[...,0]<130)&(np.abs(w-r).sum(2)>90); white=(w.min(2)>236)&(np.abs(w-r).sum(2)>70)
bl=grow(biggest(blue,60),1); inside=fill(np.pad(bl,1))[1:-1,1:-1]; wh=(w.min(2)>215)&(np.abs(w-r).sum(2)>28); m=shrink(bl,1)|(inside&biggest(wh,40)); m=biggest(shrink(grow(m,1),1),1500); ar=np.zeros_like(m); ar[110:190,520:590]=1; m|=ar&shrink(grow(m,4),4); save('word.png',half(cutout(w,m)))
# nameplate
save('nameplate.png',half(cutout(ref[456:488,580:722],np.ones((32,142),bool))))
# him, in his chair
bx=(552,292,756,452); x0,y0,x1,y1=bx
def one(i):
    M,*_=match(F(i),ref,A) if i!=168 else (np.array([[1,0],[0,1],[0,0]],float),); im=warp(F(i),M)
    if i<60: # still half dark in there: bring the light up, by what the wall and table say
        for ch in range(3):
            pass
    ring=np.zeros((720,1280),bool); ring[350:447,735:830]=1; ring[452:500,470:570]=1; ring[452:500,730:840]=1; ring[345:440,597:607]=1
    if i<60: im=np.clip(im*np.clip((empty[ring].mean(0)+3)/(im[ring].mean(0)+3),.7,6),0,255)
    else: im=np.clip(im*np.clip((ref[ring].mean(0)+3)/(im[ring].mean(0)+3),.9,1.1),0,255)
    a=im[y0:y1,x0:x1]; e=empty[y0:y1,x0:x1]; Y,X=np.mgrid[y0:y1,x0:x1]; lum=L(a)
    ch=chair[y0:y1,x0:x1]
    CH=[(592,449),(592,378),(595,354),(599,343),(605,337),(617,335.5),(680,334),(680,449)]
    HEAD=[(616,309),(617,303),(621,302),(628,306),(640,319),(650,316.5),(662,318.5),(671,310),(680,303),(680,345),(622,345),(617,322)]
    m=poly(CH,X,Y)|(X>=673)|(ch&(Y>415))
    if i>60: m|=poly(HEAD,X,Y)
    else:
        q=deque(); seen=np.zeros(lum.shape,bool); free=lum>100
        for y,x in [(0,x) for x in range(0,120)]+[(y,0) for y in range(0,60)]: seen[y,x]=1; q.append((y,x))
        while q:
            y,x=q.popleft()
            for c,d in((y+1,x),(y-1,x),(y,x+1),(y,x-1)):
                if 0<=c<lum.shape[0] and 0<=d<lum.shape[1] and not seen[c,d] and free[c,d]: seen[c,d]=1; q.append((c,d))
        g=~seen&(X>=606)&(X<676)&(Y<345); m|=grow(shrink(g,2),2)&g
        m=biggest(m,400)
    if 60>i>=40: m|=poly(HEAD,X,Y)&(Y>314)
    m&=Y<449
    p=np.pad(m,4,mode='edge'); m=shrink(grow(p,3),3)[4:-4,4:-4]&(Y<449)
    return half(cutout(a,m))
idle=list(range(100,241,7)); duck=list(range(24,46,2))
cells=[one(i) for i in idle+duck]+[(lambda G:half(cutout(empty[y0:y1,x0:x1],(poly([(592,449),(592,378),(597,350),(606,337),(616,333),(680,333),(680,449)],*G)|(G[0]>=673)|(chair[y0:y1,x0:x1]&(G[1]>415)))&(G[1]<449))))(np.mgrid[y0:y1,x0:x1][::-1])]; print(len(idle),len(duck),cells[0].shape)
cols=11; rows=-(-len(cells)//cols); h,w,_=cells[0].shape
sh=np.zeros((rows*h,cols*w,4),np.float32)
for k,c in enumerate(cells): sh[k//cols*h:(k//cols+1)*h,k%cols*w:(k%cols+1)*w]=c
save('chaircat.png',sh)

save('room.png',half(cutout(empty,np.ones((720,1280),bool)))[...,:3])
