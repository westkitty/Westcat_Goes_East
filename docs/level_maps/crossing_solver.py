# Dexter's crossing: can it always be finished, from anything the player can do?
from collections import deque
import sys
LEN={'L1':10,'M1':8,'S1':5,'L2':10,'M2':8,'M3':8}
OFF={1:0,2:15,3:33}; W={1:15,2:18,3:20}
BLOCKS=(3,6,9); FR=tuple(range(4,15))
# node: ('b',0..3) banks; (gap,x) supports standing in the water
def supports(st):
    pos,hold,wh=st; w=dict(wh); s={}
    s[1]=[7]+([4] if w['W']==('u',1,4) else [])+([10] if w['W']==('u',1,10) else [])
    f=w['F']; b=w['B']; s[2]=[]
    if f[0]=='u' and b[0]=='u' and b[2]<f[2]<=b[2]+4: s[2]=[f[2]]
    s[3]=[7,13]
    return s
def ends(g,x):  # node for x in gap g
    return ('b',g-1) if x==0 else ('b',g) if x==W[g] else (g,x)
def spans(w): return [(p,l) for p,l in w.items() if l[0]=='s']
def moves(st):
    pos,hold,wh=st; w=dict(wh); sup=supports(st); out=[]
    def new(p=pos,h=hold,**k):
        n=dict(w); n.update(k); out.append((p,h,tuple(sorted(n.items()))))
    here=[]  # (gap,x) this node touches
    if pos[0]=='b':
        if pos[1]>0: here.append((pos[1],W[pos[1]]))
        if pos[1]<3: here.append((pos[1]+1,0))
    else: here.append(pos)
    for p,l in spans(w):
        a,b=ends(l[1],l[2]),ends(l[1],l[3])
        if pos in(a,b): new(p=b if pos==a else a)
        if pos in(a,b) and hold is None:
            new(h=p,**{p:('h',)})
    if hold is None:
        for p,l in w.items():
            if l==('g',pos): new(h=p,**{p:('h',)})
        # things standing in the water come back only if nothing rests on them
        for p in 'WFB':
            l=w[p]
            if l[0]=='u' and pos[0]=='b' and pos[1] in(l[1]-1,l[1]):
                if p=='W' or p=='F':
                    if any(s[1]==l[1] and l[2] in s[2:] for _,s in spans(w)): continue
                if p=='B':
                    f=w['F']
                    if f[0]=='u': continue
                new(h=p,**{p:('h',)})
    else:
        if pos[0]=='b': new(h=None,**{hold:('g',pos)})
        if hold=='W' and pos[0]=='b' and pos[1]in(0,1):
            for x in(4,10): new(h=None,W=('u',1,x))
        if hold=='B' and pos[0]=='b' and pos[1]in(1,2):
            for x in BLOCKS: new(h=None,B=('u',2,x))
        if hold=='F' and pos[0]=='b' and pos[1]in(1,2):
            b=w['B']
            for x in FR:
                if b[0]=='u' and b[2]<x<=b[2]+4: new(h=None,F=('u',2,x))  # else it washes back: no change
        if hold in LEN:
            for g,x in here:
                for y in sorted(set([0,W[g]]+sup[g])):
                    if y!=x and abs(y-x)<=LEN[hold]:
                        lo,hi=min(x,y),max(x,y)
                        if any(s[1]==g and not(s[3]<=lo or s[2]>=hi) for _,s in spans(w)): continue
                        new(h=None,**{hold:('s',g,lo,hi)})
    return out
A,I1,I2,Z=[('b',i) for i in range(4)]
def start(**over):
    w=dict(L1=('g',A),M1=('g',A),S1=('g',A),W=('g',A),L2=('g',I1),M2=('g',I1),F=('g',I1),B=('g',I1),M3=('g',I2)); w.update(over)
    w={k:v for k,v in w.items() if v}
    return (A,None,tuple(sorted(w.items())))

import random,itertools
def canon(s):
    pos,h,wh=s; w=dict(wh)
    for grp in (('L1','L2'),('M1','M2','M3')):
        v=sorted([str(w[k]) for k in grp]); m=sorted((w[k] for k in grp),key=str)
        for k,x in zip(grp,m): w[k]=x
    if h in('L1','L2','M1','M2','M3'):
        h=next(k for k,v in w.items() if v==('h',))
    return (pos,h,tuple(sorted(w.items())))
# 1. every move can be taken back at once
random.seed(1); bad=0; n=0
for run in range(400):
    s=canon(start())
    for _ in range(300):
        m=moves(s); 
        t=canon(random.choice(m)); n+=1
        if s not in map(canon,moves(t)): bad+=1
        s=t
print('moves tried',n,'not reversible',bad)
def bfs(s,goal,cap=3000000,only=None):
    seen={s:None};q=deque([s])
    while q:
        c=q.popleft()
        if goal(c):
            p=[]
            while c: p.append(c); c=seen[c]
            return p[::-1],len(seen)
        for t in moves(c):
            t=canon(t)
            if t not in seen and (only is None or only(t)):
                seen[t]=c;q.append(t)
        if len(seen)>cap: return None,len(seen)
    return None,len(seen)
# 2. all standing layouts per gap, by hand enumeration
def lay(g,sup_sets,pcs):
    r=set()
    for tag,sup in sup_sets:
        for k in range(0,len(sup)+1):
            for c in itertools.combinations(sorted(sup),k):
                pts=[0,*c,W[g]]; gaps=[b-a for a,b in zip(pts,pts[1:])]
                for p in set(itertools.permutations(pcs,len(gaps))):
                    if all(l>=x for l,x in zip(p,gaps)): r.add((tag,tuple(pts),p))
    return sorted(r,key=str)
g1=lay(1,[('no wedge',[7]),('wedge under low rock',[4,7]),('wedge under round rock',[7,10])],[10,8,5])
print('crossing 1:',len(g1)); [print('  ',x) for x in g1]
g2=lay(2,[(f'boulder {b}',[f]) for b in BLOCKS for f in FR if b<f<=b+4],[10,8])
print('crossing 2:',len(g2)); [print('  ',x) for x in g2]
# 3. from the far side of crossing 2, for every way of having built 1 and 2, can 3 be finished?
res=[]
DEMO=[]
for t1,p1,l1 in g1:
  for t2,p2,l2 in g2:
    pool={10:['L1','L2'],8:['M1','M2','M3'],5:['S1']}
    o={'W':('g',A),'B':('u',2,int(t2.split()[1])),'F':('u',2,p2[1])}
    if 'low' in t1: o['W']=('u',1,4)
    if 'round' in t1: o['W']=('u',1,10)
    free={'L1':A,'M1':A,'S1':A}
    for i,l in enumerate(l1):
        k={10:'L1',8:'M1',5:'S1'}[l]; o[k]=('s',1,p1[i],p1[i+1]); free.pop(k)
    for k in free: o[k]=('g',A)
    for i,l in enumerate(l2): o[{10:'L2',8:'M2'}[l]]=('s',2,p2[i],p2[i+1])
    s=start(**o); s=canon((I2,None,s[2]))
    # only allow putting things down where it helps: keeps the search small
    path,c=bfs(s,lambda x:sum(1 for _,l in x[2] if l[0]=='s' and l[1]==3)==3,cap=900000)
    if path and not DEMO: DEMO.append(path)
    print(t1,p1,l1,'|',t2,p2,l2,'->',None if path is None else len(path)-1,c,flush=True)
    res.append((t1,t2,None if path is None else len(path)-1,c))
print('combos',len(res),'finished',sum(r[2] is not None for r in res),'moves',sorted({r[2] for r in res},key=str))

for x in DEMO[0]: print(x[0],x[1])
