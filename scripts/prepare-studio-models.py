"""Blender 4.5: authored car meshes -> damage assemblies and three driving LODs.
Run: blender -b --factory-startup --python scripts/prepare-studio-models.py -- source-dir output-dir
The input assets keep their individual Creative Commons licences; see MODEL_CREDITS.md.
"""
import bpy, bmesh, sys, os, json, math
from mathutils import Vector
sys.path.insert(0,os.path.dirname(__file__))
import studio_finish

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
    studio_finish.surfaces(source)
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
        canopy={'gt3_lambo':(.81,.69,-1.4,1.4),'gt3_mclaren':(.79,.71,-1.35,1.35),'porsche962':(.62,.57,-1.12,1.50),'wec_ferrari':(.57,.62,-1.1,1.25),'wec_bmw':(.57,.62,-1.15,1.25),
                'wec_cadillac':(.57,.60,-1.12,1.3),'mercedesclr':(.66,.62,-1.25,1.25),
                'gt3_ferrari':(.85,.70,-1.45,1.45),'gt3_aston':(.84,.70,-1.30,1.23),
                'gt4_amg':(.80,.72,-1.35,1.27),'gt3_mustang':(.79,.81,-1.28,1.40),'toyotagtone':(.68,.70,-1.20,1.3),'peugeot9x8':(.54,.60,-1.15,1.55),
                'mclaren650':(.83,.75,-1.25,1.4),'mazda_rx7':(.84,.71,-1.2,1.5),
                'alfa33':(.64,.57,-.8,1.2),'dome_rl80':(.53,.60,-1.2,1.6),
                'toyota7':(.62,.58,-.88,1.05),'amg':(.62,.78,-.85,1.3),'lmdh':(.56,.70,-.75,1.3),'mazda787b':(.56,.70,-.90,1.4),'lambo_rsv':(.58,.85,-.90,1.4),'audi_r8_lmp':(.50,.72,-.50,1.1),'ferrari458gt2':(.88,.75,-.95,1.45)}.get(source)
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
        if source!='peugeot9x8' and z<ra+.15 and y>(.85 if source in ['lmdh','audi_r18','porsche919','porsche919evo','porschegt1'] else 1.03):return 'rearWing'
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
        studio_finish.refine(source,obj)
        studio_finish.wrap(source,obj.data,os.path.join(out,"..","studio-paint"))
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
    # Fit each wheel independently. Samples on the sidewall avoid using a
    # protruding spoke, or an inboard brake disc, as the outer tyre plane.
    def alloy(name,colour,metal):
        mat=bpy.data.materials.new(name);mat.use_nodes=True
        bsdf=mat.node_tree.nodes.get('Principled BSDF')
        bsdf.inputs['Base Color'].default_value=(*colour,1)
        bsdf.inputs['Metallic'].default_value=metal;bsdf.inputs['Roughness'].default_value=.32
        return mat
    hardwares=[alloy('Machined aluminium',(.35,.39,.43),.84),alloy('Recess',(.014,.018,.023),.6),
               alloy('Anodised left',(.52,.024,.012),.55),alloy('Anodised right',(.025,.12,.48),.55),
               alloy('Tyre chalk',(.77,.75,.64),.02)]
    for name,centre in wheels.items():
        hub=bpy.data.objects[name];sign=1 if centre[0]>0 else -1
        samples=[]
        for obj in bpy.context.scene.objects:
            if obj.type!='MESH' or owner(obj)!=name:continue
            for v in obj.data.vertices:
                x,y,z=obj.matrix_world@v.co-Vector(centre)
                samples.append((math.hypot(y,z),sign*x))
        radius=max(r for r,x in samples)
        wall=max(x for r,x in samples if r>.76*radius)
        lock=max([x for r,x in samples if r<.19*radius]+[wall-.047])
        vertices=[];faces=[];materials=[]
        def strip(profile,n,colour,start=0,arc=2*math.pi):
            j=len(vertices)
            for i in range(n+1):
                a=sign*(start+arc*i/n)
                for r,x in profile:
                    point=Vector(centre)+Vector((sign*x,r*math.cos(a),r*math.sin(a)))
                    vertices.append(hub.matrix_world.inverted()@point)
                if i:
                    for k in range(len(profile)-1):
                        u=j+(i-1)*len(profile)+k
                        faces.append((u,u+1,u+1+len(profile),u+len(profile)));materials.append(colour)
        strip([(.014,lock+.003),(.061,lock+.003),(.066,lock),(.066,lock-.024)],36,1)
        strip([(.020,lock+.005),(.054,lock+.005),(.058,lock+.003)],36,0)
        strip([(.022,lock+.004),(.022,lock+.015),(.027,lock+.019),(.045,lock+.019),(.051,lock+.014),(.051,lock+.004)],6,2 if sign>0 else 3)
        strip([(.001,lock+.006),(.021,lock+.006)],24,1)
        for angle in (.36,math.pi+.36):
            for i,w in enumerate([.19,.063,.033]):
                strip([(.835*radius,wall+.001),(.858*radius,wall+.001)],8,4,angle,w)
                angle+=w+.028
        mesh=bpy.data.meshes.new(name+'_hardware');mesh.from_pydata(vertices,[],faces)
        for mat in hardwares:mesh.materials.append(mat)
        for poly,index in zip(mesh.polygons,materials):poly.material_index=index
        detail=bpy.data.objects.new(name+'_hardware',mesh);detail.parent=hub
        detail['apexPart']='wheel'+name[-1]+name[-2];bpy.context.collection.objects.link(detail)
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
