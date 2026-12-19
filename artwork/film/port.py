"""Animate the original layered paper harbour, with a motorized Fresnel optic."""
from math import pi, tau, cos, sin, atan2, exp
import bpy
from mathutils import Vector

from timeline import ART, SETS, smooth, mix, sat, out, lerp, envelope
import studio as s
from studio import (key, slab, box, drum, ring, lamp, lathe, mat, wire, obj, look,
                    grain, AMBER, ICE, WARM, ORIGIN)

B = (.39, .06, 3.855)


def optic():
    s.group("11   /   Fresnel optic • West")
    body = obj("Lighthouse lens • azimuth", loc=B)
    head = obj("Fresnel • housing", loc=(0, -.14, 0), parent=body)
    head.rotation_euler.x = pi / 2
    rotor = obj("Aperture • engraved rotor", parent=head)
    brass = grain(mat("Turned copper", (.65, .245, .042), .245, .89), 610, .09, .00028)
    ni = grain(mat("Gunmetal", (.064, .097, .117), .27, .91), 900, .085, .0002)
    black = mat("Carbon", (.007, .012, .017), .32, .55)
    bright = mat("Silver", (.46, .59, .61), .21, .96)
    tick = mat("Ivory inlay", (.95, .73, .39), .31, .4, .05)
    core = mat("Beacon • filament", (1, .36, .046), .24, .43, .01)
    amber = mat("Beacon • secondary", (1, .126, .006), .2, .76, .01)
    lens = mat("Smoked crystal", (.021, .08, .112), .11, .84, 0, .44)
    s.base(lens).inputs["Emission Color"].default_value = (1., .24, .017, 1)
    for z, r, d, metal in [(-.11, .154, .05, brass), (-.07, .168, .043, ni),
                           (-.025, .177, .052, black), (.003, .175, .016, ni),
                           (.012, .168, .012, black), (.018, .143, .012, ni),
                           (.028, .133, .015, brass), (.036, .127, .013, black)]:
        drum("Diaphragm", (0, 0, z), r, d, metal, .0018, head, 160)
    for i in range(23):
        ring("Thermal rib", (0, 0, -.139+i*.006), .16, .0022,
             brass if i % 7 == 0 else ni, head)
    for r, z, t, metal in [(.173,.011,.0014,bright),(.168,.016,.001,brass),
                            (.16,.018,.00065,brass), (.144,.019,.0012,brass),
                            (.141,.023,.0005,bright),(.134,.027,.0013,bright),
                            (.131,.034,.0014,amber), (.123,.041,.0013,brass)]:
        ring("Bezels", (0, 0, z), r, t, metal, head, 192)
    for i in range(180):
        a = i*tau/180
        w = .010 if i%5 == 0 else .004
        rr = .146+w/2
        box("Scale", (rr*cos(a), rr*sin(a), .0181), (w, .00125, .00045),
            amber if i%15 == 0 else tick, parent=rotor, a=a)
        if i % 15 == 0:
            drum("Lock pin", (.164*cos(a), .164*sin(a), .018), .0024, .0016,
                 bright, .0003, head, 12)
            box("Pin", (.164*cos(a), .164*sin(a), .0189), (.0038, .0007, .00025),
                black, parent=head, a=2*a)
    for j in range(13):
        r = .122 - j*.008
        z = .043 + .028*(1 - (r/.122)**2)
        lathe("Prismatic annulus", (0, 0, z), [
            (r-.009, -.008), (r, -.008), (r, .0002), (r-.0007, .0012),
            (r-.0028, .0023), (r-.0078, .0063), (r-.009, .0065)],
            lens if j % 3 else brass, 192, head, closed=True)
        ring("Concentric illumination", (0, 0, z+.0026), r-.0025,
             .00083 if j not in (1, 6, 11) else .00148, amber if j%3 else core, head, 192)
    lathe("Bullseye", (0,0,.07),
          [(.024*cos(i*pi/32), .017*sin(i*pi/32)) for i in range(17)], core, 128, head)
    for i in range(4):
        a = i*pi/2 + pi/4
        box("Index", (.141*cos(a), .141*sin(a), .027), (.015, .0055, .004),
            brass, .0006, head, a)
        box("Position", (.14*cos(a), .14*sin(a), .029), (.01, .001, .00065),
            core, parent=head, a=a)
    for side in (-1,1):
        for z, r, m in [(.18,.295,brass),(.194,.312,ni),(.201,.319,amber)]:
            ring("Gallery light", (B[0],B[1],B[2]+z*side), r, .0055, m)
        for i in range(48):
            a = i*tau/48
            box("Gills", (B[0]+.306*cos(a), B[1]+.306*sin(a), B[2]+side*.211),
                (.016,.008,.032), ni, .001, a=a)
    for i in range(8):
        a = i*tau/8 + pi/8
        if sin(a) < -.35:
            continue
        x,y = B[0]+.29*cos(a), B[1]+.29*sin(a)
        drum("Support", (x,y,B[2]), .013, .38, ni, .002, n=20)
        drum("Support light", (x,y,B[2]), .0135, .27, amber, n=20)
    keylight = lamp("Vertical ribbon", (.08,-.24,.28), ORIGIN, 2.0, (.028,.41), WARM, parent=body)
    rim = lamp("Cold edge", (-.55,-.36,.18), ORIGIN, 7, (.09,.48), (.23,.78,1.), parent=body)
    rim2 = lamp("Pin stripe", (.5,-.6,-.08), ORIGIN, 3, (.36,.026), (1.,.91,.72), parent=body)
    flash = lamp("Lantern", (0,-.30,0), ORIGIN, .01, .07, (1,.295,.023), 'POINT', body)
    return body, rotor, [core, amber, lens], [keylight, rim, rim2, flash]


def rail(x):
    return -2.12 + .39*cos(x*1.1 + .08) - .10*x


def transport():
    s.group("12   /   Mail train & dispatch boat")
    cars = []
    dark = mat("Paint / midnight", (.009,.023,.031), .25,.5,.02,.38)
    gold = mat("Ferro / orange", (1,.106,.007), .26,.44,.02,.36)
    ivory = mat("Train / chalk", (.87,.8,.68), .28,.22,0,.38)
    warm = mat("Train / cabin", (1,.43,.086), .21,.2,2)
    white = mat("Running light", (1,.79,.45), .27,.18,8)
    blue = mat("Water / glint", (.12,.47,.54),.3,.56,.48)
    metal = mat("Satin aluminium", (.23,.32,.38),.31,.91)
    for j in range(5):
        car = obj("Power car" if j == 0 else "Coach")
        cars.append(car)
        box("Skirt", (0,0,.442), (.337,.15,.052), dark,.015,car)
        box("Livery", (0,0,.514), (.35,.166,.151), gold if j==0 else ivory,.024,car)
        box("Window strip", (0,0,.53), (.352,.17,.052), dark,.013,car)
        box("Express", (0,0,.49), (.329,.169,.012), ivory if j==0 else gold,.004,car)
        box("Roof", (0,0,.591), (.315,.145,.018), metal,.005,car)
        for h in range(6):
            box("Vent", (.1-h*.04,0,.604), (.019,.092,.009), dark,.002,car)
        for k in (-1,1):
            for w in range(6):
                box("Cabin", (.124-.05*w,k*.085,.532), (.032,.003,.032),
                    warm if (w+j)%4 else metal, .0013, car)
            if not j:
                box("Headlight",(.174,.049*k,.481),(.01,.022,.014),white,.003,car)
    boat = obj("Express • Lu Qi")
    hull = [(-.366,-.085),(-.32,-.114),(.18,-.114),(.31,-.071),(.41,0),(.31,.071),
            (.18,.114),(-.32,.114),(-.366,.085)]
    for z,w,h,m in [(.038,1,.102,dark),(.074,1.005,.02,gold),(.106,.98,.05,ivory),
                     (.133,1,.018,metal),(.147,.946,.018,ivory)]:
        slab("Hull", [(x*w,y*w) for x,y in hull], h,(0,0,z),m,.006,boat)
    for z,w,d,h,m in [(.19,.408,.163,.093,ivory),(.239,.415,.168,.066,dark),
                       (.278,.426,.177,.022,gold),(.297,.357,.145,.019,gold)]:
        box("Ferry",(-.052,0,z),(w,d,h),m,.009,boat)
    for side in [-1,1]:
        for k in range(6):
            box("Pilot house",(.104-k*.063,.084*side,.239),(.049,.003,.036),
                warm if k%3 else metal,.0015,boat)
        for x in [-.304,-.194,.098,.206]:
            drum("Rail stanchion",(x,.103*side,.182),.003,.064,metal,parent=boat,n=8)
        wire("Handrail", [(-.31,.103*side,.213),(.206,.103*side,.213),(.353,0,.213)],
             .003, metal, boat)
        for x in [-.276,-.156,.147]:
            ring("Fender", (x,.115*side,.089),.027,.008,dark,boat,28).rotation_euler.x=pi/2
        for r in range(6):
            pts = []
            for t in range(38):
                d = t/37
                x = -.318-.12*r-d*(1.88-.13*r)
                y = (.081+.017*r+.316*d+.056*sin(.2*t+r)*d)*side
                pts.append((x,y,.008+.002*sin(r+t)))
            wire("Wake",pts,.003 if r else .0055,blue if r%2 else metal,boat)
    drum("Aerial",(-.04,0,.392),.007,.176,dark,.001,boat,12)
    drum("Signal",(-.04,0,.48),.012,.024,white,.001,boat,16)
    box("Pennant",(-.095,0,.447),(.114,.005,.047),gold,.001,boat)
    box("Blue pennant",(-.073,0,.447),(.045,.006,.047),blue,.001,boat)
    lamp("Cabin pool", (.16,0,.207), (.17,0,.12), .085,.035, WARM,'POINT',boat)
    return cars, boat

def build(*, game=False, volume=False):
    scene = s.start("Port", ART/"harbor.blend")
    parts = {c.name[:2]: list(c.objects) for c in bpy.data.collections}
    # Replace only the original still-life lantern, five cars and two ferries.
    for o in parts['04'][43:55] + parts['04'][-1:] + parts['07'][-15:] + parts['08'][45:61]:
        o.hide_render = True
        o.hide_viewport = True
    radios = [tuple(o.location) for o in parts['09'] if o.active_material.name=="glass"]
    bg = scene.world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (.16,.28,.41,1)
    parts["02"][0].scale = (8,8,1)
    s.lens()
    body, rotor, lights, strips = optic()
    cars, ship = transport()
    # Match the desk model's palette, with anisotropic water and a row of quay lights.
    sea = bpy.data.materials.get("Sea")
    s.base(sea).inputs["Roughness"].default_value=.33
    s.base(sea).inputs["Metallic"].default_value=.55
    grain(sea, 6.6, .26,.009, (.26,2.1,.48))
    grid = bpy.data.materials["grid"]
    s.base(grid).inputs["Emission Color"].default_value=(.055,.22,.28,1)
    s.base(grid).inputs["Emission Strength"].default_value=.28
    s.group("13   /   Port lights")
    port = mat("Pilot lamps",(1,.22,.016), .3, .2, 4)
    border = mat("Light rail",(1,.164,.008),.32,.15,1.8)
    # Continue the mail pier through the tidal flats into clear water.
    for k in range(6):
        y=-2.9175-.17*k
        box("Pier deck",(-3.09,y,.115),(.265,.168,.108),bpy.data.materials['slate'],.004)
        for side in [-1,1]:
            box("Pier trim",(-3.09+.12*side,y,.171),(.02,.157,.007),bpy.data.materials['Parchment'])
            if not k%2 or k==5:
                drum("Pile",(-3.09+.118*side,y,.12),.023,.24,bpy.data.materials['plaster'],n=12)
    for x,y in [(-3.66,-3.08), (-3.09,-3.7675), (2.8,-3.625)]:
        for k in (-1,1):
            drum("Mooring", (x+.118*k,y,.246),.022,.026,port,.003,n=16)
        lamp("Port pool", (x,y-.05,.28), (x,y,0),1,.13,AMBER,'POINT')
    for k in (-1,1):
        wire("Edge guide",[(x/40,rail(x/40)+.093*k,.336) for x in range(-260,261)],
             .0045, border)
    beams = [lamp("Village light", (x,y,z), (x,y,0), p, .42, (1,.215,.045),'POINT')
             for x,y,z,p in [(-3.6,-1.4,.96,12),(2.86,-1.83,1.16,20),(-1.36,-.6,1.36,8)]]
    studio = parts["01"][1:]
    edge = lamp("Dawn strip", (1.3,6.5,4.55), (1.,-3.,.4), 550,(10.,1.8),(1.,.46,.12))
    kick = lamp("Cold strip",(-6.,-6.,2.9),(-2.,-2.,0),140,(5.,1.25),(.54,.8,1.))
    if game:
        from voyage import board
        play = board()
    if volume:
        from volume import binding
        opening = binding(parts)
    def animate(shot, f, p, i):
        t = sat(p)
        start = (shot=="optic")
        join=smooth(i,72,88) if shot=="volume" else 0
        lens_time=i/119 if shot=="volume" else p
        dim = .038 if start else mix(.11,.81,out(p,0,.64)) if shot=='island' else .72
        if shot=='volume':
            dim=mix(.805,.038,join)
        if shot=='stay':
            dim=.27
        if shot=='play':
            dim=.24+.28*smooth(p,.05,.6)
        if shot=='leave':
            dim=.95
        key(bg.inputs[1],"default_value",.28*dim,f)
        key(studio[0].data, "energy", 645*dim,f)
        key(studio[1].data, "energy", 1030*dim,f)
        key(studio[2].data, "energy", 148*dim,f)
        key(edge.data,"energy", (80 if shot=='stay' else 560)*dim,f)
        key(kick.data,"energy",152*dim,f)
        power=envelope(p,(0,.001),(.25,.025),(.5,.05),(.7,.26),(.88,.48),(1,3.8)) if start else (
            1.1+1.4*(1-out(p,0,.18)) if shot=='island' else 1)
        if shot=='volume':
            power=mix(power,envelope(lens_time,(0,.001),(.25,.025),(.5,.05),(.7,.26),(.88,.48),(1,3.8)),join)
        for l,m in zip(lights,[21.,6.5,3.25]):
            key(s.base(l).inputs["Emission Strength"], 'default_value', m*power, f)
        for o,m in zip(strips, [2.8, 5.1, 1.8, 4.2*power]):
            key(o.data,'energy',m,f)
        # Both cameras arrive at the moving Fresnel with the same lens axis.
        optic_yaw = mix(-.29, .115, sat(lens_time))
        yaw = optic_yaw if start else .115 + .71*sin(t*4.8)
        if shot=='volume':
            target_yaw=mix(.115,optic_yaw,smooth(i,52,78))
            yaw=mix(.64,target_yaw,smooth(i,42,80))
        key(body,"rotation_euler",(0,0,yaw),f)
        key(rotor,"rotation_euler",(0,0,-.69*lens_time - smooth(lens_time,.42,.82)*.54),f)
        # Lateral tracking as the mail train crosses the causeway.
        tx = {'island':mix(-4.75, .34, p), 'rail':mix(.36,3.13,p)}.get(shot,mix(-1.2,1.97,p))
        for j,c in enumerate(cars):
            x=tx-j*.375
            y=rail(x)
            key(c,"location",(x,y,.003),f)
            key(c,"rotation_euler",(0,0,atan2(rail(x+.002)-rail(x-.002),.004)),f)
        if shot=='play':
            pos=(-3.086,-4.064,.008)
            a=-.198
        elif shot in ('leave','stay'):
            tmove = (p*.55+smooth(p)*.45) if shot=='leave' else 0
            a = -.135 - .18*sin(tmove*pi)
            pos = (-3.06+2.22*tmove,-4.04-.68*tmove,.006)
        elif shot=="boat":
            a = mix(-.35,.025,p)
            pos = (-2.87+2.52*p, -4.195-.42*p-.096*sin(p*pi), .007)
        else:
            a = -.28
            pos = (-3.12+.5*t, -4.02-.125*t,.006)
        key(ship,'location',pos,f)
        key(ship,'rotation_euler',(.008*sin(p*14),.014*sin(p*17),a),f)
        for o in ship.children:
            if o.name.startswith('Wake'):
                key(o,"hide_render",shot in ('stay','play'),f)
                amount=.17+.83*smooth(t,0,.54) if shot=="leave" else 1
                key(o,"scale",(amount,amount,1.),f)
                key(o,"location",(-.31*(1-amount),0,0),f)
        center=(B[0]+.225*sin(yaw), B[1]-.225*cos(yaw),B[2])
        tracking = {"optic":center, "beacon":B, "bow": (pos[0],pos[1],.28),
                    "train":(tx,rail(tx),.55), "dock":(-3.09,-3.7675,.26)}
        tracking.update({f"mast{k}":r for k,r in enumerate(radios)})
        if shot=='play':
            tracking.update(play(f,p,i))
            return tracking
        if shot=='volume':
            tracking.update(opening(f,p,i,center))
            return tracking
        if start:
            u=.5*t+.5*smooth(t)
            eye=lerp((.855,-.544,3.96),(.548,-1.27,3.844),u)
            look(f,eye,center, mix(65,73,u), center, mix(3.8,3.,u),
                 mix(-.205,.028,u), (-.203+.213*smooth(t,.71,1.),0))
        if shot=="island":
            u=.65*out(p,0,.92,3)+.35*t
            r=1.86+16.55*u
            a=.1+.47*sin(t*2.82)
            eye=(.39+r*sin(a),.06-r*cos(a), 4.01+6.04*u)
            target=lerp((.39,.06,3.855),(-1.82,0,1.71),smooth(t,0,.86))
            focus=lerp(B,(0,-.93,.72),u)
            look(f,eye,target, mix(59,39,u),focus,mix(2.1,3.1,u),.028*(1-u))
        if shot=="rail":
            p1=(tx,rail(tx),.51)
            eye=(tx+1.07-.86*p,rail(tx)-1.03-.84*p,.693+.51*p)
            target=(tx-.32,rail(tx-.25),.544)
            look(f,eye,target,51,p1,1.58, -.036-.064*p)
        if shot=='boat':
            eye=(pos[0]+2.35-2.64*(.6*t+.4*smooth(t)),pos[1]-1.9-.96*t,.71+1.05*t)
            target=(pos[0]-.11,pos[1],.26)
            look(f,eye,target,62,(pos[0],pos[1],.2),2.44, .055*(1-t),(-.183*t,0))
        if shot in ('leave','stay'):
            u=t if shot=='leave' else t*.74
            x,y,_=pos
            eye=(x-1.3+1.53*u,y-3.92-.18*u,4.07-1.40*u)
            target=(x+.16-.38*u,y+.32-.31*u,.15)
            if shot=='stay':
                target=lerp(target,(-3.54,-4.,.16),smooth(p,.57,1.))
            look(f,eye,target, 52 + 17*smooth(p,.64,1.)*(shot=='stay'),
                 (pos[0],pos[1],.14),3.35, .03-.055*u)
        return tracking
    s.bake(SETS['voyage' if game else 'volume' if volume else 'harbor'],animate)
