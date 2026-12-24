from lib import *
ref=F(168)
def rect(x0,y0,x1,y1,f):
    m=np.zeros((720,1280,1),np.float32); m[y0:y1,x0:x1]=1
    return np.clip(blur(m,f),0,1) if f else m
def swap(base,src,hole,soft,r=36):
    """put src where soft is, lit the way base is lit around the hole"""
    ok=1-hole; w=blur(ok,r)+1e-4
    g=(blur(base*ok,r)+2*w)/(blur(src*ok,r)+2*w)
    for k in (90,):   # far inside a hole, trust a wider look
        w2=blur(ok,k)+1e-4; g2=(blur(base*ok,k)+2*w2)/(blur(src*ok,k)+2*w2)
        t=np.clip(w/.35,0,1); g=g*t+g2*(1-t)
    return base*(1-soft)+np.clip(src*g,0,255)*soft
room=ref.copy()
M,*_=match(F(94),ref,A); s94=warp(F(94),M)
hole=rect(150,612,1110,719,0); room=swap(room,s94,hole,rect(158,618,1104,714,5))
M,n,k,e=match(F(42),ref,A); s42=warp(F(42),M)
hole=rect(345,22,985,275,0); room=swap(room,s42,hole,rect(355,32,975,268,8))
save('p1.png',room)
bg=np.frombuffer(subprocess.run(['magick','bg726.png','-depth','8','-alpha','remove','rgb:-'],capture_output=True).stdout,np.uint8).reshape(726,1280,3).astype(np.float32)
B=[a for a in A if a[1]<690]
# rough place first: search the big shift
best=None
for dy in range(-40,60,4):
    for dx in range(-40,60,4):
        a=L(ref)[430:600,200:1100]; b=L(bg)[430+dy:600+dy,200+dx:1100+dx]
        c=np.corrcoef(a.ravel()[::7],b.ravel()[::7])[0,1]
        if best is None or c>best[0]: best=(c,dx,dy)
print('bg rough',best)
c,dx,dy=best
pad=np.roll(np.roll(bg,-dx,1),-dy,0)[:720]
M,n,k,e=match(pad,ref,A,half=34,reach=22); print(n,k,e,M.round(3).tolist())
b=warp(pad,M); save('bgw.png',b)

# the chair, empty: the same chair from the painting it was made from
def near(x0,y0,x1,y1,rx=8):   # local nudge
    r=L(ref)[y0:y1,x0:x1]; bst=(-9,)
    for dy in range(-rx,rx+1):
        for dx in range(-rx,rx+1):
            c=np.corrcoef(r.ravel(),L(b)[y0+dy:y1+dy,x0+dx:x1+dx].ravel())[0,1]
            if c>bst[0]: bst=(c,dx,dy)
    return bst
print('chair base',near(585,515,735,592),'arm',near(560,420,610,450),'table',near(400,455,570,510))
c,dx,dy=near(560,420,612,450); 
ch=np.roll(np.roll(b,-dx,1),-dy,0)
hole=rect(552,292,756,452,0); soft=np.maximum.reduce([rect(604,298,697,350,2),rect(586,330,732,448,2),rect(560,392,750,448,2)])
dark=np.clip((110-L(ch))/25,0,1)[...,None]; dark=blur(dark,1)
lit=swap(room,ch,hole,rect(0,0,1280,720,0),30)
edge=np.zeros((720,1280),bool); edge[345:440,596:608]=1; edge[420:446,566:590]=1
print('chair tone',ref[edge].mean(0),ch[edge].mean(0))
g=(ref[edge].mean(0)+4)/(ch[edge].mean(0)+4)
cat=lit*(1-dark)+ch*g*dark
empty=room*(1-soft)+cat*soft
t=near(400,455,570,510); tb=np.roll(np.roll(b,-t[1],1),-t[2],0)
empty=swap(empty,tb,rect(560,446,744,503,0),rect(566,449,738,499,3),26)
save('empty.png',empty); save('p1.png',room)

np.save('room.npy',room); np.save('empty.npy',empty); np.save('dark.npy',(dark[...,0]>.5)&(soft[...,0]>.5)&(np.arange(720)[:,None]<449))
