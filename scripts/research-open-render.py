import bpy,sys,os,json,math
from mathutils import Vector
root='model-research'
for filename in os.listdir(root):
 if not filename.endswith('.glb'):continue
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 bpy.ops.import_scene.gltf(filepath=os.path.abspath(os.path.join(root,filename)))
 meshes=[o for o in bpy.context.scene.objects if o.type=='MESH']
 points=[o.matrix_world@Vector(c) for o in meshes for c in o.bound_box]
 low=Vector([min(c[i] for c in points) for i in range(3)]);high=Vector([max(c[i] for c in points) for i in range(3)]);size=high-low
 print('RAW_GEOMETRY',json.dumps({'file':filename,'size':list(size),'objects':[{'name':o.name,'parent':o.parent.name if o.parent else None,'loc':list(o.matrix_world.translation),'size':list(o.dimensions),'faces':len(o.data.polygons),'materials':[m.name if m else None for m in o.data.materials]} for o in meshes]}),flush=True)
 center=(low+high)/2;scale=5/max(size)
 assembly=bpy.data.objects.new('Review',None);bpy.context.collection.objects.link(assembly)
 for o in list(bpy.context.scene.objects):
  if o==assembly or o.parent:continue
  o.parent=assembly
 assembly.scale=(scale,)*3;assembly.location=-center*scale
 bpy.context.view_layer.update()
 scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=16
 scene.render.resolution_x=900;scene.render.resolution_y=560;scene.render.resolution_percentage=100
 scene.world.color=(.25,.25,.25)
 bpy.ops.object.camera_add(location=(5,-6,3.4));cam=bpy.context.object;direction=Vector((0,0,0))-cam.location;cam.rotation_euler=direction.to_track_quat('-Z','Y').to_euler();cam.data.lens=47;scene.camera=cam
 for pos,power in [((3,-4,7),1600),((-4,1,5),1300),((0,5,3),900)]:
  bpy.ops.object.light_add(type='AREA',location=pos);o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=5;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
 scene.render.image_settings.file_format='JPEG';scene.render.image_settings.quality=80;scene.render.filepath=os.path.join(root,filename+'.jpg');bpy.ops.render.render(write_still=True)
