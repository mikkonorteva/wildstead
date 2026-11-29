"""Build the 15 detailed first-person weapons, separate from world held.glb."""
import sys,runpy,json,argparse,math
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from weapons_mid import build
d=runpy.run_path(str(Path(__file__).with_name('build-held.py')))
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,default=Path(__file__).parent/'export');ap.add_argument('--world',type=Path,default=Path(__file__).resolve().parents[2]/'src/assets');args=ap.parse_args()
args.out.mkdir(parents=True,exist_ok=True)
base=json.loads((args.world/'held.json').read_text())
glb=d['GLB']();info={k:v for k,v in base.items() if k!='items'};info['file']='held-fps.glb';info['usage']='Local first-person view only; world and remote players use held.glb. Missing FPS models fall back to the world model.';info['items']={}
for id,name,length,hands,clip in d['SPECS'][:15]:
    result=build(id,d['Mesh']);m,g=result[:2];_,_,helpers=d['build'](id,True)
    count=len(m.f)+(len(g.f) if g else 0)
    assert 400<=count<=9000,(id,count)
    for part in [m]+([g] if g else []):
        for a,b,c in part.f:
            n=d['cross'](d['sub'](part.v[b],part.v[a]),d['sub'](part.v[c],part.v[a]));assert d['dot'](n,n)>1e-19,(id,'degenerate',a,b,c)
    glb.item(id,m,g,helpers)
    meta=dict(base['items'][id]);verts=m.v+(g.v if g else []);lo=[min(v[k] for v in verts) for k in range(3)];hi=[max(v[k] for v in verts) for k in range(3)]
    meta.update(triangles=count,bounds_m={'min':lo,'max':hi},detail='mid-poly',model_revision=2,triangle_budget=9000)
    info['items'][id]=meta
    print(id,count,'triangles',*[round(hi[i]-lo[i],3) for i in range(3)])
glb.save(args.out/'held-fps.glb');(args.out/'held-fps.json').write_text(json.dumps(info,indent=2)+'\n')
