"""Small, reproducible visual adaptations of the credited Cayman and 787B meshes.
The paint is original game artwork, not a copied sponsor texture or exact race livery.
"""
import bpy,math
import numpy as np

def style_model(type_id,objects):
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
