"""The letter, the moving storyboard monitor and the final brand signature."""
from functools import lru_cache
from math import pi,tau,sin,cos
import cv2
import numpy as np
import skia as sk

from timeline import OUT, smooth, mix, out, sat
from graphics import (Canvas,bitmap,rect,paint,color,polar,curve,INK,WHITE,GOLD,MINT,
                      DARK,ORANGE,IVORY,BG,FOG)
from finish import (film,plate,metadata,glints,label,bracket,texture,caption,cross,
                    shade,wipe,carrier,lightcut,lensflare,COLD,PAPER,RED,FAINT,BLACK)


def note(v,i):
    film(v,'letter',i)
    shade(v,.24)
    glints(v,i,.4,58)
    v.box(0,0,1920,1080,'F7EBCC',.62*(1-smooth(i,0,11)))
    a=smooth(i,80,91)
    if a>0:
        v.box(0,0,1920,1080,INK,.94*a)
        v.glow(1335,531,922,MINT,.35*a,.63)


@lru_cache(maxsize=1)
def wave():
    return np.load(OUT/'Audio'/'West Light.npy')


def scope(v,x,y,w,h,i,sound=None,start=1170):
    sound=wave() if sound is None else sound
    pos=int((start+i)*8)
    for k in range(214):
        p=x+w*(k/214)
        amplitude=np.mean(sound[pos-511+k*5:pos-505+k*5])
        size=max(.024,min(1,amplitude*1.8))*h*.5
        v.line(p,y-size,p,y+size,MINT if k<103 else FOG,.93 if k<103 else .58,5)
    v.line(x,y,x+w,y,MINT,.38,1.6)


def pencil(pic):
    # Tone fields, hatch lines and edge strokes are recomputed from the animated shot.
    bgr=pic.toarray(colorType=sk.ColorType.kBGRA_8888_ColorType)[:,:,:3]
    bgr=cv2.resize(bgr,(1440,810),interpolation=cv2.INTER_AREA)
    gray=cv2.cvtColor(bgr,cv2.COLOR_BGR2GRAY)
    gray=cv2.GaussianBlur(gray,(5,5),1.4)
    outline=cv2.subtract(cv2.GaussianBlur(gray,(0,0),5.8),gray)
    row,col=np.ogrid[:810,:1440]
    hatch=(((row+col)%9)<2).astype('float32')*(.46-gray.astype('float32')/530.)
    hatch+=(((col-row)%10)<2).astype('float32')*np.clip(.56-gray.astype('float32')/200.,0,.55)
    amount=np.clip(.102+outline*.027+hatch*.61+(256.-gray)/740.,.04,1)
    pigment=np.array([239,245,239],dtype=np.float32)
    graphite=np.array([60,62,28],dtype=np.float32)
    value=(pigment+(graphite-pigment)*amount[...,None]).astype('uint8')
    return bitmap(cv2.cvtColor(value,cv2.COLOR_BGR2BGRA))


@lru_cache(maxsize=10)
def thumb(name,i):
    return plate(name,i,464)


def screen(v,i,sound=None,start=1170,pictures=None):
    # Continuous perspective transform. At frame 120 the pane is the entire camera.
    u=out(i,-11,29)
    push=smooth(i,86,120)
    alpha=1-smooth(i,76,108)
    px=mix(-.000055+.000026*u,-.000019,sat(i,36,85))*(1-push)
    x=mix(879-76*u-21*sin(i*.027),0,push)
    y=mix(260-82*u+9*sin(.047*i),0,push)
    size=mix(.449+.038*u+.021*sat(i,18,92),1,push)
    dy=(-.026+.004*u+.012*sat(i,45,96))*(1-push)
    xx=(mix(1833.,1920.,push)*(1+px*1920)-x)/1920
    matrix=sk.Matrix.MakeAll(xx,0,x,dy,size,y,px,0,1.)
    with v.group():
        v.c.concat(matrix)
        v.box(-22,-111,1964,1531,'08151C',.94*alpha,r=11)
        v.box(-22,-111,1964,1531,'71C5C8',.5*alpha,2,11)
        v.logo(11,-84,73,ORANGE,alpha)
        v.code('06  /  WEST LIGHT',125,-43,34,IVORY,alpha,tracking=4)
        v.word('归航',1826,-44,38,IVORY,alpha,620,align="right",tracking=5)
        v.dot(1863,-57,9,MINT,alpha)
        w=min(3840,max(1152,v.surf.width()))
        pic=plate('previz',i,w)
        v.image(pic,0,0,1920,1080)
        if i>88:
            key=smooth(i,88,120)
            pt=metadata('previz',i)
            x0,y0,_=pt['beacon']
            sunx,suny,_=pt['sun']
            shade(v,.12*key)
            lensflare(v,x0,y0,229,.43*key)
            v.glow(sunx,suny,425,'FF8A2F',.09*key)
            v.glow(sunx,suny,135,'FFBE68',.16*key)
        line=1920*smooth(i,16,72)
        if i<72:
            with v.group(clip=(line,0,1920-line,1080)):
                v.image(pencil(pic),0,0,1920,1080)
            v.line(line,0,line,1080,ORANGE,1,6)
            v.glow(line,540,109,ORANGE,.82,13)
        bracket(v,39,39,1842,1002,70,IVORY,alpha,3)
        v.box(31,935,352,89,INK,.87*alpha)
        v.code(f'00:00:{i//24:02d}:{i%24:02d}',62,995,47,IVORY,alpha,tracking=1.7)
        v.box(-2,-1,1924,1082,IVORY,.56*alpha,1.5)
        if i<111:
            pictures=pictures or [('optic',48),('island',91),('seal',67),('boat',56),
                      ('profile',61),('letter',55),('previz',36),('dawn',67)]
            with v.group(clip=(0,1102,1920,294)):
                for j,(name,frame) in enumerate(pictures):
                    v.image(thumb(name,frame),j*292-i*3.9,1107,282,156,alpha*.95)
                scope(v,0,1333,1920,108*alpha,i,sound,start)
                v.line(935,1106,935,1400,ORANGE,alpha,6)
                v.poly([(913,1102),(957,1102),(935,1131)],ORANGE,alpha)


def vision(v,i):
    v.gradient((0,0),(1599,885),[(0,INK,1),(.46,'0F3039',1),(1,'061016',1)])
    texture(v,i,opacity=.19,step=48)
    v.glow(1752,96,1042,COLD,.185)
    v.glow(917,872,694,ORANGE,.094)
    glints(v,i,.76,75,94,MINT)
    for j in range(12):
        a=sin(i*.029+j*.148)
        v.bez([(-83,834+j*29),(440,778+a*129),(851,1098+a*31),(1910,5)],
              out(i,j-5,54),COLD,.12,1.47)
    a=1-smooth(i,76,98)
    label(v,'06  /  CONCEPT',116,267,i-1,MINT,a)
    v.word('多模态生成  ·  概念演示',118,348,35,MINT,smooth(i,4,19)*a,610,tracking=2)
    caption(v,'从一行字，',111,506,104,i-6,IVORY,720,alpha=a)
    caption(v,'到一幕戏。',111,642,113,i-15,IVORY,800,alpha=a)
    for j,text in enumerate(('分镜','配乐','影像')):
        t=i-j*13
        start=120+179*j
        u=out(t,21,38)
        v.line(start,760,start+143*u,760,ORANGE if j==2 else MINT,a,3)
        v.code('0'+str(j+1),start,824,21,FOG,u*a)
        v.word(text,start+47,824,40,IVORY,u*a,590)
    screen(v,i)
    v.box(0,0,1920,1080,INK,.82*(1-smooth(i,0,9)))


def afterlight(v,name,i,alpha=1):
    film(v,name,i)
    p=metadata(name,i)
    x,y,_=p['beacon']
    a,b,_=p['sun']
    v.glow(a,b,425,'FF8A2F',.19*alpha)
    v.glow(a,b,135,'FFBE68',.37*alpha)
    shade(v,.27*alpha)
    angle=-.071-.16*sin((i-41)*.011)
    v.poly([(x,y),(x+1246,y+1246*(angle-.063)),(x+1246,y+1246*(angle+.063))],
           'FFD06B',.3*alpha,0,True,12,True)
    lensflare(v,x,y,229,.96*alpha)


def coast(v,i):
    afterlight(v,'dawn',i, .45+.55*smooth(i,0,28))
    a=1-smooth(i,125,144)
    p=metadata('dawn',i)
    x,y,_=p['beacon']
    v.glow(x,y,1447,'F5BD74',.39*smooth(i,131,150))
    v.glow(x,y,1273,'FFF9DA',smooth(i,132,152)*.47)
    v.glow(480,367,853,'FFE8BF',.29*smooth(i,24,71)*a,.46)
    caption(v,'你写下一句，',109,289,80,i-31,'0D232B',580,'serif',alpha=a,track=3)
    caption(v,'整个世界随之而动。',105,424,94,i-51,INK,780,alpha=a,track=1)
    v.box(115,487,128*out(i,62,99),6,RED,a)
    lightcut(v,i-150,8,x,y)


def brandplate(v,i,center_y,ease,scale=1):
    # Match the studio void to the edges of the actual lit 3D mark.
    pic=plate('mark',i,v.surf.width() if v.w==1920 else 1920)
    v.image(pic,0,0,v.w,v.h,crop=(2,2,1,1))
    width=1920*scale*mix(1,.394,ease)
    v.image(pic,(v.w-width)/2,center_y-width*.5625/2,width,width*.5625)
    v.glow(v.w*.5,center_y,520,ORANGE,.046+.056*(1-ease),.77)
    v.glow(81,59,1513,'197187',.096)
    v.glow(v.w-4,v.h,1277,'0C6E82',.08)


def identity(v,i):
    zoom=smooth(i,18,48)
    brandplate(v,i,540-232*zoom,zoom)
    b=smooth(i,21,45)
    caption(v,'DSH WORLD ENGINE',960,586,117,i-25,IVORY,700,'display','center',
            .78,16,-2.44,b)
    caption(v,'世界模拟与叙事引擎',961,695,51,i-35,IVORY,560,align='center',
            delay=1.13,duration=16,track=9)
    caption(v,'DeepSeek Harness 社区插件',960,774,31,i-40,FOG,510,align='center',
            delay=.39,track=2)
    v.line(913,839,913+94*out(i,45,68),839,ORANGE,1,3.6)
    v.code('github.com/czh869452912/dsh-world-engine',960,917,29,IVORY,
           smooth(i,45,63),'center',1.08)
    v.box(0,0,1920,1080,'FFF0C9',.69*(1-smooth(i,0,7)))
    v.box(0,0,1920,1080,BLACK,.8*smooth(i,113,122))
