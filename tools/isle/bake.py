"""The home island's land, baked: its coast, streams, heights and what the ground is, a metre at a time.
The shape is the one drawn for Mikko on 26.12.2026 (the same noise, the same seeds): nothing of it is thrown again
when the game starts. Run from the repo's root:  python tools/isle/bake.py   -> src/isle/land.js
"""
import numpy as np
from PIL import Image, ImageDraw
S=4; WM,HM=270,215; W,H=WM*S,HM*S
rng=np.random.default_rng(11)
def noise(scale,seed):
    r=np.random.default_rng(seed); n=(int(HM/scale)+4,int(WM/scale)+4); g=r.random(n)
    y,x=np.mgrid[0:H,0:W]/S/scale; i,j=y.astype(int),x.astype(int); u,v=y-i,x-j; u=u*u*(3-2*u); v=v*v*(3-2*v)
    return ((g[i,j]*(1-v)+g[i,j+1]*v)*(1-u)+(g[i+1,j]*(1-v)+g[i+1,j+1]*v)*u)*2-1
def fbm(s,seed): return noise(s,seed)+.5*noise(s/2,seed+1)+.25*noise(s/4,seed+2)+.12*noise(s/8,seed+3)
def distance_transform_edt(m,far=36):
    """How far each dot that is true is from the nearest that is not, in dots; no further than `far` metres."""
    n=far*S; r=np.where(m,n,0).astype(float)
    for x in range(1,m.shape[1]): r[:,x]=np.minimum(r[:,x],r[:,x-1]+1)
    for x in range(m.shape[1]-2,-1,-1): r[:,x]=np.minimum(r[:,x],r[:,x+1]+1)
    q=r*r; best=q.copy()
    for k in range(1,n):
        best[k:]=np.minimum(best[k:],q[:-k]+k*k); best[:-k]=np.minimum(best[:-k],q[k:]+k*k)
    return np.sqrt(np.minimum(best,n*n))
Y,X=np.mgrid[0:H,0:W]/S
wx=X+9*fbm(48,1)+2.2*fbm(11,5); wy=Y+9*fbm(48,21)+2.2*fbm(11,25)
def ell(cx,cy,a,b,r=0):
    c,s=np.cos(r),np.sin(r); dx,dy=wx-cx,wy-cy; u=(dx*c+dy*s)/a; v=(-dx*s+dy*c)/b
    return (1-np.sqrt(u*u+v*v))*min(a,b)
def smax(a,b,k=10): h=np.clip(.5+.5*(a-b)/k,0,1); return b*(1-h)+a*h+k*h*(1-h)
f=ell(118,92,66,50,-.25)
for e in [(172,112,52,40,.5),(78,122,38,30,-.4),(205,72,26,14,-.7),(140,152,34,20,.2)]: f=smax(f,ell(*e))
for e in [(110,178,30,24,0),(214,128,22,17,.5),(150,36,22,14,.2)]: f=np.minimum(f,-ell(*e)+1)   # bays
for e in [(228,48,6,4,0),(238,55,3.5,2.5,0),(40,158,6,4,.4),(196,176,5,3,0)]: f=np.maximum(f,ell(*e))   # skerries
beach=2.5+5*np.clip((Y-88)/60,0,1)+2.5*fbm(30,40)
hill=ell(104,74,34,24,-.2)
def curve(p,k=60):
    p=[np.array(q,float) for q in p]; p=[2*p[0]-p[1]]+p+[2*p[-1]-p[-2]]; o=[]
    for a,b,c,d in zip(p,p[1:],p[2:],p[3:]):
        for t in np.linspace(0,1,k,endpoint=False): o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return np.array(o)
R1=curve([(112,80),(119,87),(116,94),(126,100),(137,99),(143,107),(154,108),(160,117),(156,126),(165,133),(163,142),(172,150),(174,164),(178,178)])
R2=curve([(128,102),(117,109),(105,107),(98,116),(86,115),(80,125),(68,128),(62,139),(50,143),(36,150)])

lay=Image.new('L',(W,H),0); d=ImageDraw.Draw(lay)
def river(pts,a,b):
    for i,(x,y) in enumerate(pts):
        w=(a+(b-a)*(i/len(pts))**1.6)/2*S; d.ellipse([x*S-w,y*S-w,x*S+w,y*S+w],fill=255)
river(R1[90:],2.6,8); river(R2,2.4,6)   # (the first stream begins at the foot of the hill: under its fall)
fresh=(np.array(lay)>0)|(ell(131,101,11,7,.2)>0)
sea=f<=0
fresh&=~sea
wet=sea|fresh
shore=(distance_transform_edt(~wet)-distance_transform_edt(wet))/S      # metres: + on land, - in water
coast=(distance_transform_edt(~sea)-distance_transform_edt(sea))/S      # the same, to the sea alone
stream=distance_transform_edt(~fresh)/S
sm=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
north=sm((92+7*fbm(20,90)-Y)/22)                                         # 1 on the cliff side, 0 on the beaches
sand=(coast>0)&(coast<np.maximum(beach,1.2))&(north<.35)
h=.6+1.5*sm((coast-beach)/22)
h=np.maximum(h,north*(3.4+.8*fbm(18,70))*sm((coast+1.5)/2.5))
h=h+5.5*sm(hill/25)*sm(coast/9)                                         # (13 till 26.12.2026: "ei ole ehkä tarpeen olla näin korkeaa kukkulaa")
h=np.minimum(h,.25+np.maximum(0,stream-1.6)*.62)                         # the streams' banks
h=np.where(sand,.05,h)
h=np.where(coast>0,np.maximum(h,0),h)
h=np.where(sea,-1-np.clip(-coast/5,0,3),h)
h=np.where(fresh,-1-(shore<-3.2),h)
wood=np.clip(sm((ell(196,82,26,15,-.6)+5)/9)+.55*sm((fbm(26,60)-.45)/.4)*sm(hill/10+.4),0,1)*sm((shore-2)/3)
# a metre at a time, laid in the game's land: 300 x 200 cells whose corner is (-150, -100); the picture's (135, 107) is its middle
X0,Z0,WIDE,DEEP,CX,CZ=-150,-100,300,200,135,107
def cells(a,out):
    r=np.full((DEEP,WIDE),out,float)
    for iz in range(DEEP):
        for ix in range(WIDE):
            px,py=X0+ix+CX,Z0+iz+CZ
            if 0<=px<WM and 0<=py<HM: r[iz,ix]=a[py*S:(py+1)*S,px*S:(px+1)*S].mean()
    return r
hh=np.round(cells(h,-4)).astype(int); wetc=cells(wet.astype(float),1)>.5
hh=np.where(wetc,np.minimum(hh,-1),np.maximum(hh,0))
rock=(cells(coast,-30)>0)&(cells(coast,-30)<2.6)&(cells(north,0)>.35)&~wetc
kind=np.where(rock,2,np.where((cells(sand.astype(float),0)>.5)|((cells(coast,-30)<=0)),1,0))
def corners(a,out):   # at the corners of the cells (301 x 201), for what is read between them
    r=np.full((DEEP+1,WIDE+1),out,float)
    for iz in range(DEEP+1):
        for ix in range(WIDE+1):
            px,py=(X0+ix+CX)*S,(Z0+iz+CZ)*S
            if 0<=px<W and 0<=py<H: r[iz,ix]=a[py,px]
    return r
shorec=np.clip(np.round(corners(shore,-31)*4),-127,127).astype(int)
# past the picture's edge the water goes on deepening
import base64
def rle(a):
    out=bytearray(); v=a.ravel().astype(int); i=0
    while i<len(v):
        n=1
        while i+n<len(v) and v[i+n]==v[i] and n<255: n+=1
        out+=bytes([int(v[i])&255,n]); i+=n
    return base64.b64encode(bytes(out)).decode()
line=lambda P,k:[[round(float(x)-CX,1),round(float(y)-CZ,1)] for x,y in P[::k]]
import json
out={'height':rle(hh),'kind':rle(kind),'shore':rle(shorec),'wood':rle(np.round(cells(wood,0)*100)),'fresh':rle((cells(fresh.astype(float),0)>.5))}
with open('src/isle/land.js','w',encoding='utf-8',newline='\n') as o:
    o.write("// Baked by tools/isle/bake.py: do not edit by hand. Each a value and how many times it comes, in base64 (isle.js reads them).\n")
    for k,v in out.items(): o.write(f"export const {k} = '{v}';\n")
    o.write('export const streams = '+json.dumps([line(R1[90:],15),line(R2,15)])+';\n')
print({k:len(v) for k,v in out.items()},'heights',hh.min(),hh.max(),'land cells',(hh>=0).sum(),'sand',((kind==1)&~wetc).sum(),'rock',rock.sum())
pal=np.zeros((DEEP,WIDE,3),np.uint8)
for iz in range(DEEP):
    for ix in range(WIDE):
        z=hh[iz,ix]; pal[iz,ix]=(60,120+z*20,170+z*15) if z<0 else (150,146,138) if kind[iz,ix]==2 else (238,220,170) if kind[iz,ix]==1 else (150-z*7,190-z*8,105-z*5)
Image.fromarray(pal).resize((1200,800),0).save('tools/isle/heights.png')
