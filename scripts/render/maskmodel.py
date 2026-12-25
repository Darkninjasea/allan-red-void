from common import *
def build():
    M={}
    img=bpy.data.images.load('bump.png'); img.colorspace_settings.name='Non-Color'
    def metal(name,col,rough,wear):
        m,b=mat(name,col,1,rough); t=m.node_tree; N=t.nodes.new; L=t.links.new
        uv=N('ShaderNodeTexCoord'); im=N('ShaderNodeTexImage'); im.image=img; L(uv.outputs['UV'],im.inputs[0])
        nz=N('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=9; nz.inputs['Detail'].default_value=9; nz.inputs['Roughness'].default_value=.65; L(uv.outputs['Object'],nz.inputs['Vector'])
        # smudged, uneven polish
        r=N('ShaderNodeMapRange'); r.inputs[1].default_value=.35; r.inputs[2].default_value=.68; r.inputs[3].default_value=rough-.1; r.inputs[4].default_value=rough+.17; L(nz.outputs[0],r.inputs[0]); L(r.outputs[0],b.inputs['Roughness'])
        # dirt in the engraving, bare metal on the edges
        geo=N('ShaderNodeNewGeometry'); ed=N('ShaderNodeBevel'); ed.samples=4; ed.inputs[0].default_value=.012
        dp=N('ShaderNodeVectorMath'); dp.operation='DOT_PRODUCT'; L(ed.outputs[0],dp.inputs[0]); L(geo.outputs['True Normal'],dp.inputs[1])
        er=N('ShaderNodeMapRange'); er.inputs[1].default_value=.995; er.inputs[2].default_value=.86; L(dp.outputs['Value'],er.inputs[0])
        ml=N('ShaderNodeMath'); ml.operation='MULTIPLY'; L(er.outputs[0],ml.inputs[0]); L(nz.outputs[0],ml.inputs[1])
        mx=N('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=(*col,1); mx.inputs[7].default_value=(*wear,1); L(ml.outputs[0],mx.inputs[0])
        cr=N('ShaderNodeMapRange'); cr.inputs[1].default_value=.12; cr.inputs[2].default_value=.5; cr.inputs[3].default_value=.12; cr.inputs[4].default_value=1; L(im.outputs[0],cr.inputs[0])
        mu=N('ShaderNodeMix'); mu.data_type='RGBA'; mu.blend_type='MULTIPLY'; mu.inputs[0].default_value=1; L(mx.outputs[2],mu.inputs[6]); L(cr.outputs[0],mu.inputs[7]); L(mu.outputs[2],b.inputs['Base Color'])
        bp=N('ShaderNodeBump'); bp.inputs['Strength'].default_value=.55; bp.inputs['Distance'].default_value=.02; L(im.outputs[0],bp.inputs['Height'])
        n2=N('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=70; n2.inputs['Detail'].default_value=4; L(uv.outputs['Object'],n2.inputs['Vector'])
        b2=N('ShaderNodeBump'); b2.inputs['Strength'].default_value=.07; b2.inputs['Distance'].default_value=.01; L(n2.outputs[0],b2.inputs['Height']); L(ed.outputs[0],b2.inputs['Normal']); L(b2.outputs[0],bp.inputs['Normal']); L(bp.outputs[0],b.inputs['Normal'])
        return m
    M['bone']=metal('bone',(.62,.62,.64),.3,(.95,.95,.96)); M['iron']=metal('iron',(.035,.033,.036),.36,(.45,.44,.44))
    M['core'],_=mat('core',(.004,.003,.004),0,.8)
    e,b=mat('eye',(.16,.0,.004),0,.06); b.inputs['Emission Color'].default_value=(1,.0,.012,1); b.inputs['Emission Strength'].default_value=.75; b.inputs['Coat Weight'].default_value=1; M['eye']=e
    root=bpy.data.objects.new('mask',None); link(root)
    for i,o in enumerate(json.load(open('mask.json'))):
        v=o['v']; n=len(v)//3; me=bpy.data.meshes.new('m'); me.from_pydata([(v[3*k],-v[3*k+2],v[3*k+1]) for k in range(n)],[],[(k,k+1,k+2) for k in range(0,n,3)])
        if o['uv']:
            u=me.uv_layers.new(); u.data.foreach_set('uv',o['uv'])
        ob=link(bpy.data.objects.new(f'p{i}',me)); ob.parent=root
        key=o['key'].split('-')[-1]; me.materials.append(M[key])
        w=ob.modifiers.new('w','WELD'); w.merge_threshold=.0004
        me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.update()
        bpy.context.view_layer.objects.active=ob; bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True)
        bpy.ops.object.modifier_apply(modifier='w'); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(28))
    return root
