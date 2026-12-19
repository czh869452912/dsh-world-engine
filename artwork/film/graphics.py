"""Resolution-independent titles, drawings and printable faces for the 3D props."""
from functools import lru_cache
from pathlib import Path
import math
import os
import sys
from contextlib import contextmanager

import skia as sk
import numpy as np

from timeline import ART, IMAGES, OUT, clamp, lerp

sys.path.insert(0, str(ART))
from brand import paths

INK = '081419'
BG = '09191F'
FOG = '9AB5B9'
IVORY = 'F0F2EB'
ORANGE = 'FF682D'
GOLD = 'FFAE5D'
MINT = '72ECDA'
WHITE = 'FFFFFF'
DARK = '12282F'
BRAND = tuple(paths())
FONTS = Path(os.getenv('WE_FONTS', 'C:/Windows/Fonts'))
FILES = dict(sans='NotoSansSC-VF.ttf', serif='NotoSerifSC-VF.ttf',
             num='bahnschrift.ttf', mono='consola.ttf',
             pen='STXINGKA.TTF', kai='simkai.ttf', display='arialbd.ttf')


@lru_cache(maxsize=32)
def face(kind, weight):
    path = FONTS / ('consolab.ttf' if kind=='mono' and weight>=600 else FILES[kind])
    t = sk.Typeface.MakeFromFile(str(path))
    if not t:
        raise FileNotFoundError(str(path))
    if t.getVariationDesignParameters():
        vp = sk.FontArguments.VariationPosition
        coords = vp.Coordinates([vp.Coordinate(0x77676874, weight)])
        t = t.makeClone(sk.FontArguments().setVariationDesignPosition(vp(coords)))
    return t


@lru_cache(maxsize=256)
def font(kind, size, weight):
    f = sk.Font(face(kind,weight), size)
    f.setSubpixel(True)
    f.setLinearMetrics(True)
    f.setHinting(sk.FontHinting.kNone)
    f.setEdging(sk.Font.Edging.kAntiAlias)
    return f


@lru_cache(maxsize=2048)
def check_glyphs(kind, weight, text):
    """Fail at typesetting instead of printing empty boxes on a long render."""
    missing = [ch for ch in text if not face(kind,weight).unicharToGlyph(ord(ch))]
    if missing:
        raise ValueError(f"Missing glyphs in {kind} ({weight}): {missing!r}")


def color(c, alpha=1):
    return (round(clamp(alpha)*255)<<24) | int(c, 16)


def paint(c, a=1, width=0, blur=0, add=False):
    p = sk.Paint(AntiAlias=True,Color=color(c,a))
    if width:
        p.setStyle(sk.Paint.kStroke_Style)
        p.setStrokeWidth(width)
        p.setStrokeJoin(sk.Paint.kRound_Join)
    if blur:
        p.setMaskFilter(sk.MaskFilter.MakeBlur(sk.BlurStyle.kNormal_BlurStyle, blur))
    if add:
        p.setBlendMode(sk.BlendMode.kPlus)
    return p


@lru_cache(maxsize=16)
def read_image(file):
    return sk.Image.open(str(file))


def bitmap(array):
    return sk.Image.fromarray(array, colorType=sk.ColorType.kBGRA_8888_ColorType,
                              alphaType=sk.AlphaType.kOpaque_AlphaType)


def curve(p0,p1,p2,p3,t):
    s=1-t
    return tuple(s**3*a+3*s**2*t*b+3*s*t*t*c+t**3*d for a,b,c,d in zip(p0,p1,p2,p3))


def polar(x,y,r,t):
    return (x+r*math.cos(t),y+r*math.sin(t))


def rect(x,y,w,h):
    return sk.Rect.MakeXYWH(x,y,w,h)


class Canvas:
    def __init__(self,w=1920,h=1080,scale=1,bg=INK):
        self.w,self.h=w,h
        self.surf=sk.Surface(round(w*scale), round(h*scale))
        self.c=self.surf.getCanvas()
        self.c.scale(scale,scale)
        self.c.clear(color(bg) if bg else 0)

    @contextmanager
    def group(self,x=0,y=0,rot=0,sx=1,sy=None,clip=None,alpha=1):
        if alpha < 1:
            self.c.saveLayer(None,paint(WHITE,alpha))
        self.c.save()
        try:
            self.c.translate(x,y)
            if rot:
                self.c.rotate(rot)
            self.c.scale(sx,sx if sy is None else sy)
            if clip is not None:
                self.c.clipRect(rect(*clip),doAntiAlias=True)
            yield
        finally:
            self.c.restore()
            if alpha<1:
                self.c.restore()

    def box(self,x,y,w,h,c,a=1,line=0,r=0,blur=0):
        if a<=0 or w<=0 or h<=0: return
        p=paint(c,a,line,blur)
        if r:
            self.c.drawRoundRect(rect(x,y,w,h),r,r,p)
        else:
            self.c.drawRect(rect(x,y,w,h),p)

    def line(self,x,y,u,v,c,a=1,width=1,blur=0,add=False):
        if a<=0: return
        self.c.drawLine(x,y,u,v,paint(c,a,width,blur,add))

    def dot(self,x,y,r,c,a=1,line=0,blur=0,add=False):
        if a>0 and r>0:
            self.c.drawCircle(x,y,r,paint(c,a,line,blur,add))

    def arc(self,x,y,r,start,span,c,a=1,width=1):
        if a>0 and abs(span)>.001:
            self.c.drawArc(rect(x-r,y-r,r*2,r*2),start,span,False,paint(c,a,width))

    def poly(self,points,c,a=1,width=0,closed=True,blur=0,add=False):
        if a>0 and len(points)>1:
            self.c.drawPath(sk.Path.Polygon(points,closed),paint(c,a,width,blur,add))

    def bez(self,pts,t,c,a=1,width=1,blur=0,add=False):
        if a<=0 or t<=0: return
        p=sk.Path()
        p.moveTo(*pts[0])
        b=lerp(pts[0],pts[1],t)
        d=lerp(b,lerp(pts[1],pts[2],t),t)
        p.cubicTo(*b,*d,*curve(*pts,t))
        self.c.drawPath(p,paint(c,a,width,blur,add))

    def gradient(self, p0,p1,stops, region=None,add=False):
        p=paint(WHITE,add=add)
        p.setShader(sk.GradientShader.MakeLinear([p0,p1],[color(c,a) for t,c,a in stops],
                                                 [t for t,c,a in stops]))
        self.c.drawRect(rect(*(region or [0,0,self.w,self.h])),p)

    def glow(self,x,y,r,c,a=1,aspect=1,add=True):
        if a<=0 or r<=0: return
        p=paint(WHITE,add=add)
        p.setShader(sk.GradientShader.MakeRadial((0,0),r,
            [color(c,a*k) for k in (1,.57,.23,.062,0)],[0,.16,.4,.68,1]))
        with self.group(x,y,sy=aspect):
            self.c.drawRect(rect(-r,-r,r*2,r*2),p)

    def word(self,txt,x,y,size,c=IVORY,a=1,weight=500,kind="sans",align="left",tracking=0):
        check_glyphs(kind,weight,txt)
        f=font(kind,size,weight)
        w=f.measureText(txt)+max(0,len(txt)-1)*tracking
        if align=="center": x-=w*.5
        if align=="right": x-=w
        if a>0:
            p=paint(c,a)
            if tracking:
                for ch in txt:
                    self.c.drawString(ch,x,y,f,p)
                    x+=tracking+f.measureText(ch)
            else:
                self.c.drawString(txt,x,y,f,p)
        return w

    def code(self,txt,x,y,size=19,c=FOG,a=1,align='left',tracking=2,weight=500):
        return self.word(txt,x,y,size,c,a,weight,'mono',align,tracking)

    def logo(self,x,y,w,c=ORANGE,a=1):
        for pts in BRAND:
            self.poly([(x+i*w/23,y+j*w/23) for i,j in pts],c,a)

    def image(self,source,x,y,w,h,alpha=1,crop=None):
        if alpha<=0 or w<=0 or h<=0: return
        pic=source if isinstance(source,sk.Image) else read_image(source)
        dest=rect(x,y,w,h)
        src=rect(*crop) if crop else sk.Rect.MakeWH(pic.width(),pic.height())
        self.c.drawImageRect(pic,src,dest,sk.SamplingOptions(sk.FilterMode.kLinear),
                             paint(WHITE,alpha))

    def snapshot(self):
        return self.surf.makeImageSnapshot()

    def save(self,path):
        self.snapshot().save(str(path),sk.EncodedImageFormat.kPNG,98)
