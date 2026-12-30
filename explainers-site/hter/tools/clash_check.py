# Clearance check for the HTER bundle page: moving loads and boom vs plant, sampled over the job.
import math
R=22; FOOT=(1.6,3.8); BOOM=66; BETA=math.degrees(math.acos((R-FOOT[0])/(BOOM+1.6)))
SEAM=23; RSH=2.4; RF=2.9; BL=15.5; LIFT=17; STAND=16; HL=4; CRIB=0.9; HKH=8.5; HKB=9.5
ST_OLD,ST_NEW,ST_HEAD=-90,-60,-120; ATR=(R+10,0)
def sm(a,b,x):
    t=min(1,max(0,(x-a)/(b-a))); return t*t*(3-2*t)
P=lambda phi,a,b: sm(a,b,phi)
def slew(phi):
    if phi<38: return -150+150*P(phi,32,38)
    if phi<62: return 0
    if phi<90: return ST_HEAD*P(phi,62,72)
    if phi<130: return ST_HEAD-ST_HEAD*P(phi,90,100)
    if phi<166: return ST_OLD*P(phi,130,146)
    if phi<206: return ST_OLD+(ST_NEW-ST_OLD)*P(phi,166,178)
    if phi<278: return ST_NEW-ST_NEW*P(phi,206,224)
    if phi<293: return ST_HEAD*P(phi,278,285)
    return ST_HEAD-ST_HEAD*P(phi,293,302)
def headY(phi):
    if phi<56: return SEAM
    if phi<70: return SEAM+HL*P(phi,56,61)
    if phi<286: return SEAM+HL+(CRIB-SEAM-HL)*P(phi,72,78)
    if phi<302: return CRIB+(SEAM+HL-CRIB)*P(phi,287,292)
    return SEAM+HL-HL*P(phi,302,308)
def oldY(phi):
    if phi<110: return SEAM
    if phi<150: return SEAM+LIFT*P(phi,110,128)
    return SEAM+LIFT+(STAND-SEAM-LIFT)*P(phi,150,164)
def newY(phi):
    if phi<190: return STAND
    if phi<232: return STAND+(SEAM+LIFT-STAND)*P(phi,190,204)
    return SEAM+LIFT-LIFT*P(phi,232,256)
sp=lambda d:(R*math.cos(math.radians(d)),-R*math.sin(math.radians(d)))
def moving(phi):
    hs=0 if phi<56 else slew(phi) if phi<80 else ST_HEAD if phi<286 else slew(phi) if phi<310 else 0
    hx,hz=sp(hs); hy=headY(phi); out=[('head',hx,hz,RF,hy,hy+3.7)]
    ox,oz=sp(0) if phi<130 else sp(slew(min(phi,150))); y=oldY(phi)
    out+=[('oldTubes',ox,oz,1.7,y-BL,y),('oldTS',ox,oz,2.0,y,y+1.6)]
    nx,nz=sp(ST_NEW) if phi<206 else sp(slew(min(phi,232))); y=newY(phi)
    out+=[('newTubes',nx,nz,1.7,y-BL,y),('newTS',nx,nz,2.0,y,y+1.6)]
    if (100<=phi<168): out.append(('oldRig',ox,oz,1.3,oldY(phi)+1.6,oldY(phi)+HKB))
    if (184<=phi<262): out.append(('newRig',nx,nz,1.3,newY(phi)+1.6,newY(phi)+HKB))
    return out
static=[('HTERshell',R,0,RF,0,SEAM),('HTERplat',R,0,4.5,SEAM-1.6,SEAM-0.5),('ATR',ATR[0],ATR[1],4.6,0,26),
 ('standOld',*sp(ST_OLD),2.9,0,STAND),('standNew',*sp(ST_NEW),2.9,0,STAND),('crib',*sp(ST_HEAD),2.6,0,CRIB),
 ('tower',R+5,-5.8,2.1,0,SEAM),('feedEnd',R,-4.6,0.8,SEAM+5.4,SEAM+7),('truck',31,12,5,0,4.2)]
def d(a,b):
    h=math.hypot(a[1]-b[1],a[2]-b[2])-a[3]-b[3]
    v=max(b[4]-a[5],a[4]-b[5])
    if v>0 and h>0: return math.hypot(h,v)
    return max(h,v)
mins={}
for i in range(0,3601):
    phi=i/10; mv=moving(phi)
    for m in mv:
        for s in static:
            # coaxial vertical moves in/out of the shell or a stand are by construction
            if math.hypot(m[1]-s[1],m[2]-s[2])<0.3 and s[0] in('HTERshell','HTERplat','standOld','standNew','crib'): continue
            if m[0]=='head' and s[0]=='crib' and math.hypot(m[1]-s[1],m[2]-s[2])<0.3: continue
            k=(m[0],s[0]); dd=d(m,s)
            if k not in mins or dd<mins[k][0]: mins[k]=(dd,phi)
    for a in range(len(mv)):
        for b in range(a+1,len(mv)):
            A,B=mv[a],mv[b]
            if A[0][:3]==B[0][:3]: continue
            if math.hypot(A[1]-B[1],A[2]-B[2])<0.3 and {A[0][:3],B[0][:3]}=={'hea','old'} or {A[0][:3],B[0][:3]}=={'hea','new'} : continue
            k=(A[0],B[0]); dd=d(A,B)
            if k not in mins or dd<mins[k][0]: mins[k]=(dd,phi)
    # boom: segment from foot to tip at slew angle, vs loads (r 1.6 boom half-width)
    b=math.radians(BETA if phi>=32 else 4); s=math.radians(slew(phi))
    for t in [j/60 for j in range(61)]:
        L=t*(BOOM+1.6); x=FOOT[0]+L*math.cos(b); y=FOOT[1]+L*math.sin(b)
        bx,bz=x*math.cos(s),-x*math.sin(s)
        for m in mv+static:
            if y<m[4]-1.7 or y>m[5]+1.7: continue
            dd=math.hypot(bx-m[1],bz-m[2])-m[3]-1.7
            k=('boom',m[0])
            if k not in mins or dd<mins[k][0]: mins[k]=(dd,phi)
for k,(dd,phi) in sorted(mins.items(),key=lambda kv:kv[1][0]):
    if dd<3: print(f'{k[0]:>9} vs {k[1]:<10} {dd:6.2f} m at phi {phi:.1f}')
