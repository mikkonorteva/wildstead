"""Full helmet shell with a front-only visor. Legacy acc_helmet IDs stay stable."""
def install_visor(g):
    positions=[];slots=[];triangles=[]
    # One rounded box: project each face grid onto the rounded box surface.
    half=[.205,.205,.198]; radius=.045; center=[0,1.56,0]
    core=[h-radius for h in half]
    for axis in range(3):
        u=(axis+1)%3;v=(axis+2)%3
        def coords(h):
            return [-h,-h+radius*.15,-h+radius*.5,-h+radius,h-radius,h-radius*.5,h-radius*.15,h]
        for sign in [-1,1]:
            start=len(positions)
            for b in coords(half[v]):
                for a in coords(half[u]):
                    q=[0,0,0];q[axis]=sign*half[axis];q[u]=a;q[v]=b
                    inner=[max(-core[k],min(core[k],q[k])) for k in range(3)]
                    d=[q[k]-inner[k] for k in range(3)];length=sum(x*x for x in d)**.5
                    positions.append([center[k]+inner[k]+radius*d[k]/length for k in range(3)])
                    slots.append([8])
            for j in range(7):
                for i in range(7):
                    a=start+j*8+i;b=a+1;c=a+9;d=a+8
                    triangles.extend([a,b,c,a,c,d] if sign==1 else [a,c,b,a,d,c])
    def panel(width,height,depth,y,z,bevel,slot):
        start=len(positions)
        def outline(w,h,c):
            return [(-w/2+c,-h/2),(w/2-c,-h/2),(w/2,-h/2+c),(w/2,h/2-c),
                    (w/2-c,h/2),(-w/2+c,h/2),(-w/2,h/2-c),(-w/2,-h/2+c)]
        for inset,dy in [(bevel,-depth/2),(0,-depth/2+bevel),(0,depth/2-bevel),(bevel,depth/2)]:
            for x,dz in outline(width-2*inset,height-2*inset,.012-inset*.5):
                positions.append([x,z+dz,-(y+dy)]);slots.append([slot])
        faces=[]
        for ring in range(3):
            for i in range(8):
                a=start+ring*8+i;b=start+ring*8+(i+1)%8;c=b+8;d=a+8
                faces.extend([(a,b,c),(a,c,d)])
        for ring in [0,3]:
            for i in range(1,7):faces.append((start+ring*8,start+ring*8+i,start+ring*8+i+1))
        # Orient every triangle away from this convex panel's centre.
        center=[0,z,-y]
        for a,b,c in faces:
            u=[positions[b][k]-positions[a][k] for k in range(3)]
            v=[positions[c][k]-positions[a][k] for k in range(3)]
            n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
            direction=[(positions[a][k]+positions[b][k]+positions[c][k])/3-center[k] for k in range(3)]
            triangles.extend([a,c,b] if sum(n[k]*direction[k] for k in range(3))<0 else [a,b,c])
    panel(.432,.092,.028,-.211,1.543,.003,9)
    panel(.416,.068,.016,-.231,1.543,.002,15)
    color=[]
    for (slot,) in slots:
        rgb=(.47,.41,.31) if slot==8 else (.40,.34,.26) if slot==9 else (.86,.87,.90)
        color.append([*(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4 for c in rgb),1])
    prim=next(m for m in g.doc['meshes'] if m['name']=='acc_helmet')['primitives'][0]
    prim['attributes']={
        'POSITION':g.add(positions),'_SLOT':g.add(slots,5126,'SCALAR'),
        'COLOR_0':g.add(color,5126,'VEC4'),
        'JOINTS_0':g.add([[2,0,0,0] for _ in positions],5121,'VEC4'),
        'WEIGHTS_0':g.add([[1,0,0,0] for _ in positions],5126,'VEC4')}
    prim['indices']=g.add([[i] for i in triangles],5123,'SCALAR',34963)
    g.doc['asset'].setdefault('extras',{})['kuukan_headwear']='helmet-rounded-box-v3'
