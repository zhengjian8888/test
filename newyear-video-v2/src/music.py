"""《点亮元旦》原创配乐: 合成乐器 + 编曲"""
import numpy as np, math, wave, sys
from numba import njit
SR=48000;DUR=43.0;N=int(SR*DUR);rng=np.random.default_rng(7)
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
BAR=1.61;B=BAR/4;g=lambda k:14.07+BAR*k          # 小节线对齐烽火台
CH=[(38,[62,66,69,74,78]),(45,[61,64,69,73,76]),(35,[59,62,66,71,74]),(43,[59,62,67,71,74])]
def boom(t,v=1.):                                 # 颜料炸开
    add(taiko(1.,46,2.4),t,.72*v,0,.45);n=int(.9*SR);tt=np.arange(n)/SR
    x=noise_sw(.9,1.,2600,500)*np.exp(-tt*6)*np.clip(tt/.004,0,1);add(x,t,.085*v,rng.uniform(-.3,.3),.5)
def whoosh(t,d=1.,v=1.): add(noise_sw(d,.09,260,5200)*np.linspace(0,1,int(d*SR))**2.2,t-d,v,0,.35)
def chirp(t,f0=2600,v=1.):
    n=int(.11*SR);tt=np.arange(n)/SR;ph=2*np.pi*np.cumsum(f0*(1+.35*np.sin(np.pi*tt/.11)-.8*tt))/SR;add(np.sin(ph)*np.sin(np.pi*tt/.11)**1.5,t,.13*v,.15,.6)
def pop(t,v=1.,pan=0.):
    n=int(1.1*SR);tt=np.arange(n)/SR;x=np.convolve(rng.standard_normal(n),np.ones(7)/7,'same')
    add(x*np.exp(-tt*11)+.35*x*(rng.random(n)<.004).astype(float).cumsum()%1*np.exp(-tt*3)*0,t,.30*v,pan,.75)
    cr=np.zeros(n);i=rng.integers(int(.15*SR),n-200,40)
    for j in i: cr[j:j+120]+=rng.standard_normal(120)*np.exp(-np.arange(120)/22)*rng.random()
    add(cr*np.exp(-tt*1.5),t,.10*v,pan,.6)
def bar(k,v,arp=1,drum=0,pd=.10,oct=0,lead=None):
    b,ns=CH[k%4];t=g(k)
    add(pad([b,b+7,b+12],BAR+.7,pd*1.6,.12,.7),t,v,0,.35);add(pad(ns[:3],BAR+.7,pd,.18,.8),t,v,.15,.55);add(zheng(b,2.4,.9),t,.44*v,-.1,.35)
    if arp:
        for i in range(8*arp):
            m=ns[[0,2,1,3,2,4,3,1][i%8]]+12*oct;add(zheng(m,1.8,.5+.25*(i%4==0)),t+i*BAR/8/arp+rng.uniform(-.004,.004),.33*v,math.sin(i*1.3)*.55,.4)
    if drum:
        for q,w in {1:[(0,1.)],2:[(0,1.),(1.5,.55),(2,.8),(3,.5),(3.5,.6)],3:[(0,1.2),(.75,.5),(1.5,.7),(2,1.),(2.75,.5),(3,.7),(3.5,.75)]}[drum]: add(taiko(w,52,3.6),t+q*B,.56*v,0,.35)
        if drum>1:
            for q in range(8): add(taiko(.34 if q%2 else .2,92,11),t+q*B/2,.32*v,.35*(-1)**q,.3)
        if drum>2:                                # 小锣/镲
            for q in(1,3):
                n=int(.35*SR);x=rng.standard_normal(n);x=np.diff(x,prepend=0);add(x*np.exp(-np.arange(n)/SR*16),t+q*B,.10*v,-.3,.4)
def mel(k,seq,v,up=0):
    t=g(k);p=None
    for m,b in seq:
        if m: add(xiao(m+up,b*B+.08,.62,p+up if p and abs(p-m)<5 else None),t,v,.08,.6)
        p=m;t+=b*B
# 0-2s 静: 风 / 鸟鸣 / 零星拨弦
add(noise_sw(DUR,.010,480,620),0,1,-.3,.3);add(pad([50,57,62],3.2,.07,1.2,1.),0,1,0,.6)
for t,m in[(.35,74),(.62,78),(.9,81),(1.45,69)]: add(zheng(m,3,.6),t,.40,rng.uniform(-.3,.3),.6)
for t in(.55,.70,1.18,1.30,1.42): chirp(t,rng.uniform(2300,3000))
whoosh(2.05,.7,.7);boom(2.05,1.1);add(bell(62,.6),2.05,.5,0,.6)
# 宫院: 渐起
for i in range(5): add(taiko(.25+.1*i,60,7),g(-7)-B*(1.25-i*.25)+.0,.3,0,.3)
for k in range(-7,-1): bar(k,.72+.05*(k+7),1 if k<-4 else 2,1 if k<-5 else 2,.09)
mel(-5,[(74,1),(76,1),(78,2),(81,1.5),(78,.5),(76,2),(78,1),(76,1),(74,2),(71,2),(74,2)],.42)
for t in(3.45,4.3,5.1): boom(t,.38)
boom(6.02,.75);boom(7.70,.95);boom(9.5,.5);whoosh(10.3,.8,.8);boom(10.3,.95);add(bell(69,.5),10.3,.4,.1,.7)
whoosh(12.3,1.1,1.2);boom(12.3,1.)
# 长城: 全奏
bar(-1,1.,2,3,.11)
for k in range(0,4): bar(k,1.05,2,3,.12)
bar(4,1.,2,2,.12)
mel(-1,[(0,2),(74,.5),(76,.5),(78,1)],.5)
mel(0,[(81,1.5),(83,.5),(81,1),(78,1),(76,1.5),(78,.5),(81,2),(83,1.5),(86,.5),(83,1),(81,1),(79,1),(78,1),(76,2),(78,1),(81,1),(86,2.6)],.56)
for i in range(5): t=14.07+[0,1.61,3.22,4.83,6.63][i];boom(t,1.);pop(t+.2,.8,-.4*(-1)**i);pop(t+.4,.7,.4*(-1)**i)
whoosh(21.6,1.2,1.3);boom(21.6,1.1);add(bell(50,.8,7),21.6,.55,0,.7)
# 夜水乡: 收
for k in range(5,9):
    b,ns=CH[(k-5)%4];t=g(k);add(pad([b,b+7,b+12],BAR+1.,.16,.5,.9),t,1,0,.5);add(pad(ns[:3],BAR+1.,.08,.5,.9),t,1,.1,.7)
    for i in range(4): add(zheng(ns[[0,2,3,4][i]]+12*(k%2),3,.55),t+i*B,.36,-.4+.27*i,.65)
    add(bell([86,81,83,78][k-5],.35,3),t+B*2,.22,.4,.8)
mel(5,[(78,2),(76,1),(74,1),(73,2),(76,2),(74,1),(71,1),(74,2),(78,1.5),(76,.5),(74,2)],.50,-12+12)
for i,t in enumerate((27.0,27.25,27.5,27.75)): pop(t,.75,[-.5,.5,-.2,.3][i])
for i in range(8): add(taiko(.2+.09*i,60,7),28.25-(8-i)*B/2,.34,.2*(-1)**i,.35)
whoosh(28.25,1.,1.)
# 2027: 零点钟声
for i in range(4): boom(28.25+i*.14,.45+.1*i);pop(28.25+i*.14,.6,-.5+.33*i)
for t in(28.67,30.17): add(bell(45,1.,6),t,.75,0,.7);add(bell(57,.5,6),t,.4,0,.7)
add(pad([38,45,50,57,62,66,69],3.4,.24,.15,.9),28.56,1,0,.45);add(pad([74,78,81],3.3,.07,.3,.9),28.56,1,0,.7)
mel(9,[(86,3),(83,.5),(81,.5),(83,1.5),(86,.5),(90,2)],.50)
for i,m in enumerate([50,57,62,66,69,74,78,81,86]): add(zheng(m,3.5,.7),28.56+i*.04,.34,-.5+i*.12,.5)
for t in(29.7,29.95,30.2,30.45,30.75,31.0): pop(t,.6,rng.uniform(-.6,.6))
whoosh(31.6,1.3,1.3);boom(31.6,1.)
# 日出: 舒展上扬
for k in range(11,15):
    bar(k-11+12,1.,2,2 if k<13 else 3,.13) if False else None
    b,ns=CH[(k-11)%4];t=g(k);add(pad([b,b+7,b+12],BAR+.8,.22,.15,.8),t,1,0,.4);add(pad([n+12 for n in ns[:3]],BAR+.8,.08,.2,.8),t,1,.1,.6);add(zheng(b,2.4,.9),t,.44,0,.4)
    for i in range(16): add(zheng(ns[[0,1,2,3,4,3,2,1][i%8]]+(12 if i>7 else 0),1.8,.5+.2*(i%4==0)),t+i*BAR/16,.31,math.sin(i)*.6,.45)
    for q,w in[(0,1.),(1.5,.5),(2,.8),(3,.55),(3.5,.6)]: add(taiko(w,50,3.2),t+q*B,.54,0,.4)
mel(11,[(78,1),(81,1),(86,2),(85,1),(81,1),(76,2),(83,1.5),(81,.5),(78,1),(74,1),(79,1),(81,1),(83,2)],.56)
boom(33.39,.9);pop(34.6,.6,.2);whoosh(37.4,1.2,1.3);boom(37.4,1.05)
# 归来: 落枝 / 题字
add(pad([43,50,55,59,62],2.5,.17,.2,.8),37.5,1,0,.5)
for i,m in enumerate([67,71,74,79,78,74]): add(zheng(m,3,.6),37.7+i*B*.85,.38,-.3+.12*i,.55)
for t in(39.2,39.32,39.44): chirp(t,rng.uniform(2400,3000),.8)
D=39.78;whoosh(D,.6,.8);boom(D,1.1);boom(D+.25,.6);add(bell(50,1.,3.2),D,.8,0,.6)
add(pad([38,45,50,57,62,66],DUR-D,.24,.1,2.2),D,1,0,.5);add(pad([74,78,81],DUR-D,.06,.4,2.2),D,1,0,.8)
for i,m in enumerate([50,57,62,66,69,74,78,81,86]): add(zheng(m,3.2,.75),D+i*.04,.38,-.5+i*.12,.5)
t=D+B*2
for m,b in[(81,1),(83,1),(86,3.6)]: add(xiao(m,b*B+.1,.62),t,.46,.08,.75);t+=b*B
for i,t in enumerate((40.6,41.0,41.5,41.9)): pop(t,.45,[-.6,.6,-.5,.5][i]);add(zheng([78,81,86,90][i],1.5,.6),t,.3,[-.5,.5,-.4,.4][i],.7)
for t in(41.1,41.22,41.5): chirp(t,rng.uniform(2400,3000),.7)
# 混响 / 输出
n=int(2.6*SR);t=np.arange(n)/SR;L=N+n;out=dry.copy()
for c in range(2):
    ir=rng.standard_normal(n)*np.exp(-t*2.7)*np.clip(t/.015,0,1);F=np.fft.rfft(ir);q=np.fft.rfftfreq(n,1/SR);ir=np.fft.irfft(F/(1+(q/4200)**2)*(q/(q+160)),n);ir/=np.sqrt((ir**2).sum())
    out[:,c]+=np.fft.irfft(np.fft.rfft(wet[:,c],L)*np.fft.rfft(ir,L),L)[:N]*.50
T=np.arange(N)/SR;out*=(np.clip(T/.15,0,1)*np.clip((DUR-T)/1.4,0,1)**1.2)[:,None]
print('peak',np.abs(out).max());out/=np.sqrt((out**2).mean())*7;out=np.tanh(out*1.6)*.62
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((out/np.abs(out).max()*.9*32767).astype('<i2').tobytes());w.close()
