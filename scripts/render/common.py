import bpy, math, json, sys
from mathutils import Vector
def reset(w,h,samples=64,transparent=False):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles
    c.device='CPU'; c.samples=samples; c.use_adaptive_sampling=True; c.adaptive_threshold=0.03; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    c.max_bounces=8; c.diffuse_bounces=3; c.glossy_bounces=5; c.transmission_bounces=4; c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=4
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.film_transparent=transparent; s.render.use_persistent_data=True
    s.view_settings.view_transform='AgX'; 
    try: s.view_settings.look='AgX - Medium High Contrast'
    except Exception as e: print(e)
    wd=bpy.data.worlds.new('w'); s.world=wd; wd.use_nodes=True
    return s
def world(col,strength):
    n=bpy.context.scene.world.node_tree.nodes.get('Background')
    if n is None:
        t=bpy.context.scene.world.node_tree; n=t.nodes.new('ShaderNodeBackground'); o=t.nodes.new('ShaderNodeOutputWorld'); t.links.new(n.outputs[0],o.inputs[0])
    n.inputs[0].default_value=(*col,1); n.inputs[1].default_value=strength
def lin(h):
    h=h.lstrip('#'); f=lambda v:(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4); return tuple(f(int(h[i:i+2],16)/255) for i in (0,2,4))
def look(o,t):
    o.rotation_euler=(Vector(t)-Vector(o.location)).to_track_quat('-Z','Y').to_euler()
def area(loc,target,size,power,col=(1,1,1),sy=None,cam=False):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=col; l.size=size
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new('a',l); bpy.context.collection.objects.link(o); o.location=loc; look(o,target); o.visible_camera=cam; return o
def camera(loc,target,lens=85,dof=None,f=4):
    c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=loc; look(o,target); bpy.context.scene.camera=o
    if dof is not None: c.dof.use_dof=True; c.dof.focus_distance=dof; c.dof.aperture_fstop=f
    return o
def mat(name,col,metal=0,rough=.5,**k):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Metallic'].default_value=metal; b.inputs['Roughness'].default_value=rough
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m,b
def link(o): bpy.context.collection.objects.link(o); return o
def render(path):
    s=bpy.context.scene; s.render.filepath=path; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA' if s.render.film_transparent else 'RGB'; bpy.ops.render.render(write_still=True)
