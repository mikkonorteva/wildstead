"""Blender background: render real runtime parts using presets exported by outfit-review.mjs."""
import bpy,sys,json,math
from pathlib import Path
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:];repo=Path(args[0]);review=Path(args[1]);out=Path(args[2]);out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(repo/'src/assets/people.glb'))
scene=bpy.context.scene;rig=bpy.data.objects['PeopleRig'];rig.animation_data_clear()
for b in rig.pose.bones:b.matrix_basis.identity()
for a in bpy.data.actions:a.use_fake_user=True
parts={o.name:o for o in scene.objects if o.type=='MESH' and o.parent==rig}
meta=json.loads((repo/'src/assets/people.json').read_text(encoding='utf-8'))
configs=json.loads(review.read_text(encoding='utf-8'))['outfits']
def linear(h):
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)]
    return tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in c)
default=configs[0]
for name,o in parts.items():o.hide_set(name not in default['parts'])
rig.hide_set(True)
for screen in bpy.data.screens:
    for a in screen.areas:
        if a.type=='VIEW_3D':
            s=a.spaces.active;s.shading.color_type='VERTEX';s.region_3d.view_location=(0,0,.94);s.region_3d.view_distance=3.2
            s.region_3d.view_rotation=Vector((.3,-1,.15)).to_track_quat('Z','Y')
bpy.ops.wm.save_as_mainfile(filepath=str(out/'people-v05.blend'))
gallery=bpy.data.collections.new('Outfits - front and back');scene.collection.children.link(gallery)
for row in [0,1]:
    for column,config in enumerate(configs):
        r=rig.copy();r.data=rig.data.copy();r.name=config['name']+(' back' if row else ' front');gallery.objects.link(r)
        r.hide_set(False);r.hide_render=True;r.location=((column-1.5)*1.13,0,-row*2.12);r.rotation_mode='XYZ';r.rotation_euler.z=math.pi if row else 0
        for name in config['parts']:
            o=parts[name].copy();o.data=parts[name].data.copy();gallery.objects.link(o);o.parent=r;o.hide_set(False);o.hide_render=False
            for m in o.modifiers:
                if m.type=='ARMATURE':m.object=r
            col=o.data.color_attributes['Color'];slot=o.data.attributes['_SLOT']
            for i,loop in enumerate(o.data.loops):
                color=config['colors'][meta['slots'][round(slot.data[loop.vertex_index].value)]]
                col.data[i].color=(*linear(color),1)
        t=bpy.data.curves.new('Label','FONT');t.body=config['name']+(' / back' if row else '');t.align_x='CENTER';t.size=.09
        o=bpy.data.objects.new(t.body,t);gallery.objects.link(o);o.location=(r.location.x,-.16,r.location.z-.17);o.rotation_euler.x=math.pi/2
for o in [rig,*parts.values()]:o.hide_render=True
scene.world=bpy.data.worlds.new('Studio');scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.07,.10,.13,1);scene.world.node_tree.nodes['Background'].inputs[1].default_value=.6
for loc,power,size in [((-3,-5,5),900,5),((4,-3,0),600,4),((0,3,4),1100,5)]:
    d=bpy.data.lights.new('Softbox','AREA');d.energy=power;d.size=size;o=bpy.data.objects.new('Softbox',d);scene.collection.objects.link(o)
    o.location=loc;o.rotation_euler=(Vector((0,0,-.2))-o.location).to_track_quat('-Z','Y').to_euler()
camera=bpy.data.objects.new('Camera',bpy.data.cameras.new('Camera'));scene.collection.objects.link(camera);scene.camera=camera
camera.data.type='ORTHO';camera.data.ortho_scale=4.85;camera.location=(.5,-20,1.5);camera.rotation_euler=(Vector((0,0,-.2))-camera.location).to_track_quat('-Z','Y').to_euler()
scene.render.engine='CYCLES';scene.cycles.samples=32;scene.cycles.use_denoising=True;scene.view_settings.view_transform='AgX'
scene.render.resolution_x=2000;scene.render.resolution_y=1900;scene.render.resolution_percentage=100
scene.render.filepath=str(out/'outfit-sheet.png');bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'outfit-showcase.blend'))
counts={name:sum(len(p.vertices)-2 for p in o.data.polygons) for name,o in parts.items() if name in ['top_village','top_wasteland','top_field','top_flannel','bottom_utility','bottom_worn','shoes_workboots']}
(out/'outfit-geometry.json').write_text(json.dumps(counts,indent=2));print('OUTFIT_RENDER_COMPLETE',counts)
