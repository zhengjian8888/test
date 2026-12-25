import * as T from 'three';
import * as S from './shaders.js';import * as W from './world.js';
const q=new URLSearchParams(location.search);const RW=+(q.get('w')||1440),RH=+(q.get('h')||1080);
const V=(x,y,z)=>new T.Vector3(x,y,z),{col}=W,lerp=T.MathUtils.lerp,ss=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);
T.ColorManagement.enabled=false;
const R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});R.setSize(RW,RH,false);R.outputColorSpace=T.LinearSRGBColorSpace;R.autoClear=false;document.body.appendChild(R.domElement);
const RAW=(vs,fs,u,o={})=>new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:vs,fragmentShader:fs,uniforms:u,...o});
const rt=(n,f,w=RW,h=RH,d=false)=>new T.WebGLRenderTarget(w,h,{count:n,type:f,format:T.RGBAFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:d});
const GB=rt(3,T.FloatType,RW,RH,true),CB=rt(2,T.HalfFloatType),PB=rt(1,T.HalfFloatType,RW,RH),SM=rt(1,T.FloatType,1536,1536,true);
for(const x of[...CB.textures,PB.texture]){x.minFilter=x.magFilter=T.LinearFilter;}
export const DUR=43,CUT=[0,12.3,21.6,31.6,37.4,DUR+1];
const cloudT=W.cloudTex();
await new FontFace('MSZ','url(/fonts/MaShanZheng-Regular.ttf)').load().then(f=>document.fonts.add(f));
const tcan=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.anisotropy=4;t.canvas=c;return t;};
const plaqueT=tcan(256,384,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.fillStyle='#0f0';g.strokeStyle='#0f0';g.lineWidth=12;g.strokeRect(12,12,w-24,h-24);g.font='150px MSZ';g.textAlign='center';g.fillText('迎',w/2,165);g.fillText('新',w/2,330);});
const gU={uT:{value:0},cameraPos_:{value:V(0,0,0)}};
const gm=(flag,tex)=>RAW(S.GV,S.GF,{...gU,uPrev:{value:new T.Matrix4()},uFlag:{value:flag},uTex:{value:tex||cloudT}},{side:T.DoubleSide});
const G0=gm(0),G1=gm(1),GP=gm(0,plaqueT);
const smat=RAW(S.SV,S.SF,{uT:gU.uT},{side:T.DoubleSide});
// ---- 四个世界
const sc=[];const mkS=(...m)=>{const s=new T.Scene();for(const x of m)s.add(x);sc.push(s);return s;};
const plq=(()=>{const b=new W.B(9);b.add(new T.PlaneGeometry(2.1,3.1),new T.Matrix4().makeTranslation(0,11.6,-85.2),W.C.gold,14);return b.mesh(GP);})();
const hero=(()=>{const b=new W.B(8);W.lantern(b,0,-.78,0,.52,col(0xff2a14),{id:.77});const m=b.mesh(G1);m.position.set(-1.42,2.46,4.6);return m;})();
const branchM=W.branch().mesh(G0);
mkS(W.palace().mesh(G0),branchM,plq,hero,W.clouds(4,13,520,150,400,60,-60).mesh(G0),W.clouds(14,7,900,140,330,80,-60).mesh(G0));
mkS(W.greatwall().mesh(G0),W.clouds(24,11,640,170,430,72,-150).mesh(G0));
mkS(W.watertown().mesh(G0),W.clouds(34,9,560,150,390,52,-120).mesh(G0));
mkS(W.heaven().mesh(G0),W.clouds(44,12,520,60,330,58,-80).mesh(G0),W.clouds(45,16,190,4,26,17,-60).mesh(G0));
const BG=W.bird(G1);
// 长城: 沿城墙飞行, z 随时间
const gz=t=>44-41*(t-12.3)+(t>20.4?-6*(t-20.4)**2:0);const tz=z=>12.3+(44-z)/41;
const GW=[];for(let t=11.9;t<22.2;t+=.42){const z=gz(t),k=ss(20.5,21.6,t);let dt=9e9,tw=0;W.TOW.forEach(q=>{if(Math.abs(q-z)<dt){dt=Math.abs(q-z);tw=q;}});GW.push([t,W.wx(z)+11*Math.sin((t-12.3)*2.05)*(1-k),W.wy(z)+6+9*Math.exp(-dt*dt/420)+k*40,z]);}
// ---- 飞行路径 (时刻,x,y,z)
const P=[[[0,.42,2.99,4.62],[1.35,.42,2.99,4.62],[1.62,-.35,3.2,4.65],[1.95,-1.05,2.35,4.75],[2.35,-1.2,2.7,3.2],[2.9,.6,2.5,-1.5],[3.7,4.9,4.2,-9.5],[4.55,-4.6,4.2,-19],[5.35,4.4,3.9,-29],[6.0,.2,3.1,-39.5],[6.4,0,2.9,-46],[7.0,2.2,3.4,-56],[7.6,-3.6,4.2,-65],[8.15,0,6,-73.5],[8.7,.4,11.5,-79],[9.2,0,19,-83],[9.75,0,31,-88],[10.4,0,40,-106],[11.2,-2,43,-140],[12.4,0,47,-215]],
 GW,
 [[21.3,14,52,46],[22.2,5,30,20],[23.0,-2,10,-8],[23.9,2.4,4.6,-32],[24.8,-3.4,5,-54],[25.7,2.0,4.4,-78],[26.4,0,4.4,-98],[27.0,-1,6.5,-112],[27.8,-10,22,-128],[28.7,8,40,-144],[29.8,14,54,-158],[31.7,0,74,-176]],
 [[31.3,-28,-1,58],[32.1,-20,9,30],[32.9,-30,17,-22],[33.8,-26,24,-88],[34.7,8,30,-112],[35.6,28,32,-84],[36.5,10,36,-50],[37.5,-4,40,-20]],
 [[37.0,3.6,5.4,-3],[37.9,3.2,4.7,.5],[38.7,1.7,3.75,3.3],[39.25,-.10,2.96,4.60],[43.9,-.10,2.955,4.62]]];
const herm=(K,t)=>{let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1],A=K[Math.max(0,i-1)],D=K[Math.min(K.length-1,i+2)];const h=b[0]-a[0],u=T.MathUtils.clamp((t-a[0])/h,0,1),o=[];for(let k=1;k<a.length;k++){const m0=i?(b[k]-A[k])/(b[0]-A[0])*h:(b[k]-a[k])*.5,m1=(D[k]-a[k])/(D[0]-a[0])*h;const u2=u*u,u3=u2*u;o.push((2*u3-3*u2+1)*a[k]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*b[k]+(u3-u2)*m1);}return o;};
const bp=(s,t)=>V(...herm(P[s],t));
const sOf=t=>{for(let i=0;i<5;i++)if(t<CUT[i+1])return i;return 4;};
const avg=(s,t,w,n=7)=>{const o=V(0,0,0);for(let i=0;i<n;i++)o.add(bp(s,t+(i/(n-1)-.5)*w));return o.multiplyScalar(1/n);};
// 机位关键帧 (时刻, 位置, 目标)
const CK={0:[[0,0,2.55,9.4,0,3.0,0],[1.3,-.1,2.55,8.9,-.05,2.95,0],[2.0,-.35,2.5,8.3,-.25,2.8,0],[2.6,-.2,2.5,6.9,0,3.0,-6]],
 1:[[12.2,-34,72,86,0,48,-20],[13.0,-20,66,44,6,46,-50]],
 2:[[27.0,0,8.2,-101,-2,14,-160],[27.9,-2,17,-112,-3,46,-230],[28.8,0,27,-122,0,66,-300],[29.8,0,31,-127,0,70,-300],[31.0,0,35,-134,0,76,-300],[31.8,0,48,-150,0,150,-290]],
 3:[[31.4,-14,10,96,0,8,-80],[32.4,-20,15,52,0,12,-80],[33.6,-26,22,6,0,14,-84],[34.8,-6,26,-16,2,15,-90],[36.0,8,27,-4,2,16,-90],[37.5,3,30,14,0,19,-90]],
 4:[[37.2,.5,3.2,2,0,5,-40],[38.0,.2,2.9,6.2,0,4.6,-14],[39.2,.05,2.72,8.7,0,4.05,0],[43.9,0,2.68,9.5,0,4.0,0]]};
function camAt(t){const s=sOf(t);let c,l;const fol=()=>{if(s==1){const z=gz(t)+25,k=ss(20.5,21.6,t),z2=z-62;const zs=[-12,0,12].map(d=>W.wx(z+d)).reduce((a,b)=>a+b)/3,ys=[-14,0,14].map(d=>W.wy(z+d)).reduce((a,b)=>a+b)/3;const B=bp(1,t);return[V(zs+7*Math.sin((t-12.3)*1.3+.6),ys+13.5+k*26,z),V(W.wx(z2)*.55+B.x*.45,(W.wy(z2)+3)*.62+B.y*.38+k*34,z2)];}
  const lag=[.66,.52,.62][s]||.6,up=[.7,4.5,1.5][s]||1;const C=avg(s,t-lag,.5);C.y+=up;C.x*=[.80,.86,.80][s]||1;const L=avg(s,t+.55,.7).lerp(bp(s,t),.5);L.x*=.9;if(s==0){const k=ss(9.6,10.6,t);C.y+=k*3;L.y-=k*12;C.y=Math.max(C.y,1.7);}return[C,L];};
 const K=CK[s];if(!K||(s<2&&t>=K[K.length-1][0])||(s==2&&t<K[0][0]))[c,l]=fol();else{const a=herm(K,t);c=V(a[0],a[1],a[2]);l=V(a[3],a[4],a[5]);}
 if(s==0&&t>2.0&&t<3.1){const[f,g]=fol(),a=herm(K,Math.min(t,2.6)),k=ss(2.0,3.1,t);c=V(a[0],a[1],a[2]).lerp(f,k);l=V(a[3],a[4],a[5]).lerp(g,k);}
 if(s==1&&t<14.0){const a=herm(K,Math.min(t,13)),[f,g]=(()=>{const x=fol();return x;})(),k=ss(12.7,14.0,t);c=V(a[0],a[1],a[2]).lerp(f,k);l=V(a[3],a[4],a[5]).lerp(g,k);}
 if(s==2&&t>26.2&&t<27.6){const lag=.62;const C=avg(2,Math.min(t,27)-lag,.5);C.y+=1.5;C.x*=.75;const L=avg(2,Math.min(t,27)+.55,.7);L.x*=.8;const a=herm(K,Math.max(t,27)),k=ss(26.2,27.6,t);c=C.lerp(V(a[0],a[1],a[2]),k);l=L.lerp(V(a[3],a[4],a[5]),k);}
 const cam=new T.PerspectiveCamera([62,64,64,60,54][s],RW/RH,.12,4000);cam.position.copy(c);const d=1/30;let roll=0;if(s<3&&t>2.6&&!(s==2&&t>27)){const a=bp(s,t-.25),b=bp(s,t+.25),e=bp(s,t+.75);const v1=b.clone().sub(a),v2=e.clone().sub(b);roll=T.MathUtils.clamp((v2.x-v1.x)/Math.max(6,v1.length()+v2.length())*.45,-.12,.12);}
 cam.up.set(Math.sin(roll),Math.cos(roll),0);cam.lookAt(l);cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();return cam;}
// ---- 染色爆点
const BU=[[],[],[],[],[]];const bu=(s,p,t,sp,r)=>BU[s].push([p.x,p.y,p.z,t,sp,r]);
bu(0,V(-1.42,1.9,4.6),2.05,15,15);for(let t=2.5;t<9.9;t+=.42){const p=bp(0,t);bu(0,p.clone().lerp(bp(0,t+.35),.6),t-.02,26,t<6?15:24);}
bu(0,V(0,6,-44),6.0,34,20);bu(0,V(0,10,-86),7.75,40,40);bu(0,V(0,30,-100),10.0,170,260);bu(0,V(0,40,-190),10.7,300,900);
for(let z=26,i=0;z>-330;z-=33,i++)bu(1,V(W.wx(z),W.wy(z),z),tz(z)-.30,62,52);W.TOW.forEach(z=>bu(1,V(W.wx(z),W.wy(z)+8,z),tz(z)-.42,85,95));bu(1,V(-260,30,-200),15.4,210,330);bu(1,V(260,30,-240),16.4,210,330);bu(1,V(0,60,-520),17.4,260,1100);
for(let t=22.1;t<27.4;t+=.40){const p=bp(2,t);p.y*=.5;bu(2,p,t-.05,34,30);}bu(2,V(-50,40,-178),25.4,40,62);bu(2,V(0,30,-300),27.2,230,900);bu(2,V(40,10,-110),24.6,60,80);bu(2,V(-40,10,-110),24.9,60,80);
bu(3,V(-20,0,30),32.0,70,70);bu(3,V(0,-6,-60),32.9,60,60);bu(3,V(0,28,-80),33.5,17,34);bu(3,V(0,0,-150),33.0,210,900);bu(3,V(-60,0,-60),32.6,100,130);bu(3,V(80,0,-60),33.0,100,150);
bu(4,V(0,0,0),-20,500,3000);
const LOOK=[
 {sun:V(.62,.80,.42),sv:V(.4,.5,-1),sky:0,sh:col(0x5a35c8),li:col(0xfff0d8),fog:[.62,.80,1.0,900],skyO:[V(0,.02,-1),10.15],sunR:0,ext:70,night:0},
 {sun:V(.70,.62,.30),sv:V(-.30,.24,-1),sky:1,sh:col(0x5a30b0),li:col(0xfff0c8),fog:[1.,.56,.26,980],skyO:[V(-.30,.24,-1),13.7],sunR:.085,ext:130,night:0},
 {sun:V(-.45,.80,.30),sv:V(-.62,.66,-1),sky:2,sh:col(0x3a3ad0),li:col(0xc8d4ff),fog:[.05,.14,.55,620],skyO:[V(.3,.5,-1),22.3],sunR:.065,ext:110,night:1},
 {sun:V(-.72,.66,.40),sv:V(.10,.16,-1),sky:3,sh:col(0x8a48c8),li:col(0xfff2dc),fog:[1.,.70,.50,560],skyO:[V(.1,.16,-1),32.0],sunR:.15,ext:110,night:0},
 {sun:V(.62,.80,.42),sv:V(-.02,.345,-1),sky:3,sh:col(0x5a35c8),li:col(0xfff0d8),fog:[1.,.80,.60,900],skyO:[V(0,.3,-1),-20],sunR:.178,ext:70,night:0}];
// ---- 颜料粒子
const pt=[];const rnd=W.rngf(77);
const FIRE=[col(0xff2a10),col(0xff6a10),col(0xffb514),col(0xffe04a),col(0xe0142a)],MIX=[col(0xff2a10),col(0xffb514),col(0x1450e8),col(0x12a060),col(0xffe04a),col(0x18b0e8),col(0xf0306a)],NIGHT=[col(0xffd84a),col(0xff5a28),col(0x4ae0ff),col(0xff4a9a),col(0xfff4c8)];
const pp=(s,t,o,d,life,size,g,c,hold=0)=>pt.push([t,o.x,o.y,o.z,d.x,d.y,d.z,t,life,size,g,c.r,c.g,c.b,hold+2*s]);
const pick=a=>a[Math.floor(rnd()*a.length)];const sph=()=>{let v;do v=V(rnd()*2-1,rnd()*2-1,rnd()*2-1);while(v.lengthSq()>1||v.lengthSq()<.01);return v.normalize();};
function burst(s,t,o,n,r,size,pal,life=1.3,g=2,up=0,sq=.3){const cl=CUT[s+1];for(let i=0;i<n;i++){const d=sph().multiplyScalar(r*(sq+(1-sq)*Math.pow(rnd(),.6)));d.y+=up*r*rnd();const tt=t+rnd()*.06,L=Math.min(life*(.6+.7*rnd()),cl-tt);if(L>0)pp(s,tt,o,d,L,size*(.5+rnd()),g,pick(pal));}}
burst(0,2.0,V(-1.42,1.95,4.6),620,5.2,.062,FIRE,1.0,1.6,.3,.1);burst(0,2.02,V(-1.42,1.6,4.0),420,11,.12,FIRE,1.3,2,.35);
burst(0,3.45,V(7.2,6.2,-8),520,6.5,.17,FIRE,1.3,2);burst(0,4.3,V(-7,6,-17.5),520,6.5,.17,[col(0x18a050),col(0x58d048),col(0xffd23e),col(0x0c6a50)],1.3,2);burst(0,5.1,V(7,5.6,-27),460,6,.17,[col(0xffb21c),col(0xffe04a),col(0xff7a14)],1.3,2);
burst(0,6.02,V(0,4.6,-41),900,11,.17,MIX,1.2,2);burst(0,7.0,V(10,7,-60),420,7,.18,FIRE,1.2,2);burst(0,7.4,V(-10,7,-60),420,7,.18,FIRE,1.2,2);burst(0,7.8,V(0,9,-84),1000,17,.27,MIX,1.3,2,.2);burst(0,9.6,V(0,29,-90),800,18,.32,FIRE,1.4,3);
burst(0,10.3,V(0,42,-122),900,46,.9,[col(0x1450e8),col(0x18b0e8),col(0xffe04a),col(0xffffff),col(0xffb514)],1.5,.01);
W.TOW.forEach((z,i)=>{const t=tz(z)-.42,o=V(W.wx(z),W.wy(z)+9,z);burst(1,t,o,900,27,.42,FIRE,1.7,3,.6,.15);burst(1,t+.16,o.clone().add(V((i%2?-1:1)*20,30,-26)),620,21,.40,i%2?NIGHT:MIX,1.9,3.5,.1,.85);burst(1,t+.34,o.clone().add(V((i%2?1:-1)*30,24,-30)),480,17,.38,i%2?FIRE:NIGHT,1.8,3.5,.1,.85);});
burst(2,23.1,V(0,1.5,-14),600,13,.20,[col(0x2a70ff),col(0x18c8f0),col(0xffffff),col(0x1440c0)],1.2,3,.4);burst(2,26.3,V(0,9,-104),420,13,.14,NIGHT,1.3,2.5,.2);burst(2,25.5,V(-50,56,-178),700,24,.42,NIGHT,2,3);
// 夜空烟花
[[27.0,-64,70,1.],[27.25,62,82,1.1],[27.5,-20,104,.9],[27.75,28,96,.9],[29.7,-122,60,1.],[29.95,122,66,1.],[30.2,-84,122,.9],[30.45,84,126,.9],[30.75,0,132,.9],[31.0,-126,84,.9],[31.1,124,92,.9]].forEach(([t,x,y,k],i)=>{const o=V(x,y,-290);burst(2,t,o,620,34*k,.62,[NIGHT[i%5],NIGHT[(i+2)%5],NIGHT[4]],2.3,4,0,.86);burst(2,t,o,260,18*k,.55,[NIGHT[(i+1)%5]],1.9,4,0,.8);});
// 烟花拼字 2027
{const c=document.createElement('canvas');c.width=460;c.height=150;const g=c.getContext('2d',{willReadFrequently:true});g.font='900 150px "DejaVu Sans","WenQuanYi Zen Hei",sans-serif';g.textAlign='center';g.fillText('2027',230,128);const D=g.getImageData(0,0,460,150).data;let n=0;while(n<6400){const x=Math.floor(rnd()*460),y=Math.floor(rnd()*150);if(D[(y*460+x)*4+3]<128)continue;n++;const cx=Math.floor(x/115)*115+57;const o=V((cx-230)*.42,72,-250),d=V((x-cx)*.42,(75-y)*.42,(rnd()-.5)*2);const tt=28.25+Math.floor(x/115)*.14+rnd()*.10;pp(2,tt,o,d,Math.min(3.5,CUT[3]-tt),.46*(.6+.8*rnd()),.12,rnd()<.70?col(0xffd23a):(rnd()<.6?NIGHT[4]:col(0xff9a1a)),1);}}
burst(3,32.05,V(-19,7,28),600,24,.4,[col(0xff8a8a),col(0xffd23e),col(0xffffff),col(0xff5a28)],1.4,2);burst(3,33.5,V(0,30,-80),900,22,.34,[...FIRE,col(0x1450e8),col(0x18b0e8)],1.9,4,.3);burst(3,34.6,V(0,14,-66),700,24,.34,MIX,1.7,3);
// 结尾: 题字迸色
for(const[t,x]of[[39.7,-1.7],[39.95,1.7]])burst(4,t,V(x,5.7,1),420,5.2,.075,FIRE,1.5,1.2,.1);[[40.6,-6.5,7.4],[41.0,6.6,7.8],[41.5,-5.4,8.6],[41.9,5.2,8.8]].forEach(([t,x,y],i)=>burst(4,t,V(x,y,-6),420,3.4,.085,[NIGHT[i%5],FIRE[i%5],FIRE[3]],1.7,.8,0,.8));
// 飞行拖尾
for(let s=0;s<5;s++){const a=s?CUT[s]:2.0,b=s==4?39.1:CUT[s+1],k=[1,3.2,1.9,3.6,1][s];for(let t=a;t<b;t+=1/75){const p=bp(s,t),v=bp(s,t+.02).sub(bp(s,t-.02)).multiplyScalar(25);for(let j=0;j<4;j++){const o=p.clone().addScaledVector(v,-.022).add(sph().multiplyScalar(.12*k));const d=v.clone().multiplyScalar(-.10-.05*rnd()).add(sph().multiplyScalar(.30*k));pp(s,t,o,d,Math.min(.85*(.5+.8*rnd()),CUT[s+1]-t),.034*k*(.6+.9*rnd()),.3*k,pick([FIRE[0],FIRE[1],FIRE[2],FIRE[3],FIRE[1]]));}}}
// 转场: 颜料扑满镜头
function wipe(tc,s0,s1,pal){for(const s of[s0,s1])for(let i=0;i<1100;i++){const pre=s==s0,a=rnd()*6.283,r=Math.pow(rnd(),.55)*1.25,D=5+4*rnd();const L=V(Math.cos(a)*r*.98*D*.85,Math.sin(a)*r*.76*D*.85,0);
 const o=V(0,0,-D).addScaledVector(L,pre?.10:.62);const t0=pre?tc-.52+.30*rnd():tc-.42+.02*rnd();pp(s,t0,o,L.multiplyScalar(pre?1.55:1.25),pre?9:.55+.75*rnd(),.44*(.6+.8*rnd()),0,pick(pal));}}
wipe(12.3,0,1,[col(0xffb514),col(0xff6a10),col(0xffe04a),col(0x18b0e8),col(0x1450e8),col(0xfff0c0)]);wipe(21.6,1,2,[col(0x0a2ab0),col(0x1450e8),col(0x18b0e8),col(0xffffff),col(0xff9a14),col(0x0a1a78)]);wipe(31.6,2,3,[col(0xff8a70),col(0xffd23e),col(0xff5a28),col(0xffb0a0),col(0xfff0c0),col(0x3a6af0)]);wipe(37.4,3,4,[...FIRE,col(0xff8a70),col(0xfff0c0)]);
const PG=new T.InstancedBufferGeometry();{const p=new T.PlaneGeometry(1,1);PG.index=p.index;PG.setAttribute('position',p.attributes.position);PG.setAttribute('uv',p.attributes.uv);}
pt.sort((a,b)=>a[0]-b[0]);const MAXP=34000;const aO=new T.InstancedBufferAttribute(new Float32Array(MAXP*3),3),aD=new T.InstancedBufferAttribute(new Float32Array(MAXP*3),3),aP=new T.InstancedBufferAttribute(new Float32Array(MAXP*4),4),aC=new T.InstancedBufferAttribute(new Float32Array(MAXP*4),4);PG.setAttribute('aO',aO);PG.setAttribute('aD',aD);PG.setAttribute('aP',aP);PG.setAttribute('aC',aC);
function fillP(t,s){let n=0;for(let i=0;i<pt.length&&pt[i][0]<=t;i++){const p=pt[i];if(p[0]+p[8]<t||Math.floor(p[14]/2)!==s||n>=MAXP)continue;aO.array.set([p[1],p[2],p[3]],n*3);aD.array.set([p[4],p[5],p[6]],n*3);aP.array.set([p[7],p[8],p[9],p[10]],n*4);aC.array.set([p[11],p[12],p[13],p[14]%2],n*4);n++;}for(const a of[aO,aD,aP,aC])a.needsUpdate=true;PG.instanceCount=n;return n;}
const pU={uT:gU.uT,asp:{value:RW/RH},VP:{value:new T.Matrix4()},PJ:{value:new T.Matrix4()},g2:{value:GB.textures[2]},cam:{value:V(0,0,0)},res:{value:new T.Vector2(RW,RH)},uGlow:{value:0}};
const pM=new T.Mesh(PG,RAW(S.PV,S.PF,pU,{depthTest:false,depthWrite:false,side:T.DoubleSide}));pM.frustumCulled=false;const pS=new T.Scene();pS.add(pM);
// ---- 全屏
const fq=(fs,u)=>{const s=new T.Scene(),m=new T.Mesh(new T.PlaneGeometry(2,2),RAW(S.FS,fs,u,{depthTest:false,depthWrite:false}));m.frustumCulled=false;s.add(m);return s;};const oc=new T.OrthographicCamera(-1,1,1,-1,0,1);
const cU={g0:{value:GB.textures[0]},g1:{value:GB.textures[1]},g2:{value:GB.textures[2]},sh:{value:SM.texture},iVP:{value:new T.Matrix4()},uPrev:{value:new T.Matrix4()},uSM:{value:new T.Matrix4()},cam:{value:V(0,0,0)},sunD:{value:V(0,1,0)},sunV:{value:V(0,1,0)},shadowC:{value:col(0)},lightC:{value:col(0)},res:{value:new T.Vector2(RW,RH)},uT:gU.uT,night:{value:0},uSky:{value:0},shadowOn:{value:1},bP:{value:Array.from({length:40},()=>new T.Vector4())},bT:{value:Array.from({length:40},()=>new T.Vector2())},nB:{value:0},skyO:{value:new T.Vector4()},sunR:{value:0},sunUp:{value:1},fogC:{value:new T.Vector4()}};
const cS=fq(S.COMP.replace('uniform vec3 cam,sunD,','uniform vec3 cam,sunV,sunD,').replace('vec3 S=normalize(sunD);','vec3 S=normalize(sunV);'),cU);
const oS=fq(S.POST,{t0:{value:CB.textures[0]},t1:{value:CB.textures[1]},res:cU.res,uT:gU.uT,uBlur:{value:.55}});
const titleT=tcan(1440,1080,(g,w,h)=>{g.textAlign='center';g.lineJoin='round';const f=(s,z,x,y,c,o,l)=>{g.font=z+'px MSZ';g.lineWidth=l;g.strokeStyle=o;g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y);};f('元',350,515,398,'#d8140c','#fff3d6',30);g.shadowColor='rgba(90,0,20,.55)';g.shadowBlur=10;g.shadowOffsetX=5;g.shadowOffsetY=6;f('旦',330,935,388,'#fff6dc','#fff6dc',4);g.shadowColor='transparent';f('2027 新年快乐',72,725,540,'#8a0a16','#fff3d6',16);});
const fU={t0:{value:PB.texture},tx:{value:titleT},uT:gU.uT,uText:{value:0},uFade:{value:1},res:cU.res};const fS=fq(S.FIN,fU);
const vp=c=>new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);
function placeBird(t,s){const k=[1,5.2,2.1,5.2,1][s];const p=bp(s,t),a=bp(s,t-.04),b=bp(s,t+.06),v=b.sub(a);const sp=v.length()/.10;const perch=(s==0&&t<1.45)||(s==4&&t>39.2);
 BG.position.copy(p);BG.scale.setScalar(k*(s==0?lerp(1.55,1.75,ss(2,3,t)):1.55));BG.up.set(0,1,0);
 if(perch){const w=Math.sin(t*2.2)*.03;BG.rotation.set(s==0&&t>1.0?-.35*Math.sin((t-1)*7):w,s==0?1.28+(t>.5&&t<.9?-.55:0):.95+(t>41&&t<41.7?-1.9:0),0);}
 else{const d=v.lengthSq()>1e-8?v.normalize():V(0,0,-1);BG.lookAt(p.clone().sub(d));}
 const fl=perch?1.35:Math.sin(t*(s==1||s==3?15:19))*(.95);const {L,R:Rr,F}=BG.userData;L.visible=Rr.visible=!perch;F.visible=perch;if(perch){}else{L.scale.set(1.25,1.1,1.1);Rr.scale.set(1.25,1.1,1.1);L.rotation.set(0,0,-fl);Rr.rotation.set(0,0,fl);}}
const TX=[545,935],SUN4=(()=>{const c=camAt(41.5);return V(TX[1]/720-1,1-282/540,.5).unproject(c).sub(c.position).normalize();})();
window.renderAt=(t)=>{gU.uT.value=t;const s=sOf(t),si=s==4?0:s,sn=sc[si],L=LOOK[s];const c=camAt(t),pc=sOf(t-1/30)==s&&t>1/30?camAt(t-1/30):c;
 for(const x of sc)x.remove(BG);sn.add(BG);placeBird(t,s);
 {const w=t>1.9&&t<6?Math.exp(-(t-1.9)*1.1)*Math.sin((t-1.9)*8)*.38:.05*Math.sin(t*1.7);hero.rotation.z=w;}
 sn.children.forEach((m,i)=>{if(si==0&&i>=4&&m!==BG)m.visible=s==0;});sn.updateMatrixWorld(true);gU.cameraPos_.value.copy(c.position);
 // 阴影
 const sd=L.sun.clone().normalize();const f=V(0,0,-1).applyQuaternion(c.quaternion);f.y=0;f.normalize();const E=L.ext,ce=c.position.clone().addScaledVector(f,E*.62);ce.y=s==1?W.wy(ce.z):0;const g=E*2/1536*8;ce.x=Math.round(ce.x/g)*g;ce.z=Math.round(ce.z/g)*g;const lc=new T.OrthographicCamera(-E,E,E,-E,1,900);lc.position.copy(ce).addScaledVector(sd,420);lc.lookAt(ce);lc.updateMatrixWorld();lc.matrixWorldInverse.copy(lc.matrixWorld).invert();
 sn.overrideMaterial=smat;R.setRenderTarget(SM);R.setClearColor(0xffffff,1);R.clear();R.render(sn,lc);sn.overrideMaterial=null;cU.uSM.value.copy(vp(lc));
 R.setRenderTarget(GB);R.setClearColor(0x000000,1);const gl=R.getContext();R.clear();for(let i=0;i<3;i++)gl.clearBufferfv(gl.COLOR,i,i==2?[0,0,0,-1]:[0,0,0,0]);R.render(sn,c);
 const M=vp(c);cU.iVP.value.copy(M).invert();cU.uPrev.value.copy(vp(pc));cU.cam.value.copy(c.position);cU.sunD.value.copy(sd);const sv=L.sv.clone();let up=1,sr=L.sunR;if(s==3){sv.y=lerp(-.10,.19,ss(32.2,36.8,t));}if(s==4){sv.copy(SUN4);}if(s==1)up=ss(13.7,14.2,t);cU.sunV.value.copy(sv).normalize();cU.shadowC.value=L.sh;cU.lightC.value=L.li;cU.night.value=L.night;cU.uSky.value=L.sky;cU.sunR.value=sr;cU.sunUp.value=up;cU.fogC.value.set(...L.fog);const so=L.skyO[0].clone().normalize();cU.skyO.value.set(so.x,so.y,so.z,L.skyO[1]);
 const b=BU[s];cU.nB.value=Math.min(40,b.length);b.slice(0,40).forEach((x,i)=>{cU.bP.value[i].set(x[0],x[1],x[2],x[4]);cU.bT.value[i].set(x[3],x[5]);});
 R.setRenderTarget(CB);R.render(cS,oc);R.setRenderTarget(PB);R.render(oS,oc);
 const n=fillP(t,s);pU.VP.value.copy(M);pU.PJ.value.copy(c.projectionMatrix);pU.cam.value.copy(c.position);pU.uGlow.value=L.night;R.render(pS,oc);
 fU.uText.value=t>39.55?Math.min(1,(t-39.55)/1.5):0;fU.uFade.value=Math.min(1,t/.35+.15)*(1-ss(42.6,43,t)*.0);R.setRenderTarget(null);R.render(fS,oc);return[n,b.length];};
window.shot=(t,ql=.95)=>{const i=renderAt(t);return[R.domElement.toDataURL('image/jpeg',ql).split(',')[1],i];};
window.ready=[pt.length,sc.map(s=>s.children.reduce((a,m)=>a+(m.geometry?m.geometry.index.count/3:0),0))];
