"""Last touches: the strip of wall his head used to hide, and city colours left on the edge of the empty chair."""
import subprocess, sys, numpy as np
room_p, chair_p = sys.argv[1:3]
def load(p):
    w,h=map(int,subprocess.run(['magick','identify','-format','%w %h',p],capture_output=True,text=True).stdout.split())
    return np.frombuffer(subprocess.run(['magick',p,'-depth','8','rgba:-'],capture_output=True).stdout,np.uint8).reshape(h,w,4).copy()
def save(p,a): subprocess.run(['magick','-size',f'{a.shape[1]}x{a.shape[0]}','-depth','8','rgba:-','-strip',p],input=a.tobytes(),check=True)
lum=lambda a:a[...,:3]@np.array([.3,.59,.11])
old=load(room_p); new=old.copy()
for y in range(148,170):
    for x in range(324,349):
        if y<166 or (x>=341 and lum(old[y:y+1,x:x+1])[0,0]>110): new[y,x]=old[y,648-x] if x<334 else old[y-22,x]
new[163:169,360:367]=old[155:161,360:367]
save(room_p,new)
sheet=load(chair_p); near=0
for i in range(33):
    cx,cy=i%11*102,i//11*80
    c=sheet[cy:cy+80,cx:cx+102]; o=old[146:226,276:378]; n=new[146:226,276:378]
    same=(np.abs(c[...,:3].astype(int)-o[...,:3]).max(-1)<14)&(np.abs(o.astype(int)-n).max(-1)>0)&(c[...,3]>0); same[:,:60]=False
    c[same,:3]=n[same,:3]; near+=same.sum()
    if i==32:
        for y in range(20,64): c[y,:int(round(np.interp(y,[20,21,23,27,35,45,55,64],[32,30,27,25,24,23,22,21]))),3]=0
save(chair_p,sheet); print('patched',near)
