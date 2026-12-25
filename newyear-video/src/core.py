"""数值核心: 高度场光线步进 + 水墨着色 (numba)"""
import numpy as np, math
from numba import njit, prange

@njit(fastmath=True,cache=True)
def samp(a,x,z):
    H,W=a.shape
    if x<0 or z<0 or x>=W-1 or z>=H-1: return 0.
    ix=int(x);iz=int(z);u=x-ix;v=z-iz
    return (a[iz,ix]*(1-u)+a[iz,ix+1]*u)*(1-v)+(a[iz+1,ix]*(1-u)+a[iz+1,ix+1]*u)*v
@njit(fastmath=True,cache=True)
def ss(a,b,x):
    t=(x-a)/(b-a)
    if t<0:t=0.
    if t>1:t=1.
    return t*t*(3-2*t)
@njit(fastmath=True,cache=True)
def tile(a,x,y):
    H,W=a.shape;x=x%W;y=y%H
    ix=int(x);iy=int(y);u=x-ix;v=y-iy;jx=(ix+1)%W;jy=(iy+1)%H;ix%=W;iy%=H
    return (a[iy,ix]*(1-u)+a[iy,jx]*u)*(1-v)+(a[jy,ix]*(1-u)+a[jy,jx]*u)*v

@njit(fastmath=True,cache=True,parallel=True)
def gbuf(h,w,H,f,cx,cy,cz,yaw,hor,tmax):
    T=np.full((H,w),1e9,np.float32);R=np.full((H,w),1e9,np.float32)
    sy=math.sin(yaw);cyw=math.cos(yaw)
    for i in prange(w):
        a=(i-w*.5+.5)/f
        dx=cyw*a+sy;dz=cyw-sy*a
        t=30.;yb=H;pt=t;py=1e9;prevvis=False
        rb=-1.  # 倒影前沿, 从屏幕底往上
        ry=float(H)
        while t<tmax and yb>0:
            hh=samp(h,cx+dx*t,cz+dz*t)
            y=hor-(hh-cy)*f/t
            if y<yb:
                y0=max(0,int(math.ceil(y)))
                for j in range(y0,yb):
                    if prevvis and py>y:
                        k=(j-y)/(py-y)
                        if k>1:k=1.
                        T[j,i]=1./((1-k)/t+k/pt)
                    else: T[j,i]=t
                if y0<yb: yb=y0
                prevvis=True
            else: prevvis=False
            # 倒影
            lo=hor+cy*f/t
            if hh>.5:
                hi=hor+(cy+hh)*f/t
                j1=min(H-1,int(hi));j0=max(int(lo)+1,0)
                for j in range(j0,j1+1):
                    if R[j,i]>1e8: R[j,i]=t
            py=y;pt=t
            t+=max(.6,t*.0016)
    return T,R

@njit(fastmath=True,cache=True,parallel=True)
def topdist(T):
    H,w=T.shape;D=np.zeros((H,w),np.float32)
    for i in prange(w):
        d=0.;p=1e9
        for j in range(H):
            t=T[j,i]
            if t>1e8: d=0.;p=t;continue
            if p>t*1.055+8: d=0.
            else: d+=1.
            D[j,i]=d*t;p=t      # 折算到世界尺度
    return D
@njit(fastmath=True,cache=True)
def qinglv(a,wash,l):
    """青绿设色: 赭石 -> 石绿 -> 石青"""
    a=a+wash*.16
    k1=ss(.02,.26,a);k2=ss(.36,.80,a)
    r=.80*(1-k1)+.33*k1;g=.62*(1-k1)+.66*k1;b=.40*(1-k1)+.52*k1
    r=r*(1-k2)+.10*k2;g=g*(1-k2)+.36*k2;b=b*(1-k2)+.62*k2
    m=.62+.62*l
    return r*m,g*m,b*m

@njit(fastmath=True,cache=True,parallel=True)
def shade(T,D,grain,R,h,h0,ink,trees,light,ridge,bleed,wash,cloud,streak,f,cx,cy,cz,yaw,hor,time,
          dyeP,dyeR,dawnR,dawn,sunx,suny,sunr,mist,out):
    H,w=T.shape;sy=math.sin(yaw);cyw=math.cos(yaw);sc=w/1080.
    P0,P1,P2=.962,.942,.895
    for j in prange(H):
        for i in range(w):
            a=(i-w*.5+.5)/f;dx=cyw*a+sy;dz=cyw-sy*a
            t=T[j,i]
            X=i/sc;Y=j/sc;hy=hor/sc
            # ---- 天空
            cl=tile(cloud,X*.55+time*5,Y*1.5)*.6+tile(cloud,X*1.3-time*3+300,Y*3.4+90)*.4
            up=(hy-Y)/900.
            if up<0:up=0.
            kc=max(0.,cl-.15)*.085*(1-dawn*.2)
            s0,s1,s2=P0-kc*.55,P1-kc*.5,P2-kc*.36
            if dawn>0:
                g=dawn*math.exp(-up*2.3)*(1+.35*cl)
                d2=math.sqrt((X-sunx)**2+(Y-suny)**2)
                gl=dawn*math.exp(-d2/330.)
                g=min(1.,g*.62+gl*.42)
                s0=s0*(1-g)+.985*g;s1=s1*(1-g)+(.72-.08*gl)*g;s2=s2*(1-g)+(.56-.16*gl)*g
                tp=dawn*ss(.35,1.0,up)*.40*(1+.6*cl)
                s0=s0*(1-tp)+.60*tp;s1=s1*(1-tp)+.72*tp;s2=s2*(1-tp)+.78*tp
            # 雾色 = 地平线处纸色
            f0=P0*(1-dawn*.62)+.985*dawn*.62;f1=P1*(1-dawn*.62)+.74*dawn*.62;f2=P2*(1-dawn*.62)+.57*dawn*.62
            if t>1e8:
                if j>=hor: # 极远水面
                    c0,c1,c2=f0,f1,f2
                else: c0,c1,c2=s0,s1,s2
                out[j,i,0]=c0;out[j,i,1]=c1;out[j,i,2]=c2;continue
            x=cx+dx*t;z=cz+dz*t
            hh=samp(h0,x,z)
            water=hh<.6
            if water: 
                # 水面: 留白 + 淡墨水纹 + 倒影
                nr=1-ss(120.,520.,t)
                wv=tile(streak,x*2.2+time*6,z*1.1-time*9)*(1-.65*nr)+tile(streak,x*5.1-time*8+200,z*4.3-time*15)*.80*nr
                rj=j+int(wv*5*sc*(1+300./t))
                if rj>=H:rj=H-1
                if rj<0:rj=0
                k=.03+.12*max(0.,wv-.45)*ss(120.,420.,t)*math.exp(-t/1100.)*1.6
                c0=f0*(1-k);c1=f1*(1-k*.97);c2=f2*(1-k*.9)
                rt=R[rj,i]
                refl=0.;q0=q1=q2=0.
                if rt<1e8:
                    x2=cx+dx*rt;z2=cz+dz*rt
                    fg=math.exp(-(rt/1500.)**1.5)
                    refl=(.30+.45*samp(ink,x2,z2))*fg*.62*(1+.25*wv)
                    dd=math.sqrt((x2-dyeP[0])**2+(z2-dyeP[1])**2)*(1+.30*samp(bleed,x2,z2))
                    dy=ss(0.,150.,dyeR-dd)
                    aa=samp(h0,x2,z2)/300.
                    q0,q1,q2=qinglv(aa,0.,.35)
                    q0=.12*(1-dy)+q0*dy*.8;q1=.13*(1-dy)+q1*dy*.8;q2=.15*(1-dy)+q2*dy*.8
                    c0=c0*(1-refl)+q0*refl;c1=c1*(1-refl)+q1*refl;c2=c2*(1-refl)+q2*refl
                else:
                    # 青色水染
                    dd=math.sqrt((x-dyeP[0])**2+(z-dyeP[1])**2)*(1+.30*samp(bleed,min(max(x,0.),3070.),min(max(z,0.),4600.)))
                    dy=ss(0.,150.,dyeR-dd)*.30*math.exp(-t/1300.)*(1-dawn*.5)
                    c0=c0*(1-dy)+.36*dy;c1=c1*(1-dy)+.66*dy;c2=c2*(1-dy)+.66*dy
                if dawn>0:
                    # 日影
                    sw=(sunr*.55+26+(Y-hy)*.16)
                    q=math.exp(-((X-sunx+wv*34)/sw)**2)*dawn*(.55+.75*max(-.5,wv))*(1-refl*.6)
                    q=min(.92,max(0.,q))*ss(0.,30.,sunr)
                    c0=c0*(1-q)+.93*q;c1=c1*(1-q)+.36*q;c2=c2*(1-q)+.20*q
                fk=1-math.exp(-(t/1900.)**2)
                c0=c0*(1-fk)+f0*fk;c1=c1*(1-fk)+f1*fk;c2=c2*(1-fk)+f2*fk
                out[j,i,0]=c0;out[j,i,1]=c1;out[j,i,2]=c2;continue
            iv=samp(ink,x,z);tr=samp(trees,x,z);lg=samp(light,x,z);rg=samp(ridge,x,z);wa=samp(wash,x,z)
            alt=hh/330.
            # 轮廓勾线
            e=0.
            for q in range(1,4):
                jj=j-int(q*sc+.5)
                if jj>=0:
                    tt=T[jj,i]
                    if tt>t*1.07+10: e=max(e,1.25-q*.28)
            fog=math.exp(-(t/1250.)**1.35)
            m=tile(cloud,x*.55+time*9,z*.5)*.5+tile(cloud,x*1.5-time*7,z*1.3)*.25
            lo=1-ss(6.,120.+110*m+t*.05,hh)
            mm=mist*lo*(.60+.36*ss(330.,800.,t))
            vis=fog*(1-min(1.,max(0.,mm)))
            # 墨
            gr=tile(grain,X,Y)
            dw=D[j,i]/f                                   # 山头下的世界高度
            wsh=math.exp(-dw/(34.+22*wa))*.62+math.exp(-dw/120.)*.16
            wsh*=.25+.75*ss(110.,330.,t)
            k=ss(.24,.86,iv)*.86+wsh*(.80+.7*(iv-.35))+tr*.34-.03
            k+=gr*.022
            # 墨分五色: 柔和分阶
            q5=k*5.;fl=math.floor(q5);fr=q5-fl
            k=.62*k+.38*(fl+ss(.2,.8,fr))/5.
            k=min(1.,max(0.,k)+e*.45*(1+gr*.5))
            ka=k*(.55+.45*vis)
            c0=P0*math.exp(-ka*2.75);c1=P1*math.exp(-ka*2.65);c2=P2*math.exp(-ka*2.45)
            # 青绿
            bl=samp(bleed,x,z)
            dd=math.sqrt((x-dyeP[0])**2+(z-dyeP[1])**2)*(1+.30*bl)
            dy=ss(0.,130.,dyeR-dd)
            if dy>0:
                g0,g1,g2=qinglv(alt,wa,lg)
                ik=math.exp(-1.7*max(0.,k-.16))
                g0*=ik;g1*=ik;g2*=ik
                au=ss(.45,.95,rg)*.5*ss(.10,.5,alt)          # 泥金勾脊
                g0=g0*(1-au)+.93*au;g1=g1*(1-au)+.76*au;g2=g2*(1-au)+.42*au
                ed=math.exp(-((dyeR-dd-55)/45.)**2)*.45        # 渗化边缘积色
                g0*=1-ed*.8;g1*=1-ed*.35;g2*=1-ed*.25
                dk=dy*.94
                c0=c0*(1-dk)+g0*dk;c1=c1*(1-dk)+g1*dk;c2=c2*(1-dk)+g2*dk
            # 朱砂点树 + 暖光
            dr=dawnR-(3600-z)*(1+.12*bl)
            rd=ss(0.,260.,dr)
            if rd>0:
                tk=ss(.22,.85,tr)*rd*.86*ss(-.9,.5,wa)
                c0=c0*(1-tk)+(.80+.1*lg)*tk;c1=c1*(1-tk)+.20*tk;c2=c2*(1-tk)+.13*tk
                wl=rd*(.16+.34*max(0.,lg-.4))
                c0=min(1.,c0*(1+wl*.75)+wl*.10);c1=c1*(1+wl*.18)+wl*.03;c2=c2*(1-wl*.32)
            c0=c0*vis+f0*(1-vis);c1=c1*vis+f1*(1-vis);c2=c2*vis+f2*(1-vis)
            out[j,i,0]=c0;out[j,i,1]=c1;out[j,i,2]=c2
    return out

@njit(cache=True)
def eikonal(sp,cx,cy,it):
    """在随机渗透率的纸上求墨的到达时间(快速扫描法)"""
    H,W=sp.shape;T=np.full((H,W),1e6,np.float32);T[cy,cx]=0
    for k in range(it):
        ys=range(H) if k&1==0 else range(H-1,-1,-1)
        for y in ys:
            xs=range(W) if k&2==0 else range(W-1,-1,-1)
            for x in xs:
                a=min(T[y,x-1] if x>0 else 1e6,T[y,x+1] if x<W-1 else 1e6)
                b=min(T[y-1,x] if y>0 else 1e6,T[y+1,x] if y<H-1 else 1e6)
                f=1./sp[y,x]
                if abs(a-b)>=f: t=min(a,b)+f
                else: t=.5*(a+b+math.sqrt(2*f*f-(a-b)**2))
                if t<T[y,x]:T[y,x]=t
    return T
