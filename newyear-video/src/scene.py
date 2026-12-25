import numpy as np, cv2, math, os
import core
S='/tmp/claude-0/s/667182919740/scratchpad/'
def split():
    z=np.load(S+'terrain.npz')
    for k in z.files: np.save(S+f'm_{k}.npy',z[k])
if not os.path.exists(S+'m_h.npy') or os.path.getmtime(S+'m_h.npy')<os.path.getmtime(S+'terrain.npz'): split()
M={k:np.load(S+f'm_{k}.npy',mmap_mode='c') for k in 'h h0 ink trees light ridge bleed wash'.split()}
def tilefbm(w,h,cx,cy,o,seed):
    r=np.random.default_rng(seed);s=np.zeros((h,w),np.float32);a=1;n=0
    for i in range(o):
        g=r.standard_normal((max(2,int(h/cy*2**i)),max(2,int(w/cx*2**i)))).astype(np.float32)
        g=np.pad(g,4,mode='wrap');fx=w/(g.shape[1]-8);fy=h/(g.shape[0]-8)
        b=cv2.resize(g,(round(g.shape[1]*fx),round(g.shape[0]*fy)),interpolation=cv2.INTER_CUBIC)
        s+=a*b[round(4*fy):round(4*fy)+h,round(4*fx):round(4*fx)+w];n+=a*a;a*=.55
    return (s/np.sqrt(n)/.75).astype(np.float32)
cloud=tilefbm(2048,1024,512,256,5,3)
grain=tilefbm(1080,1920,7,7,3,21)
streak=tilefbm(1024,1024,170,16,3,8)
for k in('h','h0'): M[k]=np.asarray(M[k])*np.float32(1.28)
W=3072
def river_x(z): return W/2+230*np.sin(z/520.)*np.clip((3300-z)/900,0,1)+70*np.sin(z/210.+1)*np.clip((3300-z)/900,0,1)
def sst(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
# ---- 镜头
Z0,Z1,TE=430.,2560.,28.5
def cam(t):
    u=np.clip(t/TE,0,1)
    e=.12; s=u-e*np.sin(2*np.pi*u)/(2*np.pi)
    s=s if u<.7 else s
    # 末段减速
    v=u if u<.72 else .72+(u-.72)-((u-.72)**2)/(2*.28)*1.0
    s=v/(.72+.28/2)
    z=Z0+(Z1-Z0)*s
    zs=np.linspace(z-60,z+330,14);x=float(river_x(zs).mean())
    zt=np.linspace(z+320,z+760,12);xt=float(river_x(zt).mean())
    yaw=math.atan2(xt-x,540)*.9*(1-float(sst(24,28,t)))
    H=190-85*float(sst(1,9,t))+25*math.sin(t*.33)*float(1-sst(20,26,t))-10*float(sst(22,28,t))
    hor=.500+.05*float(sst(0,8,t))+.03*float(sst(19,26,t))
    return x,H,z,yaw,hor
def landscape(t,w=1080,h=1920,dyeP=(0,0),dyeR=-1e4,dawnR=-1e4,dawn=0.,sun=(540,900,0),mist=.9):
    x,H,z,yaw,hor=cam(t);f=.90*w
    T,R=core.gbuf(M['h'],w,h,f,x,H,z,yaw,hor*h,2700.)
    D=cv2.GaussianBlur(core.topdist(T),(0,0),sigmaX=2.2*w/1080,sigmaY=.8)
    out=np.empty((h,w,3),np.float32)
    core.shade(T,D,grain,R,*[M[k] for k in 'h h0 ink trees light ridge bleed wash'.split()],cloud,streak,f,x,H,z,yaw,hor*h,t,
       np.array(dyeP,np.float32),float(dyeR),float(dawnR),float(dawn),float(sun[0]),float(sun[1]),float(sun[2]),float(mist),out)
    return np.clip(out,0,1),T
