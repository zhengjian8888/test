"""《点染新元》 2027 元旦短片: python3 film.py still 4 9 ...| part a b out.mp4 | """
import numpy as np, cv2, math, sys, subprocess, os
from PIL import Image, ImageDraw, ImageFont
import scene; from scene import S,sst,cam
W,H,FPS,DUR=1080,1920,30,38.0
F=S+'fonts/'; INK=np.array([.085,.09,.105],np.float32); RED=np.array([.80,.13,.09],np.float32); PAPER=np.array([.962,.942,.895],np.float32)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
T1,T2,T3=1.0,10.8,19.6         # 三滴落下: 墨 / 青 / 朱
SUN=(540.,905.); HORZ=1113.
# ---------- 纸
def paper():
    r=np.random.default_rng(1);n=scene.tilefbm(W,H,300,300,6,5)*.010
    fib=np.zeros((H,W),np.float32)
    for i in range(2600):
        x,y,a,l=r.uniform(0,W),r.uniform(0,H),r.uniform(0,6.28),r.uniform(12,60);b=a+r.uniform(-.7,.7)
        p=np.array([[x,y],[x+l*math.cos(a),y+l*math.sin(a)],[x+l*math.cos(a)+l*math.cos(b),y+l*math.sin(a)+l*math.sin(b)]],np.int32)
        cv2.polylines(fib,[p],False,float(r.uniform(-1,1)),1,cv2.LINE_AA)
    g=r.standard_normal((H,W)).astype(np.float32)
    g=cv2.GaussianBlur(g,(0,0),.8);g/=g.std()
    vig=1-.10*np.clip(np.hypot((xx-W/2)/W,(yy-H/2)/H)*1.35,0,1)**3
    return ((1+n+.012*fib+.011*g)*vig)[...,None]
PT=paper()
wob=[scene.tilefbm(W,H,26,26,3,s)*1.5 for s in (61,62)]
mapx,mapy=xx+wob[0],yy+wob[1]
# ---------- 渗化场: 距离 + 多尺度噪声(近似宣纸纤维渗化)
n1=scene.tilefbm(W,H,360,360,7,101);n2=scene.tilefbm(W,H,70,70,5,102);n3=scene.tilefbm(W,H,14,14,3,103)
def bleed(cx,cy):
    sp=np.exp(np.clip(.42*n1+.30*n2+.34*n3,-1.6,1.4)).astype(np.float32);q=2
    E=scene.core.eikonal(cv2.resize(sp,(W//q,H//q),interpolation=cv2.INTER_AREA),int(cx/q),int(cy/q),12)*q
    E=cv2.resize(E,(W,H),interpolation=cv2.INTER_CUBIC);d=np.hypot(xx-cx,yy-cy);m=d<500
    E*=float((d[m]*E[m]).sum()/(E[m]**2).sum())
    w=np.clip(d/70,0,1);return (d*(1-w)+E*w+n3*1.6).astype(np.float32)
B1=bleed(540,1010)
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def mix(im,col,a): im+= (col-im)*a[...,None]; return im
def comp(im,col,a,x0,y0):
    h,w=a.shape;X0,Y0=max(0,x0),max(0,y0);X1,Y1=min(W,x0+w),min(H,y0+h)
    if X1<=X0 or Y1<=Y0:return
    A=a[Y0-y0:Y1-y0,X0-x0:X1-x0,None];r=im[Y0:Y1,X0:X1];r+=(col-r)*A
# ---------- 滴
def drop(im,t,t0,x,y,col,fall=.62,size=17):
    u=(t-(t0-fall))/fall
    if 0<=u<1:
        yp=-60+(y+60)*u*u; v=2*u*(y+60)/fall/FPS
        s=6;R=int(size*5+v);L=np.zeros((R*2,size*4),np.float32);c=size*2
        gy,gx=np.mgrid[0:R*2,0:size*4].astype(np.float32);dy=(gy-R);st=np.where(dy<0,1/(1.6+v*.020),1.)
        r=np.hypot((gx-c)/np.where(dy<0,np.clip(1+dy*st/size*.75,.12,1),1),dy*st)
        a=1-sm(size-1.5,size+1.5,r); comp(im,col,a*.97,int(x-c),int(yp-R))
    k=t-t0
    if 0<=k<1.1:   # 溅点
        r=np.random.default_rng(int(t0*10))
        for i in range(34):
            an=r.uniform(math.pi*1.06,math.pi*1.94);sp=r.uniform(260,900);g=1500
            tt=min(k,.9);px=x+math.cos(an)*sp*.7*tt;py=y+math.sin(an)*sp*tt+.5*g*tt*tt
            if py>y+r.uniform(0,60): continue
            rad=r.uniform(1.5,6.5)*(1-.4*k);q=int(rad+3);gy,gx=np.mgrid[-q:q+1,-q:q+1]
            comp(im,col,(1-sm(rad-1,rad+1,np.hypot(gx,gy))).astype(np.float32)*.9,int(px)-q,int(py)-q)
def ripple(im,t,t0,x,y,col):
    k=t-t0
    if not 0<=k<2.6:return
    y0,y1=max(0,int(y-160)),min(H,int(y+160));d=np.hypot(xx[y0:y1]-x,(yy[y0:y1]-y)*3.6)
    a=0
    for i in range(3):
        r=(k-i*.22)*300
        if r>0:a=a+np.exp(-((d-r+n2[y0:y1]*4)/(3.5+k*3))**2)*(.75-.2*i)
    if np.ndim(a): mix(im[y0:y1],col,np.clip(a,0,1)*(1-k/2.6)**1.4)
# ---------- 文字
def glyph(ch,font,size,pad=40):
    f=ImageFont.truetype(F+font,size);b=f.getbbox(ch)
    g=Image.new('L',(b[2]-b[0]+2*pad,b[3]-b[1]+2*pad));ImageDraw.Draw(g).text((pad-b[0],pad-b[1]),ch,255,font=f)
    return np.asarray(g,np.float32)/255
_g={}
def bleedglyph(im,ch,font,size,cx,cy,u,col,al=1.,dirn=(.35,1.)):
    """u:0..1 书写进度; 字按笔势方向渗出"""
    if u<=0 or al<=0:return
    k=(ch,font,size)
    if k not in _g:
        g=glyph(ch,font,size);h,w=g.shape
        ds=cv2.distanceTransform((g>.5).astype(np.uint8),cv2.DIST_L2,5)
        gy,gx=np.mgrid[0:h,0:w].astype(np.float32)
        o=(gx/w*dirn[0]+gy/h*dirn[1])/(dirn[0]+dirn[1])
        o=(o-o[g>.3].min())/(np.ptp(o[g>.3])+1e-6)+n2[:h,:w]*.05-np.clip(ds/ds.max(),0,1)*.10
        dry=np.clip(1.03+n3[200:200+h,100:100+w]*.035+n2[300:300+h,300:300+w]*.02,.8,1)
        _g[k]=(g,o,dry)
    g,o,dry=_g[k];h,w=g.shape
    a=g*sm(-.02,.16,u*1.32-o)*dry*al
    if u<1.3: # 湿墨晕
        halo=cv2.GaussianBlur(a,(0,0),max(2.,size*.035))*.35*al*(1-sm(.6,1.3,u)*.75);a=np.maximum(a,halo)
    comp(im,col,a,int(cx-w/2),int(cy-h/2))
CAP=[ (3.9,9.6,'一点墨','山河初成',INK,250), (12.0,18.3,'一点青','万象更新',np.array([.04,.29,.36],np.float32),250), (21.0,26.4,'一点朱','旭日东升',np.array([.70,.10,.06],np.float32),250) ]
def captions(im,t):
    for a,b,l1,l2,col,x in CAP:
        if not a<t<b+.1: continue
        al=float(1-sst(b-.9,b,t))
        xs=(x+66,x-66)
        for j,l in enumerate((l1,l2)):
            for i,ch in enumerate(l):
                hot=j==0 and i==2
                bleedglyph(im,ch,'MaShanZheng-Regular.ttf',118,xs[j],250+j*92+i*132,(t-a-j*.85-i*.20)/.75,col if (hot or j==1) else INK,al)
# ---------- 鹤 / 舟
def poly(L,pts,c=1.): cv2.fillPoly(L,[np.round(np.array(pts)*16).astype(np.int32)],c,cv2.LINE_AA,4)
def bez(p,n=14):
    p=np.array(p,float);u=np.linspace(0,1,n)[:,None]
    return (1-u)**2*p[0]+2*u*(1-u)*p[1]+u*u*p[2]
def crane(im,x,y,s,ph,al,flip=1):
    n=int(s*2.6);
    if n<8 or al<=0:return
    q=3;m=n*q;body=np.zeros((m*2,m*2),np.float32);tip=np.zeros_like(body);red=np.zeros_like(body);u=s*q
    def P(a): a=np.array(a,float);return np.stack([m+flip*a[:,0]*u,m+a[:,1]*u],1)
    fl=math.sin(ph);e=math.sin(ph-.9)
    def wing(dx,sc,L):
        up=-fl*.75*sc;tp=up-e*.55*sc
        A=bez([(.12+dx,-.03),(.10+dx,up*.8-.10),(-.12+dx,up)]);B=bez([(-.12+dx,up),(-.25+dx,up+(tp-up)*.4-.06),(-.62*sc+dx,tp-.02)])
        C=bez([(-.62*sc+dx,tp-.02),(-.42+dx,up*.7+.10),(-.24+dx,.05)])
        poly(L,P(np.vstack([A,B,C])))
        poly(tip,P(np.vstack([B[5:],C[:8]])),.95)
    wing(.06,.85,body);wing(0,1.05,body)
    poly(body,P(np.vstack([bez([(-.34,.03),(0,-.10),(.26,-.02)]),bez([(.26,-.02),(.05,.12),(-.34,.03)])])))
    nk=np.vstack([bez([(.22,-.03),(.42,-.02),(.66,-.10)])]);cv2.polylines(tip,[np.round(P(nk)*16).astype(np.int32)],False,.9,max(1,int(u*.045)),cv2.LINE_AA,4)
    bk=P([(.66,-.10),(.80,-.09)]);cv2.polylines(tip,[np.round(bk*16).astype(np.int32)],False,.9,max(1,int(u*.02)),cv2.LINE_AA,4)
    for d in(.0,.03): cv2.polylines(tip,[np.round(P([(-.30,.02+d),(-.74,.07+d)])*16).astype(np.int32)],False,.8,max(1,int(u*.014)),cv2.LINE_AA,4)
    c=P([(.655,-.125)])[0];cv2.circle(red,(int(c[0]),int(c[1])),max(1,int(u*.03)),1.,-1,cv2.LINE_AA)
    r=lambda a:cv2.resize(a,(2*n,2*n),interpolation=cv2.INTER_AREA)
    b=r(body);ed=np.clip(cv2.dilate(b,np.ones((3,3)))-b*.9,0,1)
    comp(im,INK,ed*.55*al,int(x)-n,int(y)-n);comp(im,np.array([.99,.985,.965],np.float32),b*al,int(x)-n,int(y)-n)
    comp(im,INK,r(tip)*al,int(x)-n,int(y)-n);comp(im,RED,r(red)*al,int(x)-n,int(y)-n)
def cranes(im,t):
    # 一行白鹤: 两段出场
    for a,b,x0,y0,vx,vy,s,fl in [(12.6,19.3,-160,1075,185,-15,92,1),(22.6,31.0,1230,700,-118,-34,50,-1)]:
        if not a<t<b: continue
        k=t-a;al=float(sst(0,.8,k)*(1-sst(b-1.2,b,t)))
        for i,(dx,dy,z) in enumerate([(0,0,1),(-125,-58,.9),(-120,72,.92),(-245,-105,.82),(-250,140,.85),(-370,-150,.75)]):
            sc=s*z*(1-.030*k)
            crane(im,x0+vx*k+fl*dx*s/74+8*math.sin(k*1.3+i),y0+vy*k+dy*s/74+9*math.sin(k*1.1+i*1.7),sc,k*5.4+i*.8,al,fl)
BZ=[(5.5,1),(18.5,2)]
def boat(im,t):
    x,h,z,yaw,hor=cam(t);f=.9*W
    for wz,spd,a,b in [(1420.,26.,4.5,14.0),(2990.,-9.,20.,30.5)]:
        if not a<t<b: continue
        bz=wz+spd*(t-a);bx=float(scene.river_x(bz))+(-12 if a<10 else 6)
        dx,dz=bx-x,bz-z;d=dx*math.sin(yaw)+dz*math.cos(yaw)
        if d<90: continue
        sx=W/2+f*(dx*math.cos(yaw)-dz*math.sin(yaw))/d;sy=hor*H+h*f/d;u=f/d*27*1.5
        if not(-200<sx<W+200):continue
        al=float(sst(a,a+1,t)*(1-sst(b-1,b,t))*math.exp(-(d/1700)**2)*sst(90,170,d))
        q=4;n=int(u*1.6)+4;L=np.zeros((2*n*q,2*n*q),np.float32);c=n*q;U=u*q
        P=lambda a:np.array([[c+p[0]*U,c+p[1]*U] for p in a])
        poly(L,P(np.vstack([bez([(-1,-.16),(0,.12),(1.05,-.20)]),bez([(1.05,-.20),(.5,.20),(0,.20)]),bez([(0,.20),(-.6,.18),(-1,-.16)])])))
        poly(L,P(np.vstack([bez([(-.35,.04),(-.05,-.62),(.28,.04)])])),.75)      # 篷
        poly(L,P([(.52,.0),(.50,-.36),(.57,-.44),(.66,-.36),(.68,.0)]))           # 蓑衣人
        poly(L,P([(.44,-.42),(.59,-.58),(.74,-.42)]))                              # 斗笠
        cv2.line(L,tuple(int(v) for v in P([(.70,-.75)])[0]),tuple(int(v) for v in P([(.98,.42)])[0]),.8,max(1,int(U*.03)),cv2.LINE_AA)
        A=cv2.resize(L,(2*n,2*n),interpolation=cv2.INTER_AREA)
        ref=cv2.GaussianBlur(A[:n+int(u*.16)][::-1],(0,0),1+u*.03)*.32
        comp(im,INK,ref*al,int(sx)-n,int(sy)+int(u*.16));comp(im,INK,A*.92*al,int(sx)-n,int(sy)-n)
# ---------- 日
SB=bleed(*SUN);SBr=np.hypot(xx-SUN[0],yy-SUN[1])+n2*2.6+n3*1.2
def sun(im,t,rad,al=1.):
    if rad<=1:return
    d=SBr
    a=(1-sm(rad-3,rad+3,d))*(.90+.06*n2)
    edge=np.exp(-((d-rad+7)/7.)**2)*.20
    core_=np.array([.86,.17,.10],np.float32)*(1-edge[...,None])+n1[...,None]*np.array([.03,.035,.02],np.float32)
    halo=np.exp(-np.clip(d-rad,0,None)/46.)*.34*(d>rad-4)
    im+=(np.array([.95,.45,.25],np.float32)-im)*(halo*al)[...,None]
    im+=(core_-im)*np.clip(a*al,0,1)[...,None]
# ---------- 尾声: 旭日 + 地平线 = 旦
END=28.6
Bend=np.hypot((xx-SUN[0])*1.05,(yy-SUN[1])*.8)*(1+.16*n1)+n2*13+n3*3
DAN=dict(ch='旦',font='MaShanZheng-Regular.ttf',size=560)
def dan_place():
    """求 旦 字中 日 的中心与字形中心的偏移, 令红日落在 日 中"""
    g=glyph(DAN['ch'],DAN['font'],DAN['size']);yb,xb=np.where(g>.5)
    y0,y1=yb.min(),yb.max();rows=(g>.5).sum(1);return g.shape,(xb.min(),xb.max(),y0,y1),rows
def brushline(im,u,al):
    if u<=0:return
    x0,x1=150,930;yl=HORZ+5*np.sin((xx-540)/300.)+n2*1.0
    th=(11+5*np.cos((xx-540)/390*3.0)+n1*2.5)*np.clip((xx-x0)/40,0,1)**.5*np.clip((x1-xx)/70,0,1)**.5
    a=(1-sm(th-1.5,th+1.5,np.abs(yy-yl)))*(xx>x0)*(xx<x0+(x1-x0)*u)*np.clip(1.0-.55*sm(.55,1.,(xx-x0)/(x1-x0))*(n3*.9+.2>0.3),0,1)
    mix(im,INK,a*al)
r_=np.random.default_rng(88)
C=dict(q=(.10,.40,.56),l=(.22,.60,.48),z=(.86,.24,.13),j=(.93,.66,.22),y=(.88,.44,.44),d=(.16,.30,.58))
# x,y,半径,内色,外色,起爆时刻
FW=[(200,300,205,'z','j',31.7),(885,235,235,'q','l',32.0),(925,650,165,'j','z',32.45),(120,720,160,'d','q',32.7),
    (95,1300,165,'l','j',33.1),(990,1200,185,'y','z',33.35),(215,1700,190,'q','d',33.8),(860,1710,205,'z','y',34.05),(545,150,120,'j','y',34.5),
    (90,1040,90,'z','y',34.9),(1010,930,85,'l','q',35.1),(535,1810,85,'j','l',35.3)]
def splashes(im,t):
    """点染烟花: 每一瓣都是一笔色点"""
    for i,(x,y,r,c1,c2,t0) in enumerate(FW):
        k=t-t0
        if k<=0:continue
        q=int(r*1.35);x0,y0=x-q,y-q;X0,Y0,X1,Y1=max(0,x0),max(0,y0),min(W,x+q),min(H,y+q);s=np.s_[Y0:Y1,X0:X1]
        wx=xx[s]+n2[s]*2.2-x;wy=yy[s]+np.roll(n2,317,1)[s]*2.2-y+0
        rr=np.random.default_rng(i+5);g=1-math.exp(-k*3.4);A1=np.zeros_like(wx);A2=np.zeros_like(wx)
        for ring,(rad,m,sz) in enumerate([(.20,7,.040),(.46,12,.052),(.74,17,.058),(1.,22,.036)]):
            for j in range(m):
                an=(j+rr.uniform(-.18,.18)+ring*.5)/m*6.2832;ds=r*rad*g*rr.uniform(.93,1.07)
                L=r*sz*rr.uniform(.8,1.25)*min(1,k*4)*(1+.10*min(k,3));e=1.9 if ring<3 else 1.15
                px,py=ds*math.cos(an),ds*math.sin(an)+ (r*.05*min(k,2)*rad)
                bx0,by0=int(px+x-X0-L*2.4-3),int(py+y-Y0-L*2.4-3);bx1,by1=int(px+x-X0+L*2.4+4),int(py+y-Y0+L*2.4+4)
                bx0,by0=max(0,bx0),max(0,by0)
                if bx1<=bx0 or by1<=by0 or bx0>=wx.shape[1] or by0>=wx.shape[0]:continue
                b=np.s_[by0:by1,bx0:bx1];ux,uy=wx[b]-px,wy[b]-py
                al=(ux*math.cos(an)+uy*math.sin(an))/e;ac=(-ux*math.sin(an)+uy*math.cos(an))*(1+.22*al/L)
                d=np.hypot(al,ac);a=(1-sm(L*.86,L*1.06+1,d))*.62+np.exp(-((d-L*.9)/(1.6+L*.06))**2)*.24
                T=A1 if ring<2 else A2;T[b]=np.maximum(T[b],a)
        fl=min(1,k*6)
        for A,c in((A1,C[c1]),(A2,C[c2])): im[s]*=1-(1-np.array(c,np.float32))*np.clip(A,0,1)[...,None]*fl
def seal(im,t,t0,cx,cy):
    k=t-t0
    if k<=0:return
    s=112;g=Image.new('L',(s*3,s*3),0);d=ImageDraw.Draw(g);d.rounded_rectangle((6,6,s*3-6,s*3-6),26,fill=255)
    f=ImageFont.truetype(F+'MaShanZheng-Regular.ttf',158)
    for i,c in enumerate('新岁'):
        b=f.getbbox(c);d.text((s*1.5-(b[0]+b[2])/2,s*(.80+1.36*i)-(b[1]+b[3])/2),c,0,font=f)
    z=1+.5*float(1-sst(0,.16,k));n=int(s*z);a=cv2.resize(np.asarray(g,np.float32)/255,(n,n),interpolation=cv2.INTER_AREA)
    a=a*np.clip(1.0+n3[700:700+n,300:300+n]*.22-.06,0,1)*float(sst(0,.12,k))*.95
    comp(im,np.array([.76,.10,.07],np.float32),a,int(cx-n/2),int(cy-n/2))
def smalltext(im,txt,font,size,cx,cy,al,col,sp=0):
    if al<=0:return
    k=('s',txt,size)
    if k not in _g:
        f=ImageFont.truetype(F+font,size)
        if 'Noto' in font: f.set_variation_by_axes([500])
        ws=[f.getlength(c)+sp for c in txt];g=Image.new('L',(int(sum(ws))+20,size*2));d=ImageDraw.Draw(g);x=10
        for c,w in zip(txt,ws): d.text((x,size*.3),c,255,font=f);x+=w
        _g[k]=np.asarray(g,np.float32)/255
    g=_g[k];comp(im,col,g*al,int(cx-g.shape[1]/2),int(cy-g.shape[0]/2))
def frame(t):
    im=np.empty((H,W,3),np.float32);im[:]=PAPER
    if T1-.02<t<END+3.2:
        x,h,z,yaw,hor=cam(t)
        x2,_,z2,yw2,_=cam(T2);P=(x2+math.sin(yw2)*430,z2+math.cos(yw2)*430)
        dR=(t-T2)*330*(1+.12*(t-T2)) if t>T2 else -1e4
        dawn=float(sst(T3,T3+3.6,t));dawnR=(t-T3)*900 if t>T3 else -1e4
        srad=78+60*float(sst(T3+.2,T3+3.5,t)) if t>T3 else 0
        im,_=scene.landscape(t,dyeP=P,dyeR=dR,dawnR=dawnR,dawn=dawn,sun=(SUN[0],SUN[1],srad*float(sst(T3,T3+1.5,t))),mist=.95)
        # 手绘抖动
        im=cv2.remap(im,mapx,mapy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        boat(im,t)
        # 第一滴墨: 墨中显山河
        k=t-T1
        if k<4.2:
            r=26*sst(0,.1,k)+150*k**.8+260*max(0,k-.55)**2.1
            a=1-sm(r-10-14*k,r+3,B1)
            inkd=np.exp(-np.clip(r-B1,0,None)/(60+190*max(0,k-.5)))*(1-.55*float(sst(1.6,3.6,k)))
            inkd=np.maximum(inkd,1-float(sst(.35,1.9,k)))
            inkd=np.clip(inkd*(1+.12*n1+.07*n2),0,1)
            sc=im*(1-inkd[...,None])+INK*inkd[...,None]
            wet=np.exp(-(np.clip(B1-r+6,0,None)/(18+10*k))**1.6)*.30
            im=PAPER*(1-wet[...,None])+INK*wet[...,None]*1. if k<4.2 else im
            im=im*(1-a[...,None])+sc*a[...,None]
    drop(im,t,T1,540,1010,INK,.70,22)
    # 青
    if T2-1<t<T2+3:
        x,h,z,yaw,hor=cam(T2);yw=hor*H+h*.9*W/430
        ripple(im,t,T2,540,yw,np.array([.05,.42,.42],np.float32));drop(im,t,T2,540,yw,np.array([.06,.45,.46],np.float32),.75,18)
    # 朱
    if t>T3 and t<END+3.4:
        k=t-T3;rad=(12+66*float(sst(0,.5,k))+58*float(sst(.4,3.2,k)));sun(im,t,rad)
        if k<1.4: # 落日成晕
            rr=70+330*k;a=np.exp(-((SB-rr)/(30+60*k))**2)*.35*(1-k/1.4)**1.2;mix(im,np.array([.90,.32,.18],np.float32),a)
    drop(im,t,T3,SUN[0],SUN[1],RED,.70,19)
    cranes(im,t);captions(im,t)
    # 尾声
    if t>END:
        k=t-END;Rm=1500*(1-float(sst(0,2.9,k))**.8)+0
        a=sm(Rm-140,Rm+40,Bend)
        a=np.maximum(a,float(sst(2.5,3.1,k)))
        im=im*(1-a[...,None])+PAPER*a[...,None]
        splashes(im,t)
        sun(im,t,138+40*float(sst(1.6,3.4,k)))
        la=1-float(sst(2.9,3.5,k));brushline(im,float(sst(.9,2.1,k)),la)
        bleedglyph(im,'元',DAN['font'],430,540,520,(t-(END+3.5))/1.0,INK)
        bleedglyph(im,'旦',DAN['font'],DAN['size']-60,DANX,DANY,(t-(END+2.5))/1.1,INK)
        smalltext(im,'2027',  'NotoSerifSC.ttf',96,540,1300,float(sst(33.6,34.6,t)),INK,34)
        smalltext(im,'山河锦绣 岁岁常新','NotoSerifSC.ttf',46,540,1418,float(sst(34.2,35.2,t)),INK*2.6,12)
        seal(im,t,34.6,540,1545)
    im=np.clip(im*PT,0,1)
    return (im*255+.5).astype(np.uint8)
# 令"旦"底横落在地平线笔画上, 红日居于"日"中
DANX,DANY=552,958
if __name__=='__main__':
    cv2.setNumThreads(1)
    m=sys.argv[1]
    if m=='still':
        ts=[float(x) for x in sys.argv[3:]];ims=[cv2.resize(frame(t),(432,768),interpolation=cv2.INTER_AREA) for t in ts]
        n=5
        while len(ims)%n: ims.append(np.zeros_like(ims[0]))
        cv2.imwrite(sys.argv[2],np.vstack([np.hstack(ims[i:i+n]) for i in range(0,len(ims),n)])[...,::-1])
    elif m=='full': cv2.imwrite(sys.argv[2],frame(float(sys.argv[3]))[...,::-1])
    elif m=='part':
        a,b,o=int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
        p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-threads','1','-crf','8','-preset','veryfast','-pix_fmt','yuv420p',o],stdin=subprocess.PIPE)
        for i in range(a,b): p.stdin.write(frame(i/FPS).tobytes())
        p.stdin.close();sys.exit(p.wait())
