"""Non-destructive character study. Run with Blender --background --python this.py.

Optional args after --: source people.glb, output directory.
The runtime avatar is never written. Mesh edits preserve its bone names/weights.
"""
import bpy, bmesh, json, math, sys, hashlib
from pathlib import Path
from mathutils import Vector

args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
repo = Path(__file__).resolve().parents[2]
source = Path(args[0]) if args else repo/'art/avatars/people-v04-source.glb'
out = Path(args[1]) if len(args)>1 else repo/'art/avatars'
out.mkdir(parents=True, exist_ok=True)
source_hash = hashlib.sha256(source.read_bytes()).hexdigest()
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(source))
scene = bpy.context.scene
source_rig = bpy.data.objects['PeopleRig']
parts = ['base','ears','hair_swept','top_tee','bottom_cargo','shoes_sneakers']
source_parts = {name:bpy.data.objects[name] for name in parts}
study = bpy.data.collections.new('Avatar Comparison - Serious v01')
scene.collection.children.link(study)

palette = ['c79875','38291f','536346','44523b','62543f','504532','242a2e',
           'c6c5bc','5e655d','80765c','24231f','d5d4c9','dc9891','754d40','dfd9cc','89918e']
def linear(hexval):
    vals = [int(hexval[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4 for c in vals)
mat = bpy.data.materials.new('Avatar palette - matte')
mat.use_nodes = True
bsdf = mat.node_tree.nodes.get('Principled BSDF')
bsdf.inputs['Roughness'].default_value=.78
color = mat.node_tree.nodes.new('ShaderNodeVertexColor'); color.layer_name='Color'
mat.node_tree.links.new(color.outputs['Color'],bsdf.inputs['Base Color'])

def paint(obj):
    mesh = obj.data
    slots = mesh.attributes['_SLOT']
    col = mesh.color_attributes.get('Color')
    for i,loop in enumerate(mesh.loops):
        col.data[i].color=(*linear(palette[round(slots.data[loop.vertex_index].value)]),1)
    mesh.color_attributes.active_color = col
    mesh.materials.clear(); mesh.materials.append(mat)
    for p in mesh.polygons: p.material_index=0

def centered_scale(vertices, sx=1, sz=1, dz=0):
    if not vertices: return
    center=(Vector(tuple(min(v.co[k] for v in vertices) for k in range(3)))+
            Vector(tuple(max(v.co[k] for v in vertices) for k in range(3))))*.5
    for v in vertices:
        v.co.x=center.x+(v.co.x-center.x)*sx
        v.co.z=center.z+(v.co.z-center.z)*sz+dz

def mature(obj, part):
    mesh = obj.data
    slots = mesh.attributes['_SLOT']
    if part=='base':
        for sign in [-1,1]:
            vs=lambda slot:[v for v in mesh.vertices if round(slots.data[v.index].value)==slot and v.co.x*sign>0]
            centered_scale(vs(10), .78, .66)  # less rounded/childlike eyes
            centered_scale(vs(11), .48, .48, -.003)
            brows=vs(1)
            centered_scale(brows, 1.06, .62, -.006)
        mouth=[v for v in mesh.vertices if round(slots.data[v.index].value)==13]
        centered_scale(mouth,.84,.24,.003)
        # Keep a very slight asymmetry, not a frown or painted-on grin.
        for v in mouth: v.co.z += v.co.x*.025
    headgroup=obj.vertex_groups.get('Head')
    if headgroup:
        for v in mesh.vertices:
            if not any(g.group==headgroup.index and g.weight>.99 for g in v.groups): continue
            # Subtle taper of the lower head; leave the neck and rig untouched.
            if part=='base' and round(slots.data[v.index].value)==0 and v.co.z<1.50:
                amount=max(0,min(1,(1.50-v.co.z)/.13))
                v.co.x *= 1-.075*amount
            v.co.x *= .88
            v.co.y *= .91
            v.co.z = 1.37 + (v.co.z-1.37)*.93
    if part=='base':
        ids={v.index for v in mesh.vertices if round(slots.data[v.index].value)==12}
        bm=bmesh.new(); bm.from_mesh(mesh); bm.verts.ensure_lookup_table()
        bmesh.ops.delete(bm,geom=[bm.verts[i] for i in ids],context='VERTS')
        bm.to_mesh(mesh); bm.free()
    mesh.update()

characters=[]
for index,(label,x) in enumerate([('01 Original',-.53),('02 Serious',.53)]):
    coll=bpy.data.collections.new(label); study.children.link(coll)
    rig=source_rig.copy(); rig.data=source_rig.data.copy(); coll.objects.link(rig)
    rig.name=label+' Rig'; rig.animation_data_clear(); rig.location.x=x
    for pb in rig.pose.bones: pb.matrix_basis.identity()
    rig.hide_render=True; rig.hide_set(True)
    meshes=[]
    for part,src in source_parts.items():
        obj=src.copy(); obj.data=src.data.copy(); coll.objects.link(obj)
        obj.name=label+' '+part; obj.parent=rig
        for mod in obj.modifiers:
            if mod.type=='ARMATURE': mod.object=rig
        if index==1: mature(obj,part)
        paint(obj); meshes.append(obj)
    characters.append((rig,meshes))

# Delete imported library only in this isolated background document.
for obj in list(scene.objects):
    if obj.name not in study.all_objects: bpy.data.objects.remove(obj,do_unlink=True)
for action in bpy.data.actions: action.use_fake_user=True

report={'source_sha256':source_hash,'changes':['Head width -12%, depth -9%, height -7%',
        'Smaller eyes and highlights, calmer brows','No cheek blush; almost neutral mouth',
        'Subtle jaw taper; original body, outfit, bone hierarchy and weights'],
        'variants':{},'animation_check':{}}
for rig,meshes in characters:
    assert len(rig.data.bones)==13
    for obj in meshes:
        assert obj.modifiers[0].object==rig
        assert all(abs(sum(g.weight for g in v.groups)-1)<1e-4 for v in obj.data.vertices)
    report['variants'][rig.name]={'bones':len(rig.data.bones),
        'vertices':sum(len(o.data.vertices) for o in meshes),
        'triangles':sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in meshes)}
    # Exercise actual skinning: check that head vertices follow a head turn.
    base=meshes[0]; dg=bpy.context.evaluated_depsgraph_get(); bpy.context.view_layer.update()
    before=[v.co.copy() for v in base.evaluated_get(dg).data.vertices]
    head=rig.pose.bones['Head']; head.rotation_mode='XYZ'; head.rotation_euler.y=.25
    bpy.context.view_layer.update()
    after=[v.co.copy() for v in base.evaluated_get(dg).data.vertices]
    delta=max((a-b).length for a,b in zip(before,after))
    assert delta>.015, f'Head skinning did not move: {delta}'
    assert all(math.isfinite(c) for v in after for c in v)
    report['animation_check'][rig.name]={'head_turn_max_delta_m':delta}
    head.matrix_basis.identity()

studio=bpy.data.collections.new('Study Studio'); scene.collection.children.link(studio)
def add_obj(name,data):
    o=bpy.data.objects.new(name,data); studio.objects.link(o); return o
floor_mat=bpy.data.materials.new('Warm grey'); floor_mat.diffuse_color=(.125,.145,.15,1)
floor_mat.use_nodes=True; floor_mat.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.125,.145,.15,1)
floor_mesh=bpy.data.meshes.new('Floor'); floor_mesh.from_pydata([(-200,-200,-.008),(200,-200,-.008),(200,200,-.008),(-200,200,-.008)],[],[(0,1,2,3)])
floor=add_obj('Floor',floor_mesh); floor_mesh.materials.append(floor_mat)
for loc,power,size in [((-3,-4,6),450,4),((4,-1,3),220,3),((0,3,5),400,3)]:
    d=bpy.data.lights.new('Softbox','AREA'); d.energy=power; d.shape='DISK'; d.size=size
    o=add_obj('Softbox',d); o.location=loc; o.rotation_euler=(Vector((0,0,.9))-o.location).to_track_quat('-Z','Y').to_euler()
world=bpy.data.worlds.new('Study world'); world.use_nodes=True
world.node_tree.nodes['Background'].inputs[0].default_value=(.32,.38,.45,1)
world.node_tree.nodes['Background'].inputs[1].default_value=.4; scene.world=world
cam=add_obj('Study Camera',bpy.data.cameras.new('Study Camera')); scene.camera=cam
cam.data.type='ORTHO'; cam.data.ortho_scale=2.5
cam.location=(2.1,-9,3.3); target=Vector((0,0,.92))
cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
scene.render.engine='CYCLES'; scene.cycles.samples=32; scene.cycles.use_denoising=True
scene.render.resolution_x=1500; scene.render.resolution_y=1250; scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX'; scene.view_settings.look='AgX - Medium High Contrast'
bpy.context.view_layer.update()
assert hashlib.sha256(source.read_bytes()).hexdigest()==source_hash
(out/'validation.json').write_text(json.dumps(report,indent=2))
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active; space.shading.color_type='VERTEX'
            space.region_3d.view_location=target; space.region_3d.view_distance=3.4
            space.region_3d.view_rotation=cam.rotation_euler.to_quaternion()
bpy.ops.wm.save_as_mainfile(filepath=str(out/'people-serious-study-v01.blend'))
scene.render.filepath=str(out/'people-serious-comparison.png'); bpy.ops.render.render(write_still=True)
cam.data.ortho_scale=1.9; cam.location=(.9,-9,2.45); target=Vector((0,0,1.49))
cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
scene.render.resolution_x=1700; scene.render.resolution_y=720
scene.render.filepath=str(out/'people-serious-faces.png'); bpy.ops.render.render(write_still=True)
print('STUDY_COMPLETE',json.dumps(report))
