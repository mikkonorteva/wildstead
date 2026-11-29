"""Original mid-poly pump shotgun. Same palm origin and helper positions as v1.
Authored surfaces, chamfered profiles, turned fittings; no textures or brands.
"""
from math import sin, cos, pi, sqrt

WOOD='#805137'; WOOD_EDGE='#976444'; WOOD_INSET='#67422f'
STEEL='#424c53'; EDGE='#69757b'; BLACK='#171d21'; RUBBER='#29292a'; PIN='#879093'

def build(Mesh):
    m=Mesh()

    def triangles(p):
        def cross(a,b,c):return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
        rest=list(range(len(p)));out=[]
        while len(rest)>3:
            for j,b in enumerate(rest):
                a=rest[j-1];c=rest[(j+1)%len(rest)]
                if cross(p[a],p[b],p[c])<=1e-12:continue
                if any(min(cross(p[a],p[b],p[t]),cross(p[b],p[c],p[t]),cross(p[c],p[a],p[t]))>=-1e-12 for t in rest if t not in (a,b,c)):continue
                out.append((a,b,c));rest.pop(j);break
            else:raise ValueError('Cannot triangulate profile')
        out.append(tuple(rest));return out

    def panel(points,w,color,bevel=.0015,x=0):
        # True inset contour, not a scaled outline; consistent edge width.
        p=list(points);n=len(p)
        if sum(p[i][0]*p[(i+1)%n][1]-p[(i+1)%n][0]*p[i][1] for i in range(n))<0:p.reverse()
        inner=[]
        for i,(z,y) in enumerate(p):
            a=p[i-1];b=p[(i+1)%n];u=(z-a[0],y-a[1]);v=(b[0]-z,b[1]-y)
            lu=sqrt(u[0]**2+u[1]**2);lv=sqrt(v[0]**2+v[1]**2)
            n1=(-u[1]/lu,u[0]/lu);n2=(-v[1]/lv,v[0]/lv);d=1+n1[0]*n2[0]+n1[1]*n2[1]
            inner.append((z+bevel*(n1[0]+n2[0])/d,y+bevel*(n1[1]+n2[1])/d))
        verts=[(x+xx,y,z) for xx,contour in [(-w/2,inner),(-w/2+bevel,p),(w/2-bevel,p),(w/2,inner)] for z,y in contour]
        f=[]
        for a,b,c in triangles(inner):f.extend([(a,b,c),(3*n+a,3*n+c,3*n+b)])
        for k in range(3):
            for i in range(n):j=(i+1)%n;f.extend([(k*n+i,(k+1)*n+i,(k+1)*n+j),(k*n+i,(k+1)*n+j,k*n+j)])
        m.add(verts,f,color)

    def block(x,y,z,w,h,l,color,b=.001):
        panel([(z-l/2,y-h/2),(z+l/2,y-h/2),(z+l/2,y+h/2),(z-l/2,y+h/2)],w,color,min(b,w*.22,h*.22,l*.22),x)

    def ring(z,y,outer,inner,length,color,n=16):
        # Continuous chamfered annulus, including an inward-facing bore.
        b=min(.0013,length*.2,(outer-inner)*.25)
        profile=[(inner,z-length/2),(outer-b,z-length/2),(outer,z-length/2+b),(outer,z+length/2-b),(outer-b,z+length/2),(inner,z+length/2)]
        verts=[(r*cos(i*2*pi/n),y+r*sin(i*2*pi/n),zz) for r,zz in profile for i in range(n)];faces=[]
        for k in range(len(profile)):
            kk=(k+1)%len(profile)
            for i in range(n):j=(i+1)%n;faces.extend([(k*n+i,k*n+j,kk*n+j),(k*n+i,kk*n+j,kk*n+i)])
        m.add(verts,faces,color)

    def screw(x,y,z,r=.0033):
        s=1 if x>0 else -1
        m.tube((x-s*.0007,y,z),(x+s*.0007,y,z),r,PIN,10)
        block(x+s*.00085,y,z,.0004,.0007,r*1.35,BLACK,.00008)

    # Sculpted walnut stock: broad heel and toe, rising comb, narrow rounded wrist.
    section=[(-1,-.70),(-.70,-1),(.70,-1),(1,-.70),(1,.70),(.70,1),(-.70,1),(-1,.70)]
    stockrings=[(-.311,-.034,.079,.032),(-.289,-.028,.076,.033),(-.244,-.010,.069,.032),(-.187,.006,.057,.030),(-.126,.016,.045,.026),(-.068,.009,.032,.023),(-.018,-.002,.027,.022),(.018,.007,.028,.025),(.040,.030,.027,.028)]
    m.loft([[(x*w,y*h+cy,z) for x,y in section] for z,cy,h,w in stockrings],WOOD)
    # Two inset cheek panels, with a small bevel instead of painted grain noise.
    cheek=[(-.282,-.042),(-.254,.033),(-.194,.046),(-.137,.033),(-.173,-.012),(-.234,-.043)]
    for s in [-1,1]:panel(cheek,.0026,WOOD_EDGE,.0007,s*.0318)
    panel([(-.330,-.112),(-.311,-.111),(-.311,.046),(-.324,.046),(-.330,.033)],.070,RUBBER,.003)
    for y in [-.087,-.066,-.045,-.024,-.003,.018]:block(0,y,-.3295,.054,.003,.001,BLACK,.0002)
    # Receiver crown and taper into the barrel extension.
    panel([(-.031,.024),(.159,.024),(.181,.045),(.178,.084),(.154,.111),(-.015,.111),(-.035,.088)],.070,STEEL,.0035)
    panel([(-.021,.032),(.136,.032),(.158,.044),(.155,.063),(-.024,.063)],.072,'#363f45',.0017)
    # Right-side ejection port with a recessed bolt and extractor rail.
    port=[(.036,.064),(.117,.064),(.130,.073),(.130,.092),(.119,.100),(.036,.100)]
    panel(port,.002,BLACK,.00055,.0352)
    panel([(.041,.069),(.112,.069),(.120,.075),(.120,.093),(.041,.093)],.0015,EDGE,.00045,.03635)
    block(.0375,.080,.114,.002,.005,.018,BLACK,.0004)
    block(.0368,.097,.080,.002,.002,.077,PIN,.00035)
    # Opposite side has its own inset panel, not a mirrored ejection port.
    panel([(.007,.044),(.123,.044),(.145,.058),(.145,.079),(.007,.079)],.002,'#384148',.0006,-.0357)
    for x in [-.037,.037]:
        for y,z in [(.046,.008),(.045,.135)]:screw(x,y,z)
    block(0,.113,-.002,.020,.006,.030,BLACK,.001)
    for z in [-.010,-.003,.004]:block(0,.1165,z,.014,.001,.0025,EDGE,.0002)
    # Hollow barrel with restrained highlight at its lip; the bore stays dark.
    m.tube((0,.083,.166),(0,.083,.6685),.0195,STEEL,20,cap_end=False)
    ring(.6655,.083,.0205,.0132,.009,EDGE,20)
    m.tube((0,.083,.647),(0,.083,.660),.0131,BLACK,16)
    # Magazine tube, end cap and barrel/magazine bridge.
    m.tube((0,.025,.16),(0,.025,.572),.0165,'#30383f',16)
    ring(.568,.025,.0195,.012,.014,STEEL,16)
    m.disc(0,.025,.576,.0165,RUBBER,16)
    block(0,.051,.543,.019,.046,.022,STEEL,.002)
    for x in [-.011,.011]:screw(x,.044,.543,.003)
    # Single turned wooden fore-end. Ring radii form real recessed finger grooves.
    profile=[(.203,.032),(.208,.037),(.217,.040)]
    for i in range(9):
        z=.221+i*.016
        profile.extend([(z,.040),(z+.002,.0365),(z+.005,.0365),(z+.007,.040)])
    profile.extend([(.365,.040),(.376,.036),(.381,.031)])
    n=16;rings=[[(r*cos(i*2*pi/n),.025+r*.86*sin(i*2*pi/n),z) for i in range(n)] for z,r in profile]
    m.loft(rings,WOOD)
    # Working pump rods, visible between receiver and fore-end.
    for x in [-.024,.024]:block(x,.021,.186,.006,.008,.066,EDGE,.001)
    # Open trigger guard as a continuous rounded rectangular sweep.
    path=[(.018,.021),(.083,.021),(.097,.008),(.095,-.023),(.080,-.034),(.027,-.031),(.014,-.018),(.014,.007)]
    # path is (z,y); closed ring, 8 points around the metal's cross-section.
    rr=.0045;v=[]
    for i,(z,y) in enumerate(path):
        prev=path[i-1];nxt=path[(i+1)%len(path)];dz=nxt[0]-prev[0];dy=nxt[1]-prev[1];L=sqrt(dz*dz+dy*dy)
        v.extend([(rr*cos(k*pi/4),y+rr*sin(k*pi/4)*dz/L,z-rr*sin(k*pi/4)*dy/L) for k in range(8)])
    f=[]
    for k in range(len(path)):
        for i in range(8):a=k*8+i;b=k*8+(i+1)%8;c=((k+1)%len(path))*8+(i+1)%8;d=((k+1)%len(path))*8+i;f.extend([(a,b,c),(a,c,d)])
    m.add(v,f,STEEL)
    panel([(.046,.026),(.054,.026),(.050,.003),(.061,-.014),(.054,-.018),(.041,.001)],.008,PIN,.001)
    # Cross-bolt safety and a small action-release tab.
    m.tube((-.040,.025,.005),(.040,.025,.005),.005,BLACK,12)
    block(-.038,.020,.026,.005,.007,.020,EDGE,.001)
    # Low ventilated sighting rib: open gaps below it and a simple brass bead.
    block(0,.108,.418,.009,.004,.445,STEEL,.0007)
    for z in [.206,.312,.420,.530,.632]:block(0,.103,z,.009,.010,.012,STEEL,.0008)
    m.tube((0,.110,.629),(0,.117,.629),.0032,'#b69b65',10)
    # Two flush stock pins, and sling eyelets as closed loops.
    for x in [-.033,.033]:screw(x,-.065,-.289,.003)
    for z,y in [(-.276,-.105),(.551,.000)]:
        m.tube((0,y,z),(0,y-.010,z),.003,STEEL,8)
        pts=[(.010*cos(k*pi/4),y-.013+.005*sin(k*pi/4),z) for k in range(9)]
        m.path(pts,.0015,STEEL,4)
    return m,None,{'muzzle':[0,.083,.670],'left':[0,.005,.30]}
