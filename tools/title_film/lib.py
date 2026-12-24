import numpy as np, subprocess
def load(p,size=None):
    c=['magick',p]+(['-resize',size] if size else [])+['-background','black','-alpha','remove','-depth','8','rgb:-']
    w,h=(1280,720)
    if size: w,h=map(int,size.strip('!').split('x'))
    return np.frombuffer(subprocess.run(c,capture_output=True).stdout,np.uint8).reshape(h,w,3).astype(np.float32)
def save(p,a):
    a=np.clip(np.round(a),0,255).astype(np.uint8); k='rgba' if a.shape[2]==4 else 'rgb'
    subprocess.run(['magick','-size',f'{a.shape[1]}x{a.shape[0]}','-depth','8',f'{k}:-',p],input=a.tobytes(),check=True)
F=lambda i: load(f'f/{i:03d}.png')
L=lambda a: a@np.array([.3,.59,.11],np.float32)
def box(a,r):
    """box blur, edges held"""
    for ax in (0,1):
        p=np.concatenate([np.repeat(a.take([0],ax),r+1,ax),a,np.repeat(a.take([-1],ax),r,ax)],ax)
        c=np.cumsum(p,ax,dtype=np.float64); n=a.shape[ax]
        a=((c.take(range(2*r+1,2*r+1+n),ax)-c.take(range(0,n),ax))/(2*r+1)).astype(np.float32)
    return a
def blur(a,r): return box(box(a,r),r)
def match(src,ref,anchors,half=28,reach=14):
    """affine taking ref coordinates to src coordinates, from small patches found again"""
    s,r=L(src),L(ref); P=[];Q=[]
    for x,y in anchors:
        t=r[y-half:y+half,x-half:x+half]; t=t-t.mean(); best=(-9,)
        R={}
        for dy in range(-reach,reach+1):
            for dx in range(-reach,reach+1):
                yy,xx=y+dy,x+dx
                if yy-half<0 or xx-half<0 or yy+half>720 or xx+half>1280: continue
                w=s[yy-half:yy+half,xx-half:xx+half]; w=w-w.mean()
                c=float((w*t).sum()/np.sqrt((w*w).sum()*(t*t).sum()+1e-6)); R[dx,dy]=c
                if c>best[0]: best=(c,dx,dy)
        c,dx,dy=best
        def sub(a,b,m): d=a-2*m+b; return 0 if d==0 else .5*(a-b)/d
        fx=sub(R.get((dx-1,dy),c),R.get((dx+1,dy),c),c); fy=sub(R.get((dx,dy-1),c),R.get((dx,dy+1),c),c)
        if c>.8: P.append((x,y,1)); Q.append((x+dx+fx,y+dy+fy))
    P,Q=np.array(P),np.array(Q); keep=np.ones(len(P),bool)
    for _ in range(4):
        M=np.linalg.lstsq(P[keep],Q[keep],rcond=None)[0]; e=np.hypot(*(P@M-Q).T); keep=e<max(.8,2*np.median(e))
    return M,len(P),keep.sum(),float(e[keep].mean())
def warp(src,M,w=1280,h=720):
    y,x=np.mgrid[0:h,0:w]; p=np.stack([x.ravel(),y.ravel(),np.ones(w*h)],1)@M
    X=np.clip(p[:,0],0,src.shape[1]-1.001); Y=np.clip(p[:,1],0,src.shape[0]-1.001); i,j=X.astype(int),Y.astype(int); fx,fy=(X-i)[:,None],(Y-j)[:,None]
    o=src[j,i]*(1-fx)*(1-fy)+src[j,i+1]*fx*(1-fy)+src[j+1,i]*(1-fx)*fy+src[j+1,i+1]*fx*fy
    return o.reshape(h,w,-1).astype(np.float32)
A=[(100,370),(150,420),(200,560),(300,400),(270,600),(400,640),(460,540),(250,300),(330,420),(620,480),(770,330),(880,420),(960,300),(960,400),(1040,470),(1100,540),(1110,250),(1200,300),(1240,540),(1180,430),(1130,600),(60,540),(660,575),(900,600),(1010,75),(70,120),(180,110)]
