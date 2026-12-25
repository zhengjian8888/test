"""原创配乐, 全部由程序合成"""
import numpy as np, math, wave, sys
from numba import njit
SR=48000;DUR=38.0;N=int(SR*DUR);rng=np.random.default_rng(7)
dry=np.zeros((N,2));wet=np.zeros((N,2))
def add(x,t,g=1.,pan=0.,rv=.4):
    i=int(t*SR);
    if i<0 or i>=N:return
    x=x[:N-i];p=(pan+1)*math.pi/4;s=np.stack([x*math.cos(p),x*math.sin(p)],1)*g*1.3
    dry[i:i+len(x)]+=s*(1-rv*.5);wet[i:i+len(x)]+=s*rv
def f(m): return 440*2**((m-69)/12)
@njit(cache=True)
def ks(n,per,ex,damp,bend):
    M=4096;b=np.zeros(M);o=np.zeros(n);L=len(ex);lp=0.
    for i in range(n):
        d=per/bend[i];r=i-d;k=int(math.floor(r));u=r-k
        y=(b[k%M]*(1-u)+b[(k+1)%M]*u) if k>=0 else 0.
        lp=lp*damp+y*(1-damp);x=(ex[i] if i<L else 0.)+lp*.9985
        b[i%M]=x;o[i]=x
    return o
def zheng(m,dur=4.,v=1.,slide=0.,vib=0.):
    n=int(dur*SR);p=SR/f(m);e=rng.uniform(-1,1,int(p)+1);c=int(p*.13)+1;e=e-np.roll(e,c)
    e=np.convolve(e,np.ones(3)/3,'same')*np.hanning(len(e)*2)[len(e):]**.2
    t=np.arange(n)/SR;b=np.ones(n)
    if slide: b*=2**((slide*np.clip(1-(t-.10)/.14,0,1))/12)      # 上滑音
    if vib: b*=2**(vib*np.sin(2*np.pi*5.2*t)*np.clip((t-.25)*2,0,1)*np.exp(-t)/12)
    x=ks(n,p-.35,e,.22,b);x*=np.exp(-t*.75)*np.clip((dur-t)/.3,0,1)
    return x/np.abs(x).max()*v
def xiao(m,dur,v=1.,frm=None):
    n=int(dur*SR);t=np.arange(n)/SR;p=np.full(n,float(m))
    if frm: p+=(frm-m)*np.exp(-t*16)
    p+=.16*np.sin(2*np.pi*4.9*t+1)*np.clip((t-.35)*1.6,0,1);ph=2*np.pi*np.cumsum(f(p))/SR
    env=np.clip(t/.13,0,1)**1.3*np.clip((dur-t)/.28,0,1)*(1+.07*np.sin(2*np.pi*4.9*t))
    nz=rng.standard_normal(n);F=np.fft.rfft(nz);q=np.fft.rfftfreq(n,1/SR);nz=np.fft.irfft(F*np.exp(-((q-f(m)*2)/900)**2),n);nz/=nz.std()
    x=np.sin(ph)+.22*np.sin(2*ph+.4)+.10*np.sin(3*ph)+.03*np.sin(4*ph)+nz*(.05+.16*np.exp(-t*22))
    return x*env*v*.5
def pad(ms,dur,v,att=1.5,rel=1.8):
    n=int(dur*SR);t=np.arange(n)/SR;x=np.zeros(n)
    for m in ms:
        for d in(-.07,.0,.06):
            ph=2*np.pi*f(m+d)*t+rng.uniform(0,6);x+=sum(np.sin(ph*k)/k**1.9 for k in range(1,7))
    return x/len(ms)/3*np.clip(t/att,0,1)**1.5*np.clip((dur-t)/rel,0,1)*v
def taiko(v=1.,lo=52.,dec=3.2):
    n=int(2.4*SR);t=np.arange(n)/SR;ph=2*np.pi*(lo*t+lo*1.1*(1-np.exp(-t*26))/26*1.0)
    x=np.sin(ph)*np.exp(-t*dec)+.35*np.sin(ph*1.59)*np.exp(-t*7)
    c=np.convolve(rng.standard_normal(n),np.ones(18)/18,'same')*np.exp(-t*55)*2.2
    return np.tanh((x+c)*1.3)*v
def droplet(f0=620.,v=1.):
    n=int(.5*SR);t=np.arange(n)/SR;ph=2*np.pi*np.cumsum(f0*(1+1.7*np.clip(t/.075,0,1)**2))/SR
    return np.sin(ph)*np.exp(-t*24)*np.clip(t/.002,0,1)*v
def bell(m,v=1.,dur=8.):
    n=int(dur*SR);t=np.arange(n)/SR;x=0
    for r,a,d in[(.5,.8,.35),(1,1,.5),(1.19,.5,.8),(1.5,.35,.9),(2,.55,1.2),(2.51,.25,1.8),(3.01,.2,2.4),(4.1,.12,4)]: x=x+a*np.sin(2*np.pi*f(m)*r*t*(1+.0006*r)+r)*np.exp(-t*d)
    return x*np.clip(t/.003,0,1)*v*.3*np.clip((dur-t)/.5,0,1)
def noise_sw(dur,v,f0,f1):
    n=int(dur*SR);x=rng.standard_normal(n);o=np.zeros(n);H=2048;w=np.hanning(2*H)
    q=np.fft.rfftfreq(2*H,1/SR)
    for i in range(0,n-2*H,H):
        u=i/n;c=f0*(f1/f0)**u;o[i:i+2*H]+=np.fft.irfft(np.fft.rfft(x[i:i+2*H]*w)*np.exp(-(np.log(q+1)-math.log(c))**2/.35),2*H)
    return o/o.std()*v
# D 宫: D E F# A B  (62 64 66 69 71)
T1,T2,T3=1.0,10.8,19.6;B=.55
# 风与水声底
wind=noise_sw(DUR,.012,420,520)*(1+.5*np.sin(np.arange(N)/SR*.7));add(wind,0,1,-.3,.3);add(noise_sw(DUR,.010,900,700),0,1,.4,.3)
# I 一点墨 (散板)
add(droplet(560),T1,.55,0,.8);add(taiko(1.,46,2.2),T1,.62,0,.55);add(bell(50,.5),T1,.55,0,.6)
add(pad([38,45,50],10.6,.16,2.5,2.),T1+.3,1,0,.4);add(pad([57,62,66],7,.07,3,2.),T1+3,1,.1,.6)
for t,m,v,s in[(3.0,62,.5,0),(3.28,69,.5,0),(3.56,74,.65,-2),(5.0,71,.5,0),(5.3,69,.6,0),(6.2,66,.5,-2),(6.6,64,.5,0),(7.0,62,.6,0),(8.1,57,.5,0),(8.4,62,.5,0),(8.7,64,.5,0),(9.0,69,.65,0)]:
    add(zheng(m,4,v,s,.35),t,.50,rng.uniform(-.35,.35),.55)
for t,m,d,v,fr in[(4.0,81,1.6,.5,78),(5.6,78,1.0,.45,None),(6.6,76,.7,.42,None),(7.3,74,2.1,.45,76)]: add(xiao(m-12,d+.15,v,fr),t,.34,.15,.8)
add(noise_sw(1.5,.05,300,3500)*np.linspace(0,1,int(1.5*SR))**2,T2-1.5,1,0,.4)
# II 一点青 : 流动的分解和弦
def arp(t0,chords,v,dens=1):
    for c,(bass,ns) in enumerate(chords):
        t=t0+c*4*B;add(zheng(bass,4.5,.9),t,.42*v,-.1,.45);add(pad([bass,bass+7],4*B+.9,.13,.35,.9),t,v,0,.4);add(pad(ns[:3],4*B+.9,.065,.5,.9),t,v,.1,.6)
        for i in range(8*dens):
            m=ns[[0,1,2,3,4,3,2,1][i%8]%len(ns)]+(0 if i<8 else 12);add(zheng(m,2.6,.5+.15*(i%4==0)),t+i*B/2/dens+rng.uniform(-.006,.006),.34*v,math.sin(i)*.5,.5)
G=[(38,[62,66,69,74,78]),(35,[59,62,66,71,74]),(43,[59,62,67,71,74]),(45,[61,64,69,73,76])]
add(droplet(720),T2,.5,0,.8);add(taiko(1.,50),T2,.66,0,.5);add(bell(62,.4),T2,.4,.2,.7)
arp(T2,G,1.)
def mel(t0,seq,g):
    t=t0;p=None
    for m,b in seq:
        if m: add(xiao(m,b*B+.10,.62,p if p and abs(p-m)<5 else None),t,g,.12,.75)
        p=m;t+=b*B
mel(T2+B*1,[(74,1),(76,1),(78,1)],.36);mel(T2+4*B,[(81,2.5),(78,.5),(76,1),(74,2),(71,1),(74,1),(76,3),(0,1)],.38)
for i in range(16):
    if i%4==0 and i:add(taiko(.7,56),T2+i*B,.42,-.1,.45)
    if i%4==2:add(taiko(.4,78,7),T2+i*B,.30,.25,.4)
add(noise_sw(2.2,.075,250,5000)*np.linspace(0,1,int(2.2*SR))**2,T3-2.2,1,0,.4)
for i in range(8): add(taiko(.25+.08*i,60,6),T3-B*2+i*B/4,.30,.2*(-1)**i,.4)
# III 一点朱 : 旭日 全奏
add(droplet(640),T3,.4,0,.8);add(taiko(1.2,44,2.),T3,.85,0,.6);add(bell(50,.8,9),T3,.62,0,.6)
arp(T3,G,1.22,2)
mel(T3,[(78,1.5),(81,.5),(83,1),(81,1),(78,2),(76,1),(74,1),(79,1.5),(78,.5),(76,1),(74,1),(76,3.4)],.46)
for i in range(16):
    v={0:1.,3:.55,4:.75,6:.6,7:.5}.get(i%8,0)
    if v and i:add(taiko(v,50),T3+i*B,.55,0,.45)
    if i%2:add(taiko(.35,82,8),T3+i*B,.28,.3,.4)
for c,(b,ns) in enumerate(G):add(pad([n+12 for n in ns[:3]],4*B+.9,.05,.5,.9),T3+c*4*B,1.,-.2,.7)
# IV 旦 : 收
E=T3+16*B
add(pad([38,45,50,54],3.4,.12,.4,1.2),E,1,0,.5)
for i,m in enumerate([62,66,69,74]):add(zheng(m,4,.6,0,.3),E+i*B,.45,-.2+.13*i,.6)
add(noise_sw(1.6,.05,300,4000)*np.linspace(0,1,int(1.6*SR))**2,31.15-1.6,1,0,.4)
D=31.15
add(taiko(1.3,42,1.8),D,.85,0,.6);add(bell(50,1.,7),D,.85,0,.6);add(taiko(1.,46,2.2),32.2,.62,0,.55)
for i,m in enumerate([50,57,62,66,69,74,78,81]):add(zheng(m,4.5,.7),D+i*.045,.36,-.5+i*.14,.6)
add(pad([38,45,50,57,62,66],38-D,.17,.25,2.6),D,1,0,.55);add(pad([74,78,81],38-D-.5,.045,1.,2.6),D+.4,1,0,.8)
mel(D+B,[(81,1.5),(83,.5),(86,4)],.38)
for i,t in enumerate([31.7,32.0,32.45,32.7,33.1,33.35,33.8,34.05,34.5,34.9,35.1,35.3]):  # 烟花 = 琴音 + 轻爆
    m=[74,78,81,86,83,81,78,86,90,88,86,93][i];add(zheng(m,3,.6),t,.32,rng.uniform(-.6,.6),.7)
    n=int(.5*SR);tt=np.arange(n)/SR;add(np.convolve(rng.standard_normal(n),np.ones(9)/9,'same')*np.exp(-tt*13),t,.16,rng.uniform(-.6,.6),.8)
add(taiko(.8,70,9),34.6,.5,0,.3);add(bell(74,.5,3.4),34.65,.32,0,.7)
# 混响
n=int(3.2*SR);t=np.arange(n)/SR;L=N+n
out=dry.copy()
for c in range(2):
    ir=rng.standard_normal(n)*np.exp(-t*2.1)*np.clip(t/.02,0,1);F=np.fft.rfft(ir);q=np.fft.rfftfreq(n,1/SR);ir=np.fft.irfft(F/(1+(q/3800)**2)*(q/(q+140)),n);ir/=np.sqrt((ir**2).sum())
    out[:,c]+=np.fft.irfft(np.fft.rfft(wet[:,c],L)*np.fft.rfft(ir,L),L)[:N]*.62
T=np.arange(N)/SR;out*=(np.clip(T/.3,0,1)*np.clip((DUR-T)/1.8,0,1)**1.2)[:,None]
print('peak',np.abs(out).max());out=np.tanh(out/np.abs(out).max()*1.35)*.86
for a in range(0,38,4): print(a,round(20*math.log10(np.sqrt((out[a*SR:(a+4)*SR]**2).mean())+1e-9),1),end=' | ')
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((out*32767).astype('<i2').tobytes());w.close()
