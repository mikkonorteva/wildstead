"""Blender background: validate the approved mesh, save library and render fit sheet.
Usage: blender --background --python tools/avatars/render-people-library.py -- [repo] [output]
"""
import bpy, math, json, sys
from pathlib import Path
from mathutils import Vector, kdtree
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
repo=Path(args[0]) if args else Path(__file__).resolve().parents[2]
out=Path(args[1]) if len(args)>1 else repo/'art/avatars';out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(repo/'src/assets/people.glb'))
scene=bpy.context.scene; rig=bpy.data.objects['PeopleRig']
parts={o.name:o for o in scene.objects if o.type=='MESH' and o.parent==rig}
rig.animation_data_clear()
for pb in rig.pose.bones:pb.matrix_basis.identity()
for a in bpy.data.actions:a.use_fake_user=True
# Compare the visible geometry against the exact study the user approved.
study=repo/'art/avatars/people-serious-study-v01.blend'
with bpy.data.libraries.load(str(study),link=False) as (src,dst):
    dst.objects=[n for n in src.objects if n.startswith('02 Serious ') and not n.endswith('Rig')]
errors={}
for ref in dst.objects:
    name=ref.name.removeprefix('02 Serious '); actual=parts[name]
    ref_ids={i for p in ref.data.polygons for i in p.vertices}
    ids={i for p in actual.data.polygons for i in p.vertices}
    kd=kdtree.KDTree(len(ref_ids))
    for i in ref_ids:kd.insert(ref.data.vertices[i].co,i)
    kd.balance();err=max(kd.find(actual.data.vertices[i].co)[2] for i in ids)
    assert err<2e-6,(name,err)
    errors[name]=err
for o in list(bpy.data.objects):
    if o not in list(scene.objects):bpy.data.objects.remove(o,do_unlink=True)
show={'base','ears','hair_swept','top_tee','bottom_cargo','shoes_sneakers'}
for name,o in parts.items():o.hide_set(name not in show)
rig.hide_set(True)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active;space.shading.color_type='VERTEX'
            space.region_3d.view_location=(0,0,.93);space.region_3d.view_distance=3.1
            space.region_3d.view_rotation=Vector((.2,-1,.15)).to_track_quat('Z','Y')
bpy.ops.wm.save_as_mainfile(filepath=str(out/'people-v05.blend'))

fixed=['c79875','38291f','536346','44523b','62543f','504532','242a2e','c6c5bc','776850','65593f','24231f','d5d4c9','dc9891','754d40','dfd9cc','89918e']
def linear(hexval):
    rgb=[int(hexval[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in rgb)
variants=[('Swept','swept',[],False),('Short','short',[],False),('Ponytail','ponytail',['lashes'],False),
          ('Bob','bob',['lashes'],False),('Long','long',[],False),('Curly','curly',[],False),('Bun','bun',['lashes'],False),
          ('Glasses','swept',['acc_glasses'],False),('Cap','short',['acc_cap'],False),
          ('Headphones','swept',['acc_headphones'],False),('Helmet','swept',['acc_helmet'],False),
          ('Optional blush','swept',[],True)]
coll=bpy.data.collections.new('Fit sheet');scene.collection.children.link(coll)
for index,(label,hair,extra,blush) in enumerate(variants):
    r=rig.copy();r.data=rig.data.copy();coll.objects.link(r);r.hide_set(False);r.hide_render=True
    r.location=((index%4-1.5)*1.12,0,-(index//4)*2.13)
    names=['base','top_tee','bottom_cargo','shoes_sneakers']
    if 'acc_helmet' not in extra:
        names.append('hair_'+hair)
        if hair not in ['bob','long']:names.append('ears')
        if blush:names.append('blush')
    names+=extra
    for name in names:
        o=parts[name].copy();o.data=parts[name].data.copy();coll.objects.link(o);o.hide_set(False);o.hide_render=False;o.parent=r
        for mod in o.modifiers:
            if mod.type=='ARMATURE':mod.object=r
        slot=o.data.attributes['_SLOT'];col=o.data.color_attributes['Color']
        for i,loop in enumerate(o.data.loops):col.data[i].color=(*linear(fixed[round(slot.data[loop.vertex_index].value)]),1)
    text=bpy.data.curves.new(label,'FONT');text.body=label;text.align_x='CENTER';text.size=.10
    o=bpy.data.objects.new(label,text);coll.objects.link(o);o.location=(r.location.x,-.12,r.location.z-.19);o.rotation_euler.x=math.pi/2
for o in [rig,*parts.values()]:o.hide_render=True
scene.world=bpy.data.worlds.new('Studio');scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.15,.19,.23,1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value=.6
for loc,power,size in [((-4,-6,4),1000,6),((4,-4,0),650,5),((0,2,2),900,5)]:
    d=bpy.data.lights.new('Softbox','AREA');d.energy=power;d.size=size;o=bpy.data.objects.new('Softbox',d);scene.collection.objects.link(o)
    o.location=loc;o.rotation_euler=(Vector((0,0,-1.2))-o.location).to_track_quat('-Z','Y').to_euler()
camera=bpy.data.objects.new('Fit Camera',bpy.data.cameras.new('Fit Camera'));scene.collection.objects.link(camera);scene.camera=camera
camera.data.type='ORTHO';camera.data.ortho_scale=6.45;camera.location=(.1,-20,-.8)
camera.rotation_euler=(Vector((0,0,-1.3))-camera.location).to_track_quat('-Z','Y').to_euler()
scene.render.engine='CYCLES';scene.cycles.samples=32;scene.cycles.use_denoising=True
scene.view_settings.view_transform='AgX';scene.render.resolution_x=1650;scene.render.resolution_y=2100;scene.render.resolution_percentage=100
scene.render.filepath=str(out/'people-v05-fit-sheet.png');bpy.ops.render.render(write_still=True)
(out/'people-v05-validation.json').write_text(json.dumps({'approved_geometry_max_error_m':errors,'parts':list(parts),'animations':len(bpy.data.actions)},indent=2))
print('FIT_SHEET_COMPLETE',errors)
