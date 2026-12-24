from lib import *
import os; os.makedirs('o',exist_ok=True)
import plate_swap as P
s94=F(94)
for i in range(1,169):
    a=F(i)
    if i>94:
        M,*_=match(s94,a,A,reach=7); a=P.swap(a,warp(s94,M),P.rect(150,612,1110,719,0),P.rect(158,618,1104,714,5))
    save(f'o/{i:03d}.png',a)
