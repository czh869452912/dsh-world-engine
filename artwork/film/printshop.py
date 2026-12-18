"""Vector art used on the physical props. No linked textures in the .blend files."""
from math import sin,cos,tau
from pathlib import Path
from graphics import Canvas, OUT, IMAGES, INK, ORANGE, IVORY, MINT, WHITE, GOLD, FOG
from timeline import ART

TEX=OUT/'print'


def postmark(c,x,y,size,col):
    with c.group(x,y,-12,size/100):
        for r in (47,42,31):
            c.dot(0,0,r,col,.84,1.1)
        for i in range(30):
            a=i*tau/30
            c.line(34*cos(a),34*sin(a),40*cos(a),40*sin(a),col,.7,2 if i%5==0 else .7)
        c.logo(-18,-19,36,col)
        c.code('WEST',0,17,10,col,align='center',tracking=2,weight=700)
        for j in range(4):
            c.poly([(47+u, -11+8*j+3*sin(u/10)) for u in range(122)], col,.68,1,False)


def engrave(c,x,y,r,k,ink):
    for n in range(k):
        z=r*(1+n*.054)
        pts=[]
        for j in range(513):
            a=j*tau/512
            b=z*(1+.12*sin(4*a+n*.09)+.043*cos(9*a)+.02*sin(14*a+n*.07))
            pts.append((x+b*cos(a),y+.89*b*sin(a)))
        c.poly(pts,ink,.32,1.7 if not n%5 else .8)


def build():
    TEX.mkdir(exist_ok=True,parents=True)
    c=Canvas(800,1080,2)
    c.image(IMAGES/'west-light.png',0,0,800,1080,crop=(279,0,889,1200))
    c.gradient((0,0),(0,1080),[(0,INK,.22),(.24,INK,0),(.64,INK,0),(1,INK,.97)])
    c.box(0,0,800,9,ORANGE)
    c.box(24,24,752,1032,WHITE,.58,1.3)
    c.box(24,24,242,51,INK,.97)
    c.logo(38,37,35)
    c.code('W E S T  /  01',98,57,19,IVORY,tracking=1.2)
    c.word('沈澄',50,935,124,IVORY,weight=810,tracking=4)
    c.word('SHEN  CHENG',57,998,37,IVORY,weight=620,kind='num',tracking=3)
    c.code('001',650,969,66,WHITE,align='right',weight=700)
    c.line(55,1023,744,1023,IVORY,.56,1.5)
    c.line(55,1023,239,1023,ORANGE,1,5)
    c.save(TEX/'profile.png')
    c=Canvas(800,1080,1.5,'10282F')
    c.box(21,21,758,1038,'BFE2D9',.6,2)
    for x in range(40,800,40):
        c.line(x,0,x,1080,MINT,.09)
    for y in range(40,1080,40):
        c.line(0,y,800,y,MINT,.09)
    engrave(c,440,500,198,32,MINT)
    for y in (60,950):
        c.logo(40,y,103)
        c.code("W / E    —    01",728,y+47,30,MINT,align='right')
    c.save(TEX/'reverse.png')
    c=Canvas(1536,912,2,'F4E5BE')
    ink='6E4030'
    c.box(39,39,1458,834,ink,.58,2)
    c.box(49,49,1438,814,ink,.28,1)
    postmark(c,268,132,144,ink)
    c.code('PORT  /  017',1427,134,23,ink,align='right',tracking=3)
    c.word("西 灯 塔",1428,187,32,ink,.88,600,"serif","right",2)
    c.word('澄儿，',243,321,98,'352E27',kind='pen')
    c.word('灯亮时，我就回家。',327,518,112,'352E27',kind='pen')
    c.word('父  沈舟',1268,731,74,'45362F',kind='pen',align='right')
    with c.group(1345,697,-8):
        c.box(-40,-40,80,80,'A62F17',.92,6)
        c.word('舟',0,26,75,'A62F17',.92,820,"serif","center")
    c.save(TEX/'letter.png')
    c=Canvas(1536,912,1.5,'EEDCB2')
    engrave(c,752,810,154,26,'C6A477')
    c.box(34,34,1468,844,'976C4B',.6,1.5)
    c.box(44,44,1448,824,'976C4B',.5,1.5)
    c.code('P E R S O N A L',87,840,22,ink)
    c.code('17    /    WEST LIGHT',1445,840,24,ink,align='right')
    c.save(TEX/'fold.png')
    c=Canvas(1888,1258,1.5,'102029')
    for j in range(0,1888,44):
        c.line(j,0,j,1258,'65989A',.18,1)
    for j in range(0,1258,44):
        c.line(0,j,1888,j,'65989A',.18,1)
    engrave(c,742,790,266,49,'73A5A3')
    for r in range(308,1150,215):
        c.dot(660,540,r,'FF9E53',.5,1)
    c.code('NORTH   •   012',90,116,24,IVORY)
    c.save(TEX/'chart.png')


if __name__=='__main__':
    build()
