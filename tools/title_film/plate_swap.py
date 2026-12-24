from lib import *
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
