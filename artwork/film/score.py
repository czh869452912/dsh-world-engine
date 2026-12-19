"""Original score 'Signal / Home' and synchronized foley. No sampled audio."""
from math import pi, tau
from functools import lru_cache
import argparse
import json
import subprocess
import re

import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
from pedalboard import Reverb, Compressor, Limiter, HighpassFilter, Pedalboard

from timeline import OUT, BEAT, FPS, LENGTH, FFMPEG

SR=48000
B=BEAT/FPS
BAR=4*B
AUDIO=OUT/"Audio"


def clock(secs):
    return np.arange(round(secs*SR),dtype=np.float32)/SR


def hz(note):
    return 440*2**((note-69)/12)


def fade(t,start,stop):
    u=np.clip((t-start)/(stop-start),0,1)
    return u*u*(3-2*u)


def filt(audio, low=0, high=0):
    if high and low:
        band='bandpass'
        f=[low,high]
    elif low:
        band='highpass'
        f=low
    elif high:
        band='lowpass'
        f=high
    else:
        return audio
    return sosfilt(butter(2,f,btype=band,fs=SR,output='sos'),audio,axis=-1).astype('float32')


def norm(x):
    return x/max(.00001,np.max(np.abs(x)))


def stereo(signal,pan=0):
    if signal.ndim==2: return signal
    p=np.clip(pan,-1,1)*.25*pi+.25*pi
    return np.array([signal*np.cos(p),signal*np.sin(p)],dtype='float32')


def place(buf,at,data):
    i=round(at*SR)
    l,r=max(0,i),min(i+data.shape[1],buf.shape[1])
    if l<r:
        buf[:,l:r]+=data[:,l-i:r-i]


@lru_cache(maxsize=128)
def keytone(note,style):
    # A felted attack, detuned strings, and a few non-integer bell modes.
    f=hz(note)
    if style=="felt":
        duration=4.4
        partials=[(1,1,.68),(2.003,.54,1.22),(3.008,.28,1.74),(4.018,.173,2.7),
                  (5.06,.058,3.21),(6.112,.054,4.77),(7.167,.034,7.1),(8.277,.024,8.5)]
        attack=.0068
    elif style=="glass":
        duration=3.43
        partials=[(1.,1.,1.1),(2.008,.226,2.1),(3.951,.07,2.2),
                  (5.36,.098,4.21),(7.42,.052,4.33),(11.61,.018,7.81)]
        attack=.004
    elif style=='marimba':
        duration=.71
        partials=[(1.,1.,7.8),(2.,.46,15.),(3.,.19,25.),(4.,.056,36.),(7.,.087,39.)]
        attack=.0026
    else:
        duration=1.21
        partials=[(1.,1.,3.7),(2.,.345,8.02),(3.,.28,9.31),(4.,.18,12.),
                  (5.,.13,14.),(6.,.11,18.),(7.,.087,20.),(8.,.07,29.)]
        attack=.009
    t=clock(duration)
    phi=tau*f*(t+.000038*(1-np.exp(-t*82)))
    a=np.zeros_like(t)
    for n,scale,d in partials:
        if n*f>=15900: continue
        phase=n*phi+.233*n
        oscillators=np.sin(phase)+.41*np.sin(phase*1.0015+.46)+.38*np.sin(phase*.99916-.21)
        a+=scale*np.exp(-t*(d*(f/470)**.18))*oscillators
    if style in ('felt','marimba'):
        noise=np.random.default_rng(note).normal(size=len(t)).astype('float32')
        a+=.2*norm(filt(noise,440,3620))*np.exp(-45*t)
    return norm(a*fade(t,0,attack)*fade(t,duration,duration-.31))


@lru_cache(maxsize=50)
def strings(note,wide):
    t=clock(4.87)
    rng=np.random.default_rng(note*7+wide)
    phase=hz(note)*tau*t
    signal=np.zeros((2,len(t)),dtype='float32')
    for channel in (0,1):
        for j,detune in enumerate([-.0071,-.0025,.0035,.0074]):
            v=rng.random()*tau
            p=(phase*(1+detune+channel*.00096)+.061*np.sin(25*t+v)+
               .19*np.sin(2.88*t+v*1.7)+.62*v)
            for harmonic in range(1,10 if wide else 5):
                signal[channel]+=np.sin(harmonic*p+v*.36)*harmonic**(-1.49 if wide else -1.93)
        signal[channel]*=(.88+.12*np.sin(4.5*t+note+channel))
    return norm(signal)


def bass(note,duration,drive):
    f=hz(note)
    t=clock(duration+.55)
    p=tau*f*t
    wave=np.sin(p+.04)+.47*np.sin(2*p)+drive*(.21*np.sin(3*p)+.137*np.sin(4*p)+.068*np.sin(6*p))
    return np.tanh(wave*1.24)*fade(t,0,.028)*fade(t,duration+.5,duration-.08)


@lru_cache(maxsize=8)
def kick(tone=51.,length=.62):
    t=clock(length)
    body=tau*(t*tone+96*(1-np.exp(-t*27))/27+349*(1-np.exp(-t*256))/256)
    wave=np.sin(body)*np.exp(-7.5*t)+.224*np.sin(2*body)*np.exp(-13*t)
    tick=np.sin(5291*t)*np.exp(-346*t)
    return np.tanh(1.46*wave+.39*tick)*fade(t,0,.0008)*fade(t,length,length-.14)


# Root and voicing. The held common tones under the travelling bass are intentional.
HARMONY={
   "Bm":(35,[50,54,57,61,66]), "G":(31,[50,54,59,62,69]),
   "D":(38,[45,50,54,61,64]), "A":(33,[49,52,57,62,64]),
   "Em":(40,[47,52,55,59,66]), "F":(30,[49,52,57,61,66]),
   "Gs":(31,[47,50,57,62,66]),"D6":(38,[45,50,54,59,64]),
   "As":(33,[45,52,57,62,64])
}


class Arrangement:
    def __init__(self,short):
        self.short=short
        self.seconds=20 if short else LENGTH/FPS
        self.time=clock(self.seconds)
        self.rng=np.random.default_rng(1221)
        self.tracks={k:np.zeros((2,len(self.time)),dtype='float32')
                     for k in ('harmony','melody','delay','drums','bass','fx','air','verb')}

    def add(self,bus,at,mono,gain,pan=0,wet=0):
        sig=stereo(mono,pan)*gain
        place(self.tracks[bus],at,sig)
        if wet:
            place(self.tracks["verb"],at+.031,sig*wet)

    def noise(self,t,lo=0,hi=0):
        return norm(filt(self.rng.standard_normal(len(t),dtype='float32'),lo,hi))

    def keys(self,at,note,gain,style='felt',pan=0,delay=.2,wet=.49):
        sample=keytone(note,style)
        self.add('melody',at,sample,gain,pan,wet)
        if delay:
            self.add('delay',at+.75*B,sample,gain*delay,.68,.42)
            self.add('delay',at+1.5*B,sample,gain*delay*.53,-.71,.56)

    def pad(self,at,chord,duration,vol,wide=True):
        root,notes=HARMONY[chord]
        t=clock(4.87)
        attack=.73 if not wide else .42
        env=fade(t,0,attack)*fade(t,duration+1.58,duration-.13)
        for j,n in enumerate(notes):
            self.add("harmony",at-.286+j*.027,strings(n,wide)*env,vol*(1.-j*.093),wet=.24)
        if wide:
            self.add("harmony",at-.15,strings(root+24,True)*env,vol*.64,wet=.16)

    def sub(self,at,note,duration,gain,drive=1):
        self.add('bass',at,bass(note,duration,drive),gain)

    def knock(self,at,gain,pan=0):
        t=clock(.17)
        a=self.noise(t,820,8100)*np.exp(-74*t)
        a+=.48*np.sin(tau*t*703)*np.exp(-88*t)+.51*np.sin(tau*t*242)*np.exp(-59*t)
        self.add('fx',at,a*fade(t,0,.0007),gain,pan,.27)

    def tick(self,at,gain,pan,rate):
        t=clock(.12)
        v=self.noise(t,3910,12600)+.57*np.sin(tau*rate*t)
        self.add('fx',at,v*np.exp(-113*t)*fade(t,0,.00065),gain,pan,.27)

    def hat(self,at,gain,size,pan=0):
        t=clock(size*5.)
        v=self.noise(t,7900,15200)*np.exp(-t/size)*fade(t,0,.0016)
        self.add('drums',at,v,gain,pan,.13)

    def backbeat(self,at,gain):
        t=clock(.56)
        skin=np.sin(2*pi*197*t+.76*(1-np.exp(-t*116)))*np.exp(-t*17.8)
        clap=self.noise(t,870,10500)*np.exp(-13*t)
        for offset in [.008,.015,.023]:
            clap+=.58*self.noise(t,1150,7900)*np.exp(-72*np.maximum(0,t-offset))*fade(t,offset,offset+.001)
        self.add('drums',at,(.37*skin+.83*clap)*fade(t,0,.0017),gain,0,.27)
        self.knock(at+.021,gain*.31,-.19)

    def pulse(self,at,gain,heavy):
        for offset,amp in ([(0,1),(1.5,.59),(2.5,.81),(3.5,.39)] if heavy else [(0,1),(2.5,.54)]):
            self.add('drums',at+offset*B,kick(),gain*amp)
        if heavy:
            for beat in (1,3):
                self.backbeat(at+beat*B+.006,.58*gain)
        else:
            self.backbeat(at+2*B+.013,.43*gain)
        for i in range(16):
            if not heavy and i%2: continue
            v=(.38,.113,.52,.15)[i%4]*gain
            self.hat(at+i*.25*B+self.rng.uniform(0,.008),v,.022 if i%4!=2 else .047,.34*(-1)**(i//2))

    def sequence(self,at,chord,gain,fast=False):
        notes=HARMONY[chord][1]
        for j,k in enumerate([0,2,1,4,2,1,3,2,0,3,2,1,4,1,2,3]):
            if not fast and j%2: continue
            n=notes[k]+(12 if j%4 in (1,3) else 0)
            accent=(1.,.52,.78,.36)[j%4]
            self.keys(at+B*(j/4)+.0026*(j%2),n,accent*gain,
                      'marimba' if j%2 else 'pluck',.39*np.sin(j*1.7),.24,.25)

    def signal(self,at,amp=1,final=False):
        for j,(beat,n,v) in enumerate([(0,74,1),(.5,81,.76),(1.25,78,1.14),(2,86,.55)]):
            self.keys(at+beat*B,n,v*.148*amp,"glass",[-.12,.18,-.09,.19][j],.17,.58)
            if final:
                self.keys(at+beat*B,n-12,v*.132*amp,"felt",.03,.136,.66)

    def thump(self,at,level=1):
        t=clock(2.46)
        q=tau*(t*36.71+4.11*(1.-np.exp(-t*15.3)))
        thunder=self.noise(t,32,153)*np.exp(-t*2.32)
        v=(.59*np.sin(q)+.183*np.sin(2*q))*np.exp(-t*2.65)+thunder
        self.add("fx",at,v*fade(t,0,.008),.289*level,0,.44)
        self.add("fx",at,kick(43.,.91),.223*level)

    def sweep(self,at,length,level,down=False,pan=.45):
        # Swells peak exactly on the cut. Bass, brushed air and a fifth move together.
        t=clock(length+.58)
        x=np.minimum(1.,t/length)
        y=1.-x if down else x
        major=abs(at-4.99)<.08 or abs(at-53.73)<.06
        high=abs(at-30)<.05 or abs(at-37.49)<.1 or abs(at-48.76)<.05
        f0=146.83 if major else (293.66 if high else 65.41+7.01*(int(at)%5))
        f=f0*2**((1.51 if major else .92 if high else .63)*y)
        phase=tau*np.cumsum(f.astype('float64'))/SR
        noise=.54*self.noise(t,324 if high else 116,3610 if high else 1511)+.46*self.noise(t,28,378)
        noise+=.33*y*self.noise(t,2300,11800)
        pitched=(.096*np.sin(phase)+.062*np.sin(phase*1.5))*(1.41 if major else (.6 if high else .46))
        if high:
            pitched+=.063*np.sin(phase*3.0)*np.sin(15*t)
        level*=.91 if major else (.66 if high else .43)
        amp=fade(t,0,length)**2.8*np.exp(-np.maximum(0,t-length)*9)
        self.add("fx",at-length,(noise+pitched)*amp,.264*level,(2*x-1)*pan,.41)

    def sheet(self,at,size,vol,pan):
        t=clock(size)
        env=fade(t,0,.105*size)*fade(t,size,size*.46)
        sound=.81*self.noise(t,512,2889)+.4*self.noise(t,4102,12041)
        sound*=.62+.23*np.sin(43*t)+.24*np.sin(79*t+.17)
        self.add("fx",at,env*sound,vol,pan,.13)
        for off in [0,.21,.46,.57,.69]:
            self.tick(at+off*size,vol*.37,pan,1475+off*3163)

    def ocean(self,at,length,level):
        t=clock(length)
        swell=.49+.28*np.cos(1.092*t+.65)+.14*np.sin(2.03*t)+.07*np.sin(.44*t)
        amp=fade(t,0,.61)*fade(t,length,length-1.19)
        for side in [-1,1]:
            s=swell+.12*np.cos(2.9*t+side)
            surf=self.noise(t,96,456)*.86+self.noise(t,480,2875)*s+.41*self.noise(t,3200,9500)*s**2
            self.add("air",at,surf*amp*s,.126*level,.85*side,.18)

    def horn(self,at,note,vol):
        t=clock(3.75)
        phase=tau*hz(note)*(t-.0038*(1.-np.exp(-t*5)))+.053*np.sin(24*t)
        horn=np.sin(phase)+.49*np.sin(phase*2+.67)+.23*np.sin(phase*3+.9)+.073*np.sin(phase*4)
        horn*=fade(t,0,.31)*fade(t,3.7,1.03)
        self.add("air",at,horn,vol,-.31,.74)

    def compose(self):
        if self.short:
            chords=['Bm','G','D','A','Gs','Bm','G','D6']
            pads=[.061,.093,.089,.094,.097,.082,.102,.056]
            beats={1:.19,2:.247,3:.27,4:.29,5:.224,6:.21}
            fast={2,3,4,5}
            arps={0:.061,1:.073,2:.069,3:.089,4:.081,5:.063,6:.062}
        else:
            chords=['Bm','Bm','G','A','D','F','Bm','Gs','Em','As','Bm','G',
                    'D','A','F','Bm','Gs','As','D6','F','G','A','Bm','G','D','D6']
            pads=[.03,.046,.089,.091,.078,.052,.073,.082,.091,.093,.076,.083,
                  .087,.085,.031,.091,.097,.073,.043,.061,.096,.119,.117,.127,.072,.038]
            beats={2:.195,3:.164,4:.236,6:.169,7:.212,8:.21,9:.206,
                   10:.267,11:.26,12:.283,13:.29,15:.286,16:.302,17:.214,
                   20:.24,21:.287,22:.228,23:.21}
            fast={4,9,10,11,12,13,15,16,20,21}
            arps={2:.043,3:.059,4:.055,6:.057,7:.069,8:.063,9:.071,10:.072,
                  11:.079,12:.081,13:.089,15:.087,16:.098,17:.066,19:.054,
                  20:.086,21:.095,22:.086,23:.067}
        for i,name in enumerate(chords):
            at=i*BAR
            width=(i in arps or i==2)
            duration=BAR if self.short or i not in (13,17,23) else BAR-.55
            self.pad(at,name,duration,pads[i],width)
            if i in beats:
                self.pulse(at,beats[i],i in fast)
            root,notes=HARMONY[name]
            if width:
                if i in fast:
                    for off,hold,gain,j in [(0,1.3,.137,0),(1.5,.57,.109,0),(2.47,1.14,.142,0),(3.67,.31,.059,12)]:
                        self.sub(at+off*B,root+j,hold*B,gain)
                else:
                    self.sub(at,root,duration-.2,.143)
            elif pads[i]>.039:
                self.sub(at,root,1.8,.084,.51)
            if i in arps:
                self.sequence(at,name,arps[i],i in fast)
            if width or (not self.short and i in (5,18)):
                for j,k in enumerate((0,1,2,4)):
                    self.keys(at+.033*j,notes[k],.09 if not width else .063,"felt",(j-1.55)*.11,.164,.54)
        if self.short:
            self.signal(.16,.95)
            self.signal(5.07,.74)
            self.signal(12.5,.93,True)
            self.signal(17.73,1.14,True)
            for at in [2.5,5.,7.5,10.,12.5,17.5]:
                self.sweep(at,1.1,.86)
                self.thump(at,.82)
            self.ocean(11.24,7.1,.94)
            for j,t in enumerate([.26,.46,.61,.84,1.02,1.19,1.36,1.56]):
                self.knock(t,.103+.04*(j%3),-.32+.055*j)
            self.sheet(4.86,.71,.15,.21)
            self.tick(12.1,.14,.27,3220)
        else:
            self.signal(5.02,.85)
            self.signal(20.07,.78)
            self.signal(30.04,.81)
            self.signal(42.51,.81)
            self.signal(55.07,1.01,True)
            self.signal(60.41,1.22,True)
            # Sparse upper melody leaves room for the diegetic sounds.
            melody=[
              (0,.5,[71,None,None,78]),(1,.32,[74,None,73,None]),
              (3,.76,[76,73,None,71]),(4,.83,[69,None,74,None]),
              (5,.75,[66,69,73,76]),(6,.86,[78,None,76,None]),(7,.81,[71,None,74,None]),
              (9,.73,[76,None,81,78]),(10,.71,[71,None,None,78]),(11,.82,[79,78,74,71]),
              (13,.79,[76,None,73,69]),(15,.77,[78,None,81,None]),(16,.86,[83,81,78,74]),
              (18,1.16,[66,None,69,74]),(19,.9,[73,None,76,78]),
              (20,.86,[79,None,78,74]),(21,.96,[76,81,None,85]),
              (22,.86,[83,None,81,78]),(23,1.02,[79,78,74,None])]
            for i,v,mel in melody:
                for j,n in enumerate(mel):
                    if n is not None:
                        self.keys(i*BAR+j*B+.008,n,.152*v,'felt',.13*np.cos(j),.196,.56)
            self.design()

    def design(self):
        self.ocean(0,10.9,.76)
        self.horn(.016,35,.071)
        # Relay, carrier and keystrokes.
        self.knock(.095,.238,-.19)
        for j,fr in enumerate([23,30,37,43,49,55,63,70]):
            self.knock(fr/FPS,.109+.048*(j%3),-.41+.052*j)
            self.tick(fr/FPS+.017,.054,.055*j,4121+157*j)
        for j in range(19):
            self.tick(.03+.23*j,.044+.044*j/20,.42,2177+47*j)
        self.sweep(3.6,1.19,.61)
        self.keys(3.58,83,.101,'glass',.34,.32,.63)
        self.horn(4.24,43,.046)
        self.sweep(4.99,1.68,1.28)
        self.thump(5.,1.24)
        for j,time in enumerate((6.47,6.86,7.26,8.13)):
            self.keys(time,[74,81,83,78][j],.062,'glass',.49*(-1)**j)
        # Two-track causeway. Rail joints move from left to right across the cut.
        self.sweep(10.,1.23,1.)
        self.thump(10,.65)
        t=clock(3.5)
        pan=np.tanh((t-1.59)*1.93)
        speed=tau*(163*t-7.41*t**2)
        wind=.86*self.noise(t,92,628)+.14*np.sin(speed)+.029*np.sin(speed*3)
        self.add("fx",9.25,wind*fade(t,0,1.24)*fade(t,3.49,2.1),.143,pan*.75,.3)
        for i in range(16):
            at=10.+i*B/4
            self.knock(at,.11 if i%2==0 else .061,-.58+.079*i)
        self.sheet(12.23,.78,.174,-.13)
        self.thump(12.5,.66)
        self.knock(12.506,.336,.19)
        self.ocean(15.51,5.11,1.14)
        self.sweep(16.25,1.22,.92,pan=-.57)
        self.horn(16.05,47,.058)
        self.sheet(19.72,.56,.137,.03)
        self.sweep(20.,1.02,.88)
        self.thump(20.,.84)
        for i in range(3):
            self.sheet(20.25+.22*i,.32,.107,.36-i*.3)
            self.keys(20.56+.21*i,[83,86,90][i],.063,'glass',.34)
        self.sweep(25.,.93,.91,True)
        self.thump(25.,.82)
        for j,n in enumerate([62,66,69,71,74,78,81,86]):
            at=25.26+j*.377
            self.keys(at,n,.105,"marimba",-.6+.164*j,.22,.44)
            self.tick(at,.079,.12,2255)
        self.sweep(30.,.93,1.05)
        for j in range(3):
            at=30.61+j*.936
            self.knock(at,.17,-.5+.53*j)
            self.keys(at,[74,78,81][j],.15,"glass",-.5+.53*j)
        # Tape brake and a reversed, gated pulse of the earlier arpeggio.
        self.sweep(35.01,1.,.89,True)
        t=clock(1.09)
        reverse=self.tracks['melody'][:,round(31*SR):round(31*SR)+len(t)][:,::-1].copy()
        self.add('fx',34.67,reverse*fade(t,0,.36)*fade(t,1.08,.69),.91)
        for j in range(21):
            self.tick(34.79+(j/21)**1.79*1.48,.131,.47-j*.044,7106-212*j)
        self.thump(35.33,.88)
        self.sweep(37.49,1.17,1.03)
        self.thump(37.5,.95)
        self.knock(41.94,.199,.44)
        self.keys(42.02,81,.156,'glass',.41,.24,.51)
        self.sweep(42.5,.82,.95,pan=-.49)
        self.thump(42.5,.91)
        self.sheet(44.71,.95,.193,-.11)
        self.sheet(44.94,.47,.128,.26)
        self.ocean(44.53,5.49,.52)
        self.sweep(48.76,1.41,.94)
        self.thump(48.75,.67)
        for j,n in enumerate([73,76,78,79,81,86]):
            self.keys(49.06+j*.48,n,.086,'marimba',-.48+.2*j)
        self.sweep(53.73,2.29,1.41)
        self.thump(53.75,1.18)
        self.ocean(53.29,9.61,.82)
        # A widening high string countermelody as the miniature opens onto open water.
        for at,note,dur in [(53.61,73,1.36),(54.86,74,2.47),(57.33,71,1.35),(58.58,69,1.12)]:
            t=clock(4.87)
            g=fade(t,0,.55)*fade(t,dur+.67,dur-.03)
            self.add('harmony',at,strings(note,True)*g,.098,wet=.32)
            self.add('harmony',at+.032,strings(note-7,True)*g,.054,wet=.21)
        for at in (25.,30.,37.5,50.):
            t=clock(4.08)
            for j,nt in enumerate([42,54,61]):
                tone=self.noise(t, hz(nt)*.951,hz(nt)*1.072)
                self.add('harmony',at+j*.215,tone*fade(t,0,1.95)*fade(t,4.08,2.35),.032,-.43+.43*j,.43)
        self.horn(54.13,43,.043)
        self.sweep(60.03,1.33,1.03,pan=-.36)
        self.thump(60.48,.67)

    def finish(self):
        self.compose()
        t=self.time
        tracks=self.tracks
        def stereo_reverb(wave,room):
            fx=Reverb(room_size=room,damping=.48,wet_level=.32,dry_level=0,width=.95)
            return filt(fx(wave,SR),147,8571)
        reverb=stereo_reverb(tracks['verb'],.831)
        duck=np.maximum(np.abs(tracks["drums"][0]),np.abs(tracks["drums"][1]))
        from scipy.ndimage import maximum_filter1d
        depth=filt(maximum_filter1d(duck,1344),high=8)
        pump=np.clip(1-depth*1.36,.58,1)
        music=(tracks['harmony']+tracks['bass'])*pump
        music+=tracks['drums']+tracks['melody']+filt(tracks['delay'],226,5701)
        design=tracks['air']+tracks['fx']
        # Preserve the mix relationship across three separate 32-bit stems.
        release=fade(t,self.seconds-.04,self.seconds-.94)*fade(t,0,.037)
        top='Vertical' if self.short else 'West Light'
        for name,buf in [('Score',music),('Foley',design),('Room',reverb)]:
            wavfile.write(AUDIO/f'{top} - {name}.wav',SR,np.ascontiguousarray((buf*release).T,dtype=np.float32))
        mix=(music+design+reverb)*release
        process=Pedalboard([HighpassFilter(cutoff_frequency_hz=29),
                            Compressor(threshold_db=-17.5,ratio=1.85,attack_ms=17,release_ms=167),
                            Limiter(threshold_db=-2.8,release_ms=109)])
        mix=process(np.ascontiguousarray(mix),SR)
        mix=np.clip(mix,-.995,.995)
        wavfile.write(AUDIO/f'{top} - Bus.wav',SR,np.ascontiguousarray(mix.T,dtype=np.float32))
        # This is the actual signal drawn on the editorial monitor.
        env=np.max(np.abs(mix.reshape(2,-1,250)),axis=(0,2))
        np.save(AUDIO/(top+'.npy'),env)
        master(top)


def master(top):
    path=AUDIO/f'{top} - Bus.wav'
    base=[FFMPEG,'-hide_banner','-y','-i',str(path)]
    measure='loudnorm=I=-14:TP=-1.55:LRA=10'
    r=subprocess.run(base+['-af',measure+':print_format=json','-f','null','-'],
                     stderr=subprocess.PIPE,check=True)
    data=json.loads(re.findall(r'{[^{}]+}',r.stderr.decode(errors='replace'))[-1])
    args=measure+':linear=true:print_format=json'
    for param,field in [('measured_I','input_i'),('measured_TP','input_tp'),('measured_LRA','input_lra'),
                        ('measured_thresh','input_thresh'),('offset','target_offset')]:
        args+=':'+param+'='+data[field]
    subprocess.run(base+['-af',args,'-ar',str(SR),'-map_metadata','-1','-c:a','pcm_s24le',
                         str(AUDIO/(top+'.wav'))],check=True)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--short',action='store_true')
    args=parser.parse_args()
    AUDIO.mkdir(parents=True,exist_ok=True)
    Arrangement(args.short).finish()
