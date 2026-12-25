import * as T from 'three';
export const rngf=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const V=(x,y,z)=>new T.Vector3(x,y,z);
export const col=h=>{const c=new T.Color();c.setHex(h,T.LinearSRGBColorSpace);return c;};
export class B{
 constructor(seed=1){this.p=[];this.n=[];this.c=[];this.m=[];this.i=[];this.r=rngf(seed);}
 add(g,mx,c,mat,o={}){const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,b=this.p.length/3,v=V(),nm=new T.Matrix3().getNormalMatrix(mx||new T.Matrix4());const id=o.id??this.r();
  for(let k=0;k<P.count;k++){v.fromBufferAttribute(P,k);if(mx)v.applyMatrix4(mx);this.p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,k).applyMatrix3(nm).normalize();this.n.push(v.x,v.y,v.z);this.c.push(c.r,c.g,c.b);this.m.push(mat,id,o.w?0:(U?U.getX(k):0),o.w??(U?U.getY(k):0));if(o.uc)this.m[this.m.length-2]=o.uc(U.getX(k),U.getY(k));}
  if(g.index)for(let k=0;k<g.index.count;k++)this.i.push(b+g.index.getX(k));else for(let k=0;k<P.count;k++)this.i.push(b+k);return this;}
 box(x,y,z,w,h,d,c,mat=0,o={}){const m=new T.Matrix4();if(o.ry||o.rx||o.rz)m.makeRotationFromEuler(new T.Euler(o.rx||0,o.ry||0,o.rz||0));m.setPosition(x,y,z);return this.add(new T.BoxGeometry(w,h,d),m.premultiply(o.pre||new T.Matrix4()),c,mat,o);}
 cyl(x,y,z,r0,r1,h,c,mat=0,o={}){const m=new T.Matrix4().setPosition(x,y,z);return this.add(new T.CylinderGeometry(r1,r0,h,o.seg||14),m.premultiply(o.pre||new T.Matrix4()),c,mat,o);}
 mesh(material){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('aM',new T.Float32BufferAttribute(this.m,4));g.setIndex(this.i);const m=new T.Mesh(g,material);m.frustumCulled=false;return m;}
}
const grid=(nu,nv,f)=>{const p=[],uv=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=f(i/nu,j/nv);p.push(q[0],q[1],q[2]);uv.push(q[3]||0,q[4]||0);}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i;ix.push(a,a+1,a+nu+2,a,a+nu+2,a+nu+1);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;};
export const C={red:col(0xd81e16),wall:col(0xe0261a),dred:col(0x7c0c16),gold:col(0xffb812),yel:col(0xffc21e),stone:col(0xf6d9b4),grey:col(0x8b8fae),brick:col(0xf2c27a),white:col(0xfff3e0),wood:col(0x5a2a2a),jade:col(0x1c9a5a),blue:col(0x1646c8),dkroof:col(0x34406a)};
const I4=()=>new T.Matrix4();
// 中式翘角屋顶 (庑殿/歇山近似)
export function roof(b,x,y,z,W,D,H,c,o={}){const m=I4();if(o.ry)m.makeRotationY(o.ry);m.setPosition(x,y,z);if(o.pre)m.premultiply(o.pre);const rk=o.ridge??Math.max(.02,1-D/W*.72),lift=o.lift??H*.22,nv=o.nv||8,nu=o.nu||22;
 const yy=(u,v)=>H*Math.pow(v,1.45)+lift*Math.pow(Math.abs(u),5)*Math.pow(1-v,2.2);const id=b.r();
 for(const s of[1,-1]){b.add(grid(nu,nv,(a,v)=>{const u=(a*2-1)*s;return[u*T.MathUtils.lerp(W/2,W/2*rk,v),yy(u,v),s*D/2*(1-v),u*T.MathUtils.lerp(W/2,W/2*rk,v),v];}),m,c,3,{id});
  b.add(grid(Math.max(6,nu>>1),nv,(a,v)=>{const u=(a*2-1);return[s*T.MathUtils.lerp(W/2,W/2*rk,v),yy(u,v),-s*u*D/2*(1-v),u*D/2*(1-v),v];}),m,c,3,{id:id*.77+.1});}
 if(o.fascia!==0){const f=o.fascia||H*.10+.12;for(const s of[1,-1]){b.add(grid(nu,1,(a,v)=>{const u=(a*2-1)*s;return[u*W/2,yy(u,0)-(1-v)*f,s*D/2];}),m,o.fc||C.blue,6);b.add(grid(nu>>1,1,(a,v)=>{const u=a*2-1;return[s*W/2,yy(u,0)-(1-v)*f,-s*u*D/2];}),m,o.fc||C.blue,6);}
  b.add(grid(1,1,(a,v)=>[(a-.5)*W*.99,-f*.9,(.5-v)*D*.99]),m,o.under||C.blue,6);}
 if(rk>.08&&o.rb!==0){const R=W*rk/2,t=o.rt||Math.max(.16,H*.07);b.box(0,H+t*.6,0,R*2+t,t*2,t*1.6,o.rc||c,0,{pre:m});for(const s of[1,-1]){b.box(s*R,H+t*2.2,0,t*1.7,t*3.6,t*1.7,o.rc||c,0,{pre:m,rz:-s*.25});b.box(s*(R-t*1.1),H+t*3.9,0,t*2.2,t*.9,t*1.4,o.rc||c,0,{pre:m,rz:s*.5});}}
}
export function lantern(b,x,y,z,s,c=C.red,o={}){const m=I4().makeScale(s,s,s).setPosition(x,y,z);const pts=[];for(let i=0;i<=10;i++){const a=-Math.PI/2+i/10*Math.PI;pts.push(new T.Vector2(Math.max(.18,Math.cos(a)*.62),Math.sin(a)*.5));}
 b.add(new T.LatheGeometry(pts,16),m,c,10,{...o,uc:(u)=>u});b.cyl(0,.54,0,.22,.22,.12,C.gold,0,{pre:m,...o});b.cyl(0,-.54,0,.22,.22,.12,C.gold,0,{pre:m,...o});b.cyl(0,-.86,0,.10,.05,.5,C.gold,0,{pre:m,seg:6,...o});b.cyl(0,.9,0,.02,.02,.7,C.wood,0,{pre:m,seg:4,...o});}
const leafG=(()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,-.5,0, .26,0,.06, 0,.5,0, -.26,0,.06],3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(8),2));return g;})();
export function leaves(b,x,y,z,rx,ry,rz,n,s,cs,o={}){const m=I4(),e=new T.Euler(),q=new T.Quaternion(),r=b.r;for(let i=0;i<n;i++){let a,d,c;do{a=r()*2-1;d=r()*2-1;c=r()*2-1;}while(a*a+d*d+c*c>1);const l=Math.sqrt(a*a+d*d+c*c)+.001,k=Math.pow(l,.35)/l;e.set(r()*6.3,r()*6.3,r()*6.3);const S=s*(.7+.7*r());m.compose(V(x+a*k*rx,y+d*k*ry,z+c*k*rz),q.setFromEuler(e),V(S,S,S));b.add(leafG,m,cs[Math.floor(r()*cs.length)],4,o);}}
function limb(b,p,c=C.wood,seg=7){for(let i=0;i<p.length-1;i++){const[a,ra]=p[i],[d,rd]=p[i+1];const v=d.clone().sub(a),L=v.length();const m=I4().compose(a.clone().add(d).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()),V(1,1,1));b.add(new T.CylinderGeometry(rd,ra,L*1.04,seg),m,c,5,{id:.123+ra*.001});}}
export function tree(b,x,z,h,cs,n=1300,s=.42){const r=b.r,y0=0;const top=V(x+(r()-.5),h*.48,z);limb(b,[[V(x,y0,z),h*.06],[V(x+(r()-.5)*.6,h*.25,z),h*.045],[top,h*.038]]);
 for(let i=0;i<6;i++){const a=i/6*6.28+r();const e=top.clone().add(V(Math.cos(a)*h*.26,h*(.12+.16*r()),Math.sin(a)*h*.26));limb(b,[[top,h*.028],[e,h*.010]]);leaves(b,e.x,e.y+h*.05,e.z,h*.22,h*.16,h*.22,Math.floor(n/8),s,cs);}leaves(b,x,h*.80,z,h*.27,h*.2,h*.27,Math.floor(n/4),s,cs);
 for(let i=0;i<n*.10;i++){const a=r()*6.28,d=Math.sqrt(r())*h*.6;const m=I4().makeRotationFromEuler(new T.Euler(1.45+r()*.2,0,r()*6.3)).setPosition(x+Math.cos(a)*d,.05+r()*.03,z+Math.sin(a)*d);const S=I4().makeScale(s*.8,s*.8,s*.8);b.add(leafG,m.multiply(S),cs[Math.floor(r()*cs.length)],4);}}
const PLUM=[col(0xe81c2c),col(0xff4a3a),col(0xff7a5a),col(0xc4102c),col(0xffa24a)],GOLD=[col(0xffb21c),col(0xff8c12),col(0xffd23e),col(0xf26a10)],PINE=[col(0x12804a),col(0x2cab4e),col(0x0c5a48),col(0x7cc83c)],AUT=[col(0xf2540e),col(0xff8a14),col(0xd62a10),col(0x1f7a3e),col(0xffb020),col(0x9c1a1a)];
export {PLUM,GOLD,PINE,AUT};
function archWall(W,H,D,arches){const s=new T.Shape();s.moveTo(-W/2,0);s.lineTo(W/2,0);s.lineTo(W/2,H);s.lineTo(-W/2,H);s.closePath();for(const[x,w,h]of arches){const p=new T.Path();p.moveTo(x-w/2,0.02);p.lineTo(x-w/2,h-w/2);p.absarc(x,h-w/2,w/2,Math.PI,0,true);p.lineTo(x+w/2,.02);p.closePath();s.holes.push(p);}return new T.ExtrudeGeometry(s,{depth:D,bevelEnabled:false,curveSegments:14}).translate(0,0,-D/2);}
function archTrim(w,h,t,D){const s=new T.Shape();s.moveTo(-w/2-t,0);s.lineTo(-w/2-t,h-w/2);s.absarc(0,h-w/2,w/2+t,Math.PI,0,true);s.lineTo(w/2+t,0);s.lineTo(w/2,0);s.lineTo(w/2,h-w/2);s.absarc(0,h-w/2,w/2,0,Math.PI,false);s.lineTo(-w/2,0);s.closePath();return new T.ExtrudeGeometry(s,{depth:D,bevelEnabled:false,curveSegments:16});}
const at=(x,y,z,ry=0)=>I4().makeRotationY(ry).setPosition(x,y,z);
export function rail(b,x0,z0,x1,z1,y,c=C.white){const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/1.9)),a=Math.atan2(-(z1-z0),x1-x0);for(let i=0;i<=n;i++){const k=i/n;b.box(x0+(x1-x0)*k,y+.6,z0+(z1-z0)*k,.24,1.2,.24,c);b.box(x0+(x1-x0)*k,y+1.3,z0+(z1-z0)*k,.18,.26,.18,c);}for(const h of[.85,.35])b.box((x0+x1)/2,y+h,(z0+z1)/2,L,.18,.13,c,0,{ry:a});}
export function hall(b,x,y,z,W,D,Hc,o={}){ // 殿: 台基上柱廊 + 斗拱 + 重檐
 const n=o.bays||8;for(let i=0;i<=n;i++)for(const s of[1,-1])b.cyl(x-W/2+W*i/n,y+Hc/2,z+s*D/2,.42*(o.cs||1),.38*(o.cs||1),Hc,C.red,0);
 for(let i=0;i<n;i++){if(o.gate&&Math.abs(i-(n-1)/2)<.6)continue;const cx=x-W/2+W*(i+.5)/n;for(const s of[1,-1]){b.box(cx,y+Hc*.60,z+s*(D/2-1.6),W/n-.2,Hc*.72,.2,C.dred,7);b.box(cx,y+Hc*.12,z+s*(D/2-1.6),W/n-.2,Hc*.24,.3,C.dred,0);}}
 b.box(x,y+Hc+.55,z,W+1,1.1,D+1,C.blue,6);
 roof(b,x,y+Hc+1.5,z,W+7,D+7,Hc*.42,o.rc||C.yel,{ridge:.86,rb:0,lift:1.1});
 b.box(x,y+Hc*1.42+1.9,z,W*.84,Hc*.34,D*.62,C.dred,6);roof(b,x,y+Hc*1.55+2.6,z,W*.84+6,D*.62+6,Hc*.80,o.rc||C.yel,{lift:1.5,ridge:.66});}
// ---------- 场景1 宫院 + 屋海
export function palace(){const b=new B(11),r=b.r;
 b.box(0,-.25,-60,24,.5,150,C.stone,2);b.box(0,-.05,-18,5.4,.34,54,C.white,2);for(const s of[1,-1])b.box(s*2.9,.03,-18,.5,.42,54,C.white,0);
 for(const s of[1,-1]){b.box(s*11.6,3.1,-18,1.2,6.2,54,C.wall,0);b.box(s*11,.6,-18,.35,1.2,54,C.grey,1);roof(b,s*11.6,6.3,-18,54,2.8,1.0,C.yel,{ry:Math.PI/2,ridge:.99,lift:0,rt:.13});
  b.box(s*20,3.1,-72,1.2,6.2,50,C.wall);roof(b,s*20,6.3,-72,50,2.8,1.0,C.yel,{ry:Math.PI/2,ridge:.99,lift:0,rt:.13});}
 b.box(0,-.25,-72,42,.48,50,C.stone,2);
 // 三孔门
 const g=[[0,4.6,5.6],[-7,3,4],[7,3,4]];b.add(archWall(24,8.4,5,g),at(0,0,-44),C.wall,0);for(const[x,w,h]of g)for(const s of[1,-1])b.add(archTrim(w,h,.42,.3),at(x,0,-44+(s>0?2.5:-2.8)),C.yel,0);
 b.box(0,8.9,-44,25,1.1,5.8,C.blue,6);roof(b,0,9.6,-44,30,10,3.9,C.yel,{lift:1.1});
 for(const s of[1,-1])for(let i=0;i<2;i++)b.box(s*(2.35+.5),2.0,-41.3+i*.01,1.2,4,.16,C.red,7);
 // 门匾/灯笼
 for(const x of[-10,-4.2,4.2,10])lantern(b,x,6.4,-40.6,1.15);
 for(const s of[1,-1])for(let i=0;i<7;i++)lantern(b,s*9.7,4.7,2-i*6.4,.8);
 tree(b,7.6,-7.5,8.6,PLUM,2300,.46);tree(b,-7.8,-17,8.2,PINE,2100,.44);tree(b,7.8,-27,8,GOLD,2100,.44);tree(b,-7.6,-32,7.4,PLUM,1700,.42);tree(b,8,-37,6.6,PINE,1100,.4);
 // 二进院
 tree(b,-11.5,-60,9,PLUM,2100,.48);tree(b,11.5,-61,9,GOLD,2100,.48);
 for(const s of[1,-1]){b.box(s*5.6,.7,-70,2.2,1.4,2.2,C.white);b.cyl(s*5.6,2.0,-70,.9,.55,1.3,C.gold);b.add(new T.SphereGeometry(.72,12,10),at(s*5.6,3.0,-69.7),C.gold,0);b.add(new T.SphereGeometry(.30,8,6),at(s*5.6,2.9,-69.0),C.gold,0);
  b.cyl(s*10.5,.8,-73,1.0,1.5,1.6,C.gold);}
 for(let i=0;i<3;i++){b.box(0,.5+i*.95,-94,38-i*2.2,.96,27-i*2.6,C.white,1);const w=18.6-i*1.1,z=-94+13.4-i*1.3;for(const s of[1,-1])rail(b,s*4.2,z,s*w,z,.98+i*.95);}
 for(let i=0;i<14;i++)b.box(0,.10+i*.205,-76.2-i*.44,7.4,.21,.5,C.stone);
 hall(b,0,2.9,-94,28,13,7.4,{gate:1});for(const x of[-12,-8.5,-5,5,8.5,12])lantern(b,x,8.6,-86.4,1.5);
 // 屋海
 const G=[col(0x3b4a78),col(0x2f8a5a),col(0xffb81c),col(0x46507c)];
 b.box(0,-.6,-430,900,.5,640,C.stone,13);
 for(let j=0;j<21;j++)for(let i=-14;i<=14;i++){const z=-132-j*25+(r()-.5)*5,x=i*24+(r()-.5)*6;if(Math.abs(i)<1)continue;const pal=Math.abs(i)<5&&j<14;const w=pal?17+r()*3:13+r()*5,h=pal?6:4+r()*2.4;b.box(x,h/2,z,w,h,9,pal?C.wall:(r()<.5?C.white:C.grey),0);roof(b,x,h+.2,z,w+3.6,13,pal?4.2:3.4,pal?C.yel:G[Math.floor(r()*4)],{nu:8,nv:4,lift:.9,fascia:.5});}
 for(const z of[-190,-275,-370])hall(b,0,3,z,34,14,8);
 // 远山
 for(let k=0;k<3;k++)b.add(grid(90,5,(a,v)=>{const x=(a-.5)*1500,h=(46+k*34)*(.5+.5*Math.sin(a*19+k*2)*Math.sin(a*7+k)+.18*Math.sin(a*53+k));return[x,(1-v)*h-2,-640-k*90+v*60];}),null,[col(0x2c7a5a),col(0x3a62b8),col(0x7a6ad0)][k],11);
 return b;}
export function branch(){const b=new B(5);limb(b,[[V(-6.2,3.55,4.9),.17],[V(-3.6,2.85,4.7),.14],[V(-1.6,2.62,4.6),.11],[V(.3,2.66,4.6),.10],[V(2.2,2.92,4.6),.08],[V(4.4,3.5,4.7),.06]],C.wood,9);limb(b,[[V(-3.6,2.85,4.7),.07],[V(-3.0,3.7,4.5),.045],[V(-2.7,4.6,4.4),.02]]);limb(b,[[V(1.6,2.84,4.6),.055],[V(2.2,3.7,4.5),.035],[V(2.9,4.4,4.4),.016]]);limb(b,[[V(-1.4,2.62,4.6),.03],[V(-1.42,2.4,4.6),.012]]);
 const pt=[[-3,3.72,4.5],[-2.78,4.3,4.42],[-2.66,4.65,4.4],[2.2,3.7,4.5],[2.5,4.0,4.45],[2.85,4.36,4.4],[-4.4,3.12,4.8],[-2.4,2.78,4.72],[1.2,2.86,4.62],[3.4,3.28,4.66],[-3.35,3.2,4.7],[1.92,3.3,4.6],[.95,2.68,4.7]];
 for(const p of pt)for(let k=0;k<6;k++){const a=k/5*6.283;const q=k<5?[p[0]+Math.cos(a)*.092,p[1]+Math.sin(a)*.092,p[2]+.05]:[p[0],p[1],p[2]+.10];b.add(new T.SphereGeometry(k<5?.074:.045,8,6),at(...q),k<5?PLUM[(k+Math.floor(p[0]*3+20))%3]:C.gold,0);}
 return b;}
// ---------- 场景2 长城
export const wx=z=>30*Math.sin(z/58)+11*Math.sin(z/25+1),wy=z=>34+11*Math.sin(z/64+.6)+5*Math.sin(z/27);
export const TOW=[-46,-112,-178,-244,-318];
export function greatwall(){const b=new B(21),r=b.r;const ns=(x,z)=>Math.sin(x*.05+z*.021)*Math.sin(z*.043-x*.017)+.5*Math.sin(x*.13+1.7*Math.sin(z*.06))*Math.sin(z*.11);
 const H=(x,z)=>{const d=Math.abs(x-wx(z));const near=wy(z)-2.6-Math.max(0,d-3)*.82-Math.max(0,d-26)*-.35;const far=-24+Math.max(0,Math.abs(x)-120)*.62*(0.7+.5*Math.sin(x*.021+z*.013))+ns(x,z)*16;return Math.max(near+ns(x,z)*4*Math.min(1,Math.max(0,d-5)/12),far);};
 const cs=[col(0xf07818),col(0xd8481a),col(0x2f8a4c)];
 for(let k=0;k<1;k++)b.add(grid(210,250,(a,v)=>{const x=(a-.5)*2;const X=Math.sign(x)*Math.pow(Math.abs(x),1.7)*430+wx(60-v*620)*(1-Math.abs(x));const z=60-v*620;return[X,H(X,z),z];}),null,cs[0],11,{id:.31});
 // 城墙
 const step=2.6;for(let z=30;z>-430;z-=step){const z2=z-step,x0=wx(z),x1=wx(z2),y0=wy(z),y1=wy(z2);const L=Math.hypot(x1-x0,step),a=Math.atan2(-(z2-z),x1-x0),rz=Math.atan2(y1-y0,L);const mx=(x0+x1)/2,my=(y0+y1)/2,mz=(z+z2)/2;const m=I4().makeRotationFromEuler(new T.Euler(0,a,rz,'YXZ')).setPosition(mx,my,mz);
  b.box(0,-4,0,L*1.05,8,5.2,C.brick,1,{pre:m,id:.41});b.box(0,.06,0,L*1.05,.12,4.4,C.stone,2,{pre:m,id:.43});for(const s of[1,-1]){b.box(0,.55,s*2.45,L*1.05,1.1,.45,C.brick,1,{pre:m,id:.44});b.box(0,1.45,s*2.45,L*.55,.75,.45,C.brick,0,{pre:m});}}
 for(const z of TOW){const x=wx(z),y=wy(z),a=Math.atan2(wx(z-2)-wx(z+2),-4)+Math.PI;const m=at(x,y-7,z,a);
  b.add(archWall(9.6,15,9.6,[[0,3.4,11.2]]),m,C.brick,1);b.box(0,3.4,0,9.5,6.6,9.5,C.brick,1,{pre:m});for(const s of[1,-1])for(const k of[-3.3,3.3]){b.box(k,10.6,s*4.86,1.0,1.7,.12,C.dred,0,{pre:m});b.box(s*4.86,10.6,k,.12,1.7,1.0,C.dred,0,{pre:m});}
  b.box(0,15.2,0,10.6,.7,10.6,C.stone,0,{pre:m});for(let i=0;i<6;i++)for(const s of[1,-1]){b.box(-4.6+i*1.84,16.3,s*4.9,1.05,1.5,.5,C.brick,0,{pre:m});b.box(s*4.9,16.3,-4.6+i*1.84,.5,1.5,1.05,C.brick,0,{pre:m});}
  for(const s of[1,-1])lantern(b,x+s*2.6*Math.cos(a),y+4.2,z+5.4*Math.cos(a)-s*2.6*Math.sin(a),1.3);}
 // 植被
 for(let i=0;i<900;i++){const z=20-r()*420,s=r()<.5?-1:1,d=5+Math.pow(r(),1.5)*52,x=wx(z)+s*d,y=H(x,z);leaves(b,x,y+1.2,z,2.7,2.0,2.7,24,1.5,r()<.24?PINE:AUT);}
 for(let k=0;k<2;k++)b.add(grid(80,4,(a,v)=>[(a-.5)*1700,(1-v)*(110+k*60)*(.45+.4*Math.sin(a*17+k*3)*Math.sin(a*6)+.2*Math.sin(a*47))-20,-620-k*120]),null,[col(0xc8481c),col(0x8a3a7a)][k],11);
 return b;}
// ---------- 场景3 除夕水乡
export function watertown(){const b=new B(31),r=b.r;b.box(0,-.3,-170,60,.5,460,col(0x1c4fc0),8,{id:.5});
 for(const s of[1,-1]){b.box(s*12.4,.2,-90,3.2,1.6,250,C.stone,1);b.box(s*60,.1,-130,92,1.5,420,C.grey,13);let z=26;while(z>-205){const w=8+r()*6,h=5.5+r()*4.4,d=9+r()*3,x=s*(14.6+d/2+r()*1.2);b.box(x,h/2+.8,z-w/2,d,h,w-.3,C.white,0);
   for(let f=0;f<(h>7.5?2:1);f++)b.box(x-s*(d/2+.06),2.5+f*3.5,z-w/2,.14,2.2,w*.80,C.gold,7);
   roof(b,x,h+.9,z-w/2,w+1.2,d+2,2.6,C.dkroof,{ry:Math.PI/2,ridge:.97,nu:8,nv:4,lift:.35,fascia:.25,rt:.16});for(const e of[0,1]){for(let q=0;q<3;q++)b.box(x,h+1.1+q*.95,z-e*w+(e?.15:-.15),d+1.6-q*3.4,1.1,.42,C.white);for(let q=0;q<3;q++)b.box(x,h+1.75+q*.95,z-e*w+(e?.15:-.15),d+2-q*3.4,.22,.7,C.dkroof);}
   for(let q=0;q<2;q++)lantern(b,s*(13.7),4.3,z-w*(.25+.5*q),.85);z-=w;if(r()<.12)z-=5;}
  for(let k=0;k<2;k++)for(let i=0;i<20;i++){const x=s*(34+k*17+r()*4),zz=14-i*11.5,h=5+r()*4;b.box(x,h/2+.8,zz,11,h,9,C.white,0);roof(b,x,h+.9,zz,11,12,2.8,C.dkroof,{ry:Math.PI/2,ridge:.97,nu:6,nv:3,lift:.35,fascia:0});}}
 // 拱桥
 const g=archWall(34,8.2,5.4,[[0,17,7.6]]);const P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i);if(y>7.9)P.setY(i,y-Math.pow(Math.abs(x)/17,1.7)*6);}g.computeVertexNormals();b.add(g,at(0,0,-104),C.stone,1);
 const br=(x)=>8.2-Math.pow(Math.abs(x)/17,1.7)*6;for(const s of[1,-1])for(let i=-8;i<8;i++){const x=i*2+1;b.box(x,br(x)+.55,-104+s*2.5,.3,1.2,.3,C.white);b.box(x,br(x)+1.0,-104+s*2.5,2.05,.2,.22,C.white,0,{rz:Math.atan2(br(x+1)-br(x-1),2)});if(i%2)lantern(b,x,br(x)+2.3,-104+s*2.5,.8);}
 // 塔
 const px=-50,pz=-178;b.cyl(px,5,pz,26,12,12,col(0x1c6a4c),11,{seg:26});for(let i=0;i<7;i++){const w=11.5-i*1.05,y=11+i*6.1;b.cyl(px,y+2.4,pz,w*.62,w*.60,4.8,C.gold,7,{seg:8});for(let k=0;k<8;k++){const a=(k+.5)/8*6.283;b.cyl(px+Math.cos(a)*w*.72,y+2.4,pz+Math.sin(a)*w*.72,.22,.22,4.8,C.red,0,{seg:6});}
   b.add(grid(48,5,(a,v)=>{const th=a*6.2832,q=1+.11*Math.pow(Math.abs(Math.cos(th*4)),3)*(1-v);const R=(w*1.18*(1-v)+w*.55*v)*q;return[px+Math.cos(th)*R,y+4.7+2.0*Math.pow(v,1.5)+.9*Math.pow(Math.abs(Math.cos(th*4)),6)*(1-v),pz-Math.sin(th)*R,a*w*8,v];}),null,C.dkroof,3);b.cyl(px,y+4.5,pz,w*1.02,w*1.1,.6,C.blue,6,{seg:8});}
 b.cyl(px,58,pz,.7,.1,8,C.gold);
 for(let k=0;k<3;k++)b.add(grid(90,5,(a,v)=>[(a-.5)*1300,(1-v)*(48+k*30)*(.5+.42*Math.sin(a*15+k*2)*Math.sin(a*5+k)+.16*Math.sin(a*41))-1,-262-k*110]),null,[col(0x1a5a8a),col(0x24409a),col(0x2a2c8a)][k],11);
 for(let i=0;i<4;i++){const z=-18-i*36,x=(i%2?1:-1)*4.6;b.add(grid(12,4,(a,v)=>{const u=a*2-1,w=1.25*(1-u*u*.8);return[x+(v*2-1)*w,.35+.9*Math.abs(u)**3+.6*Math.abs(v*2-1),z+u*4.2];}),null,C.wood,5);b.box(x,1.6,z,1.9,1.2,3,C.brick,3);lantern(b,x,2.9,z+2,.6);}
 // 天灯
 const pts=[[.34,0],[.42,.25],[.60,.9],[.62,1.35],[.46,1.75],[.0,1.9]].map(p=>new T.Vector2(...p));const LG=new T.LatheGeometry(pts,14);
 for(let i=0;i<230;i++){const z=-20-r()*230,x=(r()-.5)*(60+Math.abs(z)*.8),y=2+r()*46,s=1.2+r()*1.5;const sd=r()*.96+.02;if(Math.abs(x)<26&&z<-70&&z>-175)continue;b.add(LG,I4().makeScale(s,s,s).setPosition(x,y,z),C.gold,10,{w:50+sd,uc:(u,v)=>v});}
 return b;}
// ---------- 场景4 云海祈年
export function heaven(){const b=new B(41),r=b.r;const h=(x,z)=>{const d=Math.hypot(x,z+80);const s=Math.sin(x*.045+Math.sin(z*.03)*2)*Math.sin(z*.052+Math.sin(x*.02)*2);const bl=Math.abs(Math.sin(x*.11+z*.05))*Math.abs(Math.sin(z*.10-x*.04));return -14+s*6+bl*11-Math.exp(-d*d/900)*6;};
 b.add(grid(190,190,(a,v)=>{const x=(a-.5)*760,z=130-v*760;return[x,h(x,z),z];}),null,col(0xff9c92),15,{id:.6});
 const cz=-80;for(let i=0;i<3;i++){const R=30-i*5,y=-7+i*3;b.cyl(0,y,cz,R,R,3,C.white,1,{seg:64});b.cyl(0,y+1.52,cz,R+.5,R+.5,.3,C.stone,0,{seg:64});for(let k=0;k<64-i*8;k++){const a=k/(64-i*8)*6.283;b.box(Math.cos(a)*(R-.2),y+2.3,cz+Math.sin(a)*(R-.2),.3,1.4,.3,C.white,0,{ry:-a});}b.add(new T.TorusGeometry(R-.2,.13,6,80),I4().makeRotationX(Math.PI/2).setPosition(0,y+2.7,cz),C.white,0);}
 const cone=(R0,R1,y,H,c)=>{b.add(grid(72,8,(a,v)=>{const R=T.MathUtils.lerp(R0,R1,v);return[Math.cos(a*6.2832)*R,y+H*Math.pow(v,1.55),cz-Math.sin(a*6.2832)*R,a*R0*7,v];}),null,c,3);b.cyl(0,y-.35,cz,R0*.97,R0,.8,C.gold,6,{seg:72});};
 const Rb=col(0x1238c8);b.cyl(0,3.6,cz,11,11,7,C.red,7,{seg:40});for(let k=0;k<16;k++){const a=k/16*6.283;b.cyl(Math.cos(a)*12.6,3.6,cz+Math.sin(a)*12.6,.5,.45,7,C.red,0);}b.cyl(0,7.3,cz,13.2,13.6,1.4,C.blue,6,{seg:48});cone(17.4,10.5,8,3.4,Rb);b.cyl(0,12.2,cz,9.9,10.4,2.6,C.blue,6,{seg:48});cone(14.2,7.6,13.6,3.2,Rb);b.cyl(0,17.5,cz,7.1,7.8,2.4,C.blue,6,{seg:48});cone(11.2,.7,18.8,8.2,Rb);b.cyl(0,27.8,cz,.9,.5,2,C.gold);b.add(new T.SphereGeometry(1.15,14,12),at(0,29.4,cz),C.gold,0);
 for(let i=0;i<13;i++)b.box(0,-7.9+i*.62,cz+31.5-i*1.05,7,.62,1.3,C.stone);
 return b;}
// 祥云
export function cloudTex(){const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');g.lineJoin=g.lineCap='round';
 const L=[[300,330,92],[420,235,112],[560,190,128],[690,262,106],[590,330,96],[430,345,90],[770,345,74]];
 const body=new Path2D();body.moveTo(30,392);body.quadraticCurveTo(200,335,300,392);body.lineTo(770,396);body.quadraticCurveTo(880,350,1000,396);body.quadraticCurveTo(820,424,700,418);body.lineTo(300,418);body.quadraticCurveTo(180,428,30,392);
 g.strokeStyle='#000';g.lineWidth=15;for(const[x,y,r]of L){g.beginPath();g.arc(x,y,r,0,7);g.stroke();}g.stroke(body);g.fillStyle='#fff';g.fill(body);
 for(const[x,y,r]of L){g.fillStyle='#fff';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.lineWidth=7;g.beginPath();g.arc(x,y,r-2,Math.PI*.86,Math.PI*2.12);g.stroke();g.beginPath();for(let k=0;k<=60;k++){const a=-2.6+k/60*9.6,q=r*(.80-.70*k/60);const X=x+Math.cos(a)*q,Y=y+Math.sin(a)*q;k?g.lineTo(X,Y):g.moveTo(X,Y);}g.lineWidth=5.5;g.stroke();}
 g.lineWidth=6;g.stroke(body);const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;return t;}
export function clouds(seed,n,R,y0,y1,s0,zc=0){const b=new B(seed),r=b.r;for(let i=0;i<n;i++){const a=(i+.5*r())/n*3.6-1.8,y=y0+(y1-y0)*r(),s=s0*(.6+.8*r());const m=I4().makeRotationY(-a).setPosition(Math.sin(a)*R,y,zc-Math.cos(a)*R);b.add(new T.PlaneGeometry(2*s,s),m,C.white,9);}return b;}
// 朱雀小鸟
export function bird(mat){const G=new T.Group(),mk=(f)=>{const b=new B(3);f(b);const m=b.mesh(mat);return m;};const R1=col(0xf0220e),R2=col(0xff5a14),Y=col(0xffc02a),K=col(0x2a0a18),W_=col(0xfff0d0);
 const sp=(b,x,y,z,a,c,d,cl,rx=0)=>b.add(new T.SphereGeometry(1,20,14),I4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,0,0)),V(a,c,d)),cl,0);
 G.add(mk(b=>{sp(b,0,0,0,.155,.165,.27,R1,.12);sp(b,0,-.05,-.04,.135,.13,.21,Y,.12);sp(b,0,.13,-.21,.125,.12,.125,R1);sp(b,0,.075,-.235,.085,.07,.09,Y);
  b.add(new T.ConeGeometry(.036,.13,8),I4().makeRotationX(-Math.PI/2).setPosition(0,.12,-.38),K,0);for(const s of[1,-1]){sp(b,s*.095,.155,-.275,.024,.026,.024,W_);sp(b,s*.106,.156,-.287,.015,.017,.015,K);}
  sp(b,0,.255,-.17,.022,.085,.03,Y,.5);sp(b,0,.24,-.12,.02,.07,.028,R2,.9);
  for(let i=-2;i<=2;i++)b.add(grid(2,8,(a,v)=>[(a-.5)*(.07+.05*Math.sin(v*3.1))+i*(.022+.10*v),.04-.05*v*v+.02*Math.abs(i),.2+v*(.62-.07*Math.abs(i))]),null,i%2?R2:(i?R1:Y),0);}));
 const wing=s=>mk(b=>{const n=8;for(let i=0;i<n;i++){const k=i/(n-1);b.add(grid(1,5,(a,v)=>{const x=(.10+k*.40+(a-.5)*.115),z=-.12+v*(.33+.13*Math.sin(k*2.4))+k*.10*v-(k*.05);return[s*(x+v*.07*k),.03+.03*Math.sin(k*3)-.02*v,z];}),null,k>.72?K:(i%2?R2:R1),0);}
   b.add(grid(6,3,(a,v)=>[s*(.08+a*.40),.055+.03*Math.sin(a*3),-.13+v*.15]),null,Y,0);});
 const F=mk(b=>{for(const s of[1,-1]){for(let i=0;i<5;i++)b.add(grid(4,8,(a,v)=>{const w=(.085-.010*i)*Math.sin(Math.PI*Math.min(1,.12+v*.95))+.012;return[s*(.150+.012*i-.05*v*v),.085-.030*i-.10*v+(a-.5)*w*1.5,-.13+.03*i+v*(.52-.05*i)];}),null,[K,R2,Y,R2,R1][i],0);}
  for(const s of[1,-1]){b.cyl(s*.05,-.19,.0,.012,.012,.12,K,0,{seg:5});}});G.add(F);const L=wing(-1),R=wing(1);L.position.set(-.07,.07,-.02);R.position.set(.07,.07,-.02);G.add(L,R);G.userData={L,R,F};return G;}
