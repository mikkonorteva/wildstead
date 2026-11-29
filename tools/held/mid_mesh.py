from math import sin, cos, pi, sqrt
PIN="#879093";BLACK="#171d21"

def tools(m):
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

    return panel,block,ring,screw
