"""Small, reproducible visual adaptations of the credited Cayman and 787B meshes.
The paint is original game artwork, not a copied sponsor texture or exact race livery.
"""
import bpy,math
import numpy as np

def finish(name,color,rough=.38,metal=.15):
    mat=bpy.data.materials.new(name);mat.use_nodes=True
    bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*color,1)
    bs.inputs['Roughness'].default_value=rough;bs.inputs['Metallic'].default_value=metal
    return mat

def style_458(objects):
    red=finish('458_GT2_Rosso_paint',(.57,.012,.018),.3)
    white=finish('458_GT2_white_paint',(.83,.84,.78),.33)
    carbon=finish('458_GT2_carbon',(.018,.023,.026),.64)
    glass=finish('458_GT2_window_glass',(.025,.075,.09),.16,.25)
    lamp=finish('458_GT2_light',(.75,.85,.9),.23,.4)
    n=2048
    py,px=np.mgrid[0:n,0:n].astype(np.float32);x=px/(n-1)*2.4-1.2;y=py/(n-1)*5.2-2.6
    pixels=np.ones((n,n,4),dtype=np.float32);pixels[:,:,:3]=[.78,.025,.035]
    pixels[np.abs(x)<.10,:3]=[.94,.94,.9]
    def polygon(points):
        inside=np.zeros((n,n),dtype=bool)
        for i,(ax,ay) in enumerate(points):
            bx,by=points[i-1]
            if abs(by-ay)<1e-8:continue
            inside^=((ay>y)!=(by>y))&(x<(bx-ax)*(y-ay)/(by-ay)+ax)
        return inside
    windows=polygon([(-.70,-.85),(.70,-.85),(.60,-.27),(-.60,-.27)])|polygon([(-.55,.74),(.55,.74),(.46,1.19),(-.46,1.19)])
    for side in [-1,1]:
        windows|=polygon([(side*a,b) for a,b in [(.78,-.38),(.62,-.20),(.60,.38),(.79,.49),(.85,-.18)]])
        lights=polygon([(side*a,b) for a,b in [(.61,-2.05),(.72,-2.0),(.85,-1.64),(.75,-1.65)]])
        pixels[lights,:3]=[.72,.79,.84]
    pixels[windows,:3]=[.045,.075,.09]
    texture=bpy.data.images.new('458_GT2_original_paint',width=n,height=n,alpha=True);texture.pixels.foreach_set(pixels.ravel());texture.pack()
    tex=red.node_tree.nodes.new('ShaderNodeTexImage');tex.image=texture
    red.node_tree.links.new(tex.outputs['Color'],red.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
    for obj in objects:
        names=[m.name.lower() for m in obj.data.materials if m]
        if 'material' in names:
            obj.data.materials.clear()
            for m in [red,white,carbon,glass,lamp]:obj.data.materials.append(m)
            # The source already has separate connected glass, stripe, lamp and
            # aero shells. Paint whole shells instead of cutting across triangles.
            parent=list(range(len(obj.data.vertices)))
            def find(v):
                while parent[v]!=v:parent[v]=parent[parent[v]];v=parent[v]
                return v
            for face in obj.data.polygons:
                root=find(face.vertices[0])
                for v in face.vertices[1:]:parent[find(v)]=root
            groups={}
            for face in obj.data.polygons:groups.setdefault(find(face.vertices[0]),[]).append(face)
            for faces in groups.values():
                ids={v for face in faces for v in face.vertices}
                lo=[min(obj.data.vertices[v].co[i] for v in ids) for i in range(3)]
                hi=[max(obj.data.vertices[v].co[i] for v in ids) for i in range(3)]
                slot=0
                if hi[2]<.29 or (lo[1]>1.85 and lo[2]>1.03):slot=2
                if len(faces)==206 and lo[2]>.82 and lo[1]>-.71 and hi[1]<.5:slot=3
                if len(faces)==63 and hi[1]<-1.6 and lo[2]>.53:slot=4
                if len(faces) in [7,8,12] and hi[1]<-1.1 and lo[2]>.4:slot=2
                for face in faces:face.material_index=slot
            uv=obj.data.uv_layers.active or obj.data.uv_layers.new(name='APEXPaint')
            for loop in obj.data.loops:
                co=obj.data.vertices[loop.vertex_index].co;uv.data[loop.index].uv=((co.x+1.2)/2.4,(co.y+2.6)/5.2)
        for mat in obj.data.materials:
            if not mat or not mat.use_nodes:continue
            bs=mat.node_tree.nodes.get('Principled BSDF')
            if mat.name=='wheel':bs.inputs['Base Color'].default_value=(.018,.021,.024,1);bs.inputs['Roughness'].default_value=.9
            if mat.name=='rims':bs.inputs['Base Color'].default_value=(.42,.45,.47,1);bs.inputs['Metallic'].default_value=.7;bs.inputs['Roughness'].default_value=.28

def style_evo(objects):
    for obj in objects:
        if any(t in obj.get('sourceLabel','') for t in ['Tyre','Wheel Front','Wheel Back']):continue
        for v in obj.data.vertices:
            x,y,z=v.co
            if y>1.55 and z>.85:v.co.x=x*1.14;v.co.y=1.55+(y-1.55)*1.42
            if y< -1.8 and z<.25:v.co.x=x*1.06;v.co.y=-1.8+(y+1.8)*1.3
        obj.data.update()
    carbon=finish('919_Evo_extended_aero',(.018,.024,.026),.47)
    def aero(name,position,size):
        bpy.ops.mesh.primitive_cube_add(size=1,location=position);o=bpy.context.object;o.name=name;o.scale=size
        bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);o.data.materials.append(carbon);o['sourceLabel']=name;objects.append(o)
    aero('Evo_front_splitter',(0,-2.31,.13),(2.05,.40,.045))
    for x in [-.68,-.34,0,.34,.68]:aero('Evo_diffuser_strake',(x,2.13,.14),(.018,.48,.18))

def style_model(type_id,objects):
    if type_id=='ferrari458gt2':style_458(objects);return
    if type_id=='porsche919evo':style_evo(objects);return
    if type_id not in ['gt4_cayman','mazda787b']:return
    # Generate a packed paint map in normalized car coordinates. A top projection
    # keeps the pattern continuous over the curved hood, roof and fenders.
    n=1024
    y,x=np.mgrid[0:n,0:n].astype(np.float32)
    x=x/(n-1)*2.6-1.3;y=y/(n-1)*5.6-2.8
    pixels=np.ones((n,n,4),dtype=np.float32)
    if type_id=='mazda787b':
        a=(x+y*.72)/1.05;b=(x-y*.72)/1.05
        green=(np.floor(a)+np.floor(b)).astype(int)%2==0
        pixels[:,:,:3]=[1,.43,.045];pixels[green,:3]=[.015,.42,.21]
        edge=(np.minimum(a%1,1-a%1)<.014)|(np.minimum(b%1,1-b%1)<.014)
        pixels[edge,:3]=[.93,.94,.89]
        # Original bitmap race number on the nose, projected with the same map.
        panel=(np.abs(x)<.27)&(y>-1.92)&(y<-1.43);pixels[panel,:3]=[.96,.96,.92]
        glyph=['11111','10000','10000','11110','00001','00001','11110']
        for left in [-.235,.025]:
            for row,line in enumerate(glyph):
                for col,bit in enumerate(line):
                    if bit=='1':pixels[(x>left+col*.042)&(x<left+(col+1)*.042)&(y< -1.47-row*.055)&(y> -1.47-(row+1)*.055),:3]=[.015,.02,.015]
        paint_materials={'Material.001'}
    else:
        pixels[:,:,:3]=[.93,.94,.94]
        pixels[np.abs(x)<.13,:3]=[.02,.035,.045]
        pixels[(np.abs(x)>.14)&(np.abs(x)<.19),:3]=[1,.29,.04]
        paint_materials={'pink_car_paint'}
    image=bpy.data.images.new(type_id+'_game_livery',width=n,height=n,alpha=True)
    image.pixels.foreach_set(pixels.ravel());image.pack()
    painted=set()
    for obj in objects:
        for mat in obj.data.materials:
            if not mat:continue
            original=mat.name
            if original in paint_materials:
                painted.add(obj.name)
                if not mat.get('apexStyled'):
                    mat.use_nodes=True;bs=mat.node_tree.nodes.get('Principled BSDF')
                    tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=image
                    mat.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
                    bs.inputs['Roughness'].default_value=.3;bs.inputs['Metallic'].default_value=.12
                    mat['apexStyled']=True
            if type_id=='mazda787b' and original=='Material.002':mat.name='787B_window_glass'
            if type_id=='mazda787b' and original=='Material.003':mat.name='787B_window_frame'
        if obj.name in painted:
            uv=obj.data.uv_layers.active or obj.data.uv_layers.new(name='Livery')
            for loop in obj.data.loops:
                p=obj.data.vertices[loop.vertex_index].co
                uv.data[loop.index].uv=((p.x+1.3)/2.6,(p.y+2.8)/5.6)
    # Keep linked paint materials recognizable to the runtime lighting setup.
    if not painted:raise RuntimeError('Reviewed paint material missing: '+type_id)
    for mat in list(bpy.data.materials):
        if mat.get('apexStyled'):mat.name=type_id+'_paint_livery'
