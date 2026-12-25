// 《回家过年》 按 BGM 拍点编排
import * as T from 'three';import * as S from './shaders.js';import * as W from './world.js';import * as Y from './cny.js';
const Q=new URLSearchParams(location.search);const RW=+(Q.get('w')||1440),RH=+(Q.get('h')||1080);
const V=(x,y,z)=>new T.Vector3(x,y,z),{col,C}=W,lerp=T.MathUtils.lerp,clamp=T.MathUtils.clamp,ss=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);
T.ColorManagement.enabled=false;
const R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.setSize(RW,RH,false);R.outputColorSpace=T.LinearSRGBColorSpace;R.autoClear=false;document.body.appendChild(R.domElement);
const RAW=(vs,fs,u,o={})=>new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:vs,fragmentShader:fs,uniforms:u,...o});
const rt=(n,f,w=RW,h=RH,d=false)=>new T.WebGLRenderTarget(w,h,{count:n,type:f,format:T.RGBAFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:d});
const GB=rt(3,T.FloatType,RW,RH,true),CB=rt(2,T.HalfFloatType),PB=rt(1,T.HalfFloatType),SM=rt(1,T.FloatType,1536,1536,true);for(const x of[...CB.textures,PB.texture])x.minFilter=x.magFilter=T.LinearFilter;
await new FontFace('MSZ','url(/fonts/MaShanZheng-Regular.ttf)').load().then(f=>document.fonts.add(f));
const tcan=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.anisotropy=8;return t;};
// ============ 拍点 ============
export const DUR=41.4,BT=.4536,g=k=>k<=62?5.67+BT*k:34.845+BT*(k-64.0),HIT=34.47;   // g(2)=6.58 落拍
const lastBeat=t=>{if(t<5.4){const k=Math.floor((t-.23)/BT);return .23+BT*Math.max(0,k);}if(t<34.40)return 5.67+BT*Math.floor((t-5.67)/BT+1e-4);if(t<HIT)return 34.0;if(t<34.845)return HIT;return 34.845+BT*Math.floor((t-34.845)/BT+1e-4);};
const pulse=(t,k=8)=>{const d=t-lastBeat(t);return d<0?0:Math.exp(-d*k);};
const beatN=t=>(t-5.67)/BT;const stepE=(x,s=.35)=>{const i=Math.floor(x),f=x-i;return i+ss(0,s,f);};   // 每拍一顿的运动
// ============ 世界 ============
const cloudT=W.cloudTex(),gU={uT:{value:0},cameraPos_:{value:V(0,0,0)}};
const gm=(flag,tex)=>RAW(S.GV,S.GF,{...gU,uPrev:{value:new T.Matrix4()},uFlag:{value:flag},uTex:{value:tex||cloudT}},{side:T.DoubleSide});
const G0=gm(0),G1=gm(1),smat=RAW(S.SV,S.SF,{uT:gU.uT},{side:T.DoubleSide});
const papr=(w,h,txt,sz,vert)=>tcan(w,h,(x)=>{x.fillStyle='#dd1c12';x.fillRect(0,0,w,h);x.strokeStyle='#ffce4a';x.lineWidth=Math.max(6,sz*.05);x.strokeRect(8,8,w-16,h-16);x.fillStyle='#ffd85a';x.font=sz+'px MSZ';x.textAlign='center';x.textBaseline='middle';[...txt].forEach((c,i)=>vert?x.fillText(c,w/2,(i+.5)*(h-30)/txt.length+18):x.fillText(c,(i+.5)*(w-30)/txt.length+15,h/2+4));});
const quad=(w,h,tex)=>{const b=new W.B(3);b.add(new T.PlaneGeometry(w,h),null,C.red,16);return b.mesh(gm(1,tex));};
const w_={};const mk=(n,...m)=>{const s=new T.Scene();for(const x of m)s.add(x);w_[n]=s;return s;};
// 列车
const [tb,tw]=Y.train(),trainG=new T.Group();trainG.add(tb.mesh(G0),tw.mesh(G1));mk('snow',Y.snowfield().mesh(G0),trainG,W.clouds(64,9,560,120,330,60,-120).mesh(G0));
// 家
const gateL=[-1,1].map(s=>{const b=new W.B(8);W.lantern(b,0,-.95,0,.98,C.red,{id:.7+s*.1});const m=b.mesh(G0);m.position.set(s*3.55,5.0,3.25);return m;});
const cpl=[quad(.86,4.0,papr(172,800,'春风入喜财入户',104,1)),quad(.86,4.0,papr(172,800,'岁月更新福满门',104,1)),quad(3.6,.80,papr(720,160,'新春大吉',124,0))];
cpl[0].position.set(-2.75,2.65,2.335);cpl[1].position.set(2.75,2.65,2.335);cpl[2].position.set(0,4.95,2.36);
const doors=[1,-1].map(s=>{const G=new T.Group();G.add(Y.doorLeaf(s).mesh(G0));const f=(()=>{const t=papr(256,256,'福',190,0);const m=quad(1.15,1.15,t);m.rotation.z=Math.PI/4;return m;})();
 const fu=quad(1.15,1.15,tcan(256,256,x=>{x.fillStyle='#e8241a';x.fillRect(0,0,256,256);x.strokeStyle='#ffce4a';x.lineWidth=9;x.strokeRect(10,10,236,236);x.translate(128,128);x.rotate(Math.PI/4);x.fillStyle='#ffd85a';x.font='178px MSZ';x.textAlign='center';x.textBaseline='middle';x.fillText('福',0,6);}));fu.rotation.z=Math.PI/4;fu.position.set(-s*1.0,2.55,.17);G.add(fu);G.userData={fu};G.position.set(s*2.0,.12,1.75);return G;});
const yardL=(()=>{const b=new W.B(72);Y.LZ.forEach(z=>{for(const s of[1,-1]){W.lantern(b,s*3.6,3.3,z,1.05);b.box(s*3.6,2.2,z-.45,.14,4.5,.14,C.wood);b.box(s*3.6,4.35,z-.2,.12,.12,.7,C.wood);b.box(s*3.6,.2,z-.45,.6,.4,.6,C.stone);}});for(const s of[1,-1])Y.crackers(b,s*5.6,6.4,-42.5,17);for(const x of[-7,-4.4,4.4,7])W.lantern(b,x,5.2,-48.4,1.25);return b.mesh(G0);})();
mk('home',Y.home().mesh(G0),...gateL,...cpl,...doors,yardL,W.clouds(74,10,430,110,300,48,-40).mesh(G0));
// 年夜饭
const dishes=Y.DISH.map((f,i)=>{const b=new W.B(200+i);f(b);const m=b.mesh(G0);const a=(i-1)/7*6.283,r=i?2.45:0;m.userData={p:V(Math.cos(a)*r,3.26,Math.sin(a)*r),a};m.position.copy(m.userData.p);m.rotation.y=-a;return m;});const susan=new T.Group();susan.add(...dishes);
const arms=[...Array(8)].map((_,i)=>{const G=new T.Group();G.add(Y.toast(i).mesh(G0));return G;});mk('feast',Y.dining().mesh(G0),susan,...arms);
// 街
const L1=Y.lion(G1,C.red,C.gold),L2=Y.lion(G1,C.gold,C.red);const env=[...Array(90)].map((_,i)=>{const m=Y.envelope().mesh(G1);m.visible=false;return m;});mk('street',Y.street().mesh(G0),L1,L2,...env,W.clouds(104,9,520,130,360,52,-90).mesh(G0));
mk('palace',W.palace().mesh(G0),W.clouds(4,13,520,150,400,60,-60).mesh(G0));mk('wall',W.greatwall().mesh(G0),W.clouds(24,11,640,170,430,72,-150).mesh(G0));mk('town',W.watertown().mesh(G0),W.clouds(34,9,560,150,390,52,-120).mesh(G0));
const BG=W.bird(G1),DR=Y.dragon(G1);
// ============ 光色 ============
const DUSK={sun:V(-.50,.62,.62),sv:V(.10,.16,-1),sky:3,sh:col(0x5a46d0),li:col(0xffeed2),fog:[1.,.70,.52,620],sunR:.12,ext:60,night:0,dim:1},DAY={...DUSK,sky:3,sunR:0},
 NIGHT={sun:V(-.45,.80,.42),sv:V(-.50,.62,-1),sky:2,sh:col(0x4a3ad8),li:col(0xfff0dc),fog:[.06,.16,.60,700],sunR:.07,ext:70,night:1,dim:.92},
 ROOM={sun:V(.35,.9,.25),sv:V(0,.3,-1),sky:1,sh:col(0x7a2a90),li:col(0xfff2da),fog:[.7,.2,.1,400],sunR:0,ext:16,night:0,dim:1},
 WALL={sun:V(.70,.62,.30),sv:V(-.30,.24,-1),sky:1,sh:col(0x5a30b0),li:col(0xfff0c8),fog:[1.,.56,.26,980],sunR:.085,ext:130,night:0,dim:1};
const PNIGHT={...NIGHT,dim:.80,fog:[.10,.20,.72,820]},ALL=[[0,0,0,-20,500,3000]];
// ============ 粒子 ============
const pt=[];const rnd=W.rngf(77);const c_=(...h)=>h.map(col);
const FIRE=c_(0xff2a10,0xff6a10,0xffb514,0xffe04a,0xe0142a),MIX=c_(0xff2a10,0xffb514,0x1450e8,0x12a060,0xffe04a,0x18b0e8,0xf0306a),NT=c_(0xffd84a,0xff5a28,0x4ae0ff,0xff4a9a,0xfff4c8,0x8aff9a),SNW=c_(0xffffff,0xf2f0ff,0xffe6c0,0xffc84a);
const pp=(s,t,o,d,life,size,gr,c,hold=0)=>{if(life>0)pt.push([t,o.x,o.y,o.z,d.x,d.y,d.z,t,life,size,gr,c.r,c.g,c.b,hold+2*s]);};
const pick=a=>a[Math.floor(rnd()*a.length)],sph=()=>{let v;do v=V(rnd()*2-1,rnd()*2-1,rnd()*2-1);while(v.lengthSq()>1||v.lengthSq()<.01);return v.normalize();};
function burst(s,t,o,n,r,size,pal,life=1.3,gr=2,up=0,sq=.3){for(let i=0;i<n;i++){const d=sph().multiplyScalar(r*(sq+(1-sq)*Math.pow(rnd(),.6)));d.y+=up*r*rnd();const tt=t+rnd()*.05;pp(s,tt,o,d,life*(.6+.7*rnd()),size*(.5+rnd()),gr,pick(pal));}}
const fw=(s,t,o,r,i,sz=.5)=>{burst(s,t,o,520,r,sz,[NT[i%6],NT[(i+2)%6],NT[4]],1.9,3.2,0,.86);burst(s,t,o,190,r*.5,sz*.9,[NT[(i+1)%6]],1.5,3.2,0,.8);};
const wipePre=(s,tc,pal)=>{for(let i=0;i<1100;i++){const a=rnd()*6.283,r=Math.pow(rnd(),.55)*1.25,D=5+4*rnd(),L=V(Math.cos(a)*r*.98*D*.85,Math.sin(a)*r*.76*D*.85,0);pp(s,tc-.42+.24*rnd(),V(0,0,-D).addScaledVector(L,.10),L.multiplyScalar(1.65),9,.44*(.6+.8*rnd()),0,pick(pal));}};
const wipePost=(s,tc,pal,k=1)=>{for(let i=0;i<1100;i++){const a=rnd()*6.283,r=Math.pow(rnd(),.55)*1.25,D=5+4*rnd(),L=V(Math.cos(a)*r*.98*D*.85,Math.sin(a)*r*.76*D*.85,0);pp(s,tc-.42+.02*rnd(),V(0,0,-D).addScaledVector(L,.62),L.multiplyScalar(1.25),.50+.62*rnd()*k,.44*(.6+.8*rnd()),0,pick(pal));}};
const dirSpark=(s,t,o,dir,n,sp,size,pal,life)=>{for(let i=0;i<n;i++)pp(s,t+rnd()*.03,o.clone().add(sph().multiplyScalar(.1)),dir.clone().multiplyScalar(sp*(.4+rnd())).add(sph().multiplyScalar(sp*.5)),life*(.5+rnd()),size*(.5+rnd()),3,pick(pal));};
// ============ 龙的摆放 ============
function placeDragon(t,f,sc=1){const {head,jaw,segs,tail}=DR.userData;const step=.98*sc;let tt=t,p=f(t),i=0;const pts=[p.clone()],tm=[t];let acc=0,prev=p.clone();const dt=.006;while(i<segs.length+2&&tt>t-14){tt-=dt;const q=f(tt);acc+=q.distanceTo(prev);prev.copy(q);if(acc>=step){acc-=step;pts.push(q.clone());i++;}}
 while(pts.length<segs.length+3)pts.push(pts[pts.length-1].clone().add(V(0,0,step)));
 const aim=(o,a,b)=>{o.up.set(0,1,0);o.position.copy(a);const d=a.clone().sub(b);if(d.lengthSq()<1e-8)d.set(0,0,-1);o.lookAt(a.clone().sub(d));};
 aim(head,pts[0],pts[1]);head.scale.setScalar(sc*1.75);jaw.rotation.x=.12+.5*pulse(t,6);
 segs.forEach((s,k)=>{aim(s,pts[k+1],pts[k+2]);const w=k<4?lerp(.80,1,k/4):lerp(1,.34,Math.pow((k-4)/(segs.length-4),1.6));s.scale.set(sc*w,sc*w,sc*1.03);});aim(tail,pts[segs.length+1],pts[segs.length+2]);tail.scale.setScalar(sc*1.0);}
const bp_=(K,t)=>{let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1],A=K[Math.max(0,i-1)],D=K[Math.min(K.length-1,i+2)],h=b[0]-a[0],u=clamp((t-a[0])/h,0,1),o=[];for(let k=1;k<a.length;k++){const m0=i?(b[k]-A[k])/(b[0]-A[0])*h:(b[k]-a[k])*.5,m1=(D[k]-a[k])/(D[0]-a[0])*h,u2=u*u,u3=u2*u;o.push((2*u3-3*u2+1)*a[k]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*b[k]+(u3-u2)*m1);}return o;};
const key=(K,t)=>{const a=bp_(K,t);return[V(a[0],a[1],a[2]),V(a[3],a[4],a[5])];};
// ============ 狮 ============
const PT=Y.POLE.map(([x,h,z])=>V(x,h+1.42,z));
function lionPose(G,p,ry,t,air,sc=1){const{head,jaw,legs}=G.userData;G.position.copy(p);G.rotation.set(air?-.25*Math.cos(air*Math.PI):0,ry,0);G.scale.setScalar(sc);const q=pulse(t,5);head.rotation.set(-.12+.30*q*(air?0:1),.38*Math.sin(beatN(t)*Math.PI*.5),.18*Math.sin(beatN(t)*Math.PI));jaw.rotation.x=.10+.62*q;legs.forEach((l,i)=>l.rotation.x=air?(i<2?-1.0:.95)*Math.sin(air*Math.PI):.25*Math.sin(beatN(t)*Math.PI*2+i*1.6)*.5);}
const lionJump=(t,t0,seq)=>{const x=clamp((t-t0)/(2*BT),0,seq.length-1.0001),i=Math.floor(x),f=x-i,u=ss(.42,1,f);const a=seq[i],b=seq[i+1];const p=a.clone().lerp(b,u);p.y+=3.4*4*u*(1-u)*.5;if(u<=0)p.y+=.10*Math.abs(Math.sin(f*Math.PI*2/.42*.5));return[p,u>0&&u<1?u:0];};
// ============ 分镜 ============
const SH=[];const shot=o=>{o.i=SH.length;SH.push(o);return o.i;};
const trainZ=t=>-58*(t-0);
// 1 前奏: 归途 (黑白, 只有车窗与小鸟有色)
shot({a:0,b:1.13,w:'snow',L:DAY,B:[],E:.8,fov:52,snow:.9,cam:t=>{const z=trainZ(t);return[V(-15+2.5*t,3.0,z-3),V(0,3.0,z+9+4*t)];},bird:t=>[V(-6.2+.7*Math.sin(t*4),4.5+.35*Math.sin(t*6),trainZ(t)+8.5),2.2]});
shot({a:1.13,b:2.04,w:'snow',L:DAY,B:[],E:.9,fov:58,snow:.9,cam:t=>{const z=trainZ(t);return[V(-4.6,1.5,z-30+20*(t-1.13)),V(0,2.7,z+4)];},bird:t=>[V(-2.6,5.6+.3*Math.sin(t*6),trainZ(t)-6.5),2.0]});
shot({a:2.04,b:2.95,w:'snow',L:DAY,B:[],E:.7,fov:56,snow:.9,cam:t=>{const z=trainZ(t);return[V(24-6*(t-2.04),30+9*(t-2.04),z+46),V(0,0,z-14)];},bird:t=>[V(5+1*Math.sin(t*3),15,trainZ(t)+8),4.6]});
// 2 吸气 -> 落拍 -> 院子
const BH=[[2.9,-13,12,26],[3.9,-7,8,14],[4.75,-3.6,3.6,5.2],[5.05,-3.2,2.72,3.2],[5.30,-3.2,2.72,3.2],[5.42,-3.1,3.6,4.1],[5.67,3.0,4.4,4.3],[5.95,1.6,3.4,6.4],[6.30,-.4,2.6,7.6],[6.58,0,2.5,3.6],[g(3),.6,2.6,-7],[g(4),-1.5,3.0,-11.8],[g(5),1.6,2.7,-16.5],[g(6),-1.6,3.2,-21.3],[g(7),1.5,2.8,-26],[g(8),-1.2,3.3,-31],[g(9),.8,3.3,-36],[g(10),0,3.4,-43],[g(11),0,3.4,-49]];
const HOMEB=[[-3.55,4.0,3.3,5.40,12,3.2],[3.55,4.0,3.3,5.67,12,3.2],[-2.75,2.6,2.3,5.89,18,2.6],[2.75,2.6,2.3,5.89,18,2.6],[0,4.95,2.3,6.12,18,2.4],[-1,2.5,1.9,6.35,18,1.5],[1,2.5,1.9,6.35,18,1.5],[0,2.4,2.0,6.58,34,13],[0,2,-4,6.70,34,16]];
Y.LZ.forEach((z,i)=>{HOMEB.push([0,2.5,z,g(3+i)-.08,40,9+i*1.2]);if(i%2)HOMEB.push([0,4,z-6,g(3+i),46,24+i*2]);});HOMEB.push([0,5,-46,g(9),40,40],[0,10,-120,g(10),200,500]);
const sHome=shot({a:2.95,b:g(10),w:'home',L:{...DUSK,skyT:7.6},B:HOMEB,E:0,fov:56,snow:1,cam:t=>{const K=[[2.95,0,3.7,33,0,4.4,0],[4.2,0,3.4,22,0,4.0,0],[5.35,0,3.05,14.2,0,3.75,0],[6.45,0,2.95,12.4,0,3.45,0]];if(t<6.5)return key(K,t);const s=BH;const bq=x=>V(...bp_(s,x));const k=ss(6.5,7.3,t),c0=key(K,6.45);const c=bq(t-.52),l=bq(t+.35).lerp(bq(t),.45);c.x*=.6;c.y=c.y*.6+1.35;l.x*=.6;return[c0[0].lerp(c,k),c0[1].lerp(l,k)];},bird:t=>[V(...bp_(BH,t)),1.35,t>5.02&&t<5.32],text:[3.15,5.35,'t1']});
// 3 年夜饭: 每拍上一道菜
const FT=10.21,fk=t=>(t-FT)/BT;const DT=[0,1,2,3,4,4.5,5,5.5].map(k=>FT+k*BT);const FB=dishes.map((d,i)=>[d.userData.p.x*.9,3.3,d.userData.p.z*.9,DT[i]-.02,16+i*2,i?3.6+i*.5:4.6]);FB.push([0,2,0,g(14),26,14],[0,4,0,g(15),40,60]);
const sFeast=shot({a:FT,b:g(18),w:'feast',L:ROOM,B:FB,E:.45,fov:50,cam:t=>{const k=fk(t),q=stepE(k,.45),A=-.4+q*.33,z=ss(4.4,5.9,k),h=lerp(16.8-.75*q,8.6,z),r=lerp(3.4,8.2,z);return[V(Math.sin(A)*r,h,Math.cos(A)*r),V(0,lerp(3,3.7,z),0)];}});
// 4 舞狮: 每两拍一跃
const LS=g(18);const LB=[];[0,1,2,3].forEach(i=>{const p=PT[i+1];LB.push([PT[i].x,PT[i].y,PT[i].z,LS+i*2*BT-.15,38,12+i*7]);LB.push([p.x*2.2,6,p.z-10,LS+(i*2+1)*BT,50,20+i*9]);});LB.push([0,8,-60,g(23),90,160]);
const sLion=shot({a:LS,b:g(26),w:'street',L:{...NIGHT,skyT:g(20)},B:LB,E:.62,fov:59,snow:.6,cam:t=>{const[p]=lionJump(t,LS,[...PT,V(0,5.4,-9)]);const pa=lionJump(t-.12,LS,[...PT,V(0,5.4,-9)])[0];const z=lerp(p.z,pa.z,.5);const q=x=>-1.55*bp_([[-52,3.2],[-39,1.8],[-32,-2.2],[-25,2.4],[-18,-.4],[-9,-2.6],[0,0]],x)[0];return[V(clamp(q(z+9),-4.6,4.6),3.4,z+9),V(p.x*.75,p.y*.93+.55,z)];}});
// 5 舞龙: 贴街而行, 末两拍冲天
const DS=g(26);const df=t=>{const u=t-DS,c=Math.max(0,u-2.45);return V(3.5*Math.sin(u*3.1+.3)*(1-ss(2.4,3.3,u)*.7),6.4+1.5*Math.sin(u*5.6+.6)+c*c*30,-172+25*u+1.5*u*u-c*c*6);};
const sDrag=shot({a:DS,b:g(34),w:'street',L:NIGHT,B:ALL,E:.8,fov:62,snow:.6,cam:t=>{const u=t-DS,p=df(t),c=ss(2.35,3.3,u);const z=-172+25*u+1.5*u*u+lerp(17,10.5,ss(0,1.6,u))+c*6;return[V(-1.5*Math.sin(u*1.7),lerp(2.4,3.8,ss(0,2,u))+c*3,z),V(p.x*.55,lerp(5.0,p.y*.88,c),z-14)];},dragon:[df,1.0]});
// 6 第二段: 龙出皇城, 烟花逐拍
const dg1=t=>{const a=(t-21.09)*1.05+2.2;return V(48*Math.cos(a),44+7*Math.sin(a*2.0)+5.5*Math.sin(a*7),-138+30*Math.sin(a));};
const sP1=shot({a:g(34),b:g(38),w:'palace',L:PNIGHT,B:ALL,E:1,fov:58,snow:.4,cam:t=>{const u=t-21.09;return[V(-9+8*u,27+2*u,-32-6*u),V(0,47-2*u,-170)];},dragon:[dg1,3.0]});
const dg2=t=>{const u=t-22.91;return V(17*Math.sin(u*3.4+1.0),45+6*Math.sin(u*6.0),-176+52*u);};
const sP2=shot({a:g(38),b:g(42),w:'palace',L:PNIGHT,B:ALL,E:1,fov:62,snow:.4,cam:t=>{const u=t-22.91;return[V(9-4*u,37,-58+3*u),V(0,49,-160)];},dragon:[dg2,2.7]});
// 7 每两拍一闪: 狮 / 鞭炮 / 团圆 / 红包
const sQ1=shot({a:g(42),b:g(44),w:'street',L:NIGHT,B:ALL,E:1.1,fov:44,snow:.5,cut:1,cam:t=>{const u=(t-g(42))/.907;return[V(-1.2+2.0*u,3.1,-10.2+.9*u),V(0,3.5,-18)];}});
const sQ2=shot({a:g(44),b:g(46),w:'home',L:{...NIGHT,sv:V(-.4,.7,-1)},B:ALL,E:1.1,fov:58,snow:.8,cut:1,cam:t=>{const u=(t-g(44))/.907;return[V(0,2.5,-24-5*u),V(0,4.6,-50)];}});
const sQ3=shot({a:g(46),b:g(48),w:'feast',L:ROOM,B:ALL,E:1.1,fov:50,cut:1,cam:t=>{const u=(t-g(46))/.907,A=2.2+u*.55;return[V(Math.sin(A)*7.2,6.6-.7*u,Math.cos(A)*7.2),V(0,3.9,0)];}});
const sQ4=shot({a:g(48),b:g(50),w:'street',L:NIGHT,B:ALL,E:1.1,fov:66,snow:.4,cut:1,cam:t=>{const u=(t-g(48))/.907;return[V(0,3.2,16-20*u),V(0,6.6,-8-20*u)];}});
// 8 旋律最高处: 长城 / 水乡
const wz=t=>-262+46*(t-28.35);const dw=t=>{const z=wz(t),u=t-28.35;return V(W.wx(z)+7*Math.sin(u*4.2+.4),W.wy(z)+17+3.4*Math.sin(u*7.0),z);};
const sWall=shot({a:g(50),b:g(54),w:'wall',L:WALL,B:ALL,E:1.05,fov:62,cam:t=>{const u=t-28.35,z=wz(t)+lerp(33,25,u/1.8),z2=z-55;const x=(W.wx(z-10)+W.wx(z)+W.wx(z+10))/3,y=(W.wy(z-10)+W.wy(z)+W.wy(z+10))/3,p=dw(t);return[V(x+7*Math.sin(u*1.4+.8),y+13.5,z),V(W.wx(z2)*.45+p.x*.55,W.wy(z2)*.45+p.y*.55-1,z2)];},dragon:[dw,1.45]});
const dt_=t=>{const u=t-30.16;return V(17*Math.sin(u*3.0-.5),27+4*Math.sin(u*5.4),-168+36*u);};
const sTown=shot({a:g(54),b:g(58),w:'town',L:{...NIGHT,dim:.68,sv:V(-.62,.66,-1)},B:ALL,E:1.05,fov:60,cut:1,cam:t=>{const u=t-30.16;return[V(3-3*u,6.5+4.5*u,-44-11*u),V(0,23+4*u,-160)];},dragon:[dt_,1.9]});
// 9 抽色倒数: 五 四 三 二 一
const CN=[31.98,32.44,32.89,33.34,33.80,34.25];const cd=(i,o)=>shot({a:CN[i],b:CN[i+1],B:[],E:1.3,cut:1,count:i,...o});
cd(0,{w:'snow',L:DAY,fov:50,snow:.9,cam:t=>{const z=-300;return[V(-3.4,1.7,z-13+9*(t-31.98)),V(0,2.3,z+4)];},train:-300});
cd(1,{w:'home',L:DUSK,fov:50,snow:1,lit:1,cam:t=>[V(0,3.0,14.5-3*(t-32.44)),V(0,3.6,0)]});
cd(2,{w:'feast',L:ROOM,fov:46,cam:t=>[V(.4,13.5-3*(t-32.89),.9),V(0,3,0)]});
cd(3,{w:'street',L:NIGHT,fov:42,snow:.6,cam:t=>[V(.6,3.6,-10.8-1.5*(t-33.34)),V(0,3.6,-18)]});
const dc=t=>{const u=t-33.8;return V(1.6*Math.sin(u*3+.2)-.2,6.1+.7*Math.sin(u*6),-37+15*u);};
cd(4,{w:'street',L:NIGHT,fov:46,snow:.6,cam:t=>[V(-.6,5.4,-22),V(0,6.2,-44)],dragon:[dc,1.15]});
// 10 断口: 一片空白, 一只小鸟
const sGap=shot({a:34.25,b:HIT,w:'palace',L:PNIGHT,B:[],E:0,fov:40,snow:0,cut:1,cam:t=>[V(0,60,-20),V(0,100,-90)],bird:t=>[V(-.6+5*(t-34.25),69.6,-32),1.9]});
// 11 过年好
const dn1=t=>{const a=(t-HIT)*.95+3.4;return V(60*Math.cos(a),40+4*Math.sin(a*2)+4.5*Math.sin(a*7),-150+30*Math.sin(a));};
const sN1=shot({a:HIT,b:g(68),w:'palace',L:PNIGHT,B:ALL,E:1.3,fov:60,snow:.35,cam:t=>{const u=t-HIT;return[V(0,29+1.4*u,-34-7*u),V(0,66+1.0*u,-200)];},dragon:[dn1,3.0]});
const dn2=t=>{const p=dn1(t);p.y-=17;p.z-=26;return p;};
const sN2=shot({a:g(68),b:38.93,w:'palace',L:PNIGHT,B:ALL,E:1.15,fov:56,snow:.35,cut:1,cam:t=>{const u=t-g(68);return[V(-20+10*u,24+3*u,-78+3*u),V(-2+1.0*u,70,-230)];},dragon:[dn2,2.7]});
// 12 回到家门
const BE=[[38.8,9,9,12],[39.5,3,6.4,7],[39.95,-2.6,3.6,4.2],[40.2,-3.2,2.72,3.2],[41.6,-3.2,2.72,3.2]];
const sEnd=shot({a:38.93,b:DUR+1,w:'home',L:{...NIGHT,sv:V(-.36,.50,-1),sunR:0,dim:.96},B:ALL,E:.6,fov:54,snow:1,cut:1,lit:1,cam:t=>{const u=t-38.93;return[V(0,2.7,17.2+.5*u),V(0,6.3,0)];},bird:t=>[V(...bp_(BE,t)),1.5,t>40.15],text:[39.15,99,'t2']});
const sOf=t=>{for(const s of SH)if(t<s.b)return s;return SH[SH.length-1];};
// ============ 粒子编排 ============
for(const[s,o,t]of[[sHome,V(-3.55,4,3.4),5.40],[sHome,V(3.55,4,3.4),5.67]])burst(s,t,o,150,2.4,.045,FIRE,.8,1.2,.2,.1);
burst(sHome,5.89,V(-2.75,2.6,2.5),60,1.7,.04,FIRE,.45,1,0,.6);burst(sHome,5.89,V(2.75,2.6,2.5),60,1.7,.04,FIRE,.45,1,0,.6);burst(sHome,6.12,V(0,4.95,2.6),70,2.2,.04,FIRE,.45,1,0,.6);burst(sHome,6.35,V(0,2.6,2.6),80,2.2,.045,FIRE,.4,1,0,.6);
burst(sHome,6.58,V(0,2.4,1.6),1500,13,.13,[...FIRE,...FIRE,...MIX],1.5,1.6,.2,.1);
Y.LZ.forEach((z,i)=>{const t=g(3+i);for(const s of[1,-1])burst(sHome,t,V(s*3.6,3.3,z),170+i*25,2.6+i*.4,.075,FIRE,.9,1.2,.1,.15);});
const crk=(s,a,b,x0,z0,y0,rate)=>{for(let t=a;t<b;t+=rate){const k=(t-a)/(b-a);for(const q of[1,-1])burst(s,t,V(q*x0+(rnd()-.5)*.4,y0-4.4*(1-k)*rnd()-.2,z0+(rnd()-.5)*.4),26,1.7,.05,[FIRE[2],FIRE[3],FIRE[1],SNW[0],FIRE[0]],.42,2,0,.2);}};
crk(sHome,g(6),g(10),5.6,-42.5,6.4,BT/8);crk(sQ2,g(44),g(46),5.6,-42.5,6.4,BT/16);for(let i=0;i<4;i++)burst(sQ2,g(44)+i*BT/2,V((i%2?1:-1)*5.6,3.4,-42),260,6,.11,FIRE,.8,2,.2,.2);
dishes.forEach((d,i)=>burst(sFeast,DT[i],d.userData.p.clone().add(V(0,.15,0)),240,2.3+i*.12,.055,i%2?MIX:FIRE,.75,1.5,.5,.25));burst(sFeast,g(16),V(0,6.4,0),360,5.5,.065,[...FIRE,SNW[3]],.8,3,.5,.55);burst(sFeast,g(17),V(0,6.4,0),360,6.5,.065,MIX,.8,3,.5,.55);
const steam=(s,a,b)=>{for(let t=a;t<b;t+=.02)pp(s,t,V((rnd()-.5)*1.4,3.95,(rnd()-.5)*1.4),V((rnd()-.5)*1.6,2.6+rnd()*1.6,(rnd()-.5)*1.6),.9,.05,.01,SNW[Math.floor(rnd()*2)]);};steam(sFeast,FT+.1,g(18));steam(sQ3,g(46)-.9,g(48));burst(sQ3,g(46),V(0,6.6,0),260,4.6,.06,FIRE,.8,3,.5,.6);burst(sQ3,g(47),V(0,6.6,0),260,5.4,.06,MIX,.8,3,.5,.6);
[0,1,2,3].forEach(i=>{const p=PT[i+1].clone().add(V(0,-1.2,0));burst(sLion,LS+(i+1)*2*BT-.02,p.clone().add(V(0,-.6,-1.2)),300+i*60,5+i*1.0,.085,i%2?MIX:FIRE,.8,2,0,.45);burst(sLion,LS+(i*2+1)*BT,V((i%2?-1:1)*6.5,9,PT[i].z-12),260,6,.13,NT,1.1,2,0,.8);});
for(let i=0;i<8;i++){const t=g(26+i),p=df(t+.18);burst(sDrag,t,p.clone().add(V((i%2?1:-1)*4,-.5,-9)),260+i*30,6+i*.5,.14,i%2?FIRE:NT,1.1,2,.1,.3);}
for(let i=0;i<4;i++){fw(sP1,g(34+i),V([-62,54,-14,78][i],[96,84,118,112][i],-300),36+3*i,i);fw(sP1,g(34+i)+BT/2,V([30,-86,66,-40][i],[122,70,74,92][i],-330),26,i+3);}burst(sP1,g(34),V(0,40,-120),900,40,.6,FIRE,1.4,3,.2,.1);
for(let i=0;i<4;i++){fw(sP2,g(38+i),V([58,-60,20,-24][i],[92,98,122,84][i],-300),38+3*i,i+1);fw(sP2,g(38+i)+BT/2,V([-24,82,-84,60][i],[116,74,72,110][i],-330),26,i+4);}
for(let i=0;i<2;i++)burst(sQ1,g(42+i),V(0,5.0,-21),420,9,.13,i?MIX:FIRE,.9,2,.2,.35);
for(let i=0;i<2;i++)for(const s of[1,-1])burst(sQ4,g(48+i),V(s*6,8,-14-i*18),320,6,.12,[C.red,C.gold,FIRE[2]],1,2,0,.4);
W.TOW.forEach((z,i)=>{if(i>1)return;});for(let i=0;i<4;i++){const t=g(50+i),z=wz(t)-34,o=V(W.wx(z),W.wy(z)+9,z);burst(sWall,t-.03,o,640,24,.38,FIRE,1.4,3,.6,.15);fw(sWall,t+BT/2-.03,V(W.wx(z)+(i%2?-1:1)*30,W.wy(z)+48,z-40),24,i,.45);}
for(let i=0;i<4;i++){fw(sTown,g(54+i)-.02,V([-58,62,-20,40][i],[82,92,116,70][i],-280),34,i+2);fw(sTown,g(54+i)+BT/2,V([36,-88,90,-52][i],[108,64,66,104][i],-300),24,i);}
// 过年好 烟花字
{const c=document.createElement('canvas');c.width=600;c.height=220;const x=c.getContext('2d',{willReadFrequently:true});x.font='205px MSZ';x.textAlign='center';[...'过年好'].forEach((h,i)=>x.fillText(h,100+i*200,176));const D=x.getImageData(0,0,600,220).data;let n=0;while(n<10500){const X=Math.floor(rnd()*600),y=Math.floor(rnd()*220);if(D[(y*600+X)*4+3]<128)continue;n++;const j=Math.floor(X/200),cx=j*200+100;const o=V((cx-300)*.40,86,-262),d=V((X-cx)*.40,(110-y)*.40,(rnd()-.5)*2),tt=HIT+rnd()*.07,cc=rnd()<.6?col(0xffd23a):(rnd()<.55?NT[4]:col(0xff7a1a)),z=.66*(.6+.8*rnd());pp(sN1,tt,o,d,8,z,.02,cc,1);pp(sN2,tt,o,d,38.93+.55-tt,z,.02,cc,1);}}
wipePost(sN1,HIT+.10,[...FIRE,...MIX,SNW[0]],.9);burst(sN1,HIT,V(0,60,-150),1300,80,1.0,[...FIRE,...MIX],1.0,2,.1,.1);
for(let i=0;i<5;i++){const t=i?g(63+i):HIT;fw(sN1,t,V([-96,104,-70,86,0][i],[60,72,138,132,150][i],-290),40,i,.6);fw(sN1,t+BT/2,V([90,-110,30,-34,110][i],[126,112,146,142,50][i],-310),28,i+2,.55);}
for(let i=0;i<5;i++){fw(sN2,g(68+i)-.01,V([88,-92,96,-60,30][i],[128,130,60,146,148][i],-290),40,i+1,.6);fw(sN2,g(68+i)+BT/2,V([-108,40,-20,112,-112][i],[66,146,150,100,100][i],-310),28,i+3,.55);}
for(let i=0;i<5;i++)fw(sEnd,38.93+i*BT*(i<4?1:1.0),V([-15,15,-10,17,-18][i],[14.5,13.5,18,16.5,17][i],-24),4.6,i,.085);burst(sEnd,38.93,V(0,6,4),900,12,.12,[...FIRE,...MIX],1.4,1.6,.2,.15);
// 转场
const PW=c_(0xff2a10,0xffb514,0xffe04a,0xff6a10,0xfff0c0);wipePre(sHome,g(10),[...PW,PW[0]]);wipePost(sFeast,g(10),[...PW,PW[0]],.6);
wipePre(sFeast,g(18),[...PW,...c_(0x1450e8,0x18b0e8)]);wipePost(sLion,g(18),[...PW,...c_(0x1450e8,0x18b0e8)],.6);
wipePre(sLion,g(26),c_(0xffb514,0xffe04a,0xff6a10,0x0a2ab0,0x1450e8));wipePost(sDrag,g(26),c_(0xffb514,0xffe04a,0xff6a10,0x0a2ab0,0x1450e8),.6);
wipePre(sDrag,g(34),[...FIRE,...c_(0x1450e8,0xffffff)]);wipePost(sP1,g(34),[...FIRE,...c_(0x1450e8,0xffffff)],.8);
wipePre(sQ4,g(50),PW);wipePost(sWall,g(50),PW,.7);
// 拖尾
for(const s of SH)if(s.bird){const k=s.bird(s.a+.1)[1];const a=s.i<3?s.a-.6:s.a;for(let t=a;t<s.b;t+=1/75){if(s.bird(t)[2])continue;const p=s.bird(t)[0],v=s.bird(t+.02)[0].sub(s.bird(t-.02)[0]).multiplyScalar(25);if(v.length()<1)continue;const vv=Math.min(v.length(),24);v.normalize().multiplyScalar(vv);for(let j=0;j<3;j++)pp(s.i,t,p.clone().addScaledVector(v,-.022).add(sph().multiplyScalar(.10*k)),v.clone().multiplyScalar(-.10-.05*rnd()).add(sph().multiplyScalar(.26*k)),.75*(.5+.8*rnd()),.032*k*(.6+.9*rnd()),.3*k,pick(FIRE));}}
for(const s of SH)if(s.dragon&&s.count==null){const[f,k]=s.dragon;for(let t=s.a-.5;t<s.b;t+=1/60){const p=f(t);for(let j=0;j<4;j++){const o=p.clone().add(sph().multiplyScalar(1.5*k));pp(s.i,t,o,sph().multiplyScalar(2.4*k),.9*(.5+.8*rnd()),.09*k*(.5+rnd()),1.2*k,pick([FIRE[2],FIRE[3],FIRE[1],SNW[2]]));}}}
const PG=new T.InstancedBufferGeometry();{const p=new T.PlaneGeometry(1,1);PG.index=p.index;PG.setAttribute('position',p.attributes.position);PG.setAttribute('uv',p.attributes.uv);}
pt.sort((a,b)=>a[0]-b[0]);const MAXP=36000,ia=n=>new T.InstancedBufferAttribute(new Float32Array(MAXP*n),n),aO=ia(3),aD=ia(3),aP=ia(4),aC=ia(4);PG.setAttribute('aO',aO);PG.setAttribute('aD',aD);PG.setAttribute('aP',aP);PG.setAttribute('aC',aC);
function fillP(t,s){let n=0;for(let i=0;i<pt.length&&pt[i][0]<=t;i++){const p=pt[i];if(p[0]+p[8]<t||Math.floor(p[14]/2)!==s||n>=MAXP)continue;aO.array.set([p[1],p[2],p[3]],n*3);aD.array.set([p[4],p[5],p[6]],n*3);aP.array.set([p[7],p[8],p[9],p[10]],n*4);aC.array.set([p[11],p[12],p[13],p[14]%2],n*4);n++;}for(const a of[aO,aD,aP,aC])a.needsUpdate=true;PG.instanceCount=n;return n;}
const RS=new T.Vector2(RW,RH);const pU={uT:gU.uT,asp:{value:RW/RH},VP:{value:new T.Matrix4()},PJ:{value:new T.Matrix4()},g2:{value:GB.textures[2]},cam:{value:V(0,0,0)},res:{value:RS},uGlow:{value:0},uBW:{value:1},uAm:{value:1}};
const nz={depthTest:false,depthWrite:false,side:T.DoubleSide};const pM=new T.Mesh(PG,RAW(S.PV,S.PF,pU,nz));pM.frustumCulled=false;const pS=new T.Scene();pS.add(pM);
const NG=new T.InstancedBufferGeometry();{const p=new T.PlaneGeometry(1,1);NG.index=p.index;NG.setAttribute('position',p.attributes.position);NG.setAttribute('uv',p.attributes.uv);const a=new Float32Array(5200*3);for(let i=0;i<a.length;i++)a[i]=rnd();NG.setAttribute('aS',new T.InstancedBufferAttribute(a,3));NG.instanceCount=5200;}const nM=new T.Mesh(NG,RAW(S.SNV,S.SNF,pU,nz));nM.frustumCulled=false;const nS=new T.Scene();nS.add(nM);
// ============ 全屏 ============
const fq=(fs,u)=>{const s=new T.Scene(),m=new T.Mesh(new T.PlaneGeometry(2,2),RAW(S.FS,fs,u,{depthTest:false,depthWrite:false}));m.frustumCulled=false;s.add(m);return s;},oc=new T.OrthographicCamera(-1,1,1,-1,0,1),U=v=>({value:v}),M4=()=>U(new T.Matrix4()),NB=48;
const cU={g0:U(GB.textures[0]),g1:U(GB.textures[1]),g2:U(GB.textures[2]),sh:U(SM.texture),iVP:M4(),uPrev:M4(),uSM:M4(),cam:U(V(0,0,0)),sunD:U(V(0,1,0)),sunV:U(V(0,1,0)),shadowC:U(col(0)),lightC:U(col(0)),res:U(RS),uT:gU.uT,night:U(0),uSky:U(0),shadowOn:U(1),uBoil:U(0),uDim:U(1),bP:U(Array.from({length:NB},()=>new T.Vector4())),bT:U(Array.from({length:NB},()=>new T.Vector2())),nB:U(0),skyO:U(new T.Vector4()),sunR:U(0),sunUp:U(1),fogC:U(new T.Vector4())};
const cS=fq(S.COMP,cU),oS=fq(S.POST,{t0:U(CB.textures[0]),t1:U(CB.textures[1]),res:U(RS),uT:gU.uT,uBlur:U(.55)});
const TX={};const txt=(f)=>tcan(1440,1080,(x,w,h)=>{x.textAlign='center';x.lineJoin='round';const p=(s,z,X,Y,c,o,l)=>{x.font=z+'px MSZ';x.lineWidth=l;x.strokeStyle=o;if(l)x.strokeText(s,X,Y);x.fillStyle=c;x.fillText(s,X,Y);};f(p,x);});
TX.t1=txt(p=>{p('回家过年',140,720,172,'#1c1414','#f4f1e8',16);});TX.t2=txt(p=>{[...'新年快乐'].forEach((c,i)=>p(c,236,350+i*247,232,'#e0180e','#fff3d6',26));p('2027 · 丁未羊年',70,720,332,'#fff3d6','#7a0c1c',14);});
[...'五四三二一'].forEach((c,i)=>TX['c'+i]=txt(p=>p(c,560,720,735,'#e2180c','#fff6e0',34)));
const fU={t0:U(PB.texture),tx:U(TX.t1),uT:gU.uT,uText:U(0),uFade:U(1),res:U(RS),uZoom:U(0),uScale:U(1),uFlash:U(0),uOut:U(0),uTC:U(new T.Vector2(.5,.5)),uFC:U(V(1,.98,.94))},fS=fq(S.FIN,fU);
const vp=c=>new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);
function camOf(s,t){const[c,l]=s.cam(t);const E=s.E+(s.i==sHome?.55*ss(6.5,7,t):0),p=pulse(t,7);const cut=s.cut?Math.exp(-(t-s.a)*9):0;const k=new T.PerspectiveCamera(s.fov*(1-.055*E*p+.10*cut),RW/RH,.12,4000);k.position.copy(c);k.up.set(.012*E*p*(Math.floor(beatN(t))%2?1:-1),1,0);k.lookAt(l);k.updateMatrixWorld();k.matrixWorldInverse.copy(k.matrixWorld).invert();return k;}
function pose(s,t){for(const k in w_){w_[k].remove(BG);w_[k].remove(DR);}const w=w_[s.w];
 if(s.bird){w.add(BG);const[p,k,perch]=s.bird(t),v=s.bird(t+.05)[0].sub(s.bird(t-.05)[0]);BG.position.copy(p);BG.scale.setScalar(k);BG.up.set(0,1,0);const{L,R:Rr,F}=BG.userData;L.visible=Rr.visible=!perch;F.visible=!!perch;if(perch)BG.rotation.set(0,s.i==sEnd?-2.3+(t>40.7&&t<41.1?.5:0):-1.9,0);else{const d=v.lengthSq()>1e-8?v.normalize():V(0,0,-1);BG.lookAt(p.clone().sub(d));}const f=Math.sin(t*19)*.95;L.scale.set(1.25,1.1,1.1);Rr.scale.set(1.25,1.1,1.1);L.rotation.set(0,0,-f);Rr.rotation.set(0,0,f);}
 if(s.dragon){w.add(DR);placeDragon(t,...s.dragon);}
 if(s.w=='snow')trainG.position.z=s.train??trainZ(t);
 if(s.w=='home'){const all=s.i!=sHome;const pop=(m,t0,k=1)=>{const u=t-t0;m.visible=all||u>=0;m.scale.setScalar(all?1:1+.7*Math.exp(-Math.max(0,u)*26));};pop(cpl[0],5.89);pop(cpl[1],5.89);pop(cpl[2],6.12);doors.forEach((d,i)=>{pop(d.userData.fu,6.35);const op=all?(s.i==sQ2?1:0):ss(6.56,6.80,t);d.rotation.y=(i?-1:1)*1.75*op;});
  gateL.forEach((m,i)=>{const t0=i?5.67:5.40,lit=all||t>=t0;m.children;m.material=(s.count!=null?t>0:lit)?G1:G0;const u=t-t0;m.rotation.z=(all?.05*Math.sin(t*2.4+i):u>0?.42*Math.exp(-u*2.2)*Math.sin(u*9)*(i?-1:1):.02*Math.sin(t*2));m.scale.setScalar(1+(lit&&!all?.35*Math.exp(-u*9):all?.06*pulse(t):0));});if(s.count!=null)cpl.forEach(m=>m.visible=true);}
 if(s.w=='feast'){const main=s.i==sFeast;const k=fk(t);susan.rotation.y=main?stepE(k,.5)*.20:t*.5;dishes.forEach((m,i)=>{const u=t-DT[i];m.visible=!main||u>=-.10;const d=main?Math.max(0,-u/.10):0;m.position.copy(m.userData.p);m.position.y+=d*3.2;const q=main?Math.exp(-Math.max(0,u)*8)*Math.cos(Math.max(0,u)*24):0;m.scale.set(1+.22*q,1-.30*q,1+.22*q);});
  const up=main?ss(4.9,5.95,k):1,cl=main?(k>=6?Math.exp(-((k-6)%1)*4):0):pulse(t,6);arms.forEach((a,i)=>{const h=i/8*6.283+.39+.0;a.visible=(main?k>4.6:s.i==sQ3);const r=lerp(5.4,.78+.30*(main?1-ss(5.6,6,k)+cl*.5:cl*.6),up);a.position.set(Math.cos(h)*r,lerp(3.0,5.35+.14*cl,up),Math.sin(h)*r);a.rotation.y=-h;a.scale.setScalar(.95);});}
 if(s.w=='street'){env.forEach(e=>e.visible=false);L1.visible=L2.visible=!s.dragon||s.count!=null&&false;const st=PT[4].clone();if(s.i==sLion){const[p,air]=lionJump(t,LS,[...PT,V(0,5.4,-9)]);lionPose(L1,p.clone().add(V(0,.32,0)),.35*Math.sin(t*2),t,air,1.25);const j=Math.abs(Math.sin(beatN(t)*Math.PI));lionPose(L2,V(-5.2+1.2*Math.sin(t*1.5),1.36+.9*j,p.z-1.5),.5,t,0,.95);}
  else if(s.i==sQ1||s.count==3){const j=Math.abs(Math.sin(beatN(t)*Math.PI));lionPose(L1,V(s.count==3?0:-1.15,1.36+.45*j+1.2,-16.2),.12,t,0,1);lionPose(L2,V(2.1,1.36+.45*(1-j)+1.0,-17.6),-.25,t+.2,0,1);L2.visible=s.i==sQ1;}else L1.visible=L2.visible=false;
  if(s.i==sQ4)env.forEach((e,i)=>{e.visible=true;const a=(i*.618)%1,b=(i*.377)%1,c=(i*.739)%1;const z=8-52*a;e.position.set((b-.5)*13,((c*13-(t-20)*(4.2+2*b))%13+13)%13+.4,z);e.rotation.set(t*(2+b*3)+i,t*(1.5+c*3)+i*2,i);e.scale.setScalar(1.7+.3*pulse(t));});}
 return w;}
window.renderAt=(t)=>{gU.uT.value=t;const s=sOf(t),L=s.L,c=camOf(s,t),pc=t-1/30>=s.a?camOf(s,t-1/30):c;const sn=pose(s,t);sn.updateMatrixWorld(true);gU.cameraPos_.value.copy(c.position);
 const sd=L.sun.clone().normalize(),f=V(0,0,-1).applyQuaternion(c.quaternion);f.y=0;f.normalize();const E=L.ext,ce=s.w=='feast'?V(0,0,0):c.position.clone().addScaledVector(f,E*.62);ce.y=s.w=='wall'?W.wy(ce.z):0;if(s.w=='palace'){}const gr=E*2/1536*8;ce.x=Math.round(ce.x/gr)*gr;ce.z=Math.round(ce.z/gr)*gr;const lc=new T.OrthographicCamera(-E,E,E,-E,1,900);lc.position.copy(ce).addScaledVector(sd,s.w=='feast'?40:420);lc.lookAt(ce);lc.updateMatrixWorld();lc.matrixWorldInverse.copy(lc.matrixWorld).invert();
 sn.overrideMaterial=smat;R.setRenderTarget(SM);R.setClearColor(0xffffff,1);R.clear();R.render(sn,lc);sn.overrideMaterial=null;cU.uSM.value.copy(vp(lc));
 R.setRenderTarget(GB);R.setClearColor(0,1);const gl=R.getContext();R.clear();for(let i=0;i<3;i++)gl.clearBufferfv(gl.COLOR,i,i==2?[0,0,0,-1]:[0,0,0,0]);R.render(sn,c);
 const M=vp(c);cU.iVP.value.copy(M).invert();cU.uPrev.value.copy(vp(pc));cU.cam.value.copy(c.position);cU.sunD.value.copy(sd);cU.sunV.value.copy(L.sv).normalize();cU.shadowC.value=L.sh;cU.lightC.value=L.li;cU.night.value=L.night;cU.uDim.value=L.dim;cU.uSky.value=L.sky;cU.sunR.value=L.sunR;cU.sunUp.value=1;cU.fogC.value.set(...L.fog);cU.uBoil.value=Math.floor(beatN(t)*2)*17.3;
 const so=L.sv.clone().normalize();cU.skyO.value.set(so.x,so.y,so.z,s.B.length?(s.B===ALL?-20:(L.skyT??(s.i==sFeast?-20:1e5))):1e5);
 cU.nB.value=Math.min(NB,s.B.length);s.B.slice(0,NB).forEach((x,i)=>{cU.bP.value[i].set(x[0],x[1],x[2],x[4]);cU.bT.value[i].set(x[3],x[5]);});
 R.setRenderTarget(CB);R.render(cS,oc);R.setRenderTarget(PB);R.render(oS,oc);
 const n=fillP(t,s.i);pU.VP.value.copy(M);pU.PJ.value.copy(c.projectionMatrix);pU.cam.value.copy(c.position);pU.uGlow.value=L.night;pU.uBW.value=s.B===ALL||(s.i==sHome&&t>7.4)?0:1;pU.uAm.value=s.snow||0;if(s.snow)R.render(nS,oc);R.render(pS,oc);
 let tx=null,te=0,out=0,scl=1;if(s.text&&t>s.text[0]&&t<s.text[1]){tx=s.text[2];te=clamp((t-s.text[0])/(tx=='t1'?1.0:.7),0,1);out=ss(s.text[1]-.35,s.text[1],t);if(tx=='t2')scl=1+.03*pulse(t);}if(s.count!=null){tx='c'+s.count;te=1;scl=1+.55*Math.exp(-(t-s.a)*13)-.06*(t-s.a);}
 fU.tx.value=TX[tx||'t1'];fU.uText.value=te;fU.uOut.value=out;fU.uScale.value=scl;fU.uTC.value.set(.5,s.count!=null?.5:.74);
 const cutz=s.cut?.16*Math.exp(-(t-s.a)*11):0,E2=s.E+(s.i==sHome?.5*ss(6.5,7,t):0);fU.uZoom.value=cutz+.030*E2*pulse(t,9);fU.uFlash.value=(s.count!=null?.55*Math.exp(-(t-s.a)*16):0)+(s.i==sGap?.32:0)+(s.i==sN1?.95*Math.exp(-(t-HIT)*7):0)+(s.i==sHome?.30*Math.exp(-Math.abs(t-6.60)*14):0)+(s.i==sP1?.35*Math.exp(-(t-s.a)*9):0);fU.uFade.value=1-ss(41.0,41.38,t);
 R.setRenderTarget(null);R.render(fS,oc);return[s.i,n];};
window.shot=(t,q=.95)=>{const i=renderAt(t);return[R.domElement.toDataURL('image/jpeg',q).split(',')[1],i];};
window.ready=[pt.length,SH.map(s=>[+s.a.toFixed(2),s.w])];
