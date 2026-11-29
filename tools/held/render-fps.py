import bpy,math,json
from pathlib import Path
from mathutils import Vector
base=Path(__file__).parent/'export'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(base/'held-fps.glb'))
roots=[o for o in bpy.context.scene.objects if o.parent is None]
info=json.loads((base/'held-fps.json').read_text())
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=32
scene.render.resolution_x=2000;scene.render.resolution_y=1200;scene.render.resolution_percentage=100
scene.world=bpy.data.worlds.new('Studio');scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.07,.10,.14,1);scene.world.node_tree.nodes['Background'].inputs[1].default_value=.65
scene.view_settings.view_transform='AgX'
for loc,power,size in [((0,-5,9),1700,7),((-7,-2,4),900,5),((5,4,8),2000,5)]:
    d=bpy.data.lights.new('Softbox','AREA');d.energy=power;d.size=size;o=bpy.data.objects.new('Softbox',d);scene.collection.objects.link(o);o.location=loc;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
d=bpy.data.cameras.new('Camera');cam=bpy.data.objects.new('Camera',d);scene.collection.objects.link(cam);scene.camera=cam;d.type='ORTHO';d.ortho_scale=12.6;cam.location=(0,-25,10);cam.rotation_euler=(Vector((0,0,.1))-cam.location).to_track_quat('-Z','Y').to_euler()
labels=[];holders=[]
for page in range(2):
    for o in roots:
        o.hide_render=True
        for c in o.children:c.hide_render=True
    for o in labels:o.hide_render=True
    for i,o in enumerate(roots[page*8:page*8+8]):
        verts=[v.co for ob in [o]+list(o.children) if ob.type=='MESH' for v in ob.data.vertices]
        lo=Vector(tuple(min(v[k] for v in verts) for k in range(3)));hi=Vector(tuple(max(v[k] for v in verts) for k in range(3)));size=hi-lo;center=(hi+lo)/2;s=min(2.35/max(size.y,.01),1.55/max(size.z,.01),2/max(size.x,.01))
        holder=bpy.data.objects.new('Gallery layout',None);scene.collection.objects.link(holder);holders.append(holder)
        holder.location=((i%4-1.5)*3,0,1.8-(i//4)*3.2);holder.rotation_euler.z=math.pi/2
        o.parent=holder;o.scale=(s,s,s);o.location=-center*s;o.hide_render=False
        for c in o.children:c.hide_render=False
        txt=bpy.data.curves.new('Label','FONT');txt.body=o.name.upper()+'  /  '+str(info['items'][o.name]['triangles']);txt.size=.14;txt.align_x='CENTER'
        label=bpy.data.objects.new('Label',txt);scene.collection.objects.link(label);label.location=(holder.location.x,-.1,holder.location.z-1.02);label.rotation_euler.x=math.pi/2;labels.append(label)
    scene.render.filepath=str(base/f'held-fps-{page+1}.png');bpy.ops.render.render(write_still=True)
# Save an editable identity-transform library, separate from the review layout.
for o in labels: bpy.data.objects.remove(o,do_unlink=True)
for o in roots:
    o.parent=None;o.location=(0,0,0);o.rotation_euler=(0,0,0);o.scale=(1,1,1);o.hide_render=False;o.hide_set(o.name!='shotgun')
    for c in o.children:c.hide_render=False;c.hide_set(o.name!='shotgun')
for o in holders:bpy.data.objects.remove(o,do_unlink=True)
for screen in bpy.data.screens:
    for a in screen.areas:
        if a.type=='VIEW_3D':a.spaces.active.shading.color_type='VERTEX'
bpy.ops.wm.save_as_mainfile(filepath=str(base/'held-fps.blend'))
