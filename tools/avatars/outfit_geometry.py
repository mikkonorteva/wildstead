"""Modular wasteland/survivor wardrobe. Pure geometry; no textures or extra draws.
Append-only part/slot IDs preserve existing looks and animation accessor bytes.
"""
import copy,math

FIXED={16:'c2a04f',17:'69503a',18:'b0a58d',19:'5b6259'}
DEFAULT={0:'f5b88f',1:'4c2914',2:'2e3d6b',3:'27345c',4:'334c85',5:'293d6a',6:'855c38',7:'282c29',8:'66754c',9:'4c5739',10:'24231f',11:'d5d4c9',12:'dc9891',13:'754d40',14:'f7f0e0',15:'dcdee5',**FIXED}
def linear(hexval):
    rgb=[int(hexval[i:i+2],16)/255 for i in (0,2,4)]
    return [c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4 for c in rgb]+[1]

class Part:
    def __init__(self,g,source,name,remap=None):
        self.g=g;self.name=name
        self.primitive=copy.deepcopy(next(m for m in g.doc['meshes'] if m['name']==source)['primitives'][0])
        a=self.primitive['attributes']
        self.p=[[x,-z,y] for x,y,z in g.read(a['POSITION'])]
        self.s=[[int(round(v[0]))] for v in g.read(a['_SLOT'])]
        if remap:
            for s in self.s:s[0]=remap.get(s[0],s[0])
        self.j=g.read(a['JOINTS_0']);self.w=g.read(a['WEIGHTS_0'])
        self.ix=[x[0] for x in g.read(self.primitive['indices'])]

    def box(self,size,center,slot,bone=1,bevel=.004,angle=0):
        # Four octagonal loops make a bevelled prism with genuine bevel faces.
        width,depth,height=size;cx,cy,cz=center;b=min(bevel,min(size)*.22);cut=min(.012,width*.15,height*.15)
        start=len(self.p);local=[]
        for inset,dy in [(b,-depth/2),(0,-depth/2+b),(0,depth/2-b),(b,depth/2)]:
            w=width-2*inset;h=height-2*inset;c=max(.0001,cut-inset*.4)
            for x,z in [(-w/2+c,-h/2),(w/2-c,-h/2),(w/2,-h/2+c),(w/2,h/2-c),(w/2-c,h/2),(-w/2+c,h/2),(-w/2,h/2-c),(-w/2,-h/2+c)]:
                # angle rotates within the chest plane, useful for straps.
                X=x*math.cos(angle)+z*math.sin(angle);Z=z*math.cos(angle)-x*math.sin(angle)
                local.append([cx+X,cy+dy,cz+Z])
        faces=[]
        for ring in range(3):
            for i in range(8):
                a=ring*8+i;bb=ring*8+(i+1)%8;c=bb+8;d=a+8;faces.extend([(a,bb,c),(a,c,d)])
        for ring in [0,3]:
            for i in range(1,7):faces.append((ring*8,ring*8+i,ring*8+i+1))
        for a,bb,c in faces:
            u=[local[bb][k]-local[a][k] for k in range(3)];v=[local[c][k]-local[a][k] for k in range(3)]
            n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
            d=[(local[a][k]+local[bb][k]+local[c][k])/3-center[k] for k in range(3)]
            # Blender -> glTF transform is rotation, preserves winding.
            self.ix.extend(start+i for i in ((a,c,bb) if sum(n[k]*d[k] for k in range(3))<0 else (a,bb,c)))
        self.p.extend(local);self.s.extend([[slot] for _ in local])
        for p in local:
            h=.6*max(0,min(1,(p[2]-1.23)/.05)) if bone in [3,7] else 0
            self.j.append([bone,1,0,0]);self.w.append([1-h,h,0,0])

    def quad(self,points,slot,bone=1):
        # Surface pattern quads lie just above opaque cloth, no transparency.
        start=len(self.p);self.p.extend(points);self.s.extend([[slot]]*4)
        for p in points:
            h=.6*max(0,min(1,(p[2]-1.23)/.05)) if bone in [3,7] else 0
            self.j.append([bone,1,0,0]);self.w.append([1-h,h,0,0])
        self.ix.extend(start+i for i in [0,1,2,0,2,3])

    def stripe(self,x,z,w,h,slot=3,bone=1,y=-.127,back=False):
        p=[(x-w/2,y,z-h/2),(x+w/2,y,z-h/2),(x+w/2,y,z+h/2),(x-w/2,y,z+h/2)]
        if back:p.reverse()
        self.quad(p,slot,bone)

    def finish(self):
        g=self.g;self.primitive['attributes']={
            'POSITION':g.add([[x,z,-y] for x,y,z in self.p]),'_SLOT':g.add(self.s,5126,'SCALAR'),
            'COLOR_0':g.add([linear(DEFAULT[s[0]]) for s in self.s],5126,'VEC4'),
            'JOINTS_0':g.add(self.j,5121,'VEC4'),'WEIGHTS_0':g.add(self.w,5126,'VEC4')}
        self.primitive['indices']=g.add([[i] for i in self.ix],5123,'SCALAR',34963)
        mi=len(g.doc['meshes']);g.doc['meshes'].append({'name':self.name,'primitives':[self.primitive]})
        ni=len(g.doc['nodes']);g.doc['nodes'].append({'name':self.name,'mesh':mi,'skin':0})
        next(n for n in g.doc['nodes'] if n.get('name')=='PeopleRig')['children'].append(ni)

def install_outfits(g):
    # Village workwear: linen shirt, rolled sleeves and a plain fabric waistcoat.
    village=Part(g,'top_shirt','top_village',{2:18,3:18,14:17})
    for sign in [-1,1]:
        village.box((.165,.026,.37),(.115*sign,-.143,1.015),2)
        village.box((.075,.024,.10),(.16*sign,-.134,1.24),2)
        village.box((.11,.034,.085),(.13*sign,-.163,.91),3)
        village.box((.115,.038,.014),(.13*sign,-.168,.95),2)
    village.box((.40,.020,.44),(0,.131,1.05),2)
    for sign in [-1,1]:village.box((.023,.25,.37),(.202*sign,0,1.015),2)
    village.box((.421,.265,.032),(0,0,.82),17)
    for z in [.88,.98,1.08,1.18]:
        village.box((.014,.012,.014),(.047,-.163,z),17)
    village.finish()

    waste=Part(g,'top_jacket','top_wasteland',{14:18})
    waste.box((.042,.025,.53),(-.04,-.162,1.055),17,angle=-.32)
    waste.box((.43,.27,.042),(0,0,.815),17)
    waste.box((.125,.034,.135),(.125,-.152,1.15),19,angle=-.07)
    waste.box((.115,.034,.105),(-.13,-.152,1.13),17,angle=.04)
    waste.box((.18,.18,.07),(.29,0,1.28),19,3,.012)
    for sign in [-1,1]:
        waste.box((.085,.050,.082),(.135*sign,-.155,.90),17)
        waste.box((.087,.055,.019),(.135*sign,-.158,.94),19)
    waste.box((.050,.02,.044),(.005,-.182,.82),15)
    waste.box((.17,.014,.10),(-.06,.137,1.02),17,angle=-.08)
    waste.finish()

    field=Part(g,'top_jacket','top_field',{14:18})
    for sign,bone,fore in [(1,3,4),(-1,7,8)]:
        field.box((.10,.024,.10),(.137*sign,-.148,1.16),3)
        field.box((.108,.027,.022),(.137*sign,-.151,1.205),2)
        field.box((.087,.024,.095),(.14*sign,-.146,.91),3)
        field.box((.010,.009,.010),(.137*sign,-.167,1.20),17)
        field.box((.085,.014,.09),(.29*sign,.078,.925),17,fore)
        field.box((.12,.015,.025),(.29*sign,-.083,1.17),3,bone)
    field.box((.022,.009,.035),(.068,-.152,1.09),15)
    field.box((.075,.012,.06),(-.105,.133,1.04),18,angle=.10)
    field.finish()

    flannel=Part(g,'top_shirt','top_flannel',{14:18})
    # Non-overlapping plaid cells avoid coincident stripe surfaces / flickering.
    stripes_x=[-.165,-.105,-.045,.045,.105,.165]
    stripes_z=[.83,.895,.96,1.025,1.09,1.155,1.22]
    xs=sorted(set([-.194,-.024,.024,.194]+[x+d for x in stripes_x for d in [-.006,.006]]))
    zs=sorted(set([.795,1.26]+[z+d for z in stripes_z for d in [-.008,.008]]))
    for back,y in [(False,-.145),(True,.135)]:
        for a,b in zip(xs,xs[1:]):
            if not back and abs((a+b)/2)<.024:continue
            for c,d in zip(zs,zs[1:]):
                stripe=any(abs((a+b)/2-x)<.0061 for x in stripes_x) or any(abs((c+d)/2-z)<.0081 for z in stripes_z)
                flannel.stripe((a+b)/2,(c+d)/2,b-a,d-c,3 if stripe else 2,y=y,back=back)
    # Buttons stay above the printed front surface.
    for i,(slot,) in enumerate(flannel.s):
        if slot==18:flannel.p[i][1]-=.013
    for sign,bone in [(1,3),(-1,7)]:
        for z in [1.065,1.125,1.185]:flannel.stripe(.29*sign,z,.115,.012,3,bone,y=-.084)
        flannel.stripe(.29*sign,1.15,.010,.22,3,bone,y=-.085)
        flannel.box((.10,.020,.09),(.13*sign,-.15,1.155),3)
        flannel.box((.103,.022,.017),(.13*sign,-.156,1.195),2)
    flannel.finish()

    utility=Part(g,'bottom_cargo','bottom_utility')
    # Tuck the wider cargo cuffs inside the boot shafts, avoiding coplanar faces.
    for p in utility.p:
        factor=1-.20*max(0,min(1,(.34-p[2])/.06))
        cx=.105 if p[0]>0 else -.105
        p[0]=cx+(p[0]-cx)*factor;p[1]*=factor
    for sign,thigh,shin in [(1,5,6),(-1,9,10)]:
        utility.box((.126,.025,.082),(.105*sign,-.113,.52),17,thigh)
        utility.box((.105,.027,.042),(.105*sign,-.116,.515),19,thigh)
        utility.box((.022,.016,.19),(.177*sign,-.104,.66),16,thigh)
        utility.box((.033,.125,.025),(.214*sign,0,.66),17,thigh)
    utility.finish()
    worn=Part(g,'bottom_jeans','bottom_worn')
    worn.box((.11,.014,.095),(.105,-.111,.55),18,5,angle=-.07)
    worn.box((.095,.014,.08),(-.105,-.112,.52),5,9,angle=.10)
    for sign,thigh in [(1,5),(-1,9)]:
        worn.box((.065,.012,.06),(.12*sign,.109,.70),5,thigh)
        for x in [-.035,.035]:worn.box((.007,.009,.020),(.105*sign+x,-.121,.55),17,thigh)
    worn.finish()
    boots=Part(g,'shoes_boots','shoes_workboots')
    for sign,shin in [(1,6),(-1,10)]:
        boots.box((.185,.05,.03),(.105*sign,-.155,.080),19,shin)
        for z in [.13,.165,.20,.235]:
            boots.box((.102,.014,.009),(.105*sign,-.111,z),18,shin,angle=.07*sign)
        boots.box((.025,.035,.065),(.105*sign,.10,.245),17,shin)
    boots.finish()
    g.doc['asset']['extras']['kuukan_wardrobe']='wasteland-survivor-v1'
