import bpy,math
from pathlib import Path
from mathutils import Vector
base=Path(__file__).parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(base/'export/held.glb'))
gun=bpy.data.objects['shotgun'];scene=bpy.context.scene
for o in list(scene.objects):
    if o!=gun and o.parent!=gun:o.hide_render=True
scene.render.engine='CYCLES';scene.cycles.samples=40
scene.render.resolution_x=1600;scene.render.resolution_y=900;scene.render.resolution_percentage=100
scene.world=bpy.data.worlds.new('Studio');scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.10,.13,.17,1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value=.5
scene.view_settings.view_transform='AgX'
def light(name,pos,power,size):
 d=bpy.data.lights.new(name,'AREA');d.energy=power;d.shape='DISK';d.size=size;o=bpy.data.objects.new(name,d);scene.collection.objects.link(o);o.location=pos;o.rotation_euler=(Vector((0,-.15,0))-o.location).to_track_quat('-Z','Y').to_euler()
light('Key',(1.4,-.2,1.8),85,1.4);light('Fill',(-.8,.7,.6),45,1.0);light('Rim',(-.7,-1,.9),95,.8)
d=bpy.data.cameras.new('Review');cam=bpy.data.objects.new('Review',d);scene.collection.objects.link(cam);scene.camera=cam;d.type='ORTHO'
def view(name,loc,target,scale):
 cam.location=loc;cam.rotation_euler=(Vector(target)-cam.location).to_track_quat('-Z','Y').to_euler();d.ortho_scale=scale
 scene.render.filepath=str(base/'export'/name);bpy.ops.render.render(write_still=True)
view('shotgun-right.png',(1.5,-.65,.65),(0,-.17,0),1.22)
view('shotgun-left.png',(-1.5,-.60,.55),(0,-.17,0),1.22)
view('shotgun-detail.png',(.65,-.2,.38),(0,-.11,.045),.60)
# First-person inspection from behind and above the grip; no scaled fake parts.
d.type='PERSP';d.lens=30
cam.location=(.13,.46,.22);target=Vector((0,-.45,.065));cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
scene.render.filepath=str(base/'export/shotgun-first-person.png');bpy.ops.render.render(write_still=True)
