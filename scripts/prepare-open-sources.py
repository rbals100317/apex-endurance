"""Normalize individually licensed GLB meshes and preserve their actual wheel geometry.
Blender 4.5: -- source-directory canonical-output-directory
The source hashes and individual licence identifiers are recorded in open-model-sources.json.
"""
import bpy,sys,os,json,math
import numpy as np
from mathutils import Matrix,Vector
args=sys.argv[sys.argv.index('--')+1:]
src,out=args[:2]
sys.path.insert(0,os.path.dirname(__file__))
from style_additional_models import style_model
os.makedirs(out,exist_ok=True)
entries=json.load(open(os.path.join(os.path.dirname(__file__),'open-model-sources.json')))
wheel_names=['WHEEL_LF','WHEEL_RF','WHEEL_LR','WHEEL_RR']
def bounds(objects):
    bpy.context.view_layer.update()
    lows=[];highs=[]
    for obj in objects:
        # Imported primitives and separated meshes can retain unused accessor vertices.
        # Only indexed face vertices contribute to the rendered wheel and its axis.
        used=np.unique(np.fromiter((v for p in obj.data.polygons for v in p.vertices),dtype=np.int32))
        if not len(used):continue
        coords=np.empty(len(obj.data.vertices)*3,dtype=np.float32)
        obj.data.vertices.foreach_get('co',coords);coords=coords.reshape((-1,3))[used]
        world=np.array(obj.matrix_world)
        coords=coords@world[:3,:3].T+world[:3,3]
        lows.append(coords.min(axis=0));highs.append(coords.max(axis=0))
    if not lows:raise RuntimeError('No indexed geometry for bounds')
    return Vector(np.min(lows,axis=0)),Vector(np.max(highs,axis=0))
def components(mesh):
    parent=list(range(len(mesh.vertices)))
    def find(a):
        while parent[a]!=a:parent[a]=parent[parent[a]];a=parent[a]
        return a
    welded={}
    for v in mesh.vertices:
        key=tuple(round(c,5) for c in v.co)
        if key in welded:parent[v.index]=find(welded[key])
        else:welded[key]=v.index
    for p in mesh.polygons:
        a=find(p.vertices[0])
        for v in p.vertices[1:]:
            b=find(v)
            if a!=b:parent[b]=a
    comp={}
    for p in mesh.polygons:comp.setdefault(find(p.vertices[0]),[]).append(p.index)
    result=[]
    for ids in comp.values():
        verts={v for i in ids for v in mesh.polygons[i].vertices}
        lo=Vector([min(mesh.vertices[v].co[i] for v in verts) for i in range(3)])
        hi=Vector([max(mesh.vertices[v].co[i] for v in verts) for i in range(3)])
        result.append((ids,lo,hi))
    return result
def split_by_labels(obj,labels):
    if len(set(labels))==1:
        obj['assembly']=labels[0];return [obj]
    mesh=obj.data;old=list(mesh.materials);slots={};indices=[]
    for p,label in zip(mesh.polygons,labels):
        m=old[p.material_index] if p.material_index<len(old) else None
        key=(label,m.name if m else 'empty')
        if key not in slots:
            copy=m.copy() if m else bpy.data.materials.new('empty')
            copy['openAssembly']=label;copy.name=label+'__'+key[1]
            slots[key]=(len(slots),copy)
        indices.append(slots[key][0])
    mesh.materials.clear()
    for i,m in slots.values():mesh.materials.append(m)
    for p,i in zip(mesh.polygons,indices):p.material_index=i
    bpy.ops.object.select_all(action='DESELECT');obj.select_set(True);bpy.context.view_layer.objects.active=obj
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.separate(type='MATERIAL');bpy.ops.object.mode_set(mode='OBJECT')
    result=list(bpy.context.selected_objects)
    for o in result:
        used={o.data.materials[p.material_index]['openAssembly'] for p in o.data.polygons}
        if len(used)!=1:raise RuntimeError('Mixed wheel assembly after material separation')
        o['assembly']=next(iter(used))
    return result

for entry in entries:
    type_id=entry['type']
    if len(args)>2 and type_id not in args[2:]:continue
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
    # Imports otherwise rename materials against orphaned prior-car datablocks.
    # That silently defeats the reviewed source material / glazing identities.
    bpy.data.orphans_purge(do_recursive=True)
    bpy.ops.import_scene.gltf(filepath=os.path.join(src,type_id+('-decoded.glb' if entry.get('meshopt') or entry.get('draco') else '.glb')))
    bpy.context.view_layer.update()
    meshes=[]
    for obj in list(bpy.context.scene.objects):
        if obj.type!='MESH':continue
        chain=[];p=obj
        while p:chain.append(p.name);p=p.parent
        label=' '.join(chain)
        # Source-specific display rigs, duplicate blur proxies and seats.
        mats={m.name for m in obj.data.materials if m}
        if type_id in ('gt3_lambo','gt3_mclaren') and ('Rim_Blurred' in label or
                any(m.split('.')[0] in ('SEAT_ALCANTARA','Seat','seat_back','EXT_RIM_BLUR') for m in mats)):
            bpy.data.objects.remove(obj,do_unlink=True);continue
        if ((type_id in ('wec_ferrari','wec_bmw') and
             ('RIM_BLUR' in label or mats.intersection({'seats','seats_carbon'}) or
              (type_id=='wec_bmw' and 'RIM_RR1_002' in label))) or
            (type_id=='gt3_aston' and ('_Seat_85' in label or obj.name=='Icosphere')) or
            (type_id=='gt4_amg' and ('INT_SEAT_ALCANTARA' in mats or 'NUMBERPLATE' in label))):
            bpy.data.objects.remove(obj,do_unlink=True);continue
        if type_id=='gt3_ferrari':
            # Remove the actual seat and harness from the combined source primitive.
            import bmesh
            mesh=obj.data;bm=bmesh.new();bm.from_mesh(mesh)
            slots={i for i,m in enumerate(mesh.materials) if m and 'SEAT' in m.name}
            bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.material_index in slots],context='FACES')
            bm.to_mesh(mesh);bm.free();mesh.update()
        if ((type_id=='gt3_mustang' and 'Cockpit-Seat' in chain) or
            (type_id=='alfa33' and 'Seats' in chain) or
            (type_id=='toyota7' and any(k in chain for k in ['Cube.004','Cube.005'])) or
            (type_id=='dome_rl80' and ('Plane001' in chain or 'seat_zbrush' in label))):
            bpy.data.objects.remove(obj,do_unlink=True);continue
        # Reviewed seat meshes in the two additional sources; no driver/seat props.
        if type_id=='audi_r8_lmp' and 'Cube.008' in chain:
            bpy.data.objects.remove(obj,do_unlink=True);continue
        if (type_id=='gt4_cayman' and any(n in chain for n in ['Box011','Box012'])) or (type_id=='mazda787b' and obj.name=='Object_62'):
            bpy.data.objects.remove(obj,do_unlink=True);continue
        # The 919 source contains its presentation cyclorama, not a car component.
        if type_id in ['porsche919','porsche919evo'] and obj.parent and obj.parent.name=='Plane_118':
            bpy.data.objects.remove(obj,do_unlink=True);continue
        if any(w in label.lower().split() for w in ['driver','helmet','seat']):
            bpy.data.objects.remove(obj,do_unlink=True);continue
        obj['sourceLabel']=label
        mw=obj.matrix_world.copy();obj.parent=None;obj.matrix_world=Matrix.Identity(4)
        obj.data=obj.data.copy();obj.data.transform(mw)
        if mw.determinant()<0:
            obj.data.flip_normals();print('OPEN_REVERSED_WINDING',type_id,obj.name,flush=True)
        obj.data.update()
        meshes.append(obj)
    for obj in list(bpy.context.scene.objects):
        if obj.type!='MESH':bpy.data.objects.remove(obj,do_unlink=True)
    if entry.get('rotationZ'):
        transform=Matrix.Rotation(math.radians(entry['rotationZ']),4,'Z')
        for obj in meshes:obj.data.transform(transform)
    if type_id=='toyotagtone':
        # The second mirror is displaced. Reflect the complete first assembly
        # across the body centre before computing the vehicle bounding box.
        for obj in meshes:
            if 'Retrovisor 2' not in obj['sourceLabel']:continue
            match=next(o for o in meshes if o.name==obj.name.replace('Retrovisor 2','Retrovisor 1'))
            obj.data=match.data.copy()
            centre=sum(v.x for v in bounds([next(o for o in meshes if o.name=='Carroceria_0')]))/2
            obj.data.transform(Matrix.Translation((2*centre,0,0))@Matrix.Diagonal((-1,1,1,1)))
            obj.data.flip_normals()
    lo,hi=bounds(meshes)
    if entry.get('targetLength'):
        transform=Matrix.Scale(entry['targetLength']/(hi.y-lo.y),4)
        for obj in meshes:obj.data.transform(transform)
        lo,hi=bounds(meshes)
    # Canonical source orientation: front -Y, up +Z, metres.
    offset=Vector((-(lo.x+hi.x)/2,-(lo.y+hi.y)/2,-lo.z))
    for obj in meshes:
        obj.data.transform(Matrix.Translation(offset));obj.data.update()
    if type_id=='toyotagtone':
        # Scale the original stylised profile to match the TS020 silhouette.
        for obj in meshes:
            # Keep the wheels circular around their own axles.
            wheel=obj.name.startswith(('Rueda ','Rin ','Disco de Frenos ','Freno '))
            axle=-1.439 if obj.data.vertices[0].co.y<0 else 1.362
            transform=Matrix.Diagonal((.94,.785 if wheel else 1,.785,1))
            if wheel:transform=Matrix.Translation((0,axle*(1-.785),0))@transform
            obj.data.transform(transform)
            for face in obj.data.polygons:face.use_smooth=True
            obj.data.set_sharp_from_angle(angle=math.radians(34))
    if type_id=='peugeot9x8':
        # 9X8no Sponsor is a shell. Reuse the four complete CC BY R18
        # assemblies. Match each wheel to the measured arch, retain its UVs.
        for obj in meshes:obj.data.transform(Matrix.Translation((0,0,.055)))
        bpy.ops.import_scene.gltf(filepath=os.path.join(out,'audi_r18-decoded.glb'))
        bpy.context.view_layer.update()
        imported=[o for o in bpy.context.scene.objects if o not in meshes]
        for obj in imported:
            if obj.type!='MESH':continue
            node=obj.parent
            while node and node.name not in wheel_names:node=node.parent
            if not node:continue
            original=node.matrix_world.translation
            x=.822 if node.name[6]=='L' else -.822
            y=-1.455 if node.name[-1]=='F' else 1.585
            m=Matrix.Translation((x,y,.34))@Matrix.Translation(-original)@obj.matrix_world
            obj.data=obj.data.copy();obj.data.transform(m);obj.parent=None
            obj.matrix_world=Matrix.Identity(4);obj['wheelGroup']=node.name
            obj['sourceLabel']='Godheim R18 wheel';meshes.append(obj)
        for obj in imported:
            if obj not in meshes:bpy.data.objects.remove(obj,do_unlink=True)
    if type_id=='gt3_mustang':
        # The source encodes additional channels in the paint texture's alpha.
        # Only actual glass should be translucent.
        for mat in bpy.data.materials:
            if not mat.use_nodes or mat.name=='Glass':continue
            for node in mat.node_tree.nodes:
                if node.type!='BSDF_PRINCIPLED':continue
                alpha=node.inputs['Alpha']
                for link in list(alpha.links):mat.node_tree.links.remove(link)
                alpha.default_value=1
    style_model(type_id,meshes)
    if type_id in ['audi_r8_lmp','lambo_rsv','ferrari458gt2']:
        for mat in bpy.data.materials:
            if not mat.use_nodes:continue
            for node in mat.node_tree.nodes:
                if node.type!='BSDF_PRINCIPLED':continue
                node.inputs['Roughness'].default_value=max(.32,node.inputs['Roughness'].default_value)
                node.inputs['Metallic'].default_value=min(.45,node.inputs['Metallic'].default_value)
                if type_id=='audi_r8_lmp' and mat.name=='Material.001':
                    node.inputs['Base Color'].default_value=(.52,.57,.60,1)
                    node.inputs['Metallic'].default_value=.62
                    mat.name='R8_silver_paint'

    # Reduce the 4-million-triangle 919 before assembly splitting. Small trim stays intact.
    if type_id in ['porsche919','porsche919evo','mclaren650','toyota7']:
        total=sum(len(o.data.polygons) for o in meshes)
        ratio=min(1,190000/total)
        for obj in meshes:
            if len(obj.data.polygons)>500:
                bpy.context.view_layer.objects.active=obj
                mod=obj.modifiers.new('Source surface reduction','DECIMATE');mod.ratio=ratio;mod.use_collapse_triangulate=True
                bpy.ops.object.modifier_apply(modifier=mod.name)
    rig=bpy.data.objects.new('CAR',None);bpy.context.collection.objects.link(rig)
    all_parts=[]
    known={'FL':'WHEEL_LF','FR':'WHEEL_RF','RL':'WHEEL_LR','RR':'WHEEL_RR',
      'Wheel_AV_G':'WHEEL_LF','Wheel_AV_D':'WHEEL_RF','Wheel_AR_G':'WHEEL_LR','Wheel_AR_D':'WHEEL_RR'}
    gt1_candidates=[]
    cached={}
    if type_id in ['porschegt1','gt4_cayman','mazda787b','audi_r8_lmp','lambo_rsv','ferrari458gt2']:
        for obj in meshes:
            comps=components(obj.data);cached[obj.name]=comps
            for ids,a,b in comps:
                d=b-a;c=(a+b)/2
                if .02<d.x<.55 and .50<d.y<.88 and .50<d.z<.88 and abs(c.x)>.6 and c.z<.55:
                    gt1_candidates.append((len(ids),c,d))
        print('GT1_WHEEL_CANDIDATES',json.dumps([(n,list(c),list(d)) for n,c,d in gt1_candidates]),flush=True)
        piv={}
        for n,c,d in sorted(gt1_candidates,reverse=True,key=lambda v:v[0]):
            key='WHEEL_'+('L' if c.x>0 else 'R')+('F' if c.y<0 else 'R')
            if key not in piv:piv[key]=c
        if len(piv)!=4:
            print('GT1_COMPONENTS',json.dumps([{'mesh':obj.name,'faces':len(ids),'center':list((a+b)/2),'size':list(b-a)} for obj in meshes for ids,a,b in cached[obj.name] if len(ids)>40]),flush=True)
            raise RuntimeError('GT1 wheel components require review: '+str(piv))
    for obj in meshes:
        label=obj['sourceLabel'];bucket='BODY'
        words=label.split()
        for word,key in known.items():
            if word in words:bucket=key;break
        if type_id=='porsche962':
            for wheel in wheel_names:
                if wheel in words:bucket=wheel
        if type_id=='gt3_mustang':
            for group,corner in [('Wheel-LF','LF'),('Wheel-RF','RF'),('Wheel-L','LR'),('Wheel-R','RR')]:
                if group in words:bucket='WHEEL_'+corner
        if type_id=='mclaren650':
            for kind,corner in [('Ft.L','LF'),('Ft.R','RF'),('Bk.L','LR'),('Bk.R','RR')]:
                if 'Wheel_'+kind in label:bucket='WHEEL_'+corner
        if type_id=='alfa33':
            for corner in ('FL','FR','RL','RR'):
                if 'Tire_'+corner in label or 'Wheels_'+corner in label:bucket='WHEEL_'+corner[::-1]
        if type_id=='toyotagtone' and obj.name.startswith(('Rueda ','Rin ','Disco de Frenos ','Freno ')):
            a,b=bounds([obj]);center=(a+b)/2
            bucket='WHEEL_'+('L' if center.x>0 else 'R')+('F' if center.y<0 else 'R')
        labels=[obj.get('wheelGroup',bucket)]*len(obj.data.polygons)
        # Some exports merge the four tyres into one primitive, others duplicate
        # their rig names. Use the indexed material and the actual axle quadrant.
        if type_id in ('wec_ferrari','wec_cadillac','wec_bmw','gt3_aston','gt3_ferrari','gt4_amg','mercedesclr','gt3_lambo','gt3_mclaren'):
            rotating={'EXT_RIM','EXT_Tyres','RIMS','brake_disk','EXT_Tyre','MI_Tyre_Flex_Dry_L','EXT_Disc','Tyre'}
            slots={i for i,m in enumerate(obj.data.materials) if m and
                   (m.name.split('.')[0] in rotating or m.name.endswith(('_Tyre_Inst','_Rim_Inst','_Brake_Disc_Inst')))}
            whole=type_id=='mercedesclr' and obj.name.startswith('WHEEL_')
            if slots or whole:
                for face in obj.data.polygons:
                    if not whole and face.material_index not in slots:continue
                    c=face.center
                    labels[face.index]='WHEEL_'+('L' if c.x>0 else 'R')+('F' if c.y<0 else 'R')
        if ((type_id=='mazda_rx7' and label.startswith(('aaWheels_','aaTyres_'))) or
            (type_id=='toyota7' and label.startswith(('0Front Wheels','0Back Wheels'))) or
            (type_id=='dome_rl80' and 'dome_RUEDAS' in label)):
            for face in obj.data.polygons:
                # These two models include non-rotating shafts in the wheel mesh.
                if any(abs(obj.data.vertices[i].co.x)<.455 for i in face.vertices):continue
                c=face.center
                labels[face.index]='WHEEL_'+('L' if c.x>0 else 'R')+('F' if c.y<0 else 'R')
        if type_id in ['porsche919','porsche919evo'] and any(w in label for w in ['Tyre','Wheel Front','Wheel Back']):
            for p in obj.data.polygons:
                c=sum((obj.data.vertices[i].co for i in p.vertices),Vector())/len(p.vertices)
                labels[p.index]='WHEEL_'+('L' if c.x>0 else 'R')+('F' if c.y<0 else 'R')
        if type_id in ['porschegt1','gt4_cayman','mazda787b','audi_r8_lmp','lambo_rsv','ferrari458gt2']:
            for ids,a,b in cached[obj.name]:
                c=(a+b)/2;d=b-a
                key=min(piv,key=lambda k:(piv[k]-c).length)
                q=piv[key]
                # Select complete connected tire/rim islands, never cut wheel arches.
                if d.x<.54 and d.y<.88 and d.z<.88 and abs(c.x-q.x)<.27 and abs(c.y-q.y)<.20 and abs(c.z-q.z)<.20:
                    for i in ids:labels[i]=key
        all_parts.extend(split_by_labels(obj,labels))
    wheels={}
    for name in wheel_names:
        objects=[o for o in all_parts if o['assembly']==name]
        if not objects:raise RuntimeError('Missing actual wheel mesh: '+type_id+' '+name)
        a,b=bounds(objects);pivot=(a+b)/2
        print('OPEN_WHEEL',json.dumps({'type':type_id,'wheel':name,'center':list(pivot),'size':list(b-a),'objects':[o.name for o in objects]}),flush=True)
        if abs(pivot.x)<.6 or (b-a).x>.7:
            print('WHEEL_DIAGNOSTIC',json.dumps([{'object':o.name,'bounds':[list(v) for v in bounds([o])],'matrix':[list(v) for v in o.matrix_world],'materials':[(m.name,m.get('openAssembly')) for m in o.data.materials]} for o in objects]),flush=True)
            raise RuntimeError('Wheel assembly spans both sides: '+type_id+' '+name)
        group=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(group);group.parent=rig;group.location=pivot
        for obj in objects:obj.parent=group;obj.matrix_parent_inverse=Matrix.Translation(-pivot)
        wheels[name]=list(pivot)
    for obj in all_parts:
        if obj['assembly']=='BODY':obj.parent=rig
    for img in bpy.data.images:
        if max(img.size)>2048:
            r=2048/max(img.size);img.scale(max(1,round(img.size[0]*r)),max(1,round(img.size[1]*r)))
    bpy.context.view_layer.update()
    lo,hi=bounds(all_parts)
    print('OPEN_CANONICAL',json.dumps({'type':type_id,'size':list(hi-lo),'wheels':wheels,'meshes':len(all_parts)}),flush=True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(out,type_id+'-decoded.glb'),export_format='GLB',export_extras=True,export_yup=True,export_animations=False,export_cameras=False,export_lights=False)
