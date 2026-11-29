"""Original Kuukan City held props. Metres, +Y up, +Z working end; no textures.
Run with Python (stdlib only). Also run in Blender with --blend to retain editable meshes.
"""
import math, struct, json, argparse, hashlib, sys
from pathlib import Path
from math import sin,cos,pi
sys.path.insert(0,str(Path(__file__).resolve().parent))

WOOD='#82563b'; LIGHTWOOD='#a97950'; DARKWOOD='#593d2d'; IRON='#414b54'; EDGE='#89959e'; DARK='#242a30'; BLACK='#10171c'; WRAP='#c4b796'; BRASS='#ad8e4d'; RED='#954d3d'; CYAN='#4de2ff'
def linear(h):
    v=[int(h[i:i+2],16)/255 for i in (1,3,5)]
    return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in v]
def sub(a,b):return [a[i]-b[i] for i in range(3)]
def cross(a,b):return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
def dot(a,b):return sum(x*y for x,y in zip(a,b))
def unit(a):
    n=math.sqrt(dot(a,a));return [v/n for v in a]

class Mesh:
    def __init__(self):self.v=[];self.c=[];self.f=[]
    def add(self,verts,faces,color):
        off=len(self.v);self.v+=verts;self.c += [linear(color)]*len(verts);self.f += [tuple(off+i for i in f) for f in faces]
    def loft(self,rings,color,cap_start=True,cap_end=True):
        n=len(rings[0]);v=sum(rings,[]);f=[]
        for k in range(len(rings)-1):
            for i in range(n):
                a=k*n+i;b=k*n+(i+1)%n;c=(k+1)*n+(i+1)%n;d=(k+1)*n+i;f.extend([(a,b,c),(a,c,d)])
        for i in range(1,n-1):
            if cap_start:f.append((0,i+1,i))
            if cap_end:f.append(((len(rings)-1)*n,(len(rings)-1)*n+i,(len(rings)-1)*n+i+1))
        self.add(v,f,color)
    def tube(self,a,b,r,color,n=6,r2=None,cap_end=True):
        z=unit(sub(b,a));x=unit(cross([0,1,0] if abs(z[1])<.9 else [1,0,0],z));y=cross(z,x);rings=[]
        for p,rad in [(a,r),(b,r if r2 is None else r2)]:
            rings.append([[p[k]+rad*(x[k]*cos(t*2*pi/n)+y[k]*sin(t*2*pi/n)) for k in range(3)] for t in range(n)])
        self.loft(rings,color,cap_end=cap_end)
    def box(self,x,y,z,w,h,l,color):
        self.loft([[[x-w/2,y-h/2,q],[x+w/2,y-h/2,q],[x+w/2,y+h/2,q],[x-w/2,y+h/2,q]] for q in (z-l/2,z+l/2)],color)
    def profile(self,zy,width,color):
        # Ear-clipped side silhouette: stock, blade, grip, or a flat forged head.
        pts=list(zy);area=sum(pts[i][0]*pts[(i+1)%len(pts)][1]-pts[(i+1)%len(pts)][0]*pts[i][1] for i in range(len(pts)))
        if area<0:pts.reverse()
        def cr(a,b,c):return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
        left=list(range(len(pts)));tris=[]
        while len(left)>3:
            for k,b in enumerate(left):
                a=left[k-1];c=left[(k+1)%len(left)]
                if cr(pts[a],pts[b],pts[c])<=1e-10:continue
                if any(cr(pts[a],pts[b],pts[t])>=0 and cr(pts[b],pts[c],pts[t])>=0 and cr(pts[c],pts[a],pts[t])>=0 for t in left if t not in (a,b,c)):continue
                tris.append((a,b,c));left.pop(k);break
            else:raise ValueError('Bad polygon '+str(pts))
        tris.append(tuple(left));n=len(pts);v=[(x,y,z) for x in (-width/2,width/2) for z,y in pts];f=[]
        for a,b,c in tris:f.extend([(a,b,c),(n+a,n+c,n+b)])
        for i in range(n):j=(i+1)%n;f.extend([(i,n+i,n+j),(i,n+j,j)])
        self.add(v,f,color)
    def path(self,pts,r,color,n=4):
        for a,b in zip(pts,pts[1:]):self.tube(a,b,r,color,n)
    def disc(self,x,y,z,r,color,n=8,reverse=False):
        faces=[(0,i+1,(i+1)%n+1) for i in range(n)]
        self.add([(x,y,z)]+[(x+r*cos(i*2*pi/n),y+r*sin(i*2*pi/n),z) for i in range(n)],[tuple(reversed(f)) if reverse else f for f in faces],color)

def muzzle(m,z,y,r=.022,n=8):
    # Open lip and recessed dark bore, not a capped grey cylinder.
    outer=[(r*cos(i*2*pi/n),y+r*sin(i*2*pi/n),z) for i in range(n)]
    inner=[(r*.64*cos(i*2*pi/n),y+r*.64*sin(i*2*pi/n),z) for i in range(n)]
    faces=[]
    for i in range(n):j=(i+1)%n;faces.extend([(i,j,n+j),(i,n+j,n+i)])
    m.add(outer+inner,faces,EDGE)
    m.loft([inner,[(x,y,z-.006) for x,y,z in inner]],DARK,cap_start=False,cap_end=False)
    m.disc(0,y,z-.006,r*.65,BLACK,n)
def collar(m,z,r=.025,color=BRASS,length=.018):m.tube((0,0,z-length/2),(0,0,z+length/2),r,color,6)
def guard(m,z=.045,y=-.025,scale=1):
    m.path([(0,y+dy*scale,z+dz*scale) for dy,dz in [(.04,-.04),(-.035,-.05),(-.045,.055),(.04,.07)]],.006*scale,DARK,4)
    m.path([(0,y+.035*scale,z+.005*scale),(0,y+.005*scale,z-.005*scale),(0,y-.01*scale,z+.007*scale)],.004*scale,IRON,4)
def grip(m,z=0,y=0,color=DARK):m.profile([(z-.035,y-.075),(z+.005,y-.075),(z+.035,y+.045),(z-.01,y+.045)],.048,color)
def stock(m,back,front,y=.04):
    m.profile([(back,-.095),(back+.025,.045),(back+.13,.058),(front-.06,y+.025),(front,y+.04),(front+.02,y-.025),(back+.16,-.025),(back+.10,-.085)],.065,WOOD)
    m.box(0,-.02,back+.009,.073,.145,.018,DARK)
def receiver(m,z,l,y=.06,w=.075,h=.09):
    m.profile([(z-l/2,y-h*.3),(z-l/2+.018,y+h*.5),(z+l/2-.025,y+h*.5),(z+l/2,y+h*.15),(z+l/2,y-h*.5),(z-l/2+.02,y-h*.5)],w,IRON)
    m.box(w/2+.001,y+.005,z+.02,.003,.027,l*.28,BLACK)
def sights(m,front,back,y):
    m.box(0,y,front,.016,.025,.024,IRON);m.box(0,y,back,.04,.018,.018,DARK)
def bind(m,z,span=.065,r=.026):
    for q in (-.5,0,.5):collar(m,z+span*q,r,WRAP,.013)

SPECS=[('shotgun','A pump shotgun',1,2,'Aim'),('pistol','A service pistol',.20,1,'Aim'),('revolver','A revolver',.26,1,'Aim'),('smg','A machine pistol',.45,2,'Aim'),('carbine','A carbine',.85,2,'Aim'),('rifle','A hunting rifle',1.15,2,'Aim'),('crossbow','A crossbow',.75,2,'Aim'),('arclance','An arc lance',1.3,2,'Aim'),('sling','A reed sling',.6,1,'Aim'),('club','An oak club',.75,1,'Chop'),('spear','A flint spear',1.9,2,'Chop'),('axe','A felling axe',.85,2,'Chop'),('pickaxe','A pickaxe',.90,2,'Chop'),('crowbar','A crowbar',.7,1,'Chop'),('machete','A machete',.6,1,'Chop'),('spade','A spade',1.1,2,'Dig'),('hoe','A hoe',1.2,2,'Dig'),('rod','A cane fishing rod',2.2,2,'Fish'),('torch','A pitch torch',.55,1,'Idle')]

def build(id,shotgun_lod=True):
    m=Mesh();g=None;e={}
    if id=='shotgun' and not shotgun_lod:
        from shotgun_mid import build as build_shotgun
        return build_shotgun(Mesh)
    if id=='shotgun':
        stock(m,-.33,.025);receiver(m,.075,.25)
        m.tube((0,.083,.17),(0,.083,.67),.024,IRON,8,cap_end=False);muzzle(m,.67,.083,.024)
        m.tube((0,.025,.16),(0,.025,.58),.022,DARK,6)
        m.loft([[(.042*cos(i*2*pi/8),.025+.037*sin(i*2*pi/8),z) for i in range(8)] for z in [.22,.38]],WOOD)
        for z in [.24,.28,.32,.36]:m.box(0,.058,z,.067,.008,.009,DARKWOOD)
        guard(m);sights(m,.635,-.012,.115);e={'muzzle':[0,.083,.67],'left':[0,.005,.30]}
    elif id=='pistol':
        grip(m,z=-.016,y=.004);receiver(m,.041,.192,.071,.047,.052)
        m.box(0,.038,.033,.043,.022,.14,IRON);guard(m,.033,.007,.6)
        # Front bore projects beyond the slide, so the dark inset is not hidden by its cap.
        muzzle(m,.145,.071,.014,6);sights(m,.121,-.04,.105)
        m.box(.025,.073,.062,.003,.019,.032,EDGE)
        for z in [-.036,-.022]:m.box(-.025,.073,z,.003,.03,.005,EDGE)
        e={'muzzle':[0,.071,.145]}
    elif id=='revolver':
        grip(m,-.015,.005,WOOD);m.profile([(-.055,.02),(-.055,.11),(-.027,.12),(-.01,.04),(.08,.035),(.08,.019)],.045,IRON)
        m.box(0,.122,.02,.04,.015,.12,IRON)
        m.tube((0,.077,.00),(0,.077,.075),.041,'#69747d',8)
        for z in [.004,.070]:m.tube((0,.077,z-.004),(0,.077,z+.004),.043,IRON,8)
        for x in [-1,1]:m.box(x*.040,.077,.039,.003,.018,.041,DARK)
        m.tube((0,.077,.075),(0,.077,.205),.019,IRON,8,cap_end=False);muzzle(m,.205,.077,.019,8)
        m.box(0,.11,.142,.018,.012,.126,EDGE);guard(m,.035,.004,.65)
        m.box(0,.124,-.043,.018,.025,.022,DARK)
        for i in range(6):m.disc(.027*cos(i*pi/3),.077+.027*sin(i*pi/3),.0751,.008,BLACK,6)
        e={'muzzle':[0,.077,.205]}
    elif id=='smg':
        receiver(m,.075,.24,.09,.07,.10);grip(m,0,.012);guard(m,.04)
        m.profile([(.062,.044),(.095,.044),(.103,-.22),(.065,-.22)],.038,DARK)
        m.box(0,-.208,.084,.044,.025,.047,IRON)
        m.tube((0,.09,.195),(0,.09,.265),.024,IRON,6,cap_end=False);muzzle(m,.265,.09,.024,6)
        for x in [-.024,.024]:m.path([(x,.04,-.035),(x,.045,-.185),(x,-.025,-.185)],.008,IRON,4)
        m.box(0,-.025,-.175,.06,.055,.017,DARK);sights(m,.16,-.015,.155)
        for z in [.11,.14,.17]:m.box(.036,.10,z,.003,.033,.012,BLACK)
        e={'muzzle':[0,.09,.265],'left':[0,.025,.14]}
    elif id=='carbine':
        m.profile([(-.29,-.07),(-.29,.06),(-.24,.09),(-.10,.07),(-.04,.04),(-.06,-.01),(-.21,-.025),(-.23,-.07)],.067,DARK)
        receiver(m,.045,.23,.075,.075,.095);grip(m,0,.004);guard(m,.05)
        m.profile([(.07,.04),(.12,.04),(.15,-.08),(.19,-.18),(.135,-.20),(.09,-.11)],.045,DARK)
        m.box(0,.075,.245,.08,.08,.23,IRON)
        for z in [.17,.22,.27,.32]:m.box(.041,.083,z,.003,.03,.025,BLACK)
        m.tube((0,.083,.36),(0,.083,.56),.019,DARK,6,cap_end=False);muzzle(m,.56,.083,.022,6)
        sights(m,.33,-.02,.134);m.box(0,.127,.10,.022,.012,.19,EDGE)
        e={'muzzle':[0,.083,.56],'left':[0,.015,.25]}
    elif id=='rifle':
        stock(m,-.36,.04);m.profile([(-.02,.023),(.36,.035),(.43,.075),(.41,.10),(.04,.08)],.061,WOOD)
        receiver(m,.085,.27,.09,.06,.07);m.tube((0,.10,.21),(0,.10,.79),.019,IRON,8,cap_end=False);muzzle(m,.79,.10,.019)
        guard(m);m.path([(.035,.10,.08),(.085,.09,.08),(.085,.055,.07)],.009,EDGE,4)
        for z in [.045,.19]:m.box(0,.15,z,.047,.05,.022,DARK)
        m.tube((0,.195,-.055),(0,.195,.26),.031,DARK,8)
        m.tube((0,.195,.23),(0,.195,.31),.045,IRON,8)
        m.disc(0,.195,.311,.036,'#546b71',8);m.disc(0,.195,-.056,.025,'#546b71',8,reverse=True)
        m.box(0,.231,.11,.032,.035,.037,IRON);e={'muzzle':[0,.10,.79],'left':[0,.02,.31]}
    elif id=='crossbow':
        stock(m,-.30,.025);m.box(0,.055,.16,.060,.068,.56,WOOD);m.box(0,.095,.13,.018,.012,.52,IRON);guard(m)
        for sign in [-1,1]:
            m.path([(0,.06,.34),(.15*sign,.06,.30),(.29*sign,.06,.16)],.025,DARKWOOD,4)
            m.path([(.29*sign,.065,.16),(0,.065,.02)],.004,WRAP,4)
            m.box(sign*.06,.06,.33,.028,.085,.055,IRON)
        m.tube((0,.111,.01),(0,.111,.45),.005,WOOD,4)
        m.profile([(.38,.11),(.45,.11),(.41,.128)],.021,EDGE)
        e={'muzzle':[0,.11,.45],'tip':[0,.11,.45],'left':[0,.015,.22]}
    elif id=='arclance':
        m.profile([(-.34,-.06),(-.34,.065),(-.24,.09),(-.10,.065),(-.05,.025),(-.10,-.035)],.075,DARK)
        receiver(m,.12,.38,.085,.11,.12);grip(m,0,0);guard(m,.055)
        m.tube((0,.085,.25),(0,.085,.81),.043,IRON,8)
        for z in [.29,.57,.77]:m.tube((0,.085,z-.017),(0,.085,z+.017),.059,DARK,8)
        for x in [-.055,.055]:m.box(x,.085,.865,.028,.05,.19,EDGE)
        m.box(0,.016,.23,.078,.09,.13,DARK);g=Mesh();g.box(0,.015,.235,.081,.045,.08,CYAN)
        e={'muzzle':[0,.085,.96],'left':[0,.015,.43]}
    elif id=='sling':
        for x in [-.023,.023]:m.path([(x,0,0),(x*.8,-.20,.015),(x*1.5,-.43,.01),(x*.4,-.54,0)],.005,WRAP,4)
        m.profile([(-.045,-.52),(-.038,-.59),(.025,-.60),(.05,-.55),(.025,-.515)],.055,DARKWOOD)
        m.path([(-.015,0,0),(-.025,.02,.025),(.01,.025,.038),(.02,0,.01)],.005,WRAP,4)
        e={'tip':[0,-.60,0]}
    elif id=='club':
        m.loft([[(rx*cos(i*2*pi/7),ry*sin(i*2*pi/7),z) for i in range(7)] for z,rx,ry in [(-.10,.027,.023),(.08,.028,.026),(.44,.065,.055),(.60,.079,.067),(.65,.053,.05)]],WOOD)
        bind(m,.025,.10,.03);e={'tip':[0,0,.65]}
    elif id=='spear':
        m.tube((0,0,-.35),(0,0,1.37),.019,WOOD,7,r2=.015)
        m.loft([[(0,.018,1.31),(.045,0,1.31),(0,-.018,1.31),(-.045,0,1.31)],[(0,.023,1.40),(.055,0,1.40),(0,-.023,1.40),(-.055,0,1.40)],[(0,.001,1.55),(.001,0,1.55),(0,-.001,1.55),(-.001,0,1.55)]],EDGE)
        bind(m,1.30,.065,.024);collar(m,-.32,.022,DARKWOOD,.03);e={'tip':[0,0,1.55],'left':[0,0,.25]}
    elif id in ('axe','pickaxe'):
        L=.85 if id=='axe' else .90
        m.loft([[(r*cos(i*2*pi/6),y+r*sin(i*2*pi/6),z) for i in range(6)] for z,y,r in [(-.12,0,.025),(.10,0,.024),(.49,.018,.026),(L-.12,.01,.023)]],WOOD)
        collar(m,-.075,.028,DARKWOOD,.04)
        if id=='axe':
            m.profile([(.56,.09),(.70,.08),(.73,-.04),(.72,-.20),(.59,-.23),(.53,-.13),(.58,-.04)],.075,IRON)
            m.profile([(.53,-.13),(.59,-.23),(.72,-.20),(.72,-.17),(.60,-.19),(.56,-.11)],.077,EDGE)
            m.box(0,.05,.65,.08,.045,.13,DARK);e={'tip':[0,-.23,.62],'left':[0,0,.18]}
        else:
            m.profile([(.66,-.34),(.76,-.16),(.78,.10),(.73,.31),(.68,.36),(.70,.12),(.70,-.10)],.06,IRON)
            m.profile([(.66,-.34),(.74,-.15),(.76,-.16)],.061,EDGE)
            m.box(0,0,.725,.075,.08,.075,DARK);e={'tip':[0,-.34,.66],'left':[0,0,.19]}
    elif id=='crowbar':
        m.path([(0,0,-.10),(0,0,.43),(0,.025,.54),(0,.08,.59),(0,.12,.56)],.018,RED,6)
        m.profile([(-.1,-.018),(-.11,0),(-.08,.012),(-.025,.016),(-.025,-.016)],.035,EDGE)
        m.profile([(.54,.11),(.56,.135),(.60,.12),(.59,.08)],.032,EDGE);e={'tip':[0,.12,.59]}
    elif id=='machete':
        m.profile([(-.105,-.025),(-.095,.028),(.04,.028),(.048,-.028)],.038,DARKWOOD)
        m.profile([(.03,-.032),(.08,-.045),(.40,-.075),(.47,-.03),(.495,.035),(.45,.049),(.08,.036)],.012,IRON)
        m.profile([(.08,-.045),(.40,-.075),(.47,-.03),(.495,.035),(.46,.012),(.39,-.052),(.08,-.025)],.014,EDGE)
        m.box(0,0,.035,.055,.09,.016,DARK)
        for z in [-.07,-.02]:m.tube((-.02,0,z),(.02,0,z),.006,BRASS,6)
        e={'tip':[0,-.03,.47]}
    elif id=='spade':
        m.tube((0,0,-.57),(0,0,.31),.022,WOOD,7)
        m.path([(-.06,0,-.47),(-.06,0,-.59),(.06,0,-.59),(.06,0,-.47)],.014,DARK,6)
        m.tube((0,0,.20),(0,0,.34),.03,IRON,6)
        # Slight dished shovel blade: raised sides, central scoop, pointed front.
        m.loft([[(-.12,.025,.27),(-.10,-.006,.27),(.10,-.006,.27),(.12,.025,.27)], [(-.13,.025,.43),(-.11,-.012,.43),(.11,-.012,.43),(.13,.025,.43)], [(-.025,.005,.51),(-.023,-.012,.51),(.023,-.012,.51),(.025,.005,.51)]],IRON)
        m.tube((-.025,0,.508),(.025,0,.508),.006,EDGE,4);e={'tip':[0,0,.51],'left':[0,0,-.31]}
    elif id=='hoe':
        m.tube((0,0,-.60),(0,0,.57),.022,WOOD,7)
        m.tube((-.065,0,.55),(.065,0,.55),.035,IRON,6)
        m.profile([(.53,0),(.56,.01),(.60,-.18),(.59,-.23),(.55,-.23)],.22,IRON)
        m.box(0,-.224,.574,.225,.012,.038,EDGE);bind(m,-.03,.07,.025);e={'tip':[0,-.23,.57],'left':[0,0,-.30]}
    elif id=='rod':
        m.tube((0,0,-.09),(0,0,.24),.027,DARKWOOD,8)
        m.loft([[(r*cos(i*2*pi/6),y+r*sin(i*2*pi/6),z) for i in range(6)] for z,y,r in [(.20,0,.018),(.80,.018,.014),(1.48,.037,.009),(2.11,.02,.004)]],LIGHTWOOD)
        for z,r in [(.26,.02),(.81,.016),(1.48,.011)]:collar(m,z,r,DARKWOOD,.025)
        m.box(0,-.035,.13,.025,.055,.028,IRON)
        m.tube((-.035,-.055,.13),(.035,-.055,.13),.033,DARK,8)
        m.path([(.04,-.055,.13),(.065,-.055,.13),(.065,-.075,.10)],.006,EDGE,4)
        e={'tip':[0,.02,2.11],'left':[0,0,.20]}
    elif id=='torch':
        m.tube((0,0,-.10),(0,0,.30),.023,WOOD,7,r2=.038)
        m.tube((0,0,.20),(0,0,.34),.051,DARKWOOD,7)
        bind(m,.255,.06,.060)
        g=Mesh();g.loft([[(r*cos(i*2*pi/5),r*sin(i*2*pi/5),z) for i in range(5)] for z,r in [(.30,.045),(.37,.06),(.45,.002)]],'#ed913d')
        g.loft([[(r*cos(i*2*pi/5),r*sin(i*2*pi/5),z) for i in range(5)] for z,r in [(.305,.046),(.34,.048),(.40,.001)]],'#f5cd73');e={'tip':[0,0,.45]}
    else:raise ValueError(id)
    return m,g,e

class GLB:
    def __init__(self):
        self.data=bytearray();self.j={'asset':{'version':'2.0','generator':'Kuukan original held-item modeller'},'scene':0,'scenes':[{'nodes':[]}],'nodes':[],'meshes':[],'materials':[{'name':'VertexPaint','pbrMetallicRoughness':{'baseColorFactor':[1,1,1,1],'metallicFactor':0,'roughnessFactor':.72}},{'name':'Glow','pbrMetallicRoughness':{'baseColorFactor':[1,1,1,1]},'extensions':{'KHR_materials_unlit':{}}}],'extensionsUsed':['KHR_materials_unlit'],'accessors':[],'bufferViews':[]}
    def acc(self,rows,kind,ctype=5126):
        while len(self.data)%4:self.data.append(0)
        flat=[v for row in rows for v in row];blob=struct.pack('<'+('f' if ctype==5126 else 'I')*len(flat),*flat);v=len(self.j['bufferViews']);self.j['bufferViews'].append({'buffer':0,'byteOffset':len(self.data),'byteLength':len(blob)});self.data+=blob
        a={'bufferView':v,'componentType':ctype,'count':len(rows),'type':kind}
        if kind=='VEC3':a.update(min=[min(r[k] for r in rows) for k in range(3)],max=[max(r[k] for r in rows) for k in range(3)])
        self.j['accessors'].append(a);return len(self.j['accessors'])-1
    def mesh(self,name,m,glow=False):
        attrs={'POSITION':self.acc(m.v,'VEC3'),'COLOR_0':self.acc(m.c,'VEC3')};ix=self.acc([(i,) for f in m.f for i in f],'SCALAR',5125)
        self.j['meshes'].append({'name':name,'primitives':[{'attributes':attrs,'indices':ix,'material':int(glow)}]});return len(self.j['meshes'])-1
    def item(self,id,m,g,e):
        root=len(self.j['nodes']);self.j['nodes'].append({'name':id,'mesh':self.mesh(id,m),'children':[]});self.j['scenes'][0]['nodes'].append(root)
        for key,pos in e.items():self.j['nodes'][root]['children'].append(len(self.j['nodes']));self.j['nodes'].append({'name':id+'.'+key,'translation':pos})
        if g:self.j['nodes'][root]['children'].append(len(self.j['nodes']));self.j['nodes'].append({'name':id+'.glow','mesh':self.mesh(id+'.glow',g,True),'extras':{'heldRole':'glow'}})
    def save(self,path):
        self.j['buffers']=[{'byteLength':len(self.data)}];j=json.dumps(self.j,separators=(',',':')).encode();j+=b' '*((-len(j))%4);b=bytes(self.data);b+=b'\0'*((-len(b))%4)
        path.write_bytes(struct.pack('<III',0x46546c67,2,28+len(j)+len(b))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(b),0x004e4942)+b)

def main():
    ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,default=Path(__file__).parent/'export');ap.add_argument('--fit',type=Path,default=Path(__file__).parent/'rig-fit.json');ap.add_argument('--only');ap.add_argument('--blend',action='store_true');ap.add_argument('--shotgun-lod',action='store_true',default=True,help='Legacy flag: the world pack now always uses the original 314-triangle shotgun');args=ap.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else None)
    args.out.mkdir(parents=True,exist_ok=True);fit=json.loads(args.fit.read_text());glb=GLB();info={'version':1,'file':'held.glb','space':'metres; +Y up; origin = right palm; +Z = working end; +Y = item top','draw':'COLOR_0 in linear RGB; no textures or normals; flatShading true. One root Mesh per item, plus optional glow child.','people_sha256':fit['people_sha256'],'loader_note':'Three GLTFLoader strips dots from object.name. Use object.userData.name for original helper names, or userData.heldRole === glow for emissive children. Forearm.R loads as ForearmR.','items':{},'wishes':['Aim currently holds the palms about 0.59 m apart laterally, not along a gun fore-end. Right palm is exact; left-hand IK or a revised two-hand Aim is needed.','Existing Chop, Dig and Fish also need left-hand IK toward <id>.left for precise two-handed contact; no clips or bones were changed.','Sling is a static hanging prop. Its stone release needs a separate future clip.','A one-handed Aim would improve pistols and revolvers; these currently use the shared Aim clip.']};built=[]
    for id,name,length,hands,clip in SPECS:
        if args.only and id not in args.only.split(','):continue
        m,g,e=build(id,args.shotgun_lod);count=len(m.f)+(len(g.f) if g else 0);limit=6000 if id=='shotgun' and not args.shotgun_lod else 500 if id in ['rifle','arclance'] else 400
        if count>limit:raise ValueError(f'{id}: {count} > {limit}')
        for part in [m]+([g] if g else []):
            for f in part.f:
                n=cross(sub(part.v[f[1]],part.v[f[0]]),sub(part.v[f[2]],part.v[f[0]]));assert dot(n,n)>1e-18,(id,'degenerate',f)
        glb.item(id,m,g,e);holds={}
        for c in ([clip,'Cast'] if id=='rod' else [clip]):
            if c!='Idle':holds[c]={k:fit[c][k] for k in ['position','quaternion']}
        carry='CarrySling' if id=='sling' else 'CarryUpright' if id in ['spear','spade','hoe','rod','torch'] else 'CarryLongGun' if clip=='Aim' and hands==2 else 'CarryGun' if clip=='Aim' else 'CarryTool'
        hold={k:fit[carry][k] for k in ['position','quaternion']};hold['bone']='Forearm.R'
        verts=m.v+(g.v if g else []);lo=[min(v[k] for v in verts) for k in range(3)];hi=[max(v[k] for v in verts) for k in range(3)]
        info['items'][id]={'name':name,'length_m':length,'hands':hands,'triangles':count,'hold':hold,'holds':holds,'clips':['Fish','Cast'] if id=='rod' else [clip],'empties':list(e),'glow':bool(g),'bounds_m':{'min':lo,'max':hi}}
        if id=='shotgun' and not args.shotgun_lod:info['items'][id].update(model_revision=2,detail='mid-poly',triangle_budget=6000)
        built.append((id,m,g,e));print(f'{id:12} {count:3} triangles  bounds {[round(hi[k]-lo[k],3) for k in range(3)]}')
    glb.save(args.out/'held.glb');(args.out/'held.json').write_text(json.dumps(info,indent=2)+'\n')
    if args.blend:
        import bpy
        bpy.ops.wm.read_factory_settings(use_empty=True)
        def material(name,glow=False):
            mat=bpy.data.materials.new(name);mat.use_nodes=True;nodes=mat.node_tree.nodes;shader=nodes.get('Principled BSDF');col=nodes.new('ShaderNodeVertexColor');col.layer_name='Color';mat.node_tree.links.new(col.outputs['Color'],shader.inputs['Base Color']);shader.inputs['Roughness'].default_value=.72
            if glow:mat.node_tree.links.new(col.outputs['Color'],shader.inputs['Emission Color']);shader.inputs['Emission Strength'].default_value=1
            return mat
        lit=material('Vertex colours');unlit=material('Glow',True)
        for id,m,g,e in built:
            def obj(name,data):
                mesh=bpy.data.meshes.new(name);mesh.from_pydata([(x,-z,y) for x,y,z in data.v],[],data.f);mesh.update();col=mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
                for a,c in zip(col.data,data.c):a.color=(*c,1)
                ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob);mesh.materials.append(unlit if name.endswith('.glow') else lit);return ob
            root=obj(id,m)
            for name,pos in e.items():o=bpy.data.objects.new(id+'.'+name,None);bpy.context.collection.objects.link(o);o.parent=root;o.location=(pos[0],-pos[2],pos[1]);o.empty_display_size=.04
            if g:obj(id+'.glow',g).parent=root
            root.hide_set(id!='shotgun')
            for child in root.children:child.hide_set(id!='shotgun')
        for screen in bpy.data.screens:
            for area in screen.areas:
                if area.type=='VIEW_3D':area.spaces.active.shading.color_type='VERTEX'
        bpy.ops.wm.save_as_mainfile(filepath=str(args.out/'held.blend'))
    print('Saved',args.out/'held.glb')
if __name__=='__main__':main()
