"""Full helmet shell with a front-only visor. Legacy acc_helmet IDs stay stable."""
def install_visor(g):
    # Retain the fitted shell. Its old chrome belt becomes opaque shell material,
    # closing the side/back seam; only the new front lens uses the reflective slot.
    prim=next(m for m in g.doc['meshes'] if m['name']=='acc_helmet')['primitives'][0]
    a=prim['attributes']; positions=g.read(a['POSITION']);slots=g.read(a['_SLOT'])
    triangles=[v[0] for v in g.read(prim['indices'])]
    for p,s in zip(positions,slots):
        if round(s[0])==15:
            s[0]=8
            p[0]*=.94;p[2]*=.94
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
    panel(.370,.092,.018,-.222,1.543,.003,9)
    panel(.346,.068,.012,-.234,1.543,.002,15)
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
    g.doc['asset'].setdefault('extras',{})['kuukan_headwear']='helmet-front-visor-v2'
