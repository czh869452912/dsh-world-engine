"""The postmark, the brass family seal, the dossier, and the brand lockup."""
from math import pi, tau, sin, cos, exp
import random

import bpy

import studio as s
from studio import (ORIGIN, AMBER, WARM, ICE, base, box, grain, group, mat, key, look, lamp,
                    obj, mesh, ring, drum, wire, slab, lathe)
from timeline import OUT, ART, SETS, lerp, mix, smooth, sat, out
import printshop
from brand import paths


def stock(name, art, rough, metal=0, light=0):
    m = mat(name, (.77,.72,.59), rough, metal,light)
    nodes=m.node_tree.nodes
    l=m.node_tree.links
    source=nodes.new("ShaderNodeTexImage")
    source.location=(-530,560)
    im=bpy.data.images.load(str(printshop.TEX/(art+'.png')),check_existing=True)
    if not im.packed_file:
        im.pack()
        im.filepath_raw='//print/'+art+'.png'
    source.image=im
    uv=nodes.new("ShaderNodeTexCoord")
    uv.location=(-811,594)
    l.new(uv.outputs["Generated"],source.inputs["Vector"])
    l.new(source.outputs["Color"],base(m).inputs["Base Color"])
    l.new(source.outputs["Color"],base(m).inputs["Emission Color"])
    return m


def surface(parent, name, center, size, material, thickness=.01, edge=.002):
    return box(name,center,(*size,thickness),material,edge,parent)


# Trace the chipped edge and recessed mark of the pendant in artwork/west-light.svg.
def insignia(parent, size, rim, inset, stroke, pendant=False):
    tag=obj("Chipped edge",parent=parent)
    tag.scale=(size/68,)*3
    shape=[(-34,30),(32,30),(32,-11),(14,-29),(-34,-29)]
    slab("Bevel",shape,5,(0,0,0),rim,1.,tag)
    slab("Recess",[(x*.86,y*.86) for x,y in shape],1.2,(0,0,2.55),inset,.7,tag)
    for pts in [[(-21,-12),(-21,12),(16,12),(16,2),(-12,2),(-12,-13),(9,-13),(9,-8),(18,-8)],
                [(0,19),(0,8)],[(0,-3),(0,-18)]]:
        wire("Family stamp",[(x,y,3.3) for x,y in pts],1.85,stroke,tag)
    if pendant:
        ring("Bail",(0,38,0),10.7,2.95,rim,tag,64,12)
    return tag


def waxseal(root):
    crimson=grain(mat("Vermilion wax",(.41,.018,.005),.31,.19,0,.26),128,.12,.0016)
    dark=mat("Wax • impression",(.166,.005,.002),.4,.18)
    light=mat("Wax • edge",(.59,.038,.004),.32,.21,0,.29)
    seal=obj("Seal • unbroken",loc=(0,-.15,.086),parent=root)
    points=[]
    faces=[]
    profile=[(.017,.0),(.37,.0),(.406,.012),(.408,.018),(.396,.041),(.371,.059),
             (.353,.061),(.341,.054),(.33,.04),(.322,.031),(.30,.029),(.23,.028),(.001,.028)]
    N=224
    for r,z in profile:
        for j in range(N):
            a=j*tau/N
            b=r+(.013*cos(a*5)+.011*sin(a*8)+.009*sin(a*11)+.002*sin(19*a))*(r/.41)**3
            points.append((b*cos(a),b*sin(a),z+.007*sin(a*7)*(r/.407)**5))
    for k in range(len(profile)-1):
        for j in range(N):
            a=k*N+j
            b=k*N+(j+1)%N
            faces.append((a,b,b+N,a+N))
    mesh("Hot wax • rim",points,faces,crimson,ORIGIN,parent=seal,soft=True)
    ring("Hot wax • crease",(0,0,.03),.299,.005,light,seal)
    stamp=insignia(seal,.422,light,dark,light)
    stamp.location.z=.039
    stamp.rotation_euler.z=-.17
    for i in range(33):
        a=i*tau/33
        drum("Press marks",(.276*cos(a),.276*sin(a),.029),.0045,.005,light,.001,seal,10)
    return seal


def stationery(m):
    group("11   /   Letter • paper, ink & wax")
    root=obj("Dispatch / 01",loc=(0,0,.025))
    desk=grain(mat("Writing desk",(.008,.018,.024),.42,.3),156,.22,.002)
    paper=grain(mat("Cotton",(.817,.678,.438),.78),165,.55,.0065)
    sheet=grain(stock("Dispatch strip","fold",.79),223,.42,.002)
    chart=grain(stock("Map / estuary","chart",.66),188,.19,.002)
    note=grain(stock("Handwritten / Shen Zhou","letter",.8,0,.11),155,.54,.0051)
    box("Field desk",(0,0,-.084),(17,11,.16),desk,.024)
    surface(None,"Navigation chart",(-.98,.47,.006),(7.68,5.12),chart).rotation_euler.z=.23
    envelope=obj("Envelope",parent=root)
    surface(envelope,"Sleeve",ORIGIN,(3.84,2.28),sheet,.042,.007)
    for side in [-1,1]:
        slab("Gusset",[(side*1.919,-1.137),(side*1.919,1.137),(-side*.22,-.26)],
             .011,(0,0,.028),paper,.004,envelope)
    slab("Lower fold",[(-1.92,-1.14),(1.92,-1.14),(.106,.19),(-.106,.19)],.013,
         (0,0,.041),sheet,.004,envelope)
    top=[(-1.92,1.14),(1.92,1.14),(.061,-.318),(-.061,-.318)]
    slab("Upper fold",top,.014,(0,0,.056),paper,.005,envelope)
    for t in [.008,.028]:
        wire("Gilt line",[(-1.92+t,1.14, .064),(-.043,-.291+t,.064),
                           (.043,-.291+t,.064),(1.92-t,1.14,.064)],
             .003,m['gold'],envelope)
    cord=grain(mat("Twine",(.28,.049,.006),.48,.12),36,.35,.008,(8,1,1))
    for i in [-1,1]:
        wire("Bound", [(-1.913,-.155+i*.022,-.016),(-1.936,-.156+i*.022,.021),
                        (-1.902,-.156+i*.022,.065),(0,-.159,.078),
                        (1.9,-.2+i*.044,.058),(1.932,-.198+i*.044,.021),
                        (1.918,-.2+i*.044,-.016)], .0105,cord,envelope)
        wire("Knot", [(0,-.16,.076),(.16*i,-.35,.07),(.3*i,-.52,.058),
                       (.415*i,-.74,.056)],.012,cord,envelope)
    waxseal(envelope)
    pad=obj("Instrument",loc=(2.34,.78,.2))
    pad.rotation_euler.z=.32
    drum("Instrument case",ORIGIN,.572,.13,m['brass'],.025,pad)
    drum("Obsidian",(.0,.0,.08),.531,.052,m['obsidian'],.023,pad)
    for i in range(60):
        a=i*tau/60
        box("Minutes",(.479*cos(a),.479*sin(a),.11),(.059 if i%5==0 else .033,.01,.008),
            m['gold'],.001,pad,a)
    for r in [.31,.435,.535,.554]:
        ring("Dial",(0,0,.107),r,.006,m['gold'],pad)
    for i in range(4):
        a=i*tau/4
        slab("Rose",[(.4,0),(.0,.06),(-.1,0),(0,-.06)],.01,(0,0,.13),
             m['gold'] if i==0 else m['brass'],.004,pad).rotation_euler.z=a+.82
    drum("Cap",(0,0,.15),.057,.045,m['gold'],.006,pad)
    beam=lamp("Evening • sliver",(2.5,.3,3.35),(0,0,0), 271, (.57,2.61), (1,.58,.25))
    lamp("Bounce",(-3.2,1.4,2.21),(0,0,.16), 99,(2.79,.94),(.37,.71,1.))
    lamp("Grazing light",(.0,-2.91,.9),(0,0,.2), 38,(2.3,.33),(1,.39,.125))
    # A second set for the opened note. A stamped corner lies on the map.
    stage=obj("Dispatch / 02",loc=(30,0,0))
    surface(stage,"Map",(0,0,0),(10,6.66),chart).rotation_euler.z=.225
    surface(stage,"Manila",(-.79,.56,.03),(3.84,2.28),paper,.024).rotation_euler.z=.27
    opened=obj("Unfolded note",loc=(.0,.0,.061),parent=stage)
    surface(opened,"Father's note",ORIGIN,(3.84,2.28),note,.015)
    for y in [-.398,.398]:
        wire("Crease",[(-1.92,y,.007),(1.92,y,.007)],.0014,paper,opened)
    imprint=insignia(stage,.455,m['gold'],m['brass'],m['gold'],True)
    imprint.location=(-2.128,-.744,.076)
    imprint.rotation_euler.z=.47
    lam=lamp("Window",(-2,-1,4),(0,0,0),365,(3,2),(1.,.82,.58),parent=stage)
    lamp("Reflected sky",(4,2,2),(0,0,0),124,3, (.39,.74,.98),parent=stage)
    # Window mullions out of frame cast diagonal moving shadows.
    shade=obj("Sash",loc=(1.9,.9,1.77),parent=stage)
    shade.rotation_euler.z=.36
    for j in range(6):
        strip=box("Louvre",(j*.17,0,0),(.077,5.2,.023),m['obsidian'],parent=shade)
        strip.visible_camera=False
    return root, beam, opened, shade

def card(m):
    group("12   /   Cast • archive sleeves")
    stage=obj("Cast",loc=(60,0,0))
    front=stock("Print / Shen Cheng","profile",.395,.018,.63)
    reverse=stock("Print / hydrography","reverse",.28,.17,.29)
    silver=grain(mat("Machined edge",(.19,.31,.351),.22,.88),145,.12,.003)
    flare=mat("Track",(.7,.151,.021),.27,.35,1.3)
    sleeves=[]
    for j in range(3):
        holder=obj("Archive - %03d"%(j+1),parent=stage)
        sleeves.append(holder)
        surface(holder,"Machined glass",ORIGIN,(2.48,3.348),
                silver if j!=1 else m['signal'],.074,.029)
        surface(holder,"Emulsion",(0,0,.043),(2.445,3.312),front if j==0 else reverse,.015,.007)
        if j==0:
            for k in (-1,1):
                for i in range(4):
                    box("Spine", (k*1.241,-1.4+i*.1,0),(.012,.047,.046),flare,.003,holder)
    charm=obj("Pendant",parent=stage)
    insignia(charm,.614,m["gold"],m["brass"],m["gold"],True)
    for i in range(6):
        y=.516+.059*i
        t=ring("Chain",(-.02*(i+1),y,.001),.045,.012,m["gold"],charm,24)
        t.rotation_euler.y=.98 if i%2 else .0
    lamp("Ribbon",(-3.6,2.96,1.68),(0,0,0),189, (.5,4.4),(.78,.94,1.),parent=stage)
    lamp("Cast / amber", (3,.91,.77),ORIGIN,109, (1.28,4.55),WARM,parent=stage)
    sweep=lamp("Cast / sheen",(3,2,2.09),ORIGIN,32,(.41,5.19),(.96,.91,.85),parent=stage)
    lamp("Book light",(-.2,-1.07,5),ORIGIN,71,(3.6,2.65),(.84,.94,1),parent=stage)
    for x,y in [(0,-.8),(1.2,1.9)]:
        ring("Orbit", (x,y,-.985), 3.07,.006,silver,stage)
    return sleeves,charm,sweep


def mark(m):
    group("13   /   Identity • two paths")
    stage=obj("Trademark",loc=(90,0,0))
    pieces=[]
    # Neutral, reflection-free backing. The lockup is added in compositing.
    pigment=mat("Orange / anodized",(1.,.115,.009),.255,.64,.25,.21)
    for j,path in enumerate(paths()):
        root=obj("Main stroke" if j==0 else "Counterstroke",parent=stage)
        pieces.append(root)
        pts=[((x-11.5)*.114,(8-y)*.114) for x,y in path]
        for z,depth,material,edge in [(-.087,.23,m['obsidian'],.028),
                                       (.017,.053,m['gold'],.014),
                                       (.086,.122,pigment,.021)]:
            slab("World Engine",pts,depth,(0,0,z),material,edge,root)
    reflection=lamp("Sweep", (-1.68,.45,2.5), ORIGIN, 260,(.24,3.75),
                    (1,.73,.39),parent=stage)
    lamp("Outline", (2.8,3.35,.51), ORIGIN, 110,(.385,3.21), ICE,parent=stage)
    lamp("Key", (.05,-1.65,3.6), ORIGIN, 173,3.66, (1,.64,.39),parent=stage)
    return pieces,reflection,pigment


def build():
    printshop.build()
    scene=s.start("Paper & Light")
    scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.015,.032,.045,1.)
    scene.world.node_tree.nodes['Background'].inputs[1].default_value=.32
    s.lens()
    m={
       "gold":grain(mat("Forged • bezel",(.94,.493,.142),.243,.92,.034),339,.11,.0018),
       "brass":grain(mat("Forged • age",(.21,.056,.012),.32,.78),123,.25,.0024),
       "obsidian":mat("Black enamel",(.007,.019,.027),.221,.51,0,.56),
       "signal":mat("Orange edge",AMBER,.25,.64,.49,.29),
    }
    folder,beam,opened,shade=stationery(m)
    sleeves,charm,sweep=card(m)
    pieces,reflection,pigment=mark(m)
    def animate(name,f,p,i):
        t=sat(p)
        if name=="seal":
            u=.4*p+.6*smooth(t)
            key(folder,"rotation_euler",(0,0,.18+.16*u),f)
            key(beam,"location",(2.69-2.51*t,.46+2.1*t,3.12),f)
            eye=lerp((1.55,-1.21,.991),(.34,-3.06,5.41),out(p,0,1.21,2))
            focus=lerp((.196,-.214,.15),(.058,-.163,.147),out(p,0,.39))
            look(f,eye,(.05,-.143,.135),mix(82,57,u),focus,mix(3.2,3.91,u),
                 -.113+.085*u,(-.028-.158*u,0))
            return {'seal':(.049,-.155,.148)}
        if name=='letter':
            key(opened,"rotation_euler",(0,0,.076-.025*t),f)
            key(opened,"location",(.18*(1-out(t,0,.45)),.21*(1-out(t,0,.45)),.068),f)
            key(shade,"location",(.45-1.56*p,.54,1.72),f)
            eye=lerp((29.606,-1.79,5.17),(30.015,-.835,7.12),.72*out(t,0,.88)+.28*t)
            look(f,eye,(30,0,.06),52,(30,0,.068),4.4,-.148+.21*t)
        if name=='profile':
            u=.74*out(t,0,.56)+.26*t
            a=smooth(t,.79,1.07)
            for j,holder in enumerate(sleeves):
                key(holder,'location',(-1.49-.221*j*u, .068+j*.021*u, -.387*j-.34*j*(1-u)),f)
                key(holder,'rotation_euler',(-.22+.275*u,-.66+.85*u+.08*j-.25*a,
                                              -.128+.09*u+j*(.115+.045*u)),f)
            key(charm,"location",(-.226+.46*(1-u),-1.036-.022*u,.69+.071*cos(t*5)),f)
            key(charm,"rotation_euler",(.17-.3*t,.76-.98*u,-.36+.14*t),f)
            key(sweep,"location",(-4.5+10*p,1.35,2.09),f)
            center=lerp((58.59,.33,.12),(60,0,.1),u)
            eye=(center[0]-.14+.23*t,center[1]-.533, mix(3.18,11.74,u)-a*2.)
            look(f,eye,center,53,(58.48,0,.1),3.65,-.07*(1-t))
            return {'card':(58.45,0,.05),'pendant':(59.675,-1,.69)}
        if name=='mark':
            u=.88*out(t,0,.386)+.12*smooth(t,0,.63)
            key(pigment.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'],
                'default_value',.14+.57*u,f)
            for j,ob in enumerate(pieces):
                u2=out(t,j*.035,.335+j*.07)
                key(ob,'location',((-1 if j==0 else 1)*(1-u2)*.832, .22*(1-u2), .543*(1-u2)),f)
                key(ob,'rotation_euler',(.0,(1-u2)*(-1.28 if j==0 else 1.4),.23*(1-u2)),f)
            key(reflection,"location",(-2.55+6.68*out(t,0,.456,2),.21,2.38),f)
            eye=(90,-.91+u*.909,2.89+9.35*u)
            look(f,eye,(90,0,.15),52,(90,0,.1),5.6,-.116*(1-u))
    s.bake(SETS['paper'],animate)
