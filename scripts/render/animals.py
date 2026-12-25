from common import *; import time,sys
def ell(loc,sc,rot=(0,0,0),seg=48):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,location=loc,rotation=rot); o=bpy.context.object; o.scale=sc; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); return o
def join(obs,vox=.045,smooth=14):
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in obs]; bpy.context.view_layer.objects.active=obs[0]; bpy.ops.object.join(); o=bpy.context.object
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=vox; bpy.ops.object.modifier_apply(modifier='r')
    m=o.modifiers.new('s','SMOOTH'); m.factor=.6; m.iterations=smooth; bpy.ops.object.modifier_apply(modifier='s'); bpy.ops.object.shade_smooth(); return o
def furmat(base,dark,light,mask=None):
    """hair colour from root position. mask(x,y,z)->0..1 lighter area is baked as a colour attribute."""
    m=bpy.data.materials.new('fur'); m.use_nodes=True; t=m.node_tree; [t.nodes.remove(n) for n in list(t.nodes)]
    N=t.nodes.new; L=t.links.new; out=N('ShaderNodeOutputMaterial'); h=N('ShaderNodeBsdfPrincipled'); h.inputs['Roughness'].default_value=.85; h.inputs['Specular IOR Level'].default_value=.12; h.inputs['Sheen Weight'].default_value=.25; h.inputs['Transmission Weight'].default_value=0
    at=N('ShaderNodeAttribute'); at.attribute_name='Col'; hi=N('ShaderNodeHairInfo'); mix=N('ShaderNodeMix'); mix.data_type='RGBA'; mix.blend_type='MULTIPLY'
    r=N('ShaderNodeMapRange'); r.inputs[3].default_value=.6; r.inputs[4].default_value=1.12; L(hi.outputs['Random'],r.inputs[0]); mix.inputs[0].default_value=1; L(at.outputs[0],mix.inputs[6]); L(r.outputs[0],mix.inputs[7]); L(mix.outputs[2],h.inputs['Base Color']); L(h.outputs[0],out.inputs[0]); return m
def paint(o,fn):
    c=o.data.color_attributes.new('Col','BYTE_COLOR','CORNER'); vs=[(*fn(o.matrix_world@v.co),1) for v in o.data.vertices]
    for i,l in enumerate(o.data.loops): c.data[i].color=vs[l.vertex_index]
    o.data.color_attributes.active_color=c; o.data.color_attributes.render_color_index=0
def fur(o,length,count,m,fnlen=None,children=26,clump=.25):
    o.data.materials.clear(); o.data.materials.append(m)
    vg=o.vertex_groups.new(name='len'); vd=o.vertex_groups.new(name='den')
    for v in o.data.vertices:
        w=1 if fnlen is None else fnlen(o.matrix_world@v.co); vg.add([v.index],max(0,min(1,w)),'REPLACE'); vd.add([v.index],0 if w<=0.01 else 1,'REPLACE')
    md=o.modifiers.new('fur','PARTICLE_SYSTEM'); ps=o.particle_systems[0]; p=ps.settings; p.type='HAIR'; p.count=count; p.hair_length=length; p.hair_step=4; p.render_step=3
    p.tangent_factor=.0; p.normal_factor=.045; p.object_align_factor=(0,.012,-.013); p.factor_random=.008; p.brownian_factor=.012
    p.child_type='INTERPOLATED'; p.rendered_child_count=children; p.clump_factor=clump; p.roughness_1=.006; p.roughness_2=.012; p.roughness_endpoint=.01
    p.root_radius=.8; p.tip_radius=.05; p.radius_scale=.0042
    ps.vertex_group_length='len'; ps.vertex_group_density='den'
def eye(loc,r,iris,aim=(0,-1,.02)):
    m,b=mat('eye',iris,0,.03); b.inputs['Coat Weight'].default_value=1; b.inputs['Coat Roughness'].default_value=.0
    t=m.node_tree; N=t.nodes.new; L=t.links.new; tc=N('ShaderNodeTexCoord'); g=N('ShaderNodeVectorMath'); g.operation='LENGTH'
    sx=N('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'],sx.inputs[0]); cb=N('ShaderNodeCombineXYZ'); L(sx.outputs[0],cb.inputs[0]); L(sx.outputs[2],cb.inputs[2]); L(cb.outputs[0],g.inputs[0])
    return m,b,t,g
def dog(furc,earc,mz,patch=None,long=1):
    head=[ell((0,0,0),(.86,.86,.84)),ell((0,-.12,.34),(.7,.68,.5)),ell((0,-.78,-.26),(.42,.5,.33)),ell((-.3,-.45,-.3),(.42,.42,.36)),ell((.3,-.45,-.3),(.42,.42,.36)),ell((0,-.62,-.5),(.3,.4,.2)),ell((0,.25,-1.05),(.78,.72,.9)),ell((0,.2,-1.9),(1.12,.9,1.0))]
    b=join(head)
    def col(p):
        x,y,z=p; k=max(0,min(1,((-.62-y)/.22+.5)))*(1 if z<.12 else max(0,1-(z-.12)/.16)); blaze=max(0,1-abs(x)/.13)*max(0,min(1,(-.35-y)/.2)) ; k=max(k,blaze if mz[1] else 0)
        chest=max(0,min(1,(-z-1.15)/.3))*max(0,1-abs(x)/.5)*(1 if y<0 else 0); k=max(k,chest if mz[1] else 0)
        base=furc
        if patch and x>.05 and z>-.28 and y>-.72: base=patch
        return tuple(a*(1-k)+c*k for a,c in zip(base,mz[0]))
    paint(b,col)
    def ln(p):
        x,y,z=p
        if y<-1.13 and z>-.3: return 0
        if any((x-s*.33)**2+(y+.74)**2+(z-.14)**2<.0225 for s in(1,-1)): return 0
        if y<-.6: return .2
        if z<-.75: return 1
        return .38
    fur(b,.26*long,5200,furmat(0,0,0),ln)
    for s in(1,-1):
        e=ell((s*.86,.02,-.05),(.17,.36,.66),(0,s*-.16,s*.25)); e2=ell((s*.68,.0,.42),(.3,.3,.2),(0,s*.5,0)); q=join([e,e2],.04,8); paint(q,lambda p:earc); fur(q,.2*long,1500,furmat(0,0,0),None)
    finish_face(b,.3,-.775,.13,.108,(.055,.022,.008),(0,-1.24,-.13),.145,round_=True)
    mouth([(0,-1.27,-.22),(0,-1.3,-.36)]); mouth([(-.27,-1.1,-.42),(-.15,-1.24,-.5),(0,-1.3,-.36),(.15,-1.24,-.5),(.27,-1.1,-.42)],.02)
def finish_face(b,ex,ey,ez,er,iris,nose,nr,round_=True,slit=False,noseCol=(.012,.01,.01)):
    for s in(1,-1):
        o=ell((s*ex,ey+.03,ez),(er,er,er),seg=48); m,bs=mat('eyeball',(.004,.003,.003),0,.02); bs.inputs['Coat Weight'].default_value=1; t=m.node_tree; N=t.nodes.new; L=t.links.new
        g=N('ShaderNodeNewGeometry'); tr=N('ShaderNodeTexCoord'); sp=N('ShaderNodeSeparateXYZ'); L(tr.outputs['Object'],sp.inputs[0])
        cx=N('ShaderNodeMath'); cx.operation='MULTIPLY'; cx.inputs[1].default_value=(1.5 if slit else 1); L(sp.outputs[0],cx.inputs[0])
        cb=N('ShaderNodeCombineXYZ'); L(cx.outputs[0],cb.inputs[0]); L(sp.outputs[2],cb.inputs[2]); le=N('ShaderNodeVectorMath'); le.operation='LENGTH'; L(cb.outputs[0],le.inputs[0])
        pu=N('ShaderNodeMapRange'); pu.inputs[1].default_value=er*(.62 if slit else .5); pu.inputs[2].default_value=er*(.7 if slit else .62); L(le.outputs['Value'],pu.inputs[0])
        cb2=N('ShaderNodeCombineXYZ'); L(sp.outputs[0],cb2.inputs[0]); L(sp.outputs[2],cb2.inputs[2]); l2=N('ShaderNodeVectorMath'); l2.operation='LENGTH'; L(cb2.outputs[0],l2.inputs[0]); ri=N('ShaderNodeMapRange'); ri.inputs[1].default_value=er*.98; ri.inputs[2].default_value=er*.84; L(l2.outputs['Value'],ri.inputs[0])
        mu=N('ShaderNodeMath'); mu.operation='MULTIPLY'; L(pu.outputs[0],mu.inputs[0]); L(ri.outputs[0],mu.inputs[1]); mx=N('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=(.002,.0015,.0015,1); mx.inputs[7].default_value=(*iris,1); L(mu.outputs[0],mx.inputs[0]); L(mx.outputs[2],bs.inputs['Base Color'])
        o.data.materials.append(m); bpy.ops.object.shade_smooth()
    n=ell(nose,(nr*1.15,nr*.7,nr*.8)); m,_=mat('nose',noseCol,0,.28,Coat_Weight=.5,Coat_Roughness=.15); n.data.materials.append(m); bpy.ops.object.shade_smooth()
def mouth(pts,w=.018,c=(.02,.01,.01)):
    m,_=mat('mouth',c,0,.6); cu=bpy.data.curves.new('mo','CURVE'); cu.dimensions='3D'; cu.bevel_depth=w; sp=cu.splines.new('NURBS'); sp.points.add(len(pts)-1); sp.use_endpoint_u=True; sp.order_u=3
    for q,p in zip(sp.points,pts): q.co=(*p,1)
    cu.materials.append(m); link(bpy.data.objects.new('mo',cu))
def cat(furc,mark,iris,white=None,noseCol=(.45,.16,.13)):
    parts=[ell((0,0,0),(.88,.78,.76)),ell((-.42,-.2,-.16),(.46,.5,.44)),ell((.42,-.2,-.16),(.46,.5,.44)),ell((-.15,-.68,-.25),(.2,.2,.16)),ell((.15,-.68,-.25),(.2,.2,.16)),ell((0,-.6,-.05),(.16,.24,.24)),ell((0,-.58,-.42),(.2,.2,.13)),ell((0,.25,-1.0),(.68,.62,.8)),ell((0,.25,-1.9),(1.0,.8,1.0))]
    ears=[]
    for s in(1,-1):
        bpy.ops.mesh.primitive_cone_add(vertices=40,radius1=.36,radius2=.03,depth=.74,location=(s*.52,.05,.82),rotation=(.12,s*.3,0)); o=bpy.context.object; o.scale=(1,.42,1); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); ears.append(o)
    b=join(parts+ears,.035,8)
    def col(p):
        x,y,z=p; st=max(0,math.sin(z*17+abs(x)*9+math.sin(x*6)*1.2))**3 if mark else 0
        if mark and z>.1 and abs(x)<.4: st=max(0,math.sin(abs(x)*24+.6))**3
        c=[a*(1-st*.85)+m*st*.85 for a,m in zip(furc,mark or furc)]
        k=max(0,min(1,(-.62-y)/.16+.4))*(1 if z<-.12 else 0); ch=max(0,min(1,(-z-.75)/.25))*max(0,1-abs(x)/.55)*(1 if y<0 else 0)
        if white: k=max(k,ch); c=[a*(1-k)+w*k for a,w in zip(c,white)]
        if z>.62 and y<-.02 and abs(abs(x)-.52)<.17: c=[.62,.36,.3]
        return tuple(c)
    paint(b,col)
    def ln(p):
        x,y,z=p
        if any((x-s*.33)**2+(y+.68)**2+(z-.1)**2<.03 for s in(1,-1)): return 0
        if (x**2+(y+.86)**2+(z+.13)**2)<.006: return 0
        if z>.6 and y<-.02 and abs(abs(x)-.52)<.17: return .22
        if y<-.55: return .18
        if z<-.6: return 1
        return .36
    fur(b,.24,7000,furmat(0,0,0),ln)
    finish_face(b,.31,-.665,.09,.125,iris,(0,-.87,-.13),.07,slit=True,noseCol=noseCol)
    mouth([(0,-.92,-.19),(0,-.93,-.27)],.011); mouth([(-.17,-.86,-.33),(-.08,-.92,-.35),(0,-.93,-.27),(.08,-.92,-.35),(.17,-.86,-.33)],.012)
    # whiskers
    m,_=mat('wh',(.9,.9,.9),0,.3)
    for s in(1,-1):
        for k in range(5):
            cu=bpy.data.curves.new('w','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.0035; sp=cu.splines.new('BEZIER'); sp.bezier_points.add(1); a,bp=sp.bezier_points; z=-.2-k*.035
            a.co=(s*.2,-.84,z); a.handle_right=(s*.5,-1.0,z+.06-k*.02); a.handle_left=a.co; bp.co=(s*1.02,-.85,z+.16-k*.1); bp.handle_left=(s*.8,-.98,z+.1-k*.05); bp.handle_right=bp.co; cu.materials.append(m); link(bpy.data.objects.new('w',cu))
def studio(bg):
    f,_=mat('bg',lin(bg),0,.8); bpy.ops.mesh.primitive_plane_add(size=40,location=(0,3.4,0),rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(f)
    world((.95,.97,1),.45); area((-3.4,-4.6,3.4),(0,0,-.2),2.6,420,(1,.96,.9)); area((4,-2.4,.6),(0,0,-.2),2.4,130,(.88,.94,1)); area((1.6,2.6,3.4),(0,0,0),1.6,330)
    camera((0,-9.6,.12),(0,0,-.22),82)
if __name__=='__main__':
    D=lambda *a,**k:('dog',a,k); C=lambda *a,**k:('cat',a,k); W=(.86,.8,.72)
    P={'mocha':('#e2c7a8',D((.36,.15,.05),(.15,.05,.018),((.86,.76,.62),True))),
       'ulap':('#b9cdd6',C((.32,.31,.3),(.06,.055,.05),(.42,.5,.08),(.8,.78,.75))),
       'bantay':('#c9d3b0',D((.82,.74,.6),(.03,.022,.018),((.88,.83,.74),True),patch=(.04,.028,.022))),
       'kahel':('#efc5a9',C((.68,.27,.06),(.36,.1,.015),(.5,.27,.04),(.88,.78,.66))),
       'luna':('#d2c5df',D((.022,.018,.018),(.014,.011,.011),((.05,.04,.036),False),long=1.15)),
       'pandan':('#b4d2bf',C((.03,.028,.028),None,(.3,.46,.12),(.86,.85,.82),noseCol=(.2,.08,.07)))}
    for n,(bg,(k,a,kw)) in P.items():
        s=reset(660,440,48); studio(bg); (dog if k=='dog' else cat)(*a,**kw); render(f'work/pet_{n}.png'); print('P',n,flush=True)
