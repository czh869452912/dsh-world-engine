"""Procedural high dynamic range sky for the last shot and its reflection.
Coordinates are angular slopes, looking north from the causeway.
"""
import numpy as np
import cv2
from timeline import OUT

SKY=OUT/'print'/'afterlight.hdr'
WIDTH, HEIGHT = 1690., 660.
CX, CY, CZ = -102., 661., 210.
SUN = (-.398, .063)


def paint(w=5888):
    SKY.parent.mkdir(exist_ok=True,parents=True)
    h=round(w*HEIGHT/WIDTH)
    rng=np.random.default_rng(124)
    X = (np.linspace(CX-WIDTH*.5,CX+WIDTH*.5,w,dtype='float32') / 770.)[None,:]
    Z = (np.linspace(CZ+HEIGHT*.5-7,CZ-HEIGHT*.5-7,h,dtype='float32') / 770.)[:,None]
    distance=np.hypot(X-SUN[0], Z-SUN[1])
    def fbm(x,y,scale,detail=6,persistence=.55):
        value=0
        for k in range(detail):
            noise=rng.normal(0,1,(512,512)).astype('float32')
            field=cv2.remap(noise,np.broadcast_to(x*scale,(h,w)),np.broadcast_to(y*scale,(h,w)),
                            cv2.INTER_CUBIC,borderMode=cv2.BORDER_WRAP)
            value+=field*persistence**k
            scale*=2.10
        return value
    def tint(rgb,amount):
        return np.array(rgb,dtype='float32')[None,None,:]*amount[:,:,None]
    def sat(t):
        return np.clip(t,0.,1.)
    def smooth(t):
        t=sat(t)
        return t*t*(3-2*t)
    def grad(a,b,t):
        return a*(1-t[:,:,None])+b*t[:,:,None]

    # Rayleigh blue overhead, amber aerosol along the sea horizon.
    zen=np.maximum(Z+.008,0)
    sky=tint((.011,.055,.114),.63+.37*np.exp(-zen*1.3))
    sky+=tint((.017,.201,.391),np.exp(-zen*3.44))
    sky=sky+tint((1.29,.365,.053),np.exp(-zen*10.6))
    sky=sky+tint((1.368,.261,.036),np.exp(-distance*4.1))
    sky+=tint((2.21,.507,.066),np.exp(-distance*19.))
    sky+=tint((4.66,1.85,.23),np.exp(-distance*45.))
    cloud_h=np.maximum(Z,.022)
    rotation=.34
    high=fbm(X/cloud_h+.76,1.4/cloud_h-rotation*X,.83,6,.61)
    high=smooth((high-.04)*.56)*smooth((Z-.055)*8.)
    sky=grad(sky,sky+tint((1.17,.481,.222),np.exp(-distance*1.59)),high*.43)
    # Clouds on two perspective planes. Short raised edges catch the last sun.
    for level, (sc,off,density) in enumerate([(.58,38.,.89),(1.12,6.,.64)]):
        xv=(X+.043*level)/(.242+cloud_h)*3.2 +off
        yv=(1.04+X*.28)/(.159+cloud_h)*6.5
        noise=fbm(xv,yv,sc,7,.57)+.31*fbm(X+off,Z,3.1,4,.45)
        weight=smooth((Z-.01)*21)*smooth((.68-Z)*4)
        mask=smooth((noise-density)*1.28)*weight
        shade=smooth((noise-density)*.65)
        rim=np.clip(mask-np.roll(mask, 13-5*level,axis=0),0,1)
        amber=np.exp(-distance*2.75)
        glow=tint((2.35,1.03,.42),amber)
        cold=tint((.046,.127,.207),.47+np.exp(-zen*4))
        belly=cold+tint((.422,.175,.058),amber)
        plumes=grad(sky*.73+glow*.86,belly,shade)
        sky=grad(sky,plumes,mask*.94)
        sky+=glow*rim[:,:,None]*.81
    sky+=tint((16.,9.43,3.75),1.-smooth((distance-.0162)/.0012))
    sky+=tint((3.1,1.12,.25),np.exp(-distance*31.4))
    # Very low layers of haze over the water.
    veil=np.exp(-np.abs(Z-.006)*39.)
    sky=grad(sky,sky*.62+tint((1.48,.664,.32),np.exp(-np.abs(X-SUN[0])*1.61)),.33*veil)
    if not cv2.imwrite(str(SKY),np.ascontiguousarray(sky[:,:,::-1])):
        raise RuntimeError("HDR sky could not be saved")


if __name__=="__main__":
    paint()
