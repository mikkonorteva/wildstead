"""Promote the approved serious avatar to every modular part, preserving animations.

python tools/avatars/upgrade-people.py [source-v4.glb] [destination.glb]
The immutable v4 input is intentional: never shrink an already-upgraded asset.
Only positions, fixed face colours and blush topology change. Skin/bind matrices,
node indices, animation tracks/times and all non-head geometry remain unchanged.
"""
import copy, hashlib, json, math, struct, sys
from pathlib import Path

SOURCE_SHA = '34a32c932f38a9abc3f489e8e1553ddf7a08007ebdcc09b08e2f2708e375fa2d'
FIXED = {10:'24231f',11:'d5d4c9',12:'dc9891',13:'382823'}
FORMATS={5120:'b',5121:'B',5122:'h',5123:'H',5125:'I',5126:'f'}
WIDTHS={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}

class Glb:
    def __init__(self,path):
        self.source=Path(path).read_bytes()
        assert self.source[:4]==b'glTF'
        n,kind=struct.unpack_from('<II',self.source,12); assert kind==0x4e4f534a
        self.doc=json.loads(self.source[20:20+n])
        length,kind=struct.unpack_from('<II',self.source,20+n); assert kind==0x004e4942
        self.bin=bytearray(self.source[28+n:28+n+length])

    def read(self,idx):
        a=self.doc['accessors'][idx]; v=self.doc['bufferViews'][a['bufferView']]
        fmt='<'+FORMATS[a['componentType']]*WIDTHS[a['type']]
        stride=v.get('byteStride',struct.calcsize(fmt))
        offset=v.get('byteOffset',0)+a.get('byteOffset',0)
        return [list(struct.unpack_from(fmt,self.bin,offset+i*stride)) for i in range(a['count'])]

    def add(self,values,component=5126,kind='VEC3',target=34962):
        while len(self.bin)%4:self.bin.append(0)
        fmt='<'+FORMATS[component]*WIDTHS[kind]
        raw=b''.join(struct.pack(fmt,*v) for v in values)
        vi=len(self.doc['bufferViews'])
        self.doc['bufferViews'].append({'buffer':0,'byteOffset':len(self.bin),'byteLength':len(raw),'target':target})
        self.bin.extend(raw)
        a={'bufferView':vi,'componentType':component,'count':len(values),'type':kind}
        a['min']=[min(v[k] for v in values) for k in range(WIDTHS[kind])]
        a['max']=[max(v[k] for v in values) for k in range(WIDTHS[kind])]
        self.doc['accessors'].append(a)
        return len(self.doc['accessors'])-1

    def write(self,path):
        self.doc['buffers'][0]['byteLength']=len(self.bin)
        js=json.dumps(self.doc,separators=(',',':')).encode()
        js+=b' '*((-len(js))%4); binary=bytes(self.bin)+b'\0'*((-len(self.bin))%4)
        data=struct.pack('<4sII',b'glTF',2,28+len(js)+len(binary))+struct.pack('<II',len(js),0x4e4f534a)+js+struct.pack('<II',len(binary),0x004e4942)+binary
        Path(path).parent.mkdir(parents=True,exist_ok=True); Path(path).write_bytes(data)

def center(points,ids):
    return [(min(points[i][k] for i in ids)+max(points[i][k] for i in ids))*.5 for k in range(3)]

def scale_feature(points,ids,sx=1,sz=1,dz=0):
    c=center(points,ids)
    for i in ids:
        points[i][0]=c[0]+(points[i][0]-c[0])*sx
        points[i][2]=c[2]+(points[i][2]-c[2])*sz+dz

def upgrade(source,dest):
    g=Glb(source); assert hashlib.sha256(g.source).hexdigest()==SOURCE_SHA,'Expected original v4 source; refusing cumulative scaling'
    original=copy.deepcopy(g.doc)
    base=next(m for m in g.doc['meshes'] if m['name']=='base')['primitives'][0]
    bp=[[x,-z,y] for x,y,z in g.read(base['attributes']['POSITION'])]
    bs=[round(s[0]) for s in g.read(base['attributes']['_SLOT'])]
    eye_centers={sign:center(bp,[i for i,p in enumerate(bp) if bs[i]==10 and p[0]*sign>0]) for sign in [-1,1]}
    touched=[]; blush_primitive=None
    for mesh in list(g.doc['meshes']):
        name=mesh['name']; assert len(mesh['primitives'])==1
        prim=mesh['primitives'][0]; attrs=prim['attributes']
        points=[[x,-z,y] for x,y,z in g.read(attrs['POSITION'])]
        slots=[round(s[0]) for s in g.read(attrs['_SLOT'])]
        joints=g.read(attrs['JOINTS_0']); weights=g.read(attrs['WEIGHTS_0'])
        if name=='base':
            for sign in [-1,1]:
                ids=lambda slot:[i for i,p in enumerate(points) if slots[i]==slot and p[0]*sign>0]
                scale_feature(points,ids(10),.78,.66)
                scale_feature(points,ids(11),.48,.48,-.003)
                scale_feature(points,ids(1),1.06,.62,-.006)
            mouth=[i for i,s in enumerate(slots) if s==13]
            # Keep the calm curve, but retain enough stroke thickness at gameplay size.
            scale_feature(points,mouth,.92,.60,.003)
            for i in mouth:
                points[i][2]+=points[i][0]*.025
                points[i][1]-=.003  # clear the face surface at oblique viewing angles
        if name=='lashes':
            # Lashes track the upper outer eye corner after the eye was reduced.
            for p in points:
                c=eye_centers[1 if p[0]>0 else -1]
                p[0]=c[0]+(p[0]-c[0])*.78
                p[2]=c[2]+(p[2]-c[2])*.66
        changed=False
        for i,p in enumerate(points):
            if not any(j==2 and w>.99 for j,w in zip(joints[i],weights[i])):continue
            if name=='base' and slots[i]==0 and p[2]<1.50:
                amount=max(0,min(1,(1.50-p[2])/.13));p[0]*=1-.075*amount
            p[0]*=.88;p[1]*=.91;p[2]=1.37+(p[2]-1.37)*.93
            changed=True
        if changed:
            attrs['POSITION']=g.add([[x,z,-y] for x,y,z in points]);touched.append(name)
        if any(s in FIXED for s in slots):
            a=g.doc['accessors'][attrs['COLOR_0']]; cols=g.read(attrs['COLOR_0'])
            assert a['componentType'] in (5126,5121,5123)
            for i,s in enumerate(slots):
                if s not in FIXED:continue
                rgb=[int(FIXED[s][j:j+2],16)/255 for j in (0,2,4)]
                rgb=[v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in rgb]
                factor=1 if a['componentType']==5126 else (255 if a['componentType']==5121 else 65535)
                cols[i][:3]=[v if factor==1 else round(v*factor) for v in rgb]
            attrs['COLOR_0']=g.add(cols,a['componentType'],a['type'])
            if a.get('normalized'):g.doc['accessors'][attrs['COLOR_0']]['normalized']=True
        if name=='base':
            indices=[v[0] for v in g.read(prim['indices'])]; keep=[]; blush=[]
            for i in range(0,len(indices),3):
                face=indices[i:i+3]; flags=[slots[v]==12 for v in face]
                assert all(flags) or not any(flags)
                (blush if all(flags) else keep).extend(face)
            assert blush
            prim['indices']=g.add([[i] for i in keep],5123,'SCALAR',34963)
            # Compact the optional mesh, including its skin/color attributes.
            used=sorted(set(blush)); remap={v:i for i,v in enumerate(used)}
            blush_primitive=copy.deepcopy(prim); blush_primitive['attributes']={}
            for key,ai in attrs.items():
                a=g.doc['accessors'][ai]; vals=g.read(ai)
                new=g.add([vals[i] for i in used],a['componentType'],a['type'])
                if a.get('normalized'):g.doc['accessors'][new]['normalized']=True
                blush_primitive['attributes'][key]=new
            blush_primitive['indices']=g.add([[remap[i]] for i in blush],5123,'SCALAR',34963)
    mi=len(g.doc['meshes']); g.doc['meshes'].append({'name':'blush','primitives':[blush_primitive]})
    base_node=next(n for n in g.doc['nodes'] if n.get('name')=='base')
    node=copy.deepcopy(base_node); node.update(name='blush',mesh=mi)
    ni=len(g.doc['nodes']);g.doc['nodes'].append(node)
    parent=next(n for n in g.doc['nodes'] if n.get('name')=='PeopleRig'); parent['children'].append(ni)
    g.doc.setdefault('asset',{}).setdefault('extras',{})['kuukan_avatar_style']='serious-v1'
    assert g.doc['skins']==original['skins'] and g.doc['animations']==original['animations']
    # All animation/bind accessor bytes remain unchanged: only new buffers were appended.
    src=Glb(source); assert bytes(g.bin[:len(src.bin)])==bytes(src.bin)
    for i,n in enumerate(original['nodes']):
        got=copy.deepcopy(g.doc['nodes'][i])
        if n.get('name')=='PeopleRig':got['children']=got['children'][:-1]
        assert n==got
    from visor_geometry import install_visor
    install_visor(g)
    from outfit_geometry import install_outfits
    install_outfits(g)
    g.write(dest)
    return {'source_sha256':SOURCE_SHA,'output_sha256':hashlib.sha256(Path(dest).read_bytes()).hexdigest(),
            'head_parts_updated':touched,'animations_preserved':len(g.doc['animations']),
            'bones_preserved':len(g.doc['skins'][0]['joints']),'optional_blush_vertices':len(used),
            'animation_and_bind_bytes_unchanged':True}

if __name__=='__main__':
    repo=Path(__file__).resolve().parents[2]
    src=Path(sys.argv[1]) if len(sys.argv)>1 else repo/'art/avatars/people-v04-source.glb'
    dst=Path(sys.argv[2]) if len(sys.argv)>2 else repo/'src/assets/people.glb'
    print(json.dumps(upgrade(src,dst),indent=2))
