// 逐笔厚涂渲染: 每个像素取其所在笔触(色阶/鬃毛/先后), 黑白为浓墨笔触, 颜色按笔触逐笔长出
export const N=`
float h1(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 h23(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
export const WAVE=`uniform float uAmp;uniform vec4 uSpl;vec3 wv(vec2 p){float y=0.;vec2 g=vec2(0.);vec4 D[5]=vec4[5](vec4(.20,.98,.300,.42),vec4(-.55,.83,.47,.26),vec4(.75,.66,.66,.16),vec4(-.10,.99,1.05,.085),vec4(.96,-.28,1.5,.045));for(int i=0;i<5;i++){float k=D[i].z,a=D[i].w*uAmp,f=dot(p,D[i].xy)*k+uT*sqrt(9.8*k)*.62;float s=sin(f);y+=a*(s+.28*sin(2.*f+1.));g+=D[i].xy*k*a*(cos(f)+.56*cos(2.*f+1.));}if(uSpl.w!=0.){vec2 d=p-uSpl.xy;float r=length(d)+1e-3,q=(r-uSpl.z)/2.2,e=exp(-q*q)*uSpl.w;y+=e-uSpl.w*.7*exp(-r*r/(uSpl.z*uSpl.z*.5+1.));g+=d/r*(-2.*q/2.2)*e;}return vec3(y,g);}`;
export const GV=`
in vec3 color;in vec4 aM;uniform float uT;${WAVE}out vec3 vN,vC,vW;flat out vec2 vI;out vec2 vU;
void main(){vec4 w=modelMatrix*vec4(position,1.);float m=aM.x;vN=normalize(mat3(modelMatrix)*normal);
 if(m>3.5&&m<4.5){float a=sin(uT*1.4+w.x*.25+w.z*.2)*.12+sin(uT*2.7+w.x*.8+w.y)*.05;w.x+=a;w.y+=a*.5;}
 if(m>7.5&&m<8.5){vec3 q=wv(w.xz);w.y+=q.x;vN=normalize(vec3(-q.y,1.,-q.z));}
 if(m>8.5&&m<9.5){vec3 q=wv(vec2(aM.z,aM.w));w.y+=q.x*.8;}
 if(m>9.5&&m<10.5&&aM.w>50.){float s=aM.w-50.;w.y+=mod(uT*(1.3+fract(s*7.3))+s*40.,46.);w.x+=sin(uT*.5+s*9.);}
 vW=w.xyz;vC=color;vI=aM.xy;vU=aM.zw;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const GF=`
layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;layout(location=2)out vec4 o2;layout(location=3)out vec4 o3;
in vec3 vN,vC,vW;flat in vec2 vI;in vec2 vU;uniform float uFlag,uT;uniform sampler2D uTex;uniform vec3 cam_;${N}
float ln(float x,float w){float f=fwidth(x);float d=abs(fract(x-.5)-.5);return (1.-smoothstep(w,w+f*1.5,d))*(1.-smoothstep(.12,.40,f));}
void main(){int m=int(vI.x+.5);vec3 c=vC,p=vW,N=normalize(vN);bool leaf=m==4;if(!gl_FrontFacing&&!leaf)N=-N;float L=0.,T=0.;vec3 a=abs(N);
 vec2 q=a.y>.62?vec2(p.x+p.z*.35,p.z-p.x*.35):(a.x>a.z?vec2(p.z,p.y):vec2(p.x,p.y));
 if(m==1){L=max(ln(q.y/.55,.045),ln(q.x/1.3+.5*mod(floor(q.y/.55),2.),.03))*.7;q=q.yx;}
 else if(m==3){float s=vU.x/.55;L=ln(s,.12)*.8;q=vec2(vU.x,vU.y*5.);T=(.5-abs(fract(s)-.5))*.5-.1;}
 else if(m==4){vec2 u=vU*2.-1.;float r=length(u*vec2(1.18-.22*u.y,1.));if(r>1.)discard;q=vU;L=smoothstep(.80,.97,r)*(1.-smoothstep(.10,.5,fwidth(r)));T=(h1(vI.y*917.3)-.5)*.62+u.y*.10;}
 else if(m==5){q=vU*vec2(2.2,1.);}
 else if(m==6){float s=floor(q.x/.7),r=floor(q.y/.45);c=mod(s+r,2.)<1.?vec3(.07,.26,.72):vec3(.05,.55,.42);L=max(ln(q.x/.7,.07),ln(q.y/.45,.08));}
 else if(m==7){vec2 g=q/.42;L=max(max(ln(g.x,.10),ln(g.y,.10))*.8,ln(q.x/2.1,.05));}
 else if(m==8){vec2 k=vec2(p.z,p.x);k.x+=sin(p.x*.16+uT*.25)*1.5+sin(p.x*.055-p.z*.05)*3.2+n2(p.xz*.12+uT*.12)*2.4;q=k+vec2(uT*.7,uT*.35);}
 else if(m==10){float r=vU.x*10.;if(vU.y>40.){T=.35-vU.x*.5;L=ln(atan(N.x,N.z)*1.27,.03)*.5;}else{L=ln(r,.06)*.8;T=(.5-abs(fract(r)-.5))*.5;}q=vec2(atan(N.x,N.z)*1.5,p.y);}
 else if(m==11||m==12){q=vU;float f=vU.x;L=0.;}
 else if(m==13){q=vec2(p.y+n2(p.xz*.12)*3.,p.x*.8+p.z*.6);}
 else if(m==16){vec4 t=texture(uTex,vU);c=t.rgb;q*=1.6;}
 else if(m==17){vec2 k=vec2(vU.x*2.,vU.y*2.);k.x+=.5*mod(floor(k.y),2.);float d=length((fract(k)-vec2(.5,0.))*vec2(1.,.92));L=smoothstep(.40,.47,d)*(1.-smoothstep(.55,.66,d))*.8*(1.-smoothstep(.2,.7,fwidth(k.x)));q=vU;}
 else if(m>=30){q=vU;}
 vec2 fw=vec2(length(dFdx(q)),length(dFdy(q)));float px=m==3?max(fwidth(vU.x),.002):clamp(sqrt(max(fw.x*fw.y,1e-8)),.0008,4.);
 o0=vec4(c,L);o1=vec4(N,vI.y);o2=vec4(p,float(m)+uFlag*64.);o3=vec4(q,px,T);}`;
export const SV=`in vec4 aM;out float vD;out vec2 vU;flat out float vM;void main(){vec4 w=modelMatrix*vec4(position,1.);vM=aM.x;vU=aM.zw;if(aM.x>7.5&&aM.x<8.5||aM.x>9.5&&aM.x<10.5&&aM.w>50.)w.y-=1e4;gl_Position=projectionMatrix*viewMatrix*w;vD=gl_Position.z;}`;
export const SF=`in float vD;in vec2 vU;flat in float vM;out vec4 o;void main(){if(vM>3.5&&vM<4.5&&length(vU*2.-1.)>.95)discard;o=vec4(vD,0,0,1);}`;
export const FS=`out vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export const COMP=`
layout(location=0)out vec4 o;layout(location=1)out vec4 oV;in vec2 v;uniform sampler2D g0,g1,g2,g3,sh;uniform mat4 iVP,uPrev,uSM;uniform vec3 cam,sunD,sunV;uniform vec2 res;uniform float uT,night,sunR,uInk;
uniform vec4 bP[40];uniform vec2 bT[40];uniform int nB;uniform vec4 lP[28];uniform int nL;uniform float skyT;uniform vec4 fogC;uniform vec4 VX[6];
${N}
vec3 ramp(vec3 m,float t,float hj){ // 暗部走群青紫, 亮部走暖黄
 vec3 dk=mix(m*m*.55,vec3(.10,.05,.34),.55),md=m,hi=mix(min(vec3(1.),m*1.28+.06),vec3(1.,.93,.58),.38),hh=mix(hi,vec3(1.,.985,.86),.62);
 vec3 c=t<.34?mix(dk*.72,dk+m*.18,t/.34):t<.62?mix(dk+m*.18,md,(t-.34)/.28):t<.88?mix(md,hi,(t-.62)/.26):mix(hi,hh,min(1.,(t-.88)/.2));
 return clamp(c+(hj-.5)*vec3(.16,.09,-.17),0.,1.);}
vec3 rampL(vec3 m,float t,float hj){vec3 dk=mix(m*vec3(.80,.36,.42),vec3(.42,.05,.34),.22),md=min(vec3(1.),m*1.06+.02),hi=mix(md,vec3(1.,.95,.72),.38),hh=mix(md,vec3(1.,.98,.90),.72);vec3 c=t<.30?mix(dk*.70,dk,t/.30):t<.55?mix(dk,md,(t-.30)/.25):t<.82?mix(md,hi,(t-.55)/.27):mix(hi,hh,min(1.,(t-.82)/.2));return clamp(c+(hj-.5)*vec3(.10,.10,-.10),0.,1.);}
// 单层笔触. q:(横,纵) S:笔宽 per:纵向周期(0=无). 返回 x遮罩 y随机 z鬃毛 w随机2
vec4 dab(vec2 q,float S,float asp,float sd,float dens,float per){vec2 g=vec2(q.x/S,q.y/(S*asp));vec2 I=floor(g-.5);vec4 r=vec4(0.);float bz=-1.;
 for(int y=0;y<=1;y++)for(int x=0;x<=1;x++){vec2 c=I+vec2(x,y);vec2 cc=per>0.?vec2(c.x,mod(c.y,per)):c;vec3 h=h23(cc+sd);if(h.z>dens)continue;vec2 d=g-c-vec2(.5)-(h.xy-.5)*vec2(.62,.50);float an=(h.x-.5)*.75;d.x+=d.y*an*asp*.22+sin(d.y*2.6+h.y*6.)*.07;
  float hw=.48+.20*h.y,hl=.55+.19*h.x;float bx=d.x/hw;float br=n2(vec2(bx*5.+h.x*40.,d.y*2.4+h.y*30.));float ly=abs(d.y)/hl+(br-.5)*.42;float ex=pow(abs(bx)+max(0.,(br-.5)*.16),2.4)+pow(max(0.,ly),2.6);float m=1.-smoothstep(.72,1.,ex);float z=fract(h.z*7.31+h.x*3.17);if(m>.02&&z>bz){float k=m;bz=z;r=vec4(max(r.x*(1.-k),0.)+k,mix(r.y,fract(h.x*5.7+h.y*9.1),k),mix(r.z,br+bx*.10,k),mix(r.w,h.y,k));}}
 return r;}
vec3 day(float y){vec3 c=mix(vec3(1.,.96,.64),vec3(1.,.83,.32),smoothstep(.02,.20,y));c=mix(c,vec3(1.,.62,.24),smoothstep(.18,.42,y));c=mix(c,vec3(.98,.42,.28),smoothstep(.40,.72,y));c=mix(c,vec3(.93,.38,.48),smoothstep(.70,1.0,y));return mix(c,vec3(.66,.36,.68),smoothstep(1.,1.5,y));}
vec3 ngt(float y){y=clamp(y,0.,1.);vec3 c=mix(vec3(.02,.05,.25),vec3(.04,.14,.52),smoothstep(0.,.35,y));c=mix(c,vec3(.10,.34,.82),smoothstep(.32,.62,y));c=mix(c,vec3(.34,.66,.92),smoothstep(.60,.82,y));return mix(c,vec3(.86,.92,.72),smoothstep(.84,1.,y));}
vec3 sky(vec3 d,out float ink){vec3 S=sunV;float a=acos(clamp(dot(d,S),-1.,1.));vec3 X=normalize(cross(S,vec3(0,1,.01))),Y=cross(X,S);float th=atan(dot(d,Y),dot(d,X));vec2 pl=d.xy/(.5+abs(d.z)*.5);ink=0.;vec3 c;
 if(night<.5){float p=log(a+.05);c=day(a);
  for(int l=0;l<3;l++){float K=l==0?30.:l==1?44.:62.;float per=floor(6.2832*K/4.2);vec2 q=vec2(p*K+float(l)*3.3,(th/6.2832+.16*p+float(l)*.13)*per*4.2);vec4 k=dab(q,1.,4.2,float(l)*13.+2.,l==2?.62:1.,per);float n=(k.y-.5)*(.40-.05*float(l))+(n2(pl*3.)-.5)*.22;vec3 cc=day(max(0.,a+n))*(.90+.22*k.z);if(l==2)cc=mix(cc,vec3(1.,.95,.70),.35*step(.5,k.w));c=mix(c,cc,k.x);ink=mix(ink,smoothstep(.52,.80,k.y)*(.30+.7*k.z),k.x*.8);}
  if(sunR>0.){float w=(n2(vec2(th*4.,a*60.))-.5)*.014;float e=1.-smoothstep(sunR-.004,sunR+.004,a+w);vec4 k=dab(vec2(a*170.,(th/6.2832+a*1.4)*24.*4.),1.,4.,5.,1.,24.);vec3 s=mix(vec3(1.,.56,.12),vec3(1.,.82,.28),k.y)*(.94+.14*k.z);c=mix(c,s,e);float rg=smoothstep(.016,.004,abs(a+w-sunR))*.8;c=mix(c,vec3(.98,.50,.10),rg);}
 }else{float f=n2(pl*vec2(1.6,3.2)+3.);c=ngt(.30);
  for(int l=0;l<3;l++){float K=l==0?17.:l==1?26.:38.;vec2 q=vec2(pl.y*K+sin(pl.x*3.2+pl.y*2.+float(l))*2.6+n2(pl*2.3)*5.,pl.x*K);vec4 k=dab(q,1.,4.4,float(l)*13.+2.,l==2?.55:1.,0.);float t=.30+(k.y-.5)*.62+(f-.5)*.35-max(0.,d.y-.5)*.25;c=mix(c,ngt(t)*(.86+.28*k.z),k.x);}
  for(int i=0;i<6;i++){vec3 s=normalize(VX[i].xyz);float R=VX[i].w,b=acos(clamp(dot(d,s),-1.,1.));if(b>R)continue;vec3 A=normalize(cross(s,vec3(0,1,.01))),B=cross(A,s);float t=atan(dot(d,B),dot(d,A)),p=log(b+.018);float w=1.-smoothstep(R*.62,R,b);
   for(int l=0;l<2;l++){float K=l==0?9.:14.;float per=floor(6.2832*K/3.6);vec2 q=vec2(p*K-uT*.35,(t/6.2832+.22*p+uT*.012)*per*3.6);vec4 k=dab(q,1.,3.6,float(l*7+i)*11.,l==0?1.:.7,per);float g=1.-smoothstep(0.,R*.95,b);float tn=.22+g*.62+(k.y-.5)*.50;vec3 cc=ngt(tn);cc=mix(cc,vec3(1.,.86,.36),smoothstep(.62,.92,g+(k.y-.5)*.4));cc=mix(cc,vec3(1.,.97,.76),smoothstep(.86,1.,g+.05));c=mix(c,cc*(.88+.26*k.z),k.x*w);}}
 }return c;}
void main(){vec2 px=1./res;vec4 P=texture(g2,v),A=texture(g0,v),G=texture(g1,v),Q=texture(g3,v);vec4 wf=iVP*vec4(v*2.-1.,1.,1.);vec3 rd=normalize(wf.xyz/wf.w-cam);
 bool sk=P.w<-.5,force=P.w>63.5;float m=sk?-1.:mod(P.w,64.);vec3 X=P.xyz;float D=length(X-cam);bool lf=m>3.5&&m<4.5,wat=m>7.5&&m<8.5,lan=m>9.5&&m<10.5,win=m>6.5&&m<7.5,cld=m>12.5&&m<13.5,hill=m>10.5&&m<12.5;
 // 勾边: 粗细随手感变化
 float hv=res.y/1080.;float wn=sk?n2(v*res/hv*.02):n3(X*vec3(.55));float R=hv*(hill||cld?2.0:lf?1.0:1.35)*(.55+.95*wn);float e=0.,ed=0.,dc=sk?1e4:D;vec2 of[8]=vec2[8](vec2(1,0),vec2(0,1),vec2(-1,0),vec2(0,-1),vec2(.7,.7),vec2(-.7,.7),vec2(-.7,-.7),vec2(.7,-.7));float gz=sk?1.:max(.10,abs(dot(G.xyz,rd)));float dg=0.;
 for(int i=0;i<8;i++){vec2 u=v+of[i]*R*px;vec4 q=texture(g2,u);float dq=q.w<-.5?1e4:length(q.xyz-cam);float th=.020+.014/gz;float k=smoothstep(th,th*2.4,(dq-dc)/min(dc,dq));e=max(e,k);if(!sk&&q.w>-.5&&!wat){vec4 n=texture(g1,u);if(abs(n.w-G.w)>.0003)ed=max(ed,lf?.75:.85);else if(!lf)ed=max(ed,smoothstep(.45,.95,1.-dot(n.xyz,G.xyz))*.6);}}
 float far=clamp(130./D,.10,1.);float line=max(e*(lf?clamp(60./D,.15,1.):1.),max(ed*(lf?clamp(26./D,0.,.8):far),A.a*far));
 // 光
 float nl=dot(G.xyz,sunD),s=1.,ao=1.;if(!sk){vec4 q=uSM*vec4(X+G.xyz*(.25+D*.003),1.);vec3 z=q.xyz*.5+.5;if(all(greaterThan(z.xy,vec2(.002)))&&all(lessThan(z.xy,vec2(.998)))){s=0.;for(int i=0;i<4;i++)s+=step(q.z-.003,texture(sh,z.xy+of[i+4]*.0009).r)*.25;}
  if(!lf&&!wat){float r=clamp(2.6/D*.9,.004,.08),oc=0.;for(int i=0;i<4;i++){vec4 g=texture(g2,v+of[i]*r*vec2(res.y/res.x,1.));if(g.w>-.5){vec3 d=g.xyz-X;float l=length(d);oc+=max(0.,dot(d/max(l,1e-3),G.xyz)-.15)*(1.-smoothstep(1.5,5.,l));}}ao=clamp(1.-oc*.45,.3,1.);}}
 float T=.31+.52*smoothstep(-.35,.95,nl)*mix(.42,1.,s)*ao+(1.-ao)*-.1+Q.w;
 if(lf)T=.44+.42*smoothstep(-.8,.9,nl)*mix(.70,1.,s)+Q.w*.90;
 if(hill){T+=(n2(Q.xy*vec2(.9,.12))-.5)*.34;}
 // 到达
 float arr=1e6;if(!sk){for(int i=0;i<nB;i++){float r=length((X-bP[i].xyz)*vec3(1.,.75,1.));float z=(n3(X*.11)-.5)*.9;if(r<bT[i].y*(1.+z*.4))arr=min(arr,bT[i].x+r*(1.+z*.45)/bP[i].w);}}else{float a=acos(clamp(dot(rd,sunV),-1.,1.));arr=skyT+a*.85+(n2(rd.xy*7.)-.5)*.5;}
 vec3 bw,c;float age,ky=.5;
 if(sk){float ik;c=uT-arr>-.3?sky(rd,ik):vec3(.8);if(uT-arr>1.){bw=vec3(.8);age=5.;}else{vec2 pl=rd.xy/(.5+abs(rd.z)*.5);vec2 q=mat2(.93,.36,-.36,.93)*pl;vec4 k=dab(vec2(q.y*15.+sin(q.x*3.)*1.2,q.x*15.),1.,5.,3.,1.,0.),k2=dab(vec2(q.y*26.+sin(q.x*4.)*1.,q.x*26.),1.,5.,9.,.7,0.);float g=.80-.20*smoothstep(.0,.55,rd.y);g-=smoothstep(.45,.95,k.y)*k.x*.30*(.4+.8*k.z)*smoothstep(-.02,.18,rd.y);g-=smoothstep(.6,1.,k2.y)*k2.x*.26*k2.z*smoothstep(-.02,.18,rd.y);g+=smoothstep(.25,.0,k2.y)*k2.x*.10;bw=vec3(g);age=uT-arr-(k.y-.5)*.35;}}
 else{
  vec3 base=A.rgb;vec2 q=Q.xy;c=vec3(0.);float ink=0.;age=uT-arr;float asp=wat?5.2:hill?4.4:cld?3.4:3.2;
  if(lf){float t=T;c=rampL(base,t,h1(G.w*331.));float br=n2(q*vec2(7.,2.)+G.w*50.);c*=.93+.14*br;ink=smoothstep(.60,.46,t)*(.72+.28*br);age-=h1(G.w*77.)*.45;}
  else if(m>29.5&&m<30.5){ // 颜料滴
   vec3 V_=-rd;float f=pow(1.-max(0.,dot(G.xyz,V_)),2.2);vec3 r=reflect(rd,G.xyz);float sw=n2(vec2(G.x*1.6+sin(G.y*2.4+1.)*1.3,G.y*2.6+G.x*1.2)+7.);c=mix(vec3(.93,.16,.10),vec3(1.,.50,.16),smoothstep(-.7,.5,-G.y+G.x*.4)*.75);c=mix(c,vec3(.60,.03,.10),smoothstep(.35,.95,sw)*.60);c=mix(c,vec3(.36,.0,.10),f*.9);c+=vec3(1.,.55,.30)*smoothstep(.2,1.,dot(G.xyz,normalize(vec3(.45,-.75,.35))))*.38;
   vec3 gc=normalize(G.xyz);vec2 w=vec2(dot(gc,normalize(cross(vec3(0,1,0),-rd)))+.36,G.y-.30);float win_=smoothstep(.125,.105,abs(w.x))*smoothstep(.155,.135,abs(w.y))*smoothstep(.008,.018,abs(w.x))*smoothstep(.008,.018,abs(w.y));c=mix(c,vec3(1.,.97,.92),win_*.95);age=10.;}
  else if(m>30.5){ // 颜料流: 大理石纹 + 湿光
   float st=n2(vec2(q.x*2.6,q.y*.35+n2(q*vec2(.7,.5))*1.4)),s2=n2(vec2(q.x*7.5+9.,q.y*.5));vec3 a=base;if(m<31.5){a=mix(vec3(.84,.06,.09),vec3(.98,.24,.08),smoothstep(.34,.44,st));a=mix(a,vec3(1.,.55,.10),smoothstep(.56,.61,st));a=mix(a,vec3(1.,.84,.34),smoothstep(.71,.74,st));a=mix(a,vec3(.42,.02,.16),smoothstep(.22,.16,st));a=mix(a,vec3(1.,.95,.78),smoothstep(.80,.84,s2)*.8);}
   else a=mix(a,min(vec3(1.),a*1.25+vec3(.10,.08,.02)),n2(vec2(q.x*7.,q.y*.5+G.w*40.)));
   c=m<31.5?ramp(a,clamp(T*.70+.30,.46,1.),.5):rampL(a,clamp(.16+.34*max(0.,dot(G.xyz,-rd))+.16*smoothstep(-.4,.9,nl),.16,.64),.5);float sp=pow(max(0.,dot(reflect(rd,G.xyz),normalize(sunD+vec3(0.,.35,0.)))),26.);c+=vec3(1.,.95,.82)*smoothstep(.25,.6,sp)*.72;age=10.;}
  else{
   float l0=log2(max(Q.z,.0008)*hv*(wat?21.:hill?20.:17.));float tl=T;
   for(int l=0;l<3;l++){float ll=l0+float(l)*.333-(l==2?.55:0.);float S=exp2(floor(ll)),f=fract(ll);float al=l==0?1.:smoothstep(0.,.16,f)*(1.-smoothstep(.84,1.,f));vec4 k=dab(q+float(l)*vec2(3.7,9.1),S,asp,float(l)*19.+floor(ll)*7.,l==2?.55:1.,0.);float mk=k.x*al;ky=mix(ky,k.y,mk);
    float t=tl+(k.y-.5)*(cld?.46:l==2?.95:.66);if(l==2)t+=.10;vec3 cc;if(cld){float y=clamp(t*1.25-.12,0.,1.);cc=mix(vec3(.60,.46,.88),vec3(.90,.66,.90),smoothstep(.05,.36,y));cc=mix(cc,vec3(1.,.82,.82),smoothstep(.34,.58,y));cc=mix(cc,vec3(1.,.96,.88),smoothstep(.56,.86,y));cc=mix(cc,base,.12);if(k.w>.86)cc=mix(cc,vec3(1.,.80,.50),.55);}else cc=ramp(base,t,k.w);
    if(wat){float w=clamp(.45+(k.y-.5)*1.10+(nl-.6)*.55,0.,1.);cc=mix(vec3(.05,.08,.38),vec3(.06,.24,.70),smoothstep(.10,.40,w));cc=mix(cc,vec3(.10,.50,.78),smoothstep(.38,.62,w));cc=mix(cc,vec3(.36,.80,.84),smoothstep(.64,.86,w));cc=mix(cc,vec3(.90,.97,.90),smoothstep(.90,1.,w));vec3 rr=reflect(rd,normalize(G.xyz*vec3(1.6,1.,1.6)));float su=max(0.,dot(normalize(rr*vec3(1.,.55,1.)),normalize(sunV*vec3(1.,.55,1.))));if(uT-arr>.0&&uT>skyT+.4){float gl=smoothstep(.86,.91,su+(k.y-.5)*.34+(l==0?-.10:0.));cc=mix(cc,night<.5?mix(vec3(1.,.66,.22),vec3(1.,.90,.50),k.w):vec3(1.,.80,.36),gl*(night<.5?1.:.0));}}
    if(hill&&k.w>.90)cc=mix(cc,ramp(vec3(.98,.78,.22),t+.2,.5),.75);
    cc*=.88+.24*k.z;float rim=smoothstep(.15,.5,k.x)*(1.-smoothstep(.5,.95,k.x));cc+=rim*.05;c=mix(c,cc,l==0?1.:mk);
    float it=t+(wat?.13:0.)+(cld?.16:0.);float ki=smoothstep(.47,.24,it)*smoothstep(.12,.42,k.z+.28);ink=l==0?ki*k.x*.9:mix(ink,ki,mk*.85);if(l<2)age-=(k.y*.34)*(l==0?.55:.45);}
   if(wat)ink*=.80;}
  if(win){float on=step(.12,h1(floor(G.w*7919.)*.13+.7));vec3 g=mix(vec3(1.,.55,.12),vec3(1.,.88,.40),n2(X.xy*2.+X.z));c=mix(c,g,on*(night>.5?.95:.65)*(1.-A.a*.7));}
  if(lan){vec3 g=ramp(base,clamp(T+.10,.40,.86),.5);vec3 gl=mix(base*1.05,vec3(1.,.74,.28),.30+Q.w*.5);c=mix(g,gl,night>.5?.85:.38)*(.94+.14*n2(Q.xy*vec2(9.,3.)));}
  if(night>.5&&!lan&&!win){vec3 k=c*vec3(.30,.40,.90)+vec3(.0,.012,.08);float w=0.;for(int i=0;i<nL;i++){vec3 d=(X-lP[i].xyz)*vec3(1.,.8,1.);w+=lP[i].w*exp(-dot(d,d)/75.);}w=min(w,1.3);c=force?mix(k,c,.80):wat?mix(k,mix(vec3(1.,.50,.14),vec3(1.,.82,.36),ky),smoothstep(.60,.72,ky)*min(w*1.2,1.)*.92):k+A.rgb*c*vec3(1.15,.70,.30)*w;}
  float fg=1.-exp(-pow(D/fogC.w,1.8));c=mix(c,fogC.rgb,fg*.80);
  bw=vec3(.955,.945,.915)*(1.-ink*vec3(.875,.875,.86));bw=mix(bw,vec3(.93,.92,.89),fg*.75);}
 // 描线
 vec3 lc=sk?c*.45:(hill||cld)&&night<.5?mix(vec3(1.,.80,.26),vec3(.98,.62,.14),wn):hill||cld?vec3(.50,.66,.96):lf?A.rgb*vec3(.62,.26,.34)+vec3(.04,.0,.05):A.rgb*.22+vec3(.05,.02,.06);if(m>29.5)lc=c*.45;if(m>31.5&&force)lc=c*vec3(.72,.50,.50);float la=line*(sk?0.:(hill||cld)?.92:lf?.62:.80)*(1.-smoothstep(260.,520.,D)*.7);c=mix(c,lc,la);bw=mix(bw,vec3(.10,.095,.09),sk?0.:line*(lf?.55:.90)*(.45+.65*wn));
 bw*=.975+.05*n2(v*res/hv*.35);
 float col=force?1.:smoothstep(0.,.10,age);vec3 und=mix(vec3(1.,.90,.58),c,.30);c=mix(und,c,force?1.:smoothstep(.10,.42,age));
 o=vec4(mix(bw,c,col*uInk),1.);
 vec4 pc=uPrev*vec4(sk?cam+rd*3000.:X,1.);vec2 mv=pc.w>0.1?(pc.xy/pc.w*.5+.5)-v:vec2(0.);if(force)mv*=0.;float ml=length(mv);if(ml>.09)mv*=.09/ml;oV=vec4(mv,sk?1e3:D,force?1.:0.);}`;
// 子帧内沿速度再取样: 5 子帧 x 8 = 40 次等效曝光; 另含景深
export const BLUR=`out vec4 o;in vec2 v;uniform sampler2D t0,t1;uniform vec2 res;uniform float uFoc,uDof,uJ;${N}
void main(){vec4 V=texture(t1,v);if(uDof>.001){vec3 s=vec3(0.);float w=0.;float cz=V.w>.5?0.:clamp(abs(1.-uFoc/max(V.z,.1)),0.,1.)*uDof;for(int i=0;i<30;i++){float r=sqrt((float(i)+.5)/30.),a=float(i)*2.39996+uJ*6.28;vec2 u=v+vec2(cos(a),sin(a))*r*cz*vec2(res.y/res.x,1.);vec4 q=texture(t1,u);if(q.w>.5&&V.w<.5)continue;s+=texture(t0,u).rgb;w+=1.;}o=vec4(w>0.?s/w:texture(t0,v).rgb,1.);return;}
 if(V.w>.5){o=texture(t0,v);return;}vec3 s=vec3(0);float w=0.;for(int i=0;i<8;i++){float k=(float(i)+.5)/8.;vec2 u=v+V.xy*k;vec4 q=texture(t1,u);float g=q.w>.5?.02:1.;s+=texture(t0,u).rgb*g;w+=g;}o=vec4(s/w,1.);}`;
// 颜料点 / 烟花
export const PV=`
in vec3 aO,aD;in vec4 aP,aC;uniform float asp,uT0,uT1;uniform mat4 VP0,VP1;out vec2 vU;out vec4 vC;out float vS,vZ;
vec3 pos(float k){float e=1.-exp(-k*2.7);return aO+aD*e+vec3(0.,-aP.w*k*k,0.);}
void main(){float k=uT1-aP.x;vU=uv*2.-1.;vS=1.;vZ=0.;vC=vec4(0.);if(k<0.||k>aP.y){gl_Position=vec4(9.,9.,9.,1.);return;}vec3 a=pos(k),b=pos(max(0.,k-(aC.w+uT1-uT0)*(.22+.78*smoothstep(.06,.42,k))));vec4 A=VP1*vec4(a,1.),B=(VP1*.2+VP0*.8)*vec4(b,1.);if(A.w<.7||B.w<.7){gl_Position=vec4(9.,9.,9.,1.);return;}
 vec2 sa=A.xy/A.w*vec2(asp,1.),sb=B.xy/B.w*vec2(asp,1.),d=sa-sb;float L=length(d);d=L>1e-5?d/L:vec2(.8,.6);L=min(L,.16);sb=sa-d*L;vec2 n=vec2(-d.y,d.x);float f=1.-smoothstep(.55,1.,k/aP.y);float w=min(aP.z*1.6/A.w,.045)*(.3+.7*f)*(.35+.65*smoothstep(.0,.26,k)),l=min(L*.5+w*1.35,.6);vec2 p=(sa+sb)*.5+d*vU.x*l+n*vU.y*w;gl_Position=vec4(p/vec2(asp,1.),0.,1.);vZ=A.w;vS=l/w;vC=vec4(aC.rgb,f);}`;
export const PF=`
in vec2 vU;in vec4 vC;in float vS,vZ;out vec4 o;uniform sampler2D g2;uniform vec3 cam;uniform vec2 res;uniform float uGlow;
void main(){vec4 P=texture(g2,gl_FragCoord.xy/res);if(P.w>-.5&&length(P.xyz-cam)<vZ-.4)discard;float lg=smoothstep(1.8,3.4,vS),tp=mix(1.,mix(.46,1.,smoothstep(-1.,.60,vU.x)),lg);float x=mix(vU.x,max(0.,abs(vU.x)*vS-(vS-1.)),lg);float r=length(vec2(x,vU.y/tp));float a=(1.-smoothstep(.72,1.,r))*mix(1.,mix(.10,1.,smoothstep(-1.,.45,vU.x))*clamp(5.5/vS,.45,1.),lg);if(a<.02)discard;vec3 c=vC.rgb*(vU.y>0.?1.10:.80);c=mix(c,vec3(1.,.97,.85),smoothstep(.42,.25,length(vec2(vU.x*vS-(vS-1.)*.6,vU.y-.35)))*.75*clamp(4./vS,0.,1.));c=mix(c,min(vec3(1.),vC.rgb*1.3+.15),uGlow*.6);o=vec4(c,a*smoothstep(0.,.25,vC.a));}`;
// 漫天色点: 环绕镜头循环
export const CV=`
in vec4 aS;uniform float asp,uDen,uT0,uT1;uniform mat4 VP0,VP1;uniform vec3 cam0;out vec2 vU;out vec3 vC;out float vZ,vS;uniform vec3 pal[10];
vec3 at(float t,vec3 c){vec3 B=vec3(64.,34.,64.);vec3 p=aS.xyz+vec3(.020*t+.02*sin(t*.9+aS.y*40.),-.035*t*(.6+.8*aS.w),.012*sin(t*1.1+aS.z*50.));return (fract(p-c/B)-.5)*B+c;}
void main(){vU=uv*2.-1.;vC=vec3(0.);vZ=0.;vS=0.;float tm=(uT0+uT1)*.5;vec3 p1=at(uT1,cam0),p0=at(uT0,cam0);vec4 A=VP1*vec4(p1,1.),B=VP0*vec4(p0,1.);if(A.w<1.2||B.w<1.2||distance(p0,p1)>4.||fract(aS.w*7.7)>uDen){gl_Position=vec4(9.,9.,9.,1.);return;}
 vec2 sa=A.xy/A.w*vec2(asp,1.),sb=B.xy/B.w*vec2(asp,1.),d=sa-sb;float L=length(d),W=(A.w+B.w)*.5,an=aS.w*40.+tm*(1.5+2.*aS.x);vec2 r=vec2(cos(an),sin(an));float w=.17*(.5+1.0*fract(aS.w*31.))/W*1.6;w=min(w,.05)*smoothstep(1.5,4.,W)*(1.-smoothstep(26.,32.,length(p1-cam0)));
 vec2 e=L>1e-6?d/L:r;if(dot(e,r)<0.)r=-r;vec2 dr=normalize(mix(r,e,smoothstep(.5,2.6,L/max(w,1e-5)))+1e-5);vec2 n=vec2(-dr.y,dr.x);float r0=w*1.5,l=L*.5+r0*1.12,h=w*(.55+.45*abs(sin(an*.7)));vec2 q=(sa+sb)*.5+dr*vU.x*l+n*vU.y*h;gl_Position=vec4(q/vec2(asp,1.),0.,1.);vZ=W;vS=L/max(r0,1e-5);vC=pal[int(fract(aS.w*13.3)*9.99)];}`;
export const CF=`in vec2 vU;in vec3 vC;in float vZ,vS;out vec4 o;uniform sampler2D g2;uniform vec3 cam;uniform vec2 res;uniform float night;
void main(){vec4 P=texture(g2,gl_FragCoord.xy/res);if(P.w>-.5&&length(P.xyz-cam)<vZ-.2)discard;float X=vU.x*(vS*.5+1.12),yy=vU.y*(1.12+.26*clamp(X,-1.,1.)),hh=sqrt(max(0.,1.-yy*yy)),T=max(vS,.20);float a=clamp((min(X+hh,T*.5)-max(X-hh,-T*.5))/T,0.,1.);if(a<.01)discard;vec3 c=vC*mix(.80,1.16,smoothstep(-.35,.35,vU.y+vU.x*.2));if(night>.5)c*=vec3(.62,.62,.92);o=vec4(c,a);}`;
export const ACC=`out vec4 o;in vec2 v;uniform sampler2D t0;uniform float k;void main(){o=vec4(texture(t0,v).rgb*k,1.);}`;
export const FIN=`
out vec4 o;in vec2 v;uniform sampler2D t0,tx;uniform float uT,uText,uFade,uMist;uniform vec2 res;uniform vec3 uMC;${N}
void main(){vec3 c=texture(t0,v).rgb;vec2 q=vec2(v.x*res.x/res.y,v.y);
 if(uMist>0.){float n=n2(q*3.+uT*.6)*.55+n2(q*7.-uT*.5)*.3+n2(q*16.)*.15;c=mix(c,uMC*(.97+.05*n),smoothstep(1.-uMist*1.25,1.-uMist*1.25+.35,n));}
 if(uText>0.){vec4 t=texture(tx,v);float br=n2(vec2(q.x*7.,q.y*60.));float w=v.x*.72+(1.-v.y)*.28+(br-.5)*.10;float a=smoothstep(0.,.05,uText*1.25-w)*t.a;vec4 s=texture(tx,v+vec2(-.004,.0055));c=mix(c,vec3(.24,.03,.16),smoothstep(0.,.05,uText*1.25-w)*s.a*.42*(1.-t.a));vec3 k=t.rgb/max(t.a,.01);k*=.93+.14*br;c=mix(c,k,a);}
 vec2 z=v-.5;c*=1.-dot(z,z)*.34;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.10);c=mix(c,c*c*(3.-2.*c),.18);o=vec4(clamp(c*uFade,0.,1.),1.);}`;
