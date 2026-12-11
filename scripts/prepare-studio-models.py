"""Blender 4.5: authored car meshes -> damage assemblies and three driving LODs.
Run: blender -b --factory-startup --python scripts/prepare-studio-models.py -- source-dir output-dir
The input assets keep their individual Creative Commons licences; see MODEL_CREDITS.md.
"""
import bpy, bmesh, sys, os, json, math
from mathutils import Vector

args=sys.argv[sys.argv.index('--')+1:]
src,out=args[:2]
os.makedirs(out,exist_ok=True)
report={}
for source,type_id in [('bmw','gt3_bmw'),('amg','gt3_amg'),('lmdh','wec_porsche')]+[(e['type'],e['type']) for e in json.load(open(os.path.join(os.path.dirname(__file__),'open-model-sources.json')))]:
    if len(args)>2 and type_id not in args[2:]:continue
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
    bpy.data.orphans_purge(do_recursive=True)
    bpy.ops.import_scene.gltf(filepath=os.path.join(src,source+'-decoded.glb'))
    bpy.ops.object.select_all(action='DESELECT')
    root=bpy.data.objects.get('CAR')
    # Keep exact wheel pivots and steering-wheel axes from the credited rig.
    wheels={n:list(bpy.data.objects[n].matrix_world.translation) for n in ['WHEEL_LF','WHEEL_RF','WHEEL_LR','WHEEL_RR']}
    fa=-wheels['WHEEL_LF'][1];ra=-wheels['WHEEL_LR'][1]
    def owner(o):
        while o:
            if o.name.startswith('WHEEL_') and len(o.name)==8:return o.name
            if o.name=='STEER':return 'STEER'
            o=o.parent
        return 'BODY'
    def part_for(x,y,z,name):
        side='Left' if x>0 else 'Right';corner='L' if x>0 else 'R'
        # Authored interior shells must not cover the live first-person cockpit.
        # They stay intact and visible from all exterior cameras.
        canopy={'amg':(.62,.78,-.85,1.3),'lmdh':(.56,.70,-.75,1.3),'mazda787b':(.56,.70,-.90,1.4),'lambo_rsv':(.58,.85,-.90,1.4),'audi_r8_lmp':(.50,.72,-.50,1.1),'ferrari458gt2':(.88,.75,-.95,1.45)}.get(source)
        if canopy and abs(x)<canopy[0] and y>canopy[1] and canopy[2]<z<canopy[3]:return 'windscreen'
        # These two atlas-textured prototypes have opaque painted glazing.
        # Keep their canopy faces as a separate, hidden-in-cockpit assembly.
        if source in ['audi_r18','porsche919','porsche919evo'] and abs(x)<.50 and y>.70 and -.55<z<1.40:return 'windscreen'
        if 'glass' in name or 'window' in name:
            return 'windscreen' if z>-.15 else 'rearWindow'
        if any(n in name for n in ['interior','cockpit','seat','pedal','stitch','net_share']):return 'rollcage'
        if 'brake' in name or 'caliper' in name:return 'brake'+('F' if z>0 else 'R')+corner
        if 'light' in name:return ('light' if z>0 else 'lightRear')+side
        if abs(x)>.95 and y>.8 and -.3<z<.8:return 'mirror'+side
        if z<ra+.15 and y>(.85 if source in ['lmdh','audi_r18','porsche919','porsche919evo','porschegt1'] else 1.03):return 'rearWing'
        if y<.23:return 'diffuser' if z<ra else 'floor'+side
        if z>fa+.48 and y<.64:return 'frontBumper'
        if z<ra-.38 and y<.65:return 'rearBumper'
        if abs(x)>.61 and abs(z-fa)<.58:return 'fenderF'+corner
        if abs(x)>.61 and abs(z-ra)<.58:return 'fenderR'+corner
        if y>1.05 and abs(x)<.61:return 'roof'
        if z>.67:return 'hood'
        if z<-.85:return 'engineCover'
        if abs(x)>.4:return 'door'+side
        return 'rollcage'
    # Separate triangles by semantic damage area without losing UVs, split normals or materials.
    for obj in list(bpy.context.scene.objects):
        if obj.type!='MESH':continue
        bucket=owner(obj)
        if bucket!='BODY':
            obj['apexPart']=('wheel'+bucket[-1]+bucket[-2]) if bucket.startswith('WHEEL_') else 'steer'
            continue
        mw=obj.matrix_world.copy();obj.parent=None;obj.matrix_world=mw
        bpy.context.view_layer.objects.active=obj;obj.select_set(True)
        bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
        obj.select_set(False)
        if source=='ferrari458gt2':
            # The 458's windshield is painted on a continuous body shell. Split
            # crossing faces at the cabin boundary before hiding the canopy;
            # assigning whole triangles by their centers leaves pointed shards
            # around the dashboard and A-pillars in the first-person camera.
            bm=bmesh.new();bm.from_mesh(obj.data)
            planes=[(0,-.88),(0,.88),(2,.75),(1,.95),(1,-1.45)]
            for axis,value in planes:
                point=[0.,0.,0.];normal=[0.,0.,0.]
                point[axis]=value;normal[axis]=1.
                bmesh.ops.bisect_plane(bm,geom=list(bm.verts)+list(bm.edges)+list(bm.faces),dist=1e-7,plane_co=point,plane_no=normal,clear_inner=False,clear_outer=False)
            bm.normal_update();bm.to_mesh(obj.data);bm.free();obj.data.update()
            for poly in obj.data.polygons:
                for axis,value in planes:
                    distances=[obj.data.vertices[v].co[axis]-value for v in poly.vertices]
                    if min(distances)<-1e-5 and max(distances)>1e-5:
                        raise RuntimeError('458 cockpit boundary still crosses a face')
        mesh=obj.data;old=list(mesh.materials);slots={};assigned=[]
        for poly in mesh.polygons:
            co=poly.center;x,y,z=co.x,co.z,-co.y
            mat=old[poly.material_index] if poly.material_index<len(old) else None
            key=part_for(x,y,z,(obj.name+' '+(mat.name if mat else '')).lower())
            pair=(key,mat.name if mat else 'unpainted')
            if pair not in slots:
                copy=mat.copy() if mat else bpy.data.materials.new('unpainted')
                copy.name='APEX_'+key+'__'+pair[1];copy['apexPart']=key;copy['apexSourceMaterial']=pair[1]
                slots[pair]=(len(slots),copy)
            assigned.append(slots[pair][0])
        mesh.materials.clear()
        for _,mat in slots.values():mesh.materials.append(mat)
        for p,i in zip(mesh.polygons,assigned):p.material_index=i
        bpy.ops.object.select_all(action='DESELECT');obj.select_set(True);bpy.context.view_layer.objects.active=obj
        bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.separate(type='MATERIAL');bpy.ops.object.mode_set(mode='OBJECT')
    # Reuse materials within each assembly and join its primitives to bound draw calls.
    groups={}
    for obj in list(bpy.context.scene.objects):
        if obj.type!='MESH' or owner(obj)!='BODY':continue
        key=obj.data.materials[obj.data.polygons[0].material_index].get('apexPart','rollcage')
        obj['apexPart']=key;groups.setdefault(key,[]).append(obj)
    for key,objects in groups.items():
        bpy.ops.object.select_all(action='DESELECT')
        for obj in objects:obj.select_set(True)
        bpy.context.view_layer.objects.active=objects[0];bpy.ops.object.join()
        obj=bpy.context.object;obj.name=key;obj['apexPart']=key
        # Merge duplicate material slots after joining, preserving polygons' assignment.
        mats=[];mapping={};lookup={}
        for i,m in enumerate(obj.data.materials):
            original=m.get('apexSourceMaterial',m.name) if m else 'none'
            if original not in lookup:lookup[original]=len(mats);mats.append(m)
            mapping[i]=lookup[original]
        indices=[mapping[p.material_index] for p in obj.data.polygons]
        obj.data.materials.clear()
        for m in mats:obj.data.materials.append(m)
        for p,i in zip(obj.data.polygons,indices):p.material_index=i
    # Clamp oversized maps; all original UVs and colour artwork remain attached.
    for img in bpy.data.images:
        if img.size[0]>2048 or img.size[1]>2048:
            ratio=2048/max(img.size);img.scale(round(img.size[0]*ratio),round(img.size[1]*ratio))
    originals={o.name:o.data.copy() for o in bpy.context.scene.objects if o.type=='MESH'}
    original_triangles=sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in bpy.context.scene.objects if o.type=='MESH')
    base_ratio=min(1.0,180000/max(1,original_triangles))
    metrics=[]
    for lod,ratio in [('high',1.0),('mid',.38),('far',.10)]:
        ratio*=base_ratio
        for obj in bpy.context.scene.objects:
            if obj.type!='MESH':continue
            obj.data=originals[obj.name].copy()
            if ratio<1 and len(obj.data.polygons)>60:
                bpy.context.view_layer.objects.active=obj
                mod=obj.modifiers.new('Driving LOD','DECIMATE');mod.ratio=ratio;mod.use_collapse_triangulate=True
                bpy.ops.object.modifier_apply(modifier=mod.name)
        triangles=sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in bpy.context.scene.objects if o.type=='MESH')
        target=os.path.join(out,type_id+'-'+lod+'.glb')
        bpy.ops.export_scene.gltf(filepath=target,export_format='GLB',export_extras=True,export_yup=True,export_animations=False,export_cameras=False,export_lights=False,export_image_format='AUTO')
        metrics.append({'lod':lod,'triangles':triangles,'bytes':os.path.getsize(target)})
        if lod=='high':
            bpy.ops.file.pack_all()
            bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out,type_id+'.blend'))
    report[type_id]={'source':source,'wheelsBlender':wheels,'parts':list(groups),'levels':metrics}
    print('APEX_MODEL',type_id,json.dumps(metrics),flush=True)
with open(os.path.join(out,'build-report.json'),'w') as f:json.dump(report,f,indent=2)
