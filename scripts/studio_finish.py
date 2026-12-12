"""Finishes for the real, indexed paint panels, glass and wheel surfaces."""
import bpy, re, os

# These are the only plain paint slots with a new wrap. Leave the artists'
# existing texture coordinates and artwork on the other materials alone.
WRAPS={'alfa33':{'Paint'},'toyota7':{'Material.003','Material.006'},
       'toyotagtone':{'Carroceria'},'audi_r8_lmp':{'R8_silver_paint'},
       'lmdh':{'paint_primary'},'ferrari458gt2':{'458_GT2_Rosso_paint'}}

def surfaces(source):
    for mat in bpy.data.materials:
        if not mat.use_nodes:continue
        bs=mat.node_tree.nodes.get('Principled BSDF')
        if not bs:continue
        name=mat.name.lower()
        def set_value(key,value):
            port=bs.inputs.get(key)
            if port is not None and not port.is_linked:port.default_value=value
        def pbr(rough,metal,colour=None,coat=None):
            set_value('Roughness',rough);set_value('Metallic',metal)
            if colour:set_value('Base Color',(*colour,1))
            if coat:
                set_value('Coat Weight',coat)
                set_value('Coat Roughness',.21)
        if 'blur' in name:continue
        if re.search('tyre|tire|ruedas|pneu',name):
            pbr(.79,0.,(.019,.021,.026))
        elif re.search('rim|alloy|^rins?$',name) and 'trim' not in name:
            classic=source in {'toyota7','alfa33','audi_r8_lmp'}
            pbr(.30,.76,(.26,.22,.15) if classic else (.13,.15,.175))
        elif re.search('brake.?dis[cok]|disco.de.frenos|ext_disc',name):
            pbr(.46,.64,(.15,.16,.17))
        elif re.search('carbon|diffuser|grill|splitter',name):
            pbr(.45,.18)
        elif re.search('windscreen|windshield|parabrisa|glass|window',name) and not re.search('lamp|light|display',name):
            pbr(.16,.12,None,.3)
        elif re.search('carpaint|paint|livery|carroceria|body$|bodywork|ext_skin',name) or mat.name in WRAPS.get(source,set()):
            pbr(.30,.17 if 'silver' not in name else .48,None,.38)
        if source=='audi_r8_lmp' and name=='material.005':pbr(.275,.77,(.28,.31,.34))
        if source=='toyotagtone' and name=='parabrisa':pbr(.13,.25,(.012,.026,.038),.45)
        if source=='alfa33' and name=='glass':pbr(.16,.20,(.024,.054,.064),.32)
        if source=='lmdh' and name=='paint_accent':pbr(.27,.34,(.005,.20,.32),.44)
        if source=='toyota7' and name in {'material.009','material.015'}:pbr(.3,.62,(.29,.31,.32))

def wrap(source,mesh,folder):
    names=WRAPS.get(source)
    if not names:return
    ids=set()
    for i,mat in enumerate(mesh.materials):
        if not mat or mat.name not in names:continue
        ids.add(i)
        nodes=mat.node_tree.nodes;bs=nodes.get('Principled BSDF')
        if not nodes.get('APEX wrap'):
            image=bpy.data.images.load(os.path.abspath(os.path.join(folder,source+'.png')),check_existing=True)
            image.pack()
            tex=nodes.new('ShaderNodeTexImage');tex.name='APEX wrap';tex.label='APEX • '+source
            tex.image=image;tex.location=(-390,280)
            mat.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
    if not ids:return
    uv=mesh.uv_layers.active or mesh.uv_layers.new(name='APEXPaint')
    for poly in mesh.polygons:
        if poly.material_index not in ids:continue
        c=poly.center
        # Split only at panel boundaries. The upper glazing keeps the roof projection.
        side=abs(c.x)>.66 and abs(poly.normal.x)>.60 and c.z<.80
        for index in poly.loop_indices:
            x,y,z=mesh.vertices[mesh.loops[index].vertex_index].co
            if side:
                u=1024+(1 if c.x>0 else -1)*(907-365*z)
                v=1024-365*y
            else:u,v=1024+365*x,1024+365*y
            uv.data[index].uv=(u/2048,1-v/2048)

def refine(source,obj):
    """Refine the supplied surfaces in body space, before splitting the damage zones."""
    mesh=obj.data
    if source=='gt3_mclaren':
        # Approximate the Evo's revised air dam and splitter on the 2020 shell.
        # Apply the same taper to adjoining pieces so their edges still meet.
        for v in mesh.vertices:
            x,y,z=v.co
            if y>=-1.76 or z>=.38:continue
            ramp=min(1.,(-1.76-y)/.54)
            lower=max(0.,min(1.,(.38-z)/.25))
            lip=max(0.,min(1.,(.16-z)/.052))
            v.co.y-=ramp*lower*(.021+.045*lip)
            v.co.x*=1.+ramp*lower*(.011+.021*lip)
            v.co.z+=.008*ramp*lip
        mesh.update()
    if source!='toyotagtone' or not obj.name.startswith(('Biplaza_','Carroceria_','Cola del Biplaza','Parabrisas_','Entrada de Aire','Rueda ')):return
    # Weld duplicated normal seams. Subdivide long facets while keeping sharp
    # aero edges and the shared borders of the separate windscreen untouched.
    import bmesh
    if mesh.has_custom_normals:
        bpy.context.view_layer.objects.active=obj
        bpy.ops.mesh.customdata_custom_splitnormals_clear()
    bm=bmesh.new();bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.00001)
    bm.normal_update()
    for e in bm.edges:e.smooth=e.is_manifold and e.calc_face_angle(3.14)<.64
    if len(bm.faces)<4000:
        bmesh.ops.subdivide_edges(bm,edges=list(bm.edges),cuts=1,use_grid_fill=True)
        free=[v for v in bm.verts if all(e.is_manifold and e.smooth for e in v.link_edges)]
        if free:bmesh.ops.smooth_vert(bm,verts=free,factor=.18,use_axis_x=True,use_axis_y=True,use_axis_z=True)
    for f in bm.faces:f.smooth=True
    bm.normal_update();bm.to_mesh(mesh);bm.free();mesh.update()
