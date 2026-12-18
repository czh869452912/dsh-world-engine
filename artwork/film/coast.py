"""Beyond the tabletop. A real-scale animated headland, sea and the West Light."""
from math import cos, sin, pi, tau, atan2, exp, sqrt
import random

import bpy
from mathutils import Vector
from mathutils.noise import noise_vector, noise

import studio as s
from studio import (ORIGIN, key, lamp, obj, box, ring, drum, mat, grain, mesh,
                    base, lathe, slab, wire, group, look)
from timeline import HERE, SETS, lerp, out, smooth, mix
import sky


def emissive(name,color,power):
    m=mat(name,color,glow=power)
    tree=m.node_tree
    e=tree.nodes.new("ShaderNodeEmission")
    e.inputs[0].default_value=(*color,1.)
    e.inputs[1].default_value=power
    tree.links.new(e.outputs[0],tree.nodes["Material Output"].inputs["Surface"])
    tree.nodes.remove(base(m))
    return m,e


def environment(scene):
    group("11   /   Last light over the sound")
    if not sky.SKY.exists():
        sky.paint()
    scene.view_settings.look="AgX - Medium High Contrast"
    scene.world.node_tree.nodes["Background"].inputs[0].default_value=(.088,.219,.376,1.)
    scene.world.node_tree.nodes["Background"].inputs[1].default_value=.407
    m,e=emissive("Atmosphere • afterglow",(1,1,1),1.04)
    tex=m.node_tree.nodes.new("ShaderNodeTexImage")
    uv=m.node_tree.nodes.new("ShaderNodeTexCoord")
    im=bpy.data.images.load(str(sky.SKY))
    im.pack()
    im.filepath_raw="//print/afterlight.hdr"
    tex.image=im
    tex.location=(-475,62)
    uv.location=(-729,62)
    m.node_tree.links.new(uv.outputs["Generated"],tex.inputs["Vector"])
    m.node_tree.links.new(tex.outputs["Color"],e.inputs["Color"])
    dome=box("Sky • high dynamic range",(sky.CX,sky.CY,sky.CZ),(sky.WIDTH,sky.HEIGHT,.001),m)
    dome.rotation_euler.x=pi/2
    dome.visible_shadow=False
    dome.visible_diffuse=False
    m.cycles.emission_sampling='NONE'
    sun=lamp("Last rays",(sky.SUN[0],1,sky.SUN[1]+.09),ORIGIN,4.1,.041,(1,.382,.069),'SUN')
    lamp("Sky fill",(-56,-38,83),(0,0,10),28800,106,(.38,.75,1.))
    lamp("Warm return",(-25,-31,14),(0,0,16),5620,31,(1,.535,.23))
    lamp("Highlight",(32,6,30),(0,0,12),7600,(7,39),(.35,.7,1.))
    return sun


def water():
    group("12   /   Tides • wind sea")
    m=mat("Sea • cobalt",(.003,.036,.064),.122,.205)
    base(m).inputs['IOR'].default_value=1.34
    base(m).inputs["Coat Weight"].default_value=.32
    base(m).inputs["Coat Roughness"].default_value=.09
    grain(m,1.21,.39,.067,(.68,1.67,.81))
    sea=mesh("Ocean / deep water",[],[],m,loc=(-32,-20,0),soft=True)
    w=sea.modifiers.new("Wind over water","OCEAN")
    w.filepath="//cache/ocean"
    w.resolution=26
    w.viewport_resolution=w.resolution
    w.spatial_size=343
    w.wind_velocity=11.26
    w.wave_scale=.857
    w.wave_scale_min=.15
    w.wave_alignment=.26
    w.wave_direction=-.6
    w.choppiness=.96
    w.use_normals=True
    w.random_seed=583
    far=box("Horizon",(-115,387,-1.054),(1240,501,.18),m)
    return w


def mountains(rand):
    group("13   /   Layers of sea mist")
    for j,(y,h,color) in enumerate([(486,37,(.407,.344,.345)),(350,21,(.273,.243,.275)),
                                       (231,17,(.107,.142,.181)),(146,11,(.071,.103,.139))]):
        m,e=emissive("Distant shore",color,.88)
        nodes=m.node_tree.nodes
        l=m.node_tree.links
        uv=nodes.new("ShaderNodeTexCoord")
        xyz=nodes.new("ShaderNodeSeparateXYZ")
        ramp=nodes.new("ShaderNodeValToRGB")
        uv.location=(-870,47)
        xyz.location=(-655,47)
        ramp.location=(-432,47)
        stops=ramp.color_ramp.elements
        stops[0].color=(*color,1)
        stops[1].color=tuple(v*.81 for v in color)+(1,)
        light=ramp.color_ramp.elements.new(.415)
        light.color=tuple(x+(1-j/5)*k for x,k in zip(color,[.317,.105,.018]))+(1,)
        l.new(uv.outputs['Generated'],xyz.inputs[0])
        l.new(xyz.outputs['X'],ramp.inputs[0])
        l.new(ramp.outputs[0],e.inputs[0])
        m.cycles.emission_sampling='NONE'
        points=[]
        for i in range(1511):
            x=(i/1510-.5)*1340
            crest=sum(noise(Vector((x*.012*2**k,j*15.2,.01)))*.55**k for k in range(7))
            z=h*(.54+crest)*(.38+min(1,abs(x/(y+108)+.412)*3.6))
            if j>1:
                z-=1.24*h*(1-smooth(abs(x/(y+110)+.49),.231,.508))
            if j==3 and x<21:
                z-=.66*h*(1-smooth(x,-46,21))
            points.extend([(x,0,-108),(x,0,z)])
        ridge=mesh("Ridge %d"%j,points,[(i,i+2,i+3,i+1) for i in range(0,3020,2)],m,loc=(0,y,0))
        ridge.visible_shadow=False


def saved_columns():
    # noise_vector uses per-process offsets. Keep the baked silhouettes stable
    # across the previz / dawn cut, resumed renders and single-frame retakes.
    source = HERE / "Blender" / "West Light - coast.blend"
    with bpy.data.libraries.load(str(source)) as (available, loaded):
        loaded.meshes = sorted(name for name in available.meshes
                               if name == "Column" or name.startswith("Column."))
    shapes = []
    for data in loaded.meshes:
        shapes.append([tuple(v.co) for v in data.vertices])
        bpy.data.meshes.remove(data)
    return iter(shapes)


def rocks(rand, use_saved_shapes=True):
    group("14   /   Basalt • eroded headland")
    palette=[grain(mat("Basalt",color,.66),1.31,.66,.21,(1.4,.98,2.3))
             for color in [(.057,.069,.084),(.084,.081,.076),(.039,.042,.048),(.105,.098,.085)]]
    cover=grain(mat("Moss",(.074,.089,.049),.92),2.31,.57,.173)
    columns = saved_columns() if use_saved_shapes else None
    def rock(x,y,z,r,h,shape,shade,quality=1,cap=False):
        points=[]
        faces=[]
        n=10*quality
        a0=rand(0,tau)
        skew=rand(-.47,.23)
        sections=[(-1.,.73),(-.42,1.0),(.28,.96),(.77,.818),(.965,.61),(1,.22)]
        for k,(v,rad) in enumerate(sections):
            for j in range(n):
                a=a0+j*tau/n
                unit=noise_vector((x+cos(a)*1.6,y+sin(a)*1.3,.22*k+z*.6))
                b=rad*(1+.29*unit.x+rand(-.042,.042))
                d=r*(b*cos(a)+skew*v)
                t=r*shape*b*sin(a)
                u=h*(v+.57*unit.y*rad*(.54 if k>=4 else 1.)+rand(-.035,.035))
                points.append((d,t,u))
                if k:
                    b0=(k-1)*n+j
                    b1=(k-1)*n+(j+1)%n
                    faces.extend([(b0,b1,b1+n),(b1+n,b0+n,b0)])
        faces.append(tuple(range((len(sections)-1)*n,len(sections)*n)))
        # Run the generator even for saved shapes to preserve the random stream
        # used for placement, vegetation and birds.
        if columns is not None:
            baked = next(columns, None)
            if not baked or len(baked) != len(points):
                raise ValueError("Column topology changed. Regenerate rocks with use_saved_shapes=False.")
            points = baked
        o=mesh("Column",points,faces,shade,(x,y,z))
        if cap:
            o.data.materials.append(cover)
            for face in o.data.polygons:
                if face.normal.z>.78:
                    face.material_index=1
        return o

    rock(0,1,2.2,11.7,8.62,.85,palette[2],3,True)
    rock(17,4,.1,17.,8.59,.88,palette[1],2,True)
    for i in range(216):
        x=rand(-22,36)
        y=rand(-15,10)
        fall=exp(-((x-1)/17)**2-((y-2)/13)**2)+.45*exp(-((x-26)/13)**2-((y-5)/15)**2)
        h=.62+8.97*fall
        rock(x,y,-.88,rand(1.5,4.5),h+rand(-1.2,1.8),rand(.45,1.32),
             palette[i%4],1,fall>.47)
    for cx,cy,extent in [(0,-14,27),(-22,6,9),(30,-6,24),(-74,-28,10),(51,-55,12)]:
        for i in range(65):
            x=cx+rand(-extent,extent)
            y=cy+rand(-8,6)
            size=.28+rand(0,1)**2*3.15
            rock(x,y,-.17,size,size*rand(.42,1.16),rand(.7,1.24),palette[i%4])
    # Foreground crags, kept low to reveal a sliver of refracted light on the waves.
    for cx,cy in [(25,-70),(-41,-79),(50,-49)]:
        for i in range(12):
            r=rand(.47,3.55)
            rock(cx+rand(-6,6),cy+rand(-4,4),-.37,r,r*rand(.33,1.05),1.15,palette[i%4])
    # Low silhouette of windswept pines.
    pine=mat("Maritime pine",(.012,.037,.03),.78)
    wood=mat("Deadwood",(.062,.028,.011),.78)
    for j in range(92):
        x=rand(12,27) if j<78 else rand(-11,-5)
        y=rand(0,5)
        z=5.21 if x>0 else 6.66
        h=rand(2.77,7.7)
        drum("Pine", (x,y,z), h*.023,h,wood,n=7)
        for k in range(3):
            pts=[]
            faces=[]
            for i in range(11):
                a=i*tau/11
                r=rand(.72,1.19)*(.276-.049*k)*h
                pts.append((r*cos(a),r*sin(a),rand(-.08,.08)*h))
                faces.append((i,(i+1)%11,11))
            pts.append((.074*h,0,h*.57))
            mesh("Boughs",pts,faces,pine,(x+.06*k*h,y,z+k*.193*h))

LIGHT=(0.,0.,31.99)


def lighthouse(rand):
    group("15   /   West Light • gallery & lantern")
    grey=grain(mat("Portland cement",(.284,.281,.243),.82),5.6,.72,.06)
    chalk=grain(mat("Limewash",(.871,.852,.752),.74),7.1,.38,.041)
    vermilion=grain(mat("Signal red",(.84,.083,.012),.44,.17),14,.29,.018)
    metal=mat("Painted iron",(.021,.039,.046),.34,.61)
    gold=mat("Brass",(.435,.143,.022),.29,.87)
    window=mat("Keeper's quarters",(1.,.341,.054),.29,.13,4)
    arc=mat("Arc light",(1.,.431,.059),.22,.1,17)
    def taper(z0,z1,a,b,m):
        mid=(z0+z1)/2
        return lathe("Masonry",(0,0,mid),[(a,z0-mid),(b,z1-mid)],m,112)
    drum("Footing",(0,0,10.31),5.26,1.96,grey,.18)
    drum("Granite",(0,0,11.4),4.85,.31,metal,.065)
    drum("Plinth",(0,0,11.84),4.01,.68,chalk,.055)
    drum("Cornice",(0,0,12.25),3.71,.159,grey,.03)
    for za,zb,m in [(12.32,20.8,chalk),(20.8,25.3,vermilion),(25.3,28.54,chalk)]:
        taper(za,zb,3.411-(za-12.32)*.073,3.411-(zb-12.32)*.073,m)
    for h in (12.48,13.24,16.22,19.29,20.84,25.33,27.8,28.24):
        ring("Courses",(0,0,h),3.415-(h-12.32)*.073,.035,grey)
    for a in [-1.19,-2.72,.24]:
        for k,h in enumerate([15.13,18.35,23.43,26.58]):
            ww=.41 if k<2 else .34
            for d,w,l,m in [(0,.19,1.31,metal),(.092,.092,1.14,window if k%2 else grey)]:
                r=3.378-(h-12.32)*.073+d
                box("Lantern window",(r*cos(a),r*sin(a),h),(w,ww+.018-d,l),m,.022,a=a)
    taper(28.54,29.46,2.25,3.66,metal)
    drum("Cantilever",(0,0,29.56),3.77,.317,vermilion,.031)
    drum("Gallery",(0,0,29.83),3.62,.235,metal,.04)
    for i in range(32):
        a=i*tau/32
        drum("Baluster",(3.44*cos(a),3.44*sin(a),30.37),.047,1.1,metal,n=8)
        if not i%2:
            box("Bracket",(2.81*cos(a),2.81*sin(a),28.79),(.142,.156,1.7),metal,.01,a=a).rotation_euler.y=.83
    for h in [30.19,30.56,30.917]:
        ring("Guardrail",(0,0,h),3.44,.04,metal)
    drum("Pedestal",(0,0,30.34),2.24,.91,chalk,.035)
    drum("Band",(0,0,30.82),2.321,.171,metal,.022)
    drum("Light",(0,0,31.982),1.743,2.156,arc,.091)
    for i in range(16):
        a=i*tau/16
        drum("Glazing bars",(2.06*cos(a),2.06*sin(a),31.99),.092,2.32,metal,n=10)
    for i in range(14):
        ring("Prisms",(0,0,31.029+i*.148),1.765,.045,gold,n=80)
    drum("Cap",(0,0,33.13),2.37,.156,metal,.028)
    drum("Eave",(0,0,33.313),2.735,.224,metal,.021)
    taper(33.41,34.969,2.59,.446,vermilion)
    for i in range(16):
        a=i*tau/16
        wire("Ribs",[(2.59*cos(a),2.59*sin(a),33.41),(.446*cos(a),.446*sin(a),34.969)],.035,metal)
    drum("Crown",(0,0,35.),.512,.231,metal,.02)
    drum("Finial",(0,0,36.),.091,2.14,metal,n=16)
    drum("Weathercock",(0,0,37.05),.153,.28,gold,.04,n=16)
    lamp("Beacon",(0,-2.,32.),(0,-4,32.),480,1.83,(1,.274,.038),"POINT")
    # Two signalman cottages, tiled roofs, and a thin wire running down the cape.
    for x,y,z,size in [(7.5,-2.44,10.23,1.),(-7.41,-1.,9.,.8),(13.06,-3.75,8.36,.81)]:
        box("Keeper house",(x,y,z),(size*4.65,size*3.31,3.7),chalk,.043)
        for side in [-1,1]:
            box("Slate",(x,y+side*.913*size,z+2.3),(size*5.2,size*2.31,.21),metal,.06).rotation_euler.x=-.47*side
        for i in [-1,0,1]:
            box("Cottage light",(x+size*i*1.26,y-size*1.67,z+.72),(.56,.136,.76),window,.04)
        box("Stack",(x+.9,y+.4,z+2.79),(.51,.56,1.9),grey,.03)
        lamp("Porch",(x-1.25,y-2.26,z+.6),ORIGIN,71,.551,(1,.32,.045),"POINT")
    poles=[(-13.,.46,12.3),(-8.,1.4,14.19),(5.,1.41,15.84),(17.,-1.,12.45),(26.,-2.65,11.)]
    for i,(x,y,z) in enumerate(poles):
        drum("Mast",(x,y,z-4),.075,8,metal,n=10)
        box("Yardarm",(x,y,z-.22),(.185,1.37,.116),metal)
        if i:
            last=poles[i-1]
            for k in [-1,1]:
                wire("Line", [(mix(last[0],x,a/24),mix(last[1],y,a/24)+.63*k,
                              mix(last[2],z,a/24)-.16-1.33*sin(pi*a/24)) for a in range(25)],.016,metal)


def boat():
    group("16   /   Homebound • voyage")
    hull=mat("Hull / wood",(.054,.043,.033),.57)
    canvas=grain(mat("Linen",(.757,.526,.298),.67,.04,.102),12.4,.31,.005)
    rust=mat("Marking",(.839,.07,.012),.46,.1,.052)
    cord=mat("Rigging",(.043,.047,.058),.59)
    blue=mat("Blue ribbon",(.048,.316,.603),.46,.04,.13)
    pin=mat("Riding light",(1,.43,.062),.15,.13,10.)
    root=obj("Return")
    # A curved hull with a raised stem. Local origin is the waterline.
    def sheer(x):
        return .61+.24*(x/3.22)**2+.17*(x/3.3)**5
    def beam(x):
        u=(x+2.74)/6.09
        return .73*(1-u)+.59*sin(pi*u)
    stations=[-2.731+i*6.067/32 for i in range(33)]
    for level,(a,b,r1,r2,paint) in enumerate([
            (-1.21,.11,.22,.85,hull),(.11,.76,.85,1.,hull),
            (.76,.89,1.,1.01,rust),(.89,1.,1.01,1.03,canvas)]):
        verts=[]
        faces=[]
        for j,x in enumerate(stations):
            for side,r,z in [(-1,r1,a),(1,r1,a),(1,r2,b),(-1,r2,b)]:
                verts.append((x,side*beam(x)*r,sheer(x)*z))
            if j:
                start=4*(j-1)
                for k in range(4):
                    A=start+k
                    B=start+(k+1)%4
                    faces.append((A,B,B+4,A+4))
        faces.extend([(3,2,1,0),tuple(range(len(verts)-4,len(verts)))])
        mesh("Hull / teak",verts,faces,paint,parent=root,soft=True)
    for k in (-1,1):
        wire("Toe rail",[(x,k*beam(x),sheer(x)+.29) for x in stations],.017,cord,root)
        for x in stations[::4]:
            drum("Stanchion",(x,k*beam(x),sheer(x)+.15),.017,.305,cord,parent=root,n=8)
        for x in (-1.31,-.51,.29):
            box("Port light",(x,k*.631,.918),(.57,.055,.21),pin,.022,root)
    box("Cabin",(-.56,0,.89),(2.61,1.235,.46),hull,.092,root)
    box("Cabin / roof",(-.56,0,1.116),(2.74,1.392,.126),canvas,.031,root)
    ring("Stern buoy",(-2.24,-.856,.72),.227,.065,rust,root,28).rotation_euler.x=pi/2
    drum("Mast",(.45,0,4.03),.052,6.59,cord,.007,root,12)
    drum("Star",(.45,0,7.329),.059,.128,pin,parent=root,n=12)
    wire("Boom",[(-2.35,0,1.21),(.47,0,1.14)],.041,cord,root)
    wire("Forestay",[(3.25,0,.88),(.45,0,7.34),(-2.52,0,.84)],.018,cord,root)
    wire("Sheet",[(-2.36,0,.77),(.45,0,5.23),(-2.16,0,1.86)],.011,cord,root)
    for sign,dx,dz,offset in [(1,2.265,4.96,.68),(-1,2.813,5.88,.37)]:
        verts=[]; faces=[]
        for j in range(13):
            v=j/12
            for i in range(9):
                u=i/8
                x=offset+sign*(u*(dx-.026)*(1-v)+.021*u)
                y=sin(pi*u)*sin(pi*v+.714)*.29*(1-v)-.126*u
                z=1.39+v*dz+.16*u*(1-v)
                verts.append((x,y,z))
                if i and j:
                    top=j*9+i
                    faces.append((top-10,top-9,top,top-1))
        sail=mesh("Windward",verts,faces,canvas,parent=root,soft=True)
        sail.data.materials.append(rust)
        for face in sail.data.polygons:
            if face.index//8 in (2,3):
                face.material_index=1
    mesh("Ribbon",[(.45,0,7.26),(-.21,0,7.39),(-.67,0,7.31),(-.19,0,7.17),(.45,0,7.016)],
         [(0,1,2,3,4)],blue,parent=root)
    lamp("Deck lamp",(-.56,-.4,1.5),ORIGIN,15.,.23,(1,.309,.06),"POINT",root)
    return root

def flock(rand):
    group("17   /   Terns • individual flight rigs")
    wings=mat("Wings",(.38,.42,.44),.64)
    plumage=mat("Primaries",(.059,.064,.076),.61)
    bill=mat("Bill",(.594,.176,.014),.52)
    rigs=[]
    for i in range(9):
        root=obj("Tern")
        body=lathe("Body",ORIGIN,[ (.001,-.24),(.066,-.12),(.086,.066),(.048,.16),
                                      (.052,.234),(.043,.26),(.001,.29)],wings,12,root)
        body.rotation_euler.y=pi/2
        bill_geo=lathe("Bill",(.28,0,0),[(.022,-.021),(.001,.087)],bill,8,root)
        bill_geo.rotation_euler.y=pi/2
        mesh("Tail",[(-.14,0,0),(-.31,-.136,.04),(-.27,0,.011),(-.31,.136,.04)],
             [(0,1,2),(0,2,3)],plumage,parent=root)
        arms=[]
        for k in (-1,1):
            arm=obj("Shoulder",loc=(0,.04*k,.034),parent=root)
            fore=obj("Carpus", loc=(.067,.384*k,.04),parent=arm)
            mesh("Secondaries",[(-.134,0,0),(.091,0,0),(.128,.26*k,.04),(.103,.384*k,.039),
                                  (-.064,.384*k,.04),(-.118,.244*k,.006)],[(0,1,2,5),(2,3,4,5)],wings,parent=arm)
            mesh("Primaries",[(-.137,0,0),(.043,0,0),(.006,.172*k,-.014),(-.193,.475*k,-.084),
                               (-.146,.24*k,-.036)],[(0,1,2,4),(2,3,4)],plumage,parent=fore)
            arms.append((k,arm,fore))
        scale=rand(1.04,1.45)
        root.scale=(scale,)*3
        rigs.append((root,arms,rand(-18,20),rand(-8,10),rand(-4,5),rand(0,tau)))
    return rigs


def build():
    scene=s.start("Beyond the map")
    scene.cycles.max_bounces=3
    scene.cycles.diffuse_bounces=1
    scene.cycles.glossy_bounces=2
    s.lens()
    rand=random.Random(547).uniform
    environment(scene)
    water_motion=water()
    mountains(rand)
    rocks(rand)
    lighthouse(rand)
    vessel=boat()
    birds=flock(rand)
    def animate(name,f,p,i):
        t=(i-120 if name=='previz' else i)/24
        key(water_motion,"time",21.5+.87*t,f)
        # Sample the actual animated displacement at five points on the hull.
        x,y=-34.19+1.62*t,-31+.57*t
        sea=water_motion.id_data
        scene.frame_set(f)
        evaluated=sea.evaluated_get(bpy.context.evaluated_depsgraph_get())
        def at(u,v):
            p=Vector((x+u,y+v,10))-sea.location
            hit,pt,_,_=evaluated.ray_cast(p,(0,0,-1))
            return pt.z if hit else 0.
        h0=at(0,0)
        h1,h2=at(-2.,-.69),at(2.,.69)
        h3,h4=at(.35,-.94),at(-.35,.94)
        pitch=(h1-h2)/4.24
        roll=(h4-h3)/2.
        z=.47*h0+.265*(h1+h2)-.048
        key(vessel,"location",(x,y,z),f)
        key(vessel,"rotation_euler",(-.078+.68*roll,.79*pitch,.358+.042*cos(t)),f)
        for j,(root,arms,x,y,z,a) in enumerate(birds):
            phase=t*(2.01+.033*j)*tau+a
            strength=.17+.75*smooth(sin(t*1.51+a),.15,.92)
            key(root,"location",(-46+x+8.1*t,-47+y+1.62*t,14+z+.89*sin(t*1.2+a)+.056*sin(phase)),f)
            key(root,"rotation_euler",(-.146+.43*cos(t+a),.105*sin(t+a),.26+.36*sin(.81*t+a)),f)
            for k,arm,fore in arms:
                key(arm,"rotation_euler",(k*(.231+.89*sin(phase)*strength),0,0),f)
                key(fore,"rotation_euler",(-k*(.23+.66*cos(phase)*strength),0,0),f)
        u=.68*p+.32*out(p)
        eye=(-5.4+15.6*u,-90.3-39.9*u,3.16+10.79*u)
        aim=(-15.-13.88*u,.0,17.11-.72*u)
        if name=="previz":
            # Match both the position and the tangent of the open-water shot.
            b=(i/120)
            def flight(a0,a1,a2,a3):
                return tuple((1-b)**3*w+3*b*(1-b)**2*x+3*(1-b)*b*b*y+b**3*z
                             for w,x,y,z in zip(a0,a1,a2,a3))
            eye=flight((-52.3,-56.15,5.41),(-41.72,-63.5,7.06),(-12.28,-72.7,1.37),(-5.4,-90.3,3.16))
            aim=flight((-41.39,-28.,3.02),(-37.5,-25.3,2.7),(-8.9,0.,17.44),(-15.,0.,17.11))
            aim=(aim[0]-5.8*sin(b*pi)**2,aim[1],aim[2]-.7*sin(b*pi)**2)
            look(f,eye,aim,33+5.9*(1-b)**2,(x,y,2.),6.7,-.021-.021*sin(b*pi))
        else:
            look(f,eye,aim,33.+2.91*u,LIGHT,5.6,-.021*(1-u))
        return {"beacon":LIGHT, "sun":(sky.SUN[0]*770,sky.CY,sky.SUN[1]*770+7),
                "sail":tuple(vessel.location)}
    s.bake(SETS["coast"],animate)
    water_motion.viewport_resolution=15
    scene.frame_set(3)
