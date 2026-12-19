"""Image finishing and animated typography in linear editorial coordinates."""
import json
import math
from math import pi,tau,sin,cos
from functools import lru_cache

import cv2
import numpy as np
import skia as sk

from timeline import OUT, ART, IMAGES, FPS, PLATES, sat, smooth, mix, lerp, out
from graphics import (Canvas,read_image,bitmap,rect,paint,color,polar,font,curve,
                      WHITE,IVORY,INK,BG,DARK,ORANGE,GOLD,MINT,FOG)

cv2.setNumThreads(3)
PORT=OUT/"plates"
COLD='51E1DC'
RED='EE5427'
PAPER='EEF0E8'
FAINT='8EA3A7'
BLACK='020609'


@lru_cache(maxsize=64)
def metadata(name,i):
    path=PORT/name/f'{int(i):04}.json'
    return json.loads(path.read_text()) if path.exists() else {}


@lru_cache(maxsize=20)
def lut(name):
    # Each triple is RGB. Separate print curve for the vellum and the night plates.
    if name in ('dawn','previz'):
        triplets=[(4,13,21),(20,42,54),(52,80,90),(110,124,129),
                  (183,168,155),(237,207,181),(255,250,240)]
    elif name in ('letter','seal'):
        triplets=[(6,14,19),(31,39,44),(63,70,73),(119,121,120),
                  (182,178,168),(235,227,214),(255,250,238)]
    elif name in ('profile','mark'):
        triplets=[(4,11,15),(28,38,42),(58,69,74),(121,127,127),
                  (188,191,190),(234,233,226),(255,255,250)]
    else:
        triplets=[(3,10,15),(21,37,43),(51,72,80),(111,126,130),
                  (180,184,180),(235,225,208),(255,253,237)]
    stops=[0,34,67,121,178,221,255]
    table=np.stack([np.interp(np.arange(256),stops,ch) for ch in zip(*triplets)],axis=1)
    return np.ascontiguousarray(table[:,::-1].round().astype('uint8').reshape(1,256,3))


def process(name,img):
    h,w=img.shape[:2]
    img=cv2.LUT(img,lut(name))
    # Add a gentle shoulder to the blues, build bloom on a quarter-size light pass.
    luma=cv2.cvtColor(img,cv2.COLOR_BGR2GRAY)
    mono=cv2.cvtColor(luma,cv2.COLOR_GRAY2BGR)
    chroma={'dawn':1.095,'previz':1.095,'profile':1.21,'seal':.98,'letter':.97}.get(name,1.09)
    base=cv2.addWeighted(img,chroma,mono,1.-chroma,0.)
    if name=='mark':
        return base
    tiny=cv2.resize(base,(512,288) if w>=h else (288,512),interpolation=cv2.INTER_AREA)
    highlights=cv2.subtract(tiny,(184,187,193,0))
    glow=cv2.GaussianBlur(highlights,(0,0),5.05)
    halo=cv2.GaussianBlur(highlights,(0,0),18.4)
    strength={'letter':.08,'seal':.1,'profile':.11,'dawn':.43,'previz':.43,'optic':.46,
              'volume':.46}.get(name,.29)
    bloom=cv2.addWeighted(glow,strength*.83,halo,strength,0)
    bloom=cv2.resize(bloom,(w,h))
    return cv2.add(base,bloom)


@lru_cache(maxsize=6)
def plate(name,frame,width):
    i=max(0,min(int(round(frame)),PLATES[name][1]-1))
    path=PORT/name/f'{i:04}.png'
    bgr=cv2.imread(str(path),cv2.IMREAD_COLOR)
    if bgr is None:
        raise FileNotFoundError(str(path))
    if bgr.shape[1]!=width:
        bgr=cv2.resize(bgr,(width,round(width*9/16)),interpolation=cv2.INTER_AREA)
    bgr=process(name,bgr)
    return bitmap(cv2.cvtColor(bgr,cv2.COLOR_BGR2BGRA))


def film(v,name,frame,crop=None,place=None,alpha=1,width=None):
    if width is None:
        width=min(3840,round(v.surf.width()*1920/v.w))
    if crop:
        crop=tuple(v*width/1920 for v in crop)
    v.image(plate(name,frame,width),*(place or [0,0,1920,1080]),alpha,crop=crop)


def shade(v,opacity=.4):
    p=paint(BLACK)
    p.setShader(sk.GradientShader.MakeRadial((v.w/2,v.h*.47),math.hypot(v.w,v.h)*.56,
        [color(BLACK,0),color(BLACK,.034),color(BLACK,opacity)],[0,.46,1]))
    v.c.drawRect(rect(0,0,v.w,v.h),p)


def wipe(v,x,y,w,h,side,amount):
    if amount<=0: return
    p0,p1=(x,y),(x+w,y)
    if side=='right': p0,p1=p1,p0
    elif side=='bottom': p0,p1=(x,y+h),(x,y)
    elif side=='top': p0,p1=(x,y),(x,y+h)
    v.gradient(p0,p1,[(0,BLACK,amount),(.39,INK,amount*.8),(1,BG,0)],(x,y,w,h))


def caption(v,text,x,y,size,t,c=IVORY,weight=770,kind="sans",align='left',
            delay=1.3,duration=13,track=0,alpha=1,rise=.31):
    if t<0 or alpha<=0: return
    f=font(kind,size,weight)
    if align!='left':
        w=f.measureText(text)+max(0,len(text)-1)*track
        x-=w*(.5 if align=='center' else 1)
    for j,ch in enumerate(text):
        progress=out(t,delay*j,duration+delay*j)
        a=alpha*sat(t,delay*j,delay*j+duration*.71)
        v.word(ch,x,y+size*rise*(1-progress),size,c,a,weight,kind)
        x+=f.measureText(ch)+track


def label(v,text,x,y,t,c=ORANGE,a=1,light=False):
    u=out(t,0,18)
    h=DARK if light else IVORY
    v.box(x,y-17,52*u,5,c,a)
    v.code(text,x+70+(1-u)*18,y,21,h,smooth(t,2,18)*a,tracking=2.2)


def bracket(v,x,y,w,h,k=21,c=IVORY,a=.52,width=1.3):
    for dx in [-1,1]:
        for dy in [-1,1]:
            px=x+w*(dx==1)
            py=y+h*(dy==1)
            v.line(px,py,px-dx*k,py,c,a,width)
            v.line(px,py,px,py-dy*k,c,a,width)


def cross(v,x,y,size,c,a=1,b=1):
    v.line(x-size,y,x+size,y,c,a,b)
    v.line(x,y-size,x,y+size,c,a,b)


def texture(v,t,color=FOG,opacity=.18,step=43,drift=0):
    for i in range(-1,int(v.w//step)+2):
        for j in range(-1,int(v.h//step)+2):
            x,y=i*step+(t*drift)%step,j*step+(t*drift*.51)%step
            if not (i%5 or j%5):
                cross(v,x,y,4,color,opacity*1.35)
            else:
                v.dot(x,y,.98,color,opacity*(.845+.15*sin(i*.76+j+t*.043)))


def lensflare(v,x,y,size,power=1):
    if power<=.001: return
    v.glow(x,y,size*1.25,'FF681E',.29*power)
    v.glow(x,y,size*.48,'FF8E27',.44*power)
    v.glow(x,y,size*1.94,'FF9854',.35*power,.041)
    v.glow(x,y,size*.117,'FFF2C4',.68*power)
    v.glow(x,y,size*1.06,'FFF5CA',.64*power,.0052)
    for z,k,r in [(1.21,.085,.26),(1.48,.039,.11),(1.72,.066,.128)]:
        u,w=mix(x,v.w*.5,z),mix(y,v.h*.5,z)
        v.glow(u,w,r*size,MINT,k*power)


def carrier(v,x,y,frame,r,alpha=1,c=GOLD):
    for j in range(3):
        u=(frame/51+j/3)%1.
        v.dot(x,y,(.14+.86*u)*r,c,(1-u)*alpha*.76,1.52)


def transmit(v,a,b,p,k,c,lift,alpha=1):
    if p<=0: return
    tx,ty=a[:2]; rx,ry=b[:2]
    curve_points=[(tx,ty), (mix(tx,rx,.32),min(ty,ry)-lift),
                  (mix(tx,rx,.72),min(ty,ry)-lift*.84),(rx,ry)]
    u=sat(p)
    v.bez(curve_points,u,c,alpha*.29,7.3,5.25,True)
    v.bez(curve_points,u,c,alpha,1.9)
    x,y=curve(*curve_points,sat(p if p<1.19 else (k%38)/38))
    v.glow(x,y,24,c,.79*alpha)
    v.dot(x,y,3.7,WHITE,alpha)
    if u>=.97:
        v.dot(rx,ry,5.2,c,alpha)
        carrier(v,rx,ry,k,49,alpha*.89,c)


def glints(v,t,alpha=1,seed=24,n=70,c=GOLD):
    import random
    rng=random.Random(seed)
    for _ in range(n):
        u,v0=rng.random()*v.w,rng.random()*v.h
        k=rng.uniform(.35,2.)
        u=(u+k*t*.25)%v.w
        v0=(v0-k*t*.39)%v.h
        amount=(.6+.4*sin(t*.042+u*.07))*.38*alpha
        v.dot(u,v0,k,c,amount)
        if k>1.42:
            v.glow(u,v0,k*9,c,amount*.43)


def lightcut(v,peak,width,x=None,y=None):
    if abs(peak)>=width: return
    a=(1-abs(peak)/width)**2
    if x is None: x=v.w/2
    if y is None: y=v.h/2
    v.glow(x,y,1.11*v.w,'FFB450',.93*a)
    v.glow(x,y,.84*v.w,'FFF6D0',a,.4)
    v.box(0,0,v.w,v.h,'FFF6DA',.58*a)


def chapter(v,i,fast=False):
    # The amber insertion point and the Fresnel lens share the same vertical axis.
    n='optic'
    film(v,n,i)
    x,y,d=metadata(n,i)['optic']
    shade(v,.32)
    t=i
    glints(v,t,.65)
    glow=smooth(t,41,112)
    lensflare(v,x,y,380+172*glow,.069+.84*glow)
    a=1-smooth(t,83,104)
    if not fast:
        with v.group(121,95):
            v.logo(0,0,54,ORANGE,a)
            v.code('DSH  /  WORLD ENGINE',80,29,26,IVORY,.98*a,tracking=2.4,weight=700)
        label(v,'CH. 01   /   WEST LIGHT',125,419,t-2,a=a*.86)
        v.word('你写下',123,510,36,FOG,smooth(t,3,19)*a,540,tracking=4)
        x0=124
        for k,(ch,start) in enumerate(zip('沈澄点亮了灯塔。',[23,30,37,43,49,55,63,70])):
            u=out(t,start,start+6)
            v.word(ch,x0,628+8*(1-u),83,IVORY if k!=7 else ORANGE,a*u,640,'serif')
            x0+=83*u
        if t>14:
            alpha=(1-smooth(t,70,75))*(.86+.14*cos(t*.27))
            v.box(x0+5,552,3.7,90,ORANGE,a*alpha)
        v.line(127,683,127+631*out(t,18,79),683,FOG,.31*a,1.25)
    lightcut(v,t-119,9,x,y)


def island(v,i,blank=False):
    film(v,'island',i)
    shade(v,.32)
    p=metadata('island',i)
    x,y,z=p['optic']
    if i>16:
        # Beam in projected coordinates, traced to the actual moving emitter.
        t=smooth(i,15,32)
        angle=.205-.42*smooth(i,16,113)
        v.poly([(x,y),(x+2050,y+2050*(angle-.054)),(x+2050,y+2050*(angle+.054))],
               'FFA452',.13*t,0,True,15,True)
    lensflare(v,x,y,138+115*(1-sat(i,0,24)),1.01+.22*sin(.12*i))
    carrier(v,x,y,i,111,smooth(i,14,34))
    for x0,y0,c,delay,h in [
            ('optic','mast2',MINT,33,136),('optic','mast1',ORANGE,39,102),
            ('mast1','mast0',ORANGE,53,157),('mast0','dock',GOLD,71,85),
            ('mast2','train',MINT,76,76)]:
        transmit(v,p[x0],p[y0],(i-delay)/18,i-delay,c,h,.93)
    if not blank:
        a=1-smooth(i,110,121)
        wipe(v,0,0,910,1080,'left',.51*smooth(i,26,48))
        label(v,'18:00   /   HARBOR',119,216,i-31,a=a)
        caption(v,'同一刻，',117,334,91,i-40,IVORY,740,alpha=a)
        caption(v,'码头上呢？',114,457,102,i-49,IVORY,810,alpha=a)
    lightcut(v,i+1,10,x,y)


def train(v,i):
    film(v,'rail',i)
    shade(v,.34)
    wipe(v,0,621,1920,459,'bottom',.82)
    x,y,_=metadata('rail',i)['train']
    lensflare(v,x+86,y+57,108,.24)
    # The timeline ruler accelerates into the next scene.
    p=out(i,0,28)
    alpha=1-smooth(i,52,63)
    v.code("18:00",119,934,39,IVORY,alpha,weight=700)
    v.word('同期推演',302,931,32,IVORY,alpha*p,660,tracking=3)
    with v.group(542,919,clip=(0,-48,1266,83)):
        v.line(0,0,1266,0,IVORY,.56*alpha)
        for k in range(-2,109):
            px=k*15-(i*5.5)%150
            v.line(px,-(21 if k%10==0 else 7),px,4,IVORY,.71*alpha)
        v.box(0,-2,1266*p,4,ORANGE,alpha)
        v.box(1266*p-6,-20,6,38,ORANGE,alpha)
    v.glow(-230+(i-50)*276,939,332,ORANGE,.52,.073)

def seal(v,i):
    film(v,'seal',i)
    shade(v,.16)
    x,y,_=metadata('seal',i)['seal']
    a=smooth(i,22,46)*(1-smooth(i,82,91))
    wipe(v,0,0,1120,1080,'left',.98*a)
    label(v,'01  /  OFF SCREEN',121,416,i-27,a=a)
    caption(v,'父亲写给她的信，',115,548,79,i-29,IVORY,680,'serif',alpha=a)
    # Gilded target follows the wax impression.
    r=mix(406,246,out(i,27,86))
    for j in range(4):
        v.arc(x,y,r,30+j*90-32*i/90,27*sat(i,39,71),WHITE,a*.91,2)
    v.dot(x,y,r,WHITE,a*.3,1.1)
    v.glow(x-86,y-133,186,GOLD,.15)
    glints(v,i,.48,122)


def arrival(v,i):
    film(v,'boat',i)
    shade(v,.38)
    k=out(i,0,36)
    wipe(v,0,0,1122,1080,'left',.94*k)
    label(v,'18:00  /  DEPARTURE',119,391,i-4)
    caption(v,'已随信使',113,515,86,i-10,IVORY,580,'serif')
    caption(v,'驶离港口。',113,644,103,i-19,IVORY,750,kind='serif')
    x,y,_=metadata('boat',i)['bow']
    if i>24:
        # Registration mark, physically attached to the dispatch vessel.
        a=smooth(i,26,46)*(1-smooth(i,78,90))
        with v.group(x-70,y-259):
            v.line(0,67,0,10,ORANGE,a,2)
            v.dot(0,67,5,ORANGE,a)
            v.box(-103,-41,206,51,INK,.88*a)
            v.word("信使", -84,-6,23,MINT,a,510)
            v.word("陆七", 21,-6,27,IVORY,a,670)
    if i>81:
        f=smooth(i,81,91)
        v.poly([(1920-2444*f,0),(3120-2444*f,0),(2760-2444*f,1080),
                (1560-2444*f,1080)],ORANGE,.8*f)


def portrait(v,i,blank=False):
    film(v,'profile',i)
    shade(v,.26)
    glints(v,i,.33,21,72,MINT)
    if i<7:
        v.poly([(-2100,-5),(920-263*i,-5),(545-263*i,1085),(-2222,1085)],ORANGE,1-sat(i,0,7))
    if blank:return
    x=1126
    alpha=1-smooth(i,103,118)
    wipe(v,912,0,1008,1080,'right',.74*alpha)
    u=out(i,19,48)
    label(v,'02  /  POINT OF VIEW',x,303,i-19,MINT,alpha)
    caption(v,'她还不知道。',x-5,435,97,i-23,IVORY,780,alpha=alpha)
    v.box(x,495,627*u,1.4,FOG,.47*alpha)
    for j,(tag,val) in enumerate([('人物视角','沈澄'),('身份','西灯塔值守员'),('心愿','找到失踪的父亲')]):
        y=565+76*j
        k=out(i,34+j*6,51+j*6)
        v.word(tag,x+13-13*k,y,28,FOG,k*alpha,520,tracking=3)
        caption(v,val,x+236,y,36,i-38-j*6,IVORY,620,delay=1.,duration=10,alpha=alpha)
    px,py,_=metadata('profile',i)['pendant']
    tie=out(i,54,81)
    u=tie*alpha
    if u>0:
        v.line(px+119,py,1097,py,MINT,u,.99)
        v.line(1097,py,x,823,MINT,u,1.11)
        v.dot(x,823,4.5,MINT,u)
        v.dot(px+105,py,6.3,MINT,u,1.6)
        v.word('随身物',x+24,835,28,MINT,u,540,tracking=3)
        v.word('缺角铜印',x+236,835,36,IVORY,u,630)
    if i>98:
        v.glow(px,py,740,ORANGE,.31*smooth(i,98,120))
        carrier(v,px,py,(i-100)*2,235,smooth(i,98,112))
