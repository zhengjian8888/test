"""生成山河地形与水墨贴图 -> terrain.npz"""
import numpy as np, cv2, sys, math
from numba import njit, prange
W,L=3072,4608         # x 横向, z 纵深
rng=np.random.default_rng(2027)

def noise(w,h,cx,cy,seed):
    r=np.random.default_rng(seed)
    g=r.standard_normal((int(h/cy)+4,int(w/cx)+4)).astype(np.float32)
    big=cv2.resize(g,None,fx=cx,fy=cy,interpolation=cv2.INTER_CUBIC)
    oy,ox=int(cy*1.5),int(cx*1.5)
    return big[oy:oy+h,ox:ox+w]
def fbm(w,h,c,o,seed,gain=.5,ridged=False):
    s=np.zeros((h,w),np.float32);a=1;n=0
    for i in range(o):
        x=noise(w,h,c/2**i,c/2**i,seed+i*17)
        if ridged: x=1-np.abs(x)*1.25
        s+=a*x;n+=a;a*=gain
    return s/n

def river_x(z): return W/2+230*np.sin(z/520.)*np.clip((3300-z)/900,0,1)+70*np.sin(z/210.+1)*np.clip((3300-z)/900,0,1)

@njit(cache=True)
def erode(h,n,seed):
    np.random.seed(seed);H,Wd=h.shape
    for k in range(n):
        x=np.random.random()*(Wd-3)+1;y=np.random.random()*(H-3)+1
        dx=dy=0.;v=1.;w=1.;s=0.
        for it in range(70):
            ix=int(x);iy=int(y);u=x-ix;q=y-iy
            a=h[iy,ix];b=h[iy,ix+1];c=h[iy+1,ix];d=h[iy+1,ix+1]
            gx=(b-a)*(1-q)+(d-c)*q;gy=(c-a)*(1-u)+(d-b)*u
            h0=a*(1-u)*(1-q)+b*u*(1-q)+c*(1-u)*q+d*u*q
            dx=dx*.08-gx*.92;dy=dy*.08-gy*.92
            m=math.sqrt(dx*dx+dy*dy)
            if m<1e-6:break
            dx/=m;dy/=m;nx=x+dx;ny=y+dy
            if nx<1 or ny<1 or nx>=Wd-2 or ny>=H-2:break
            jx=int(nx);jy=int(ny);uu=nx-jx;qq=ny-jy
            h1=h[jy,jx]*(1-uu)*(1-qq)+h[jy,jx+1]*uu*(1-qq)+h[jy+1,jx]*(1-uu)*qq+h[jy+1,jx+1]*uu*qq
            dh=h1-h0
            cap=max(-dh,.01)*v*w*3.
            if s>cap or dh>0:
                e=min(dh,s) if dh>0 else (s-cap)*.25
                s-=e
            else:
                e=-min((cap-s)*.28,-dh*.9);s-=e
            h[iy,ix]+=e*(1-u)*(1-q);h[iy,ix+1]+=e*u*(1-q);h[iy+1,ix]+=e*(1-u)*q;h[iy+1,ix+1]+=e*u*q
            v=math.sqrt(max(v*v-dh*.4,.05));v=min(v,4.);w*=.985;x=nx;y=ny
    return h

@njit(parallel=True,cache=True)
def lic(n,gx,gy,K):
    H,Wd=n.shape;o=np.zeros_like(n)
    for y in prange(H):
        for x in range(Wd):
            s=n[y,x];c=1.
            for sg in (-1.,1.):
                px=float(x);py=float(y)
                for k in range(K):
                    ix=int(px);iy=int(py)
                    a=gx[iy,ix];b=gy[iy,ix];m=math.sqrt(a*a+b*b)+1e-5
                    px+=sg*a/m;py+=sg*b/m
                    if px<0 or py<0 or px>=Wd-1 or py>=H-1:break
                    s+=n[int(py),int(px)];c+=1
            o[y,x]=s/c
    return o

def main():
    zz,xx=np.mgrid[0:L,0:W].astype(np.float32)
    rx=river_x(zz)
    halfw=100+26*np.sin(zz/330)+ np.clip((zz-3000)/800,0,1)**1.4*900   # 尽头江天开阔
    d=np.abs(xx-rx)-halfw+fbm(W,L,170,5,5)*38
    # 山峰: 喀斯特/黄山式孤峰 + 山脊
    wx=fbm(W,L,240,4,31)*70; wz=fbm(W,L,240,4,77)*70
    h=np.zeros((L,W),np.float32)
    for i in range(520):
        px,pz=rng.uniform(0,W),rng.uniform(-50,4500)
        hw=100+float(np.clip((pz-3000)/800,0,1))**1.4*900
        dr=abs(px-float(river_x(pz)))-hw
        if dr<60: continue
        far=min(1,dr/420)
        ht=rng.uniform(110,240)+far*rng.uniform(40,300)*rng.random()
        R=rng.uniform(62,125)*(.8+.6*far)
        x0,x1=int(max(0,px-3*R)),int(min(W,px+3*R));z0,z1=int(max(0,pz-3*R)),int(min(L,pz+3*R))
        if x1<=x0 or z1<=z0: continue
        s=np.s_[z0:z1,x0:x1]
        r=np.hypot((xx[s]+wx[s]-px),(zz[s]+wz[s]-pz)*1.15)/R
        p=ht*1.25*np.exp(-r**1.7*1.25)
        k=26.;h[s]=np.logaddexp(h[s]/k,p/k)*k-0.0
    rid=fbm(W,L,300,7,301,.52,True)
    h=h*(.62+.62*np.clip(rid,0,1.2))+np.clip(rid,0,1)*36
    h=np.clip(h-52,0,None)*1.12; h*=np.clip(d/70,0,1)**.8
    h[d<0]=0
    h=cv2.GaussianBlur(h,(0,0),1.2)
    print('erode');sm=cv2.resize(h,(W//2,L//2),interpolation=cv2.INTER_AREA)/2
    base=sm.copy(); erode(sm,3000000,3)
    sm=cv2.GaussianBlur(sm,(0,0),.7)
    delta=cv2.resize(sm-base,(W,L),interpolation=cv2.INTER_CUBIC)*2
    h=h+delta; erode(h,2500000,9); h=cv2.GaussianBlur(h,(0,0),.8)
    h=np.where(d<0,0,np.maximum(h,0)*np.clip(d/12,0,1))
    print('h',h.max(),np.percentile(h,[50,90,99]))
    hs=cv2.GaussianBlur(h,(0,0),2.2)
    gx=cv2.Sobel(hs,cv2.CV_32F,1,0,scale=1/8);gy=cv2.Sobel(hs,cv2.CV_32F,0,1,scale=1/8)
    slope=np.hypot(gx,gy)
    # 皴法: 沿坡向的线积分卷积
    wn=rng.standard_normal((L,W)).astype(np.float32)
    c1=lic(wn,gx,gy,13);c1/=c1.std()
    c2=lic(cv2.GaussianBlur(wn[::-1].copy(),(0,0),2),gx,gy,34);c2/=c2.std()
    curv=(cv2.GaussianBlur(h,(0,0),3)-h);curv2=cv2.GaussianBlur(h,(0,0),14)-h
    nx=-gx/np.sqrt(1+slope**2);nz=-gy/np.sqrt(1+slope**2)
    light=.5+.5*(-nx*.8-nz*.45)            # 左前方来光
    ink=.16+.42*(1-light)+.05*np.clip(curv,-3,6)+.010*np.clip(curv2,-25,25)
    ink+=(.12*c1+.13*c2)*np.clip(slope/1.0,0,1)
    ink+=.16*fbm(W,L,90,5,900)
    # 点苔/树
    trees=np.zeros((L,W),np.float32)
    dens=fbm(W,L,120,4,1234)
    n=1100000;tx=rng.integers(4,W-4,n);tz=rng.integers(4,L-4,n)
    ok=(h[tz,tx]>4)&(slope[tz,tx]<1.7)&(dens[tz,tx]+.35*np.clip(curv2[tz,tx]/-15,-1,1)>rng.uniform(-.1,1.1,n))
    for x,z in zip(tx[ok],tz[ok]):
        cv2.circle(trees,(int(x),int(z)),int(rng.integers(1,4)),float(rng.uniform(.45,1)),-1,cv2.LINE_AA)
    trees=cv2.GaussianBlur(trees,(0,0),.8)
    print('trees',ok.sum())
    h2=h+trees*5
    ink=np.clip(ink+trees*.42,0,1)
    alt=np.clip(h/260,0,1)
    # 染色到达场(带渗化噪声)
    nz1=fbm(W,L,130,6,4001,.6)
    np.savez('/tmp/claude-0/s/667182919740/scratchpad/terrain.npz',h=h2.astype(np.float32),h0=h.astype(np.float32),
      ink=ink.astype(np.float32),trees=trees.astype(np.float32),light=light.astype(np.float32),
      ridge=np.clip(-curv/2.2,0,1).astype(np.float32),bleed=nz1.astype(np.float32),wash=fbm(W,L,200,5,777).astype(np.float32),
      slope=slope.astype(np.float32))
    v=cv2.resize(ink,(W//4,L//4),interpolation=cv2.INTER_AREA);v2=cv2.resize(h2/h2.max(),(W//4,L//4))
    cv2.imwrite('/tmp/claude-0/s/667182919740/scratchpad/map.png',np.hstack([255*(1-v),255*v2]))
main()
