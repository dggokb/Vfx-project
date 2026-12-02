# Explosão de anime gerada no Blender (3D -> 2D): bolhas que se fundem (metaball), sombra em faixas chapadas
# (N·L com rampa CONSTANTE), terminador quebrado por ruído, fogo que vira fumaça, erosão por ruído para sumir.
# Renderiza de 2 em 2 (12 desenhos por segundo de uma animação a 24).
import bpy, math, random, sys
from mathutils import Vector
out=sys.argv[-1]
random.seed(7)
sc=bpy.context.scene
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=12; sc.cycles.use_denoising=False; sc.cycles.transparent_max_bounces=128; sc.cycles.max_bounces=128
sc.render.film_transparent=True; sc.render.resolution_x=sc.render.resolution_y=512
sc.view_settings.view_transform='Standard'; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera=cam
cam.data.type='ORTHO'; cam.data.ortho_scale=6.4; cam.location=(0,-10,1.2); cam.rotation_euler=(math.radians(90),0,0)
# cacho de esferas separadas (cada uma com sua meia-lua de sombra), com relevo de ruído
tex=bpy.data.textures.new('nuv','CLOUDS'); tex.noise_scale=.55; tex.noise_depth=1
N=24; bolas=[]
for i in range(N):
    a=random.uniform(-math.pi*0.98,math.pi*0.02)
    d=Vector((math.cos(a)*1.25,0,-math.sin(a)*1.0+0.15)).normalized()
    rr=random.choice([.32,.42,.5,.6,.72,.85])
    if i<4: d=Vector((random.uniform(-.25,.25),0,random.uniform(0,.35))); rr=random.choice([.85,.95])
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=1)
    o=bpy.context.active_object
    md=o.modifiers.new('d','DISPLACE'); md.texture=tex; md.strength=.18; md.texture_coords='GLOBAL'
    bolas.append(dict(o=o,d=d,dist=random.uniform(.6,2.1)*(1.35-rr*.5),r=rr,sub=random.uniform(.4,1.8),y=random.uniform(-.6,.6)-(1-rr)))
# material: emissão com tom chapado pela luz
m=bpy.data.materials.new('toon'); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear()
N_=nt.nodes.new; L_=nt.links.new
geo=N_('ShaderNodeNewGeometry'); tc=N_('ShaderNodeTexCoord')
luz=N_('ShaderNodeCombineXYZ'); v=Vector((-.55,-.55,.65)).normalized(); luz.inputs[0].default_value,luz.inputs[1].default_value,luz.inputs[2].default_value=v
dot=N_('ShaderNodeVectorMath'); dot.operation='DOT_PRODUCT'; L_(geo.outputs['Normal'],dot.inputs[0]); L_(luz.outputs[0],dot.inputs[1])
rz=N_('ShaderNodeTexNoise'); rz.inputs['Scale'].default_value=1.8; rz.inputs['Detail'].default_value=2; L_(tc.outputs['Object'],rz.inputs['Vector'])
rz.noise_dimensions='4D'
sub=N_('ShaderNodeMath'); sub.operation='SUBTRACT'; L_(rz.outputs['Fac'],sub.inputs[0]); sub.inputs[1].default_value=.5
mul=N_('ShaderNodeMath'); mul.operation='MULTIPLY'; L_(sub.outputs[0],mul.inputs[0]); mul.inputs[1].default_value=.7
som=N_('ShaderNodeMath'); som.operation='ADD'; L_(dot.outputs['Value'],som.inputs[0]); L_(mul.outputs[0],som.inputs[1])
# miolo quente: quanto o ponto encara a câmera (frente) soma calor
fr=N_('ShaderNodeLayerWeight'); fr.inputs['Blend'].default_value=.5
inv=N_('ShaderNodeMath'); inv.operation='SUBTRACT'; inv.inputs[0].default_value=1; L_(fr.outputs['Facing'],inv.inputs[1])
calor=N_('ShaderNodeMath'); calor.operation='MULTIPLY'; L_(inv.outputs[0],calor.inputs[0]); calor.inputs[1].default_value=.0
tot=N_('ShaderNodeMath'); tot.operation='ADD'; L_(som.outputs[0],tot.inputs[0]); L_(calor.outputs[0],tot.inputs[1])
mr=N_('ShaderNodeMapRange'); mr.inputs['From Min'].default_value=-1.0; mr.inputs['From Max'].default_value=1.5; L_(tot.outputs[0],mr.inputs['Value'])
cr=N_('ShaderNodeValToRGB'); cr.color_ramp.interpolation='CONSTANT'; L_(mr.outputs['Result'],cr.inputs['Fac'])
el=cr.color_ramp.elements
while len(el)<4: el.new(.5)
em=N_('ShaderNodeEmission'); L_(cr.outputs['Color'],em.inputs['Color'])
# erosão: ruído em coordenadas do objeto maior que o limiar -> fica; senão transparente
er=N_('ShaderNodeTexNoise'); er.inputs['Scale'].default_value=1.2; er.inputs['Detail'].default_value=3; er.noise_dimensions='4D'; L_(tc.outputs['Object'],er.inputs['Vector'])
fr2=N_('ShaderNodeLayerWeight'); fr2.inputs['Blend'].default_value=.5
inv2=N_('ShaderNodeMath'); inv2.operation='SUBTRACT'; inv2.inputs[0].default_value=1; L_(fr2.outputs['Facing'],inv2.inputs[1])
a1=N_('ShaderNodeMath'); a1.operation='MULTIPLY'; L_(er.outputs['Fac'],a1.inputs[0]); a1.inputs[1].default_value=.55
a2=N_('ShaderNodeMath'); a2.operation='MULTIPLY'; L_(inv2.outputs[0],a2.inputs[0]); a2.inputs[1].default_value=.6
a3=N_('ShaderNodeMath'); a3.operation='ADD'; L_(a1.outputs[0],a3.inputs[0]); L_(a2.outputs[0],a3.inputs[1])
gt=N_('ShaderNodeMath'); gt.operation='GREATER_THAN'; L_(a3.outputs[0],gt.inputs[0])
tr=N_('ShaderNodeBsdfTransparent'); mx=N_('ShaderNodeMixShader'); L_(gt.outputs[0],mx.inputs['Fac']); L_(tr.outputs[0],mx.inputs[1]); L_(em.outputs[0],mx.inputs[2])
o_=N_('ShaderNodeOutputMaterial'); L_(mx.outputs[0],o_.inputs['Surface'])
[b['o'].data.materials.append(m) for b in bolas]
# espinhos radiais e clarão (material chapado, sem sombra)
def mat_chapado(nome,cor):
    mm=bpy.data.materials.new(nome); mm.use_nodes=True; t=mm.node_tree; t.nodes.clear()
    e=t.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value=cor+(1,); o=t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(e.outputs[0],o.inputs['Surface']); return mm
mesp=mat_chapado('esp',(1,.92,.55)); mcl=mat_chapado('cl',(1,1,.95))
esps=[]
for i in range(11):
    ang=i/11*2*math.pi+random.uniform(-.2,.2)
    bpy.ops.mesh.primitive_cone_add(vertices=4,radius1=1,radius2=0,depth=1)
    c=bpy.context.active_object; c.data.materials.append(mesp)
    esps.append(dict(o=c,ang=ang,L=random.uniform(1.6,3.0),w=random.uniform(.10,.18)))
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=1); cl=bpy.context.active_object; cl.data.materials.append(mcl)
FOGO=[(.62,.06,.03),(1,.33,.04),(1,.66,.14),(1,.95,.7)]; FUMA=[(.10,.07,.10),(.22,.17,.21),(.37,.31,.34),(.56,.50,.50)]
POS=[0,.42,.66,.86]
MEIO=[(.42,.04,.03),(.75,.16,.04),(.95,.38,.08),(1,.7,.3)]
def lerp(a,b,t): return tuple(a[i]+(b[i]-a[i])*t for i in range(3))
def cor3(i,k):
    return lerp(FOGO[i],MEIO[i],k*2) if k<.5 else lerp(MEIO[i],FUMA[i],(k-.5)*2)
def ease_out(t): return 1-(1-t)**3
T=24
for f in [0,1,2,3,4,5,6,7,8,10,12,14,16,18,20,22]:
    t=f/T
    for b in bolas:
        g=ease_out(min(1,f/7))                                # expansão violenta nos primeiros quadros
        dist=b['dist']*(.15+.85*g)+t*.5
        sobe=t*1.1*b['sub']                                   # a fumaça sobe
        p=b['d']*dist+Vector((0,0,sobe))
        p.y=b['y']; b['o'].location=p
        cres=(.2+.8*ease_out(min(1,f/5)))*(1+.3*t)
        b['o'].scale=(b['r']*cres,)*3
    k=min(1,max(0,(f-6)/6))                                   # fogo -> fumaça entre os quadros 5 e 14
    for i,e in enumerate(el): e.position=POS[i]; c=cor3(i,k); e.color=(c[0],c[1],c[2],1)
    calor.inputs[1].default_value=.55*(1-k)                     # miolo branco só enquanto é fogo
    gt.inputs[1].default_value=-0.1+max(0,(f-11)/12)*1.05       # erosão começa no quadro 11 e come tudo até o fim
    rz.inputs['W'].default_value=f*.07; er.inputs['W'].default_value=f*.05
    for e in esps:
        g=min(1,f/3); fin=max(0,1-max(0,f-3)/4)               # crescem em 3 quadros, afinam até sumir no 7
        L=e['L']*(.3+.7*g); w=e['w']*fin
        dx,dz=math.cos(e['ang']),math.sin(e['ang'])
        e['o'].location=(dx*(.35+L/2),-1.6,dz*(.35+L/2)+.1)
        e['o'].rotation_euler=(0,-e['ang']+math.pi/2,0)
        e['o'].rotation_euler=(0,math.atan2(dx,dz),0)
        e['o'].scale=(max(w,1e-4),max(w,1e-4)*.3,L)
        e['o'].hide_render=(w<=1e-4)
    cl.location=(0,-1.8,.15); r_={0:1.5,1:1.1,2:.5}.get(f,0); cl.scale=(r_,)*3; cl.hide_render=(r_==0)
    sc.render.filepath=f'{out}/{f:03d}.png'; bpy.ops.render.render(write_still=True)
print('ok')
