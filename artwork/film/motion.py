"""The story engine, authored as a moving interface for the concept film."""
from math import tau,pi,sin,cos,hypot
from functools import lru_cache
import random
import numpy as np
import skia as sk

from timeline import sat,out,smooth,mix,lerp,OUT,IMAGES,PICK
from graphics import (Canvas,rect,paint,color,polar,curve,font,INK,WHITE,GOLD,MINT,
                      DARK,ORANGE,IVORY,BG,FOG)
from finish import (film,plate,metadata,glints,label,bracket,texture,caption,cross,
                    shade,wipe,carrier,lightcut,lensflare,COLD,PAPER,RED,FAINT,BLACK)


def signalfield(v,t,alpha=1,seed=1731):
    """Four depth layers, each with its own parallax orbit and a slowly travelling pulse."""
    rng=random.Random(seed)
    for k in range(4):
        field=[]
        for j in range(35):
            x=rng.uniform(-.74,.74)*v.w
            y=rng.uniform(-.8,.8)*v.h
            z=(k+1)*.12+rng.random()*.19
            a=t*.0032*z
            scale=1+(1-smooth(t,-44,56))*.24*z
            p=(v.w*.5+scale*(x*cos(a)-y*sin(a)),v.h*.51+scale*(x*sin(a)+y*cos(a)))
            field.append((p,z))
        for j,((x,y),z) in enumerate(field):
            c=GOLD if j%5==0 else COLD
            opacity=alpha*(.37+.19*sin(t*.077+j))*(.51+z)
            v.glow(x,y,27*z,c,opacity*.61)
            v.dot(x,y,z*5.1,c,opacity*.92)
            if j%4==0:v.dot(x,y,15*z,c,opacity*.78,1)
            for (x1,y1),d in field[j+1:]:
                if (x1-x)**2+(y1-y)**2<460**2:
                    v.line(x,y,x1,y1,c,opacity*.35,1.1)
                    if j%8==0:
                        a=(t/86+j/5)%1
                        v.dot(mix(x,x1,a),mix(y,y1,a),1.65,c,opacity)


def round_image(v,path,x,y,r,crop):
    with v.group():
        v.c.clipPath(sk.Path().addCircle(x,y,r),doAntiAlias=True)
        v.image(path,x-r,y-r,r*2,r*2,crop=crop)


def disc(v,name,x,y,r):
    if name=='keeper':
        round_image(v,IMAGES/'west-light.png',x,y,r,(233,60,930,930))
    if name=='letter':
        # The frame origin of the seal was exported by the Blender camera.
        cx,cy,_=metadata('seal',45)['seal']
        round_image(v,plate('seal',45,1152),x,y,r,((cx-242)*.6,(cy-241)*.6,298,298))
    if name=='courier':
        round_image(v,plate("boat",44,1152),x,y,r,(419,78,578,578))
    if name=='tower':
        round_image(v,plate('island',34,1152),x,y,r,(473,102,271,271))
    if name=='father':
        # The broken bronze pendant from the illustrated character.
        v.dot(x,y,r,'4A2419')
        with v.group(x,y,-11,r/36):
            v.poly([(-24,-23),(24,-23),(24,8),(11,23),(-24,23)],GOLD,1,3.5)
            v.poly([(-15,11),(-15,-9),(13,-9),(13,-2),(-8,-2),(-8,11),(7,11),(7,6),(13,6)],
                   GOLD,1,3,False)
            v.line(0,-15,0,-5,GOLD,1,3)
            v.line(0,2,0,15,GOLD,1,3)
    if name=='port':
        v.dot(x,y,r,DARK)
        with v.group(x,y,0,r/43):
            v.dot(0,-22,5,MINT,.99,3.7)
            v.line(0,-18,0,25,MINT,1,4)
            v.line(-14,-11,14,-11,MINT,1,3.7)
            v.bez([(-24,3),(-21,22),(-6,17),(0,27)],1,MINT,1,3.5)
            v.bez([(24,3),(21,22),(6,17),(0,27)],1,MINT,1,3.5)
            v.poly([(-26,-2),(-17,7),(-28,9)],MINT)
            v.poly([(26,-2),(17,7),(28,9)],MINT)


def node(v,x,y,r,kind,name,phase,alpha=1):
    if phase<=0 or alpha<=0: return
    c=ORANGE if kind in ('letter','courier','father') else MINT
    u=out(phase,0,15)
    main=kind=='letter'
    with v.group(x,y,0,.23+.77*u):
        v.glow(0,0,r*2.55,c,.19*alpha)
        v.dot(0,0,r+14,BLACK,.9*alpha)
        v.dot(0,0,r+14,c,.38*alpha,1.4)
        v.arc(0,0,r+15,phase*.71,142*u,c,alpha,3.1)
        v.arc(0,0,r+15,phase*.71+180,58*u,c,alpha,3.1)
        if main:
            carrier(v,0,0,phase,292,.61,ORANGE)
            for j in range(64):
                a=phase*.003+j*tau/64
                v.line(*polar(0,0,r+24,a),*polar(0,0,r+(38 if j%4==0 else 29),a),GOLD,.64,1.41)
        disc(v,kind,0,0,r)
        v.dot(0,0,r,c,.83*alpha,2.7)
        size=42 if main else 38
        width=len(name)*size+45
        v.box(-width/2,r-4,width,size+23,INK,.96*alpha,0,4)
        v.box(-width/2,r-4,width,size+23,c,.64*alpha,1.23,4)
        v.word(name,0,r+size,size,IVORY,u*alpha,700,align='center')


def link(v,start,end,bend,text,p,i,c,tx=.5,alpha=1):
    if p<=0 or alpha<=0:return
    x,y,b=start
    q,w,r=end
    dx,dy=q-x,w-y
    length=hypot(dx,dy)
    px,py=-dy/length*bend,dx/length*bend
    path=[(x,y),(x+.29*dx+px,y+.29*dy+py),(x+.71*dx+px,y+.71*dy+py),(q,w)]
    v.bez(path,sat(p),c,alpha*.27,8,6,True)
    v.bez(path,sat(p),c,alpha*.94,2.67)
    u=sat(p) if p<1 else (.1+i*.019)%1
    k=curve(*path,u)
    v.glow(*k,22,c,.77*alpha)
    v.dot(*k,4,WHITE,alpha)
    if p>.72:
        where=tx+.149
        center=curve(*path,where)
        farther=curve(*path,where+.01)
        direction=np.arctan2(farther[1]-center[1],farther[0]-center[0])
        with v.group(*center,direction*180/pi):
            v.poly([(-12,-7),(9,0),(-12,7),(-8,0)],c,alpha)
    if p>.48:
        k=smooth(p,.48,.94)*alpha
        cx,cy=curve(*path,tx)
        width=len(text)*31+30
        v.box(cx-width/2,cy-24,width,48,INK,k*.95,r=4)
        v.word(text,cx,cy+11,31,c,k,620,align="center")


def topology(v,i):
    v.gradient((440,0),(1280,1080),[(0,'081A21',1),(.49,'071218',1),(1,'09242B',1)])
    v.glow(960,498,838,'095866',.29,.86)
    texture(v,i,opacity=.19,step=52)
    signalfield(v,i,.56)
    alpha=1-smooth(i,104,120)
    # The copper seal lands in the centre. New relationships appear in causal order.
    z=1.+.84*(1-out(i,0,56))-.024*smooth(i,59,107)
    with v.group(960,558,0,z):
        for j in range(3):
            r=255+110*j
            with v.group(rot=12*j-13+i*.081,sy=.897-j*.083):
                v.dot(0,0,r,'5FC4C5',.21,1.25)
                v.arc(0,0,r,-110+j*128+i*.36,34,FOG,.58,1.9)
        n={
           'letter': (0,-7,128),'keeper':(-572,-12,99),
           'father':(-20,-363,64),'courier':(564,-11,97),
           'tower':(-342,293,67),'port':(363,292,65)
        }
        for a,b,text,bend,delay,c,pos in [
            ('father','keeper','父女',76,10,MINT,.47),
            ('keeper','tower','值守',113,17,MINT,.53),
            ('father','courier','托付',-72,28,ORANGE,.49),
            ('father','letter','寄出',0,22,GOLD,.49),
            ('courier','letter','携带',-57,36,ORANGE,.46),
            ('letter','keeper','收信人',25,47,GOLD,.51),
            ('port','courier','已放行',69,53,MINT,.49)]:
            link(v,n[a],n[b],bend,text,(i-delay)/17,i-delay,c,pos)
        for k,name,t in [('port','港务处',49),('tower','西灯塔',22),
                         ('father','沈舟',12),('keeper','沈澄',8),
                         ('courier','陆七',30),('letter','密信',-4)]:
            node(v,*n[k],k,name,i-t)
    v.glow(957,576,1350,ORANGE,.34*(1-smooth(i,0,18)))
    label(v,'03  /  RELATIONSHIPS',113,115,i,ORANGE,alpha)
    caption(v,'关系图谱',107,217,81,i-3,IVORY,760,alpha=alpha)
    p=smooth(i,3,19)*alpha
    v.dot(1502,109,6,MINT,p)
    v.dot(1502,109,15+6*sin(.15*i),MINT,p*.41,1.5)
    v.word('Agent 正在推演',1532,121,34,IVORY,p,580)
    v.word('场外行动',1802,168,26,FOG,p,470,align='right',tracking=3)
    if i>103:
        u=smooth(i,103,121)
        v.dot(960,541,135*u+1190*u**3,PAPER,u**.43)
        v.dot(960,541,142*u+1190*u**3,ORANGE,u,3)


def time_icon(v,k,x,y,c):
    with v.group(x,y):
        if k==0:
            v.poly([(-20,-4),(-6,-4),(-6,-17),(10,-17),(10,-4),(22,-4),(13,9),(-12,9)],c,1,2.8)
            v.line(-21,18,20,18,c,1,2.6)
        elif k==1:
            v.dot(0,0,6,c)
            for r in (13,22):
                v.arc(0,0,r,-55,110,c,1,3.35)
                v.arc(0,0,r,125,110,c,1,3.35)
        else:
            v.poly([(-21,-16),(-6,-16),(0,-10),(6,-16),(21,-16),(21,13),(5,13),(0,18),(-5,13),(-21,13)],c,1,2.8)
            v.line(0,-9,0,18,c,1,2.4)


def clocks(v,i):
    v.box(0,0,1920,1080,PAPER)
    texture(v,0,'10363D',.13,43)
    for j in range(26):
        y=652+j*7
        angle=.025*i+j*.095
        v.bez([(-60,y-80*sin(angle)),(484,901-152*cos(angle)),(1454,239+j*21),(1985,704+86*sin(angle))],
              1,'0C7E83',.084,1)
    a=1-smooth(i,105,120)
    label(v,'04  /  TIMELINE',119,137,i-1,RED,a,True)
    caption(v,'一封信，',112,290,105,i-2,INK,730,alpha=a)
    caption(v,'三种时间。',534,290,105,i-6,RED,810,alpha=a)
    v.logo(1699,92,102,INK,a)
    delay=15
    v.box(121,645,1678*out(i,7,80),2,INK,.51)
    for j in range(179):
        x=121+9.4*j
        y=16 if j%6==0 else 7
        v.line(x,645-y,x,645+y,INK,.46*smooth(i,8+.26*j,15+.26*j),1.1)
    for j,(category,text,detail,c) in enumerate([
            ('事件发生','18:00','陆七带信离港',RED),
            ('人物得知','18:07','沈澄收到离港通报','007875'),
            ('读者知晓','第二章','读者第一次看到密信',INK)]):
        t=i-delay-j*19
        if t<0:continue
        u=out(t,0,17)
        x=355+605*j
        v.dot(x,645,43,PAPER)
        v.dot(x,645,34*u,c)
        v.dot(x,645,46*u,c,.43,1.52)
        if t<34:
            v.dot(x,645,44+out(t,0,36)*79,c,(1-smooth(t,4,34))*.72,2.4)
        with v.group(x,645,0,u):time_icon(v,j,0,0,PAPER)
        if j==2:
            caption(v,text,x,557,98,t-1,c,750,align='center',alpha=a,track=5)
        else:
            with v.group(x,556,clip=(-225,-148,450,186)):
                val=text if t>10 else ('18:'+str(int((10-t)*5+j*7)).zfill(2))
                v.word(val,0,(1-u)*98,137,c,a*u,630,'num','center',-1)
        caption(v,category,x,805,56,t-3,INK,660,align='center',alpha=a)
        caption(v,detail,x,884,38,t-5,'2E474C',480,align='center',delay=.57,alpha=a)
    u=smooth(i,106,120)
    if u:
        v.dot(960,645,1204*u**1.6,RED)


def rewind(v,i):
    v.box(0,0,1920,1080,RED)
    v.glow(887,541,1346,'FF921A',.32)
    u=out(i,-1,36,3)
    a=1-smooth(i,50,61)
    for radius in [337,369,394,492,579,596,724]:
        v.dot(960,536,radius+(1-u)*240,INK,.15,1.65)
    for j in range(180):
        angle=j*tau/180-u*4.
        r=495+(1-u)*302
        v.line(*polar(960,536,r,angle),*polar(960,536,r+(39 if j%15==0 else 22 if j%5==0 else 8),angle),
               INK,.43,3 if j%15==0 else 1.7)
    p=polar(960,536,541,-pi/2-tau*u)
    v.dot(*p,10,INK)
    v.glow(*p,121,GOLD,.84)
    v.code('T I M E   S H I F T',960,276,25,INK,a*u,'center',4,700)
    delta=round(60*sat(i,1,30))
    val='-'
    text=f'{val} 00:{delta//60:02d}:{delta%60:02d}'
    v.word(text,960,555+21*(1-u),215,INK,.96*a*u,650,'num','center',-3)
    caption(v,'如果封港令早到一分钟？',960,743,91,i-2,INK,770,align='center',delay=.84,
            duration=10,track=1,alpha=a)
    k=smooth(i,49,61)
    v.box(960-960*k,0,1920*k,1080,INK)


def arrow(v,x,y,scale=1):
    path=[(0,0),(2,40),(13.1,29),(21,47),(29,43),(21,26),(36,24)]
    with v.group(x,y,-9,scale):
        v.poly(path,INK,.67,5,True,4)
        v.poly(path,WHITE)
        v.poly(path,INK,1,2.25)


def choices(v,i,vision=False):
    p=smooth(i,116,140)
    a=1-smooth(i,104,122)
    xcut=960-960*p
    reveal=out(i,0,18)
    # Same day, same pier. Openout uses the full negative space recorded for this shot.
    if xcut>0:
        with v.group(clip=(0,0,xcut,1080)):
            film(v,'leave',i,crop=(480+128*p,0,960,1080),place=(-960*p,0,960,1080))
    with v.group(clip=(xcut,0,1920-xcut,1080)):
        film(v,'stay',i,place=((1-p)*480,0,1920,1080))
    shade(v,.31)
    wipe(v,0,0,1920,526,'top',.85*a)
    wipe(v,0,619,1920,461,'bottom',.94*a)
    for offset,channel,stamp,title,body,col in [
            (0,'A','18:01','封港令晚到','陆七带信出海',IVORY),
            (960,'B','18:00','提前一分钟封港','陆七把信藏进灯塔',GOLD)]:
        x=offset+93
        v.word(channel,x,169,94,col,a*reveal,690,'num')
        v.line(x+85,101,x+85,171,col,a*reveal*.55,1.6)
        v.word(stamp,x+115,162,62,col,a*reveal,650,'num','left',2)
        if vision:
            v.word('封港令送达',x+323,156,38,col,a*reveal,610,tracking=2)
        else:
            v.word('世界线试演',offset+864,151,30,IVORY,.93*a*reveal,510,align="right",tracking=3)
        caption(v,title,x,861,68,i-7-offset/174,col,750,alpha=a)
        caption(v,body,x+3,951,45,i-14-offset/140,IVORY,530,alpha=a)
    if i<140:
        v.box(xcut-2.5,0,5,1080,ORANGE if i>101 else IVORY,.82)
        v.box(xcut-4,0,8,1080,ORANGE,.4,blur=10)
        v.dot(xcut,539,42,INK)
        v.dot(xcut,539,42,IVORY,.86,2)
        v.word('或',xcut,551,31,IVORY,.93,670,align='center')
    hover=smooth(i,83,96)

    btn=out(i,62,78)*a
    scale=1-.044*math_bump(i,PICK,3)
    if btn>0:
        with v.group(1687,900,0,scale):
            v.box(-117,-57,234,114,ORANGE,btn*(.82+.18*hover),r=5)
            v.box(-117,-57,234,114,WHITE,btn*hover,2.5,5)
            v.word('已采纳' if i>=PICK else '采纳',0,16,43,INK,btn,770,align='center')
        if i>=70:
            k=smooth(i,70,100)
            arrow(v,1478+252*k,1101-187*k,1.16)
        if i>=PICK:
            v.dot(1728,914,out(i,PICK,125)*144,IVORY,1-smooth(i,PICK,124),2.3)
    if i>=PICK:
        u=out(i,PICK,123)
        bracket(v,xcut+24,24,1920-xcut-48,1032,68,ORANGE,u*(1-p),5.)
    # Push from split-screen to the adopted branch.
    wipe(v,0,0,1192,1080,'left',.83*p)
    if vision:
        from titles import heading
        heading(v,118,394,'05','世界线试演',i-126,ORANGE)
    else:
        label(v,'05  /  CANON',121,393,i-128,ORANGE)
    caption(v,'正史，由你决定。',108,548,94,i-129,IVORY,790,delay=.72,duration=9)
    if i>132:
        b=out(i,132,148)
        v.box(121,623,324*b,72,ORANGE,b,0,3)
        with v.group(147,659,0,b):
            v.poly([(0,0),(10,11),(32,-11)],INK,1,5.19,False)
        v.word('已采纳世界线 B',199,671,30,INK,smooth(i,139,148),690)
    if i>171:
        k=smooth(i,171,181)
        v.poly([(-490,-10),(2580*k-350,-10),(2490*k,1093),(-10,1093)],'EBDEC2',.96*k)


def math_bump(t,center,width):
    return max(0.,1.-abs(t-center)/width)**2
