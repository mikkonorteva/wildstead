"""Original FPS-only weapons, in the existing right-palm item coordinate system.
Designed surfaces and fittings, not subdivided versions of the world silhouettes.
"""
from math import sin,cos,pi,sqrt
from mid_mesh import tools
IRON='#424d54'; EDGE='#79858a'; BLACK='#171d22'; RUBBER='#292e30'
WOOD='#83573d'; WOODL='#9a6c4b'; WOODD='#5c4031'; BRASS='#a28b59'; CORD='#b8aa87'

def build(id,Mesh):
    if id=='shotgun':
        from shotgun_mid import build as shotgun
        return shotgun(Mesh)
    m=Mesh();g=None;panel,block,ring,screw=tools(m)
    def tube(a,b,r,c=IRON,n=12,r2=None,cap=True):m.tube(a,b,r,c,n,r2=r2,cap_end=cap)
    def bolt(x,y,z,r=.003):screw(x,y,z,r)
    def muzzle(z,y,r=.019):
        ring(z-.003,y,r,r*.64,.006,EDGE,16)
        m.disc(0,y,z-.007,r*.65,BLACK,16)
    def barrel(back,front,y,r=.018):
        tube((0,y,back),(0,y,front-.001),r,IRON,20,cap=False);muzzle(front,y,r*1.06)
    def inset(points,w,x,c=RUBBER):panel(points,w,c,min(.0006,w*.22),x)
    def guard(z=.04,y=.0,scale=1):
        # Seamless swept metal ring in YZ; circular section stays oriented along the path.
        points=[(-.035,.03),(.048,.03),(.061,.014),(.058,-.027),(.043,-.038),(-.024,-.036),(-.038,-.021)]
        points=[(z+zz*scale,y+yy*scale) for zz,yy in points];rings=[]
        for i,(zz,yy) in enumerate(points):
            a=points[i-1];b=points[(i+1)%len(points)];dy=b[1]-a[1];dz=b[0]-a[0];L=sqrt(dy*dy+dz*dz)
            rings.append([(.004*scale*cos(k*pi/4),yy+.004*scale*sin(k*pi/4)*dz/L,zz-.004*scale*sin(k*pi/4)*dy/L) for k in range(8)])
        m.loft(rings+[rings[0]],IRON,False,False)
        panel([(z-.006,y+.032),(z+.002,y+.032),(z-.005,y+.006),(z+.006,y-.009),(z+.001,y-.014),(z-.014,y+.004)],.007,EDGE,.001)
    def grip(z=0,y=0,wood=False):
        p=[(z-.036,y-.078),(z+.006,y-.082),(z+.036,y+.039),(z+.015,y+.048),(z-.009,y+.038)]
        panel(p,.046,WOODD if wood else RUBBER,.003)
        for s in [-1,1]:
            inset([(z-.027,y-.066),(z+.001,y-.069),(z+.025,y+.020),(z+.002,y+.022)],.003,s*.023,WOOD if wood else '#394044')
            if wood:
                for yy,zz in [(y-.05,z-.012),(y+.004,z+.010)]:bolt(s*.025,yy,zz)
            else:
                for i in range(5):block(s*.025,y-.055+i*.014,z-.009+i*.004,.002,.003,.023,BLACK,.0005)
        block(0,y-.078,z-.014,.049,.008,.047,RUBBER,.0015)
    def sights(front,back,y):
        block(0,y,front,.014,.008,.020,IRON,.001)
        block(0,y+.009,front,.004,.016,.008,EDGE,.0007)
        for s in [-1,1]:block(s*.012,y+.004,back,.007,.018,.016,IRON,.001)
        block(0,y-.003,back,.031,.006,.021,IRON,.001)
    def slide_port(x,z,y,length=.06):
        inset([(z-length/2,y-.015),(z+length/2,y-.015),(z+length/2,y+.015),(z-length/2,y+.015)],.002,x,BLACK)
        inset([(z-length*.40,y-.010),(z+length*.40,y-.010),(z+length*.40,y+.012),(z-length*.40,y+.012)],.0015,x+(.0012 if x>0 else -.0012),EDGE)
    def rail(z,y,length):
        block(0,y,z,.022,.005,length,BLACK,.0008)
        for i in range(int(length/.018)):block(0,y+.004,z-length/2+.009+i*.018,.028,.005,.009,IRON,.0006)
    def woodstock(back,front=.03):
        sec=[(-1,-.65),(-.65,-1),(.65,-1),(1,-.65),(1,.65),(.65,1),(-.65,1),(-1,.65)]
        m.loft([[(x*w,cy+y*h,z) for x,y in sec] for z,cy,h,w in [(back+.015,-.027,.073,.030),(back+.045,-.014,.068,.032),(back+.13,.012,.053,.029),(-.08,.018,.034,.023),(-.015,0,.026,.021),(front,.028,.025,.026)]],WOOD)
        panel([(back,-.102),(back+.017,-.102),(back+.017,.043),(back,.043)],.065,RUBBER,.0025)
        for side in [-1,1]:bolt(side*.032,-.06,back+.045)
    def coil(z,y,r,width,c=BRASS,n=12):ring(z,y,r,r-.004,width,c,n)
    def forged(outline,ridge,thickness):
        # Side plates meet the grind exactly; the edge is a continuous thin perimeter.
        outer=list(outline);inner=list(ridge);n=len(outer)
        if sum(outer[i][0]*outer[(i+1)%n][1]-outer[(i+1)%n][0]*outer[i][1] for i in range(n))<0:outer.reverse();inner.reverse()
        cap=Mesh();cap.profile(inner,thickness,IRON)
        m.add(cap.v,[f for f in cap.f if all(i<n for i in f) or all(i>=n for i in f)],IRON)
        verts=[(x,y,z) for x,contour in [(-thickness/2,inner),(-.001,outer),(.001,outer),(thickness/2,inner)] for z,y in contour];faces=[]
        for k in range(3):
            for i in range(n):j=(i+1)%n;faces.extend([(k*n+i,(k+1)*n+i,(k+1)*n+j),(k*n+i,(k+1)*n+j,k*n+j)])
        m.add(verts,faces,EDGE)
    def wrap(z0,z1,r,c=CORD,turns=7,center_y=0):
        pts=[]
        for k in range(turns*10+1):
            t=k/(turns*10);a=t*turns*2*pi;pts.append((r*cos(a),center_y+r*sin(a),z0+(z1-z0)*t))
        sweep(pts,.0025,c,5)
    def sweep(points,r,c=IRON,n=10,radii=None):
        # Parallel-ish frames along a continuous path; no overlapping capped tubes at bends.
        rings=[]
        for i,p in enumerate(points):
            a=points[max(0,i-1)];b=points[min(len(points)-1,i+1)];t=[b[k]-a[k] for k in range(3)];L=sqrt(sum(v*v for v in t));t=[v/L for v in t]
            up=[1,0,0] if abs(t[0])<.85 else [0,1,0]
            u=[up[1]*t[2]-up[2]*t[1],up[2]*t[0]-up[0]*t[2],up[0]*t[1]-up[1]*t[0]];L=sqrt(sum(v*v for v in u));u=[v/L for v in u]
            v=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]];rr=radii[i] if radii else r
            rings.append([[p[k]+rr*(u[k]*cos(j*2*pi/n)+v[k]*sin(j*2*pi/n)) for k in range(3)] for j in range(n)])
        m.loft(rings,c)

    if id=='pistol':
        grip(-.012,.003)
        panel([(-.055,.052),(.126,.052),(.137,.060),(.137,.080),(.124,.090),(-.047,.090),(-.055,.080)],.048,IRON,.0025)
        panel([(-.031,.015),(.100,.015),(.127,.033),(.125,.054),(-.045,.054)],.042,'#32393e',.002)
        guard(.028,.001,.58)
        slide_port(.0245,.064,.071,.046)
        for s in [-1,1]:
            for i in range(6):block(s*.0247,.071,-.038+i*.007,.0018,.025,.0025,BLACK,.0004)
            block(s*.023,.035,-.023,.003,.006,.024,EDGE,.0008)
        tube((0,.071,.128),(0,.071,.144),.0134,IRON,16,cap=False);muzzle(.145,.071,.014)
        sights(.114,-.040,.093)
        for s in [-1,1]:bolt(s*.025,.014,-.009,.0025)

    elif id=='revolver':
        grip(-.015,.006,True)
        panel([(-.055,.020),(.076,.020),(.080,.042),(-.015,.044),(-.022,.113),(-.050,.120),(-.058,.088)],.042,IRON,.002)
        block(0,.125,.023,.040,.013,.12,IRON,.0018)
        # Fluted six-chamber cylinder, with defined longitudinal recesses.
        n=48;rings=[]
        for z,scale in [(0,.93),(.005,1),(.064,1),(.073,.93)]:
            rings.append([(.041*scale*(1-.085*max(0,cos(a*6))**8)*cos(a),.077+.041*scale*(1-.085*max(0,cos(a*6))**8)*sin(a),z) for a in [i*2*pi/n for i in range(n)]])
        m.loft(rings,'#637078')
        for i in range(6):
            a=i*pi/3;m.disc(.027*cos(a),.077+.027*sin(a),.0732,.0085,BLACK,12)
        barrel(.076,.205,.077,.018)
        block(0,.099,.14,.021,.014,.128,IRON,.0015)
        tube((0,.044,.078),(0,.044,.173),.005,EDGE,10)
        panel([(-.045,.108),(-.050,.137),(-.037,.148),(-.030,.143),(-.034,.116)],.015,IRON,.001)
        for s in [-1,1]:
            bolt(s*.023,.046,-.027)
            block(s*.024,.091,-.032,.003,.015,.014,EDGE,.0008)
        guard(.030,.003,.65);sights(.183,-.024,.121)

    elif id in ['smg','carbine']:
        car=id=='carbine';front=.56 if car else .265;back=-.29 if car else -.185
        grip(0,.007);guard(.049,-.002,.9)
        panel([(-.048,.026),(.165,.026),(.190,.053),(.184,.112),(.164,.132),(-.030,.132),(-.049,.112)],.071,IRON,.003)
        slide_port(.0365,.083,.092,.067)
        for s in [-1,1]:
            bolt(s*.037,.044,-.015);bolt(s*.037,.045,.154)
            block(s*.038,.060,.021,.003,.008,.026,EDGE,.0008)
        if car:
            panel([(-.29,-.065),(-.29,.073),(-.25,.087),(-.12,.077),(-.055,.044),(-.082,.016),(-.21,.017),(-.235,-.064)],.063,RUBBER,.004)
            for s in [-1,1]:inset([(-.270,-.040),(-.251,.053),(-.158,.050),(-.207,.026),(-.239,-.040)],.003,s*.032,'#41484b')
            block(0,-.001,-.281,.070,.139,.018,BLACK,.003)
            for yy in [-.045,-.020,.005,.030,.055]:block(0,yy,-.290,.050,.004,.0012,IRON,.0002)
            mag=[(.074,.036),(.122,.036),(.137,-.064),(.164,-.137),(.187,-.177),(.145,-.198),(.111,-.139),(.091,-.062)]
            panel(mag,.045,RUBBER,.0025)
            for s in [-1,1]:
                for delta in [0,.014]:inset([(.104+delta,-.035),(.111+delta,-.035),(.128+delta,-.115),(.159+delta,-.170),(.152+delta,-.175),(.120+delta,-.118)],.0017,s*.023,BLACK)
            panel([(.162,.040),(.357,.044),(.366,.072),(.350,.111),(.168,.116)],.077,'#545f5c',.003)
            for s in [-1,1]:
                for z in [.195,.228,.261,.294,.327]:block(s*.039,.084,z,.0018,.023,.017,BLACK,.001)
            barrel(.355,front,.083,.017);rail(.183,.137,.31)
            sights(.338,-.021,.150)
        else:
            panel([(.062,.039),(.099,.039),(.104,-.214),(.067,-.220)],.038,RUBBER,.002)
            for s in [-1,1]:
                for z in [.075,.091]:block(s*.0198,-.092,z,.0016,.190,.003,BLACK,.0005)
                sweep([(s*.023,.086,-.046),(s*.023,.086,-.178),(s*.023,-.013,-.178)],.0065,EDGE,8)
            block(0,-.013,-.177,.054,.050,.016,RUBBER,.002)
            block(0,-.212,.086,.044,.018,.046,IRON,.0015)
            for s in [-1,1]:
                for z in [.130,.151,.172]:block(s*.036,.089,z,.0018,.022,.010,BLACK,.0006)
            barrel(.186,front,.090,.021);sights(.166,-.019,.141)

    elif id=='rifle':
        woodstock(-.36)
        panel([(-.010,.024),(.357,.030),(.425,.063),(.416,.086),(.090,.085),(.015,.065)],.062,WOOD,.003)
        panel([(-.030,.070),(.215,.070),(.230,.091),(.217,.125),(-.026,.123)],.058,IRON,.0025)
        slide_port(.030,.088,.102,.090);barrel(.216,.79,.100,.0175);guard(.040,.000,.9)
        sweep([(.031,.101,.068),(.066,.098,.068),(.082,.064,.066)],.006,EDGE,10)
        tube((.074,.062,.066),(.089,.062,.066),.009,RUBBER,12)
        for z in [.024,.183]:
            block(0,.140,z,.045,.037,.025,BLACK,.002)
            ring(z,.194,.034,.027,.020,IRON,16)
            for s in [-1,1]:bolt(s*.024,.148,z,.0025)
        tube((0,.194,-.050),(0,.194,.259),.026,RUBBER,20)
        tube((0,.194,.230),(0,.194,.303),.026,IRON,20,r2=.041)
        ring(.302,.194,.044,.036,.016,RUBBER,20)
        m.disc(0,.194,.305,.035,'#36555d',20)
        ring(-.055,.194,.030,.023,.018,RUBBER,20)
        m.disc(0,.194,-.065,.023,'#3f6067',20,reverse=True)
        tube((0,.212,.110),(0,.242,.110),.014,IRON,16)
        for z in [-.05,.27]:ring(z,.194,.031 if z<0 else .036,.027,.014,EDGE,16)
        for s in [-1,1]:bolt(s*.033,.048,.12)

    elif id=='crossbow':
        woodstock(-.30)
        panel([(-.015,.031),(.388,.031),(.417,.055),(.410,.083),(.02,.083)],.060,WOOD,.0025)
        block(0,.089,.172,.018,.008,.47,IRON,.001)
        for s in [-1,1]:
            # Tapering laminated limbs, swept back in plan, with separate steel root clamps.
            rings=[]
            for x,z,w,h in [(0,.34,.036,.020),(.10,.327,.034,.019),(.20,.26,.027,.014),(.29,.16,.016,.009)]:
                rings.append([(s*x,.060+yy*h,z+zz*w) for yy,zz in [(-1,-1),(-1,1),(1,1),(1,-1)]])
            # This cross-section faces -X; reverse the positive side's winding.
            before=len(m.f);m.loft(rings,WOODD)
            if s>0:m.f[before:]=[tuple(reversed(f)) for f in m.f[before:]]
            block(s*.055,.060,.336,.027,.060,.070,IRON,.002)
            tube((s*.29,.066,.16),(0,.066,.016),.0028,CORD,8)
            block(s*.018,.065,.347,.010,.050,.085,BLACK,.001)
            bolt(s*.071,.061,.337)
        guard(.04,.0,.85)
        tube((0,.111,.010),(0,.111,.420),.0045,WOODL,10)
        panel([(.405,.111),(.45,.111),(.418,.128)],.018,EDGE,.0008)
        for s in [-1,1]:panel([(.012,.110),(.048,.111),(.037,.125),(.015,.125)],.0015,'#918a78',.00025,s*.006)
        block(0,.110,-.015,.033,.026,.032,IRON,.002)
        for s in [-1,1]:sweep([(s*.036,.06,.385),(s*.064,.06,.424),(s*.043,.06,.443)],.0055,IRON,8)

    elif id=='arclance':
        panel([(-.34,-.052),(-.34,.062),(-.292,.080),(-.142,.069),(-.054,.035),(-.09,-.025)],.074,RUBBER,.004)
        for s in [-1,1]:inset([(-.31,-.028),(-.30,.050),(-.19,.050),(-.135,.027),(-.20,.004)],.003,s*.038,'#475357')
        panel([(-.051,.025),(.249,.025),(.279,.060),(.266,.135),(-.023,.142),(-.051,.117)],.106,IRON,.004)
        grip(0,.006);guard(.052,.0,.9)
        tube((0,.085,.258),(0,.085,.815),.037,'#4b585c',20)
        for z in [.294,.559,.770]:ring(z,.085,.054,.034,.026,RUBBER,20)
        for z in [.35,.38,.41,.44,.47,.50]:ring(z,.085,.045,.037,.011,BRASS,16)
        for s in [-1,1]:
            block(s*.050,.085,.519,.012,.019,.450,IRON,.002)
            panel([(.77,.061),(.94,.061),(.96,.073),(.96,.096),(.90,.109),(.78,.107)],.025,EDGE,.002,s*.055)
            for z in [-.021,.205]:bolt(s*.054,.062,z,.004)
            inset([(.020,.070),(.181,.070),(.201,.091),(.183,.115),(.020,.115)],.0025,s*.054,BLACK)
        block(0,.014,.226,.080,.093,.132,RUBBER,.003)
        for z in [.171,.281]:block(0,.014,z,.088,.096,.016,IRON,.002)
        g=Mesh();g.box(0,.015,.235,.081,.045,.080,'#4de2ff')
        for z in [.209,.257]:block(0,.015,z,.085,.049,.006,BRASS,.0008)
        rail(.080,.147,.18);sights(.748,-.012,.152)

    elif id=='sling':
        for side in [-1,1]:
            for strand in range(3):
                pts=[]
                for k in range(65):
                    t=k/64;a=t*16*pi+strand*2*pi/3
                    pts.append((side*(.020+.015*sin(t*pi))+.002*cos(a),-.525*t,.012*sin(t*pi)+.002*sin(a)))
                sweep(pts,.0015,CORD if strand%2 else '#958567',5)
        panel([(-.045,-.521),(-.040,-.573),(-.018,-.600),(.025,-.593),(.047,-.551),(.035,-.516)],.057,WOODD,.003)
        for side in [-1,1]:
            inset([(-.032,-.530),(-.028,-.571),(-.008,-.583),(.018,-.578),(.031,-.546),(.022,-.529)],.002,side*.029,'#805a3e')
            for k in range(6):
                z=-.028+k*.011;tube((side*.030,-.537,z),(side*.030,-.546,z+.002),.0013,CORD,5)
        sweep([(-.018,0,0),(-.024,.020,.012),(-.005,.026,.030),(.018,.013,.021),(.020,0,0)],.003,CORD,8)

    elif id in ['club','spear','axe','pickaxe']:
        if id=='club':
            sections=[(-.10,.026,.022),(-.07,.030,.025),(.06,.025,.024),(.19,.032,.028),(.37,.052,.041),(.50,.070,.055),(.60,.079,.062),(.65,.055,.047)]
            m.loft([[(rx*(1+.05*cos(i*5))*cos(i*2*pi/14),ry*sin(i*2*pi/14),z) for i in range(14)] for z,rx,ry in sections],WOOD)
            wrap(-.065,.105,.030,WOODD,8)
            for side in [-1,1]:
                inset([(.41,-.012),(.45,-.020),(.50,-.007),(.48,.013),(.44,.015)],.001,side*.059,WOODD)
            ring(-.080,0,.031,.024,.015,WOODL,12)
        elif id=='spear':
            tube((0,0,-.35),(0,0,1.345),.019,WOOD,14,r2=.014)
            # Uneven flint facets with a lenticular cross-section and knapped side edges.
            rings=[]
            for z,w,h in [(1.30,.027,.010),(1.355,.051,.016),(1.409,.049,.019),(1.473,.027,.012),(1.55,.001,.001)]:
                rings.append([(w*cos(i*pi/3),h*sin(i*pi/3),z) for i in range(6)])
            m.loft(rings,'#707879')
            for s in [-1,1]:
                for z,w in [(1.367,.049),(1.407,.046),(1.445,.036)]:
                    panel([(z-.012,-.006),(z+.015,-.005),(z+.025,.004),(z-.003,.009)],.003,'#89908b',.0005,s*w)
            wrap(1.278,1.350,.024,CORD,9)
            ring(-.331,0,.022,.018,.028,WOODD,12)
        else:
            L=.85 if id=='axe' else .90
            m.loft([[(r*cos(i*pi/6),cy+r*sin(i*pi/6),z) for i in range(12)] for z,cy,r in [(-.12,0,.024),(-.08,0,.026),(.10,0,.022),(.32,.009,.025),(.52,.020,.026),(L-.12,.01,.021)]],WOOD)
            wrap(-.075,.095,.026,WOODD,7)
            if id=='axe':
                forged([(.562,.080),(.702,.080),(.723,.025),(.711,-.216),(.602,-.230),(.540,-.118),(.582,-.031)],[(.562,.080),(.702,.080),(.723,.025),(.710,-.155),(.605,-.184),(.560,-.090),(.582,-.031)],.075)
                block(0,.050,.644,.083,.053,.125,IRON,.003)
                block(0,.079,.647,.037,.006,.074,WOODL,.001)
                block(0,.083,.648,.004,.003,.056,EDGE,.0005)
            else:
                # Forged tapered head is continuous through its central eye.
                rings=[]
                for y,z,rx,rz in [(-.34,.66,.001,.001),(-.23,.712,.014,.020),(-.11,.750,.026,.032),(0,.747,.036,.038),(.12,.746,.026,.031),(.25,.712,.013,.020),(.36,.68,.001,.001)]:
                    rings.append([(rx*cos(i*pi/4),y,z+rz*sin(i*pi/4)) for i in range(8)])
                before=len(m.f);m.loft(rings,IRON);m.f[before:]=[tuple(reversed(f)) for f in m.f[before:]]
                block(0,.008,.741,.082,.083,.078,IRON,.004)
                block(0,.009,.781,.038,.055,.004,WOODL,.0008)

    elif id=='crowbar':
        points=[(0,0,-.100),(0,0,.390),(0,.003,.442),(0,.014,.491),(0,.038,.535),(0,.071,.564),(0,.103,.568),(0,.126,.550)]
        smooth=points[:2]
        for i in range(1,len(points)-1):
            p0,p1,p2,p3=points[i-1],points[i],points[i+1],points[min(i+2,len(points)-1)]
            for t in [1/3,2/3,1]:
                smooth.append(tuple(.5*((2*p1[k])+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t*t+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t*t*t) for k in range(3)))
        sweep(smooth,.016,'#894d40',16)
        # The exposed ends flatten into a wedge and a split nail claw.
        panel([(-.110,-.008),(-.055,-.016),(-.020,-.014),(-.020,.014),(-.055,.016)],.034,EDGE,.001)
        for s in [-1,1]:panel([(.537,.117),(.550,.129),(.575,.119),(.602,.083),(.596,.080),(.566,.108)],.012,EDGE,.001,s*.010)
        for s in [-1,1]:block(s*.016,.001,.080,.001,.008,.058,'#67514a',.0002)

    elif id=='machete':
        panel([(-.105,-.024),(-.094,.026),(.030,.030),(.047,.016),(.037,-.029)],.039,WOODD,.003)
        for s in [-1,1]:
            inset([(-.091,-.017),(-.082,.018),(.024,.020),(.030,-.018)],.003,s*.020,WOOD)
            for z in [-.069,-.014]:bolt(s*.023,0,z,.0032)
        block(0,0,.037,.055,.081,.016,IRON,.002)
        forged([(.042,-.020),(.095,-.045),(.400,-.075),(.472,-.028),(.495,.035),(.447,.049),(.082,.034)],[(.042,-.020),(.095,-.023),(.389,-.044),(.468,.002),(.495,.035),(.447,.049),(.082,.034)],.013)
        for s in [-1,1]:block(s*.007,.021,.250,.0008,.003,.235,'#626e74',.0001)
    else:raise ValueError('Not an FPS weapon: '+id)
    return m,g
