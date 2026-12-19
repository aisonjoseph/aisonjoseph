import math
D2R=math.pi/180
def sm(a,b,x):
    t=min(1,max(0,(x-a)/(b-a))); return t*t*(3-2*t)
R=26; FOOT=(1.4,3.6); BOOM=90; BETA=math.acos((R-FOOT[0])/(BOOM+1.6))/D2R
SEAM=36; LIFT=20; STAND=20; DLS=18.5; HK=14.8
def slew(p):
    if p<56: return -45+45*sm(48,54,p)
    if p<110: return 0
    if p<178: return -90*sm(110,148,p)
    if p<250: return -90+180*sm(178,226,p)
    return 90-90*sm(250,288,p)
def boomAng(p): return 4+(BETA-4)*sm(34,48,p)
def oldY(p):
    if p<84: return SEAM
    if p<148: return SEAM+LIFT*sm(84,108,p)
    return SEAM+LIFT+(STAND-SEAM-LIFT)*sm(148,166,p)
def newY(p):
    if p<236: return STAND
    if p<288: return STAND+(SEAM+LIFT-STAND)*sm(236,250,p)
    return SEAM+LIFT-LIFT*sm(288,314,p)
def sp(deg,r=R): return (r*math.cos(deg*D2R), -r*math.sin(deg*D2R))
cyl={ # name: (cx,cz,r,y0,y1)
 'reg1':(26,0,6.7,0,36),'reg2':(40,0,6.8,0,56),'reactor':(39,-13,4.5,21,62),'riser':(34.8,-11,0.9,0,57.5),
 'maincol':(34,-30,4.6,0,63.5),'standOld':(0,26,5.5,0,20),'standNew':(0,-26,5.5,0,20)}
boxes={'structure':((32.7,-20.3),(48.3,7.9),0,58.3),'flue1':((32.6,-0.9),(52,0.9),49,61),'vapour':((38.2,-27.8),(39.8,-12),11,63),'lift':((30.4,-0.6),(40.6,0.6),9.9,11.1),'liftv':((39.4,-0.6),(40.6,0.6),9.9,28.3)}
def head_parts(cx,cz,y):
    out=[(5.35,y,y+0.6),(3.9,y-DLS-0.6,y),(3.55,y+9.6,y+10.4),(1.35,y+5.6,y+7.6)]
    for i in range(10):
        h0=i*0.5; out.append((math.sqrt(25-h0*h0)+0.05,y+0.6+h0,y+0.6+h0+0.5))
    for i in range(5):  # sling cone from frame to hook
        t=i/5; out.append((3.55*(1-t),y+10.4+t*(HK-10.4),y+10.4+(t+0.2)*(HK-10.4)))
    return out
def d_cyl_cyl(a,b):
    (x1,z1,r1,ya0,ya1),(x2,z2,r2,yb0,yb1)=a,b
    if ya1<yb0 or yb1<ya0: return 99
    return math.hypot(x1-x2,z1-z2)-r1-r2
def d_cyl_box(c,bx):
    x,z,r,y0,y1=c; (bx0,bz0),(bx1,bz1),by0,by1=bx
    if y1<by0 or by1<y0: return 99
    dx=max(bx0-x,0,x-bx1); dz=max(bz0-z,0,z-bz1); return math.hypot(dx,dz)-r
worst={}
def rec(k,v,p):
    if k not in worst or v<worst[k][0]: worst[k]=(v,p)
p=0.0
while p<=360:
    # heads
    o=(R,0) if p<84 else sp(slew(min(p,160))); n=sp(slew(max(p,226)))
    for name,(cx,cz),y,seated,onstand in [('old',o,oldY(p),p<84,p>=166),('new',n,newY(p),p>=314,p<236)]:
        for (r,y0,y1) in head_parts(cx,cz,y):
            hc=(cx,cz,r,y0,y1)
            for k,c in cyl.items():
                if k=='reg1' and abs(cx-R)<0.01 and abs(cz)<0.01: continue  # coaxial vertical move inside its own shell
                if k.startswith('stand') and math.hypot(cx-c[0],cz-c[1])<0.01: continue
                rec(f'{name} head vs {k}',d_cyl_cyl(hc,c),p)
            for k,b in boxes.items(): rec(f'{name} head vs {k}',d_cyl_box(hc,b),p)
        # other head
    do=math.hypot(o[0]-n[0],o[1]-n[1])-10.7; rec('old vs new head',do,p)
    # boom: sample along axis
    b=boomAng(p)*D2R; s=slew(p)
    for i in range(0,101):
        t=i/100*(BOOM+1.6); lx=FOOT[0]+t*math.cos(b); y=FOOT[1]+t*math.sin(b)
        wx,wz=lx*math.cos(s*D2R), -lx*math.sin(s*D2R)
        pc=(wx,wz,1.7,y-1.7,y+1.7)
        for k,c in cyl.items(): rec('boom vs '+k,d_cyl_cyl(pc,c),p)
        for k,bb in boxes.items(): rec('boom vs '+k,d_cyl_box(pc,bb),p)
        # boom vs lifted head
        for name,(cx,cz),yy in [('old',o,oldY(p)),('new',n,newY(p))]:
            for (r,y0,y1) in head_parts(cx,cz,yy):
                rec('boom vs '+name+' head', d_cyl_cyl(pc,(cx,cz,r,y0,y1)),p)
    p+=0.5
for k,(v,ph) in sorted(worst.items(), key=lambda kv: kv[1][0]):
    if v<3: print(f'{v:6.2f} m at phi {ph:5.1f}  {k}')
