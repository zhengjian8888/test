// 手绘渲染: 笔触固定在物体表面, 按屏幕导数淡出细节(不闪); 描边/排线/上色/水面倒影
export const N=`
float h1(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
export const GV=`
in vec3 color;in vec4 aM;uniform float uT;out vec3 vN,vC,vW;flat out vec2 vI;out vec2 vU;
void main(){vec4 w=modelMatrix*vec4(position,1.);float m=aM.x;
 if(m>9.5&&m<10.5&&aM.w>50.){float s=aM.w-50.;w.y+=(uT-16.)*(1.0+.7*fract(s*7.3));w.x+=sin(uT*.45+s*9.)*.8;w.z+=cos(uT*.38+s*17.)*.6;}
 if(m>3.5&&m<4.5||m>17.5&&m<18.5){float a=sin(uT*1.1+w.x*.35+w.z*.27)*.05+sin(uT*1.9+w.x*.9)*.02;w.x+=a;w.y+=a*.4;}
 vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vC=color;vI=aM.xy;vU=aM.zw;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const GF=`
layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;layout(location=2)out vec4 o2;
in vec3 vN,vC,vW;flat in vec2 vI;in vec2 vU;uniform float uFlag,uT,uSnow;uniform sampler2D uTex;uniform vec3 cam_;
${N}
float ln(float x,float w){float f=fwidth(x);float d=abs(fract(x-.5)-.5);return (1.-smoothstep(w,w+f*1.4,d))*(1.-smoothstep(.10,.34,f));}
// 笔触: q.x 横向 q.y 沿笔向; 返回 [-1,1]
float brush(vec2 q,float fx,float fy,float sd){vec2 c=vec2(q.x*fx,q.y*fy);c.x+=(n2(q*vec2(fx*.13,fy*.5)+sd)-.5)*1.6;float s=0.,w=0.;
 for(int i=0;i<3;i++){vec2 k=fwidth(c);float a=(1.-smoothstep(.35,1.1,max(k.x,k.y)))*(i==0?1.:i==1?.62:.38);s+=(n2(c+sd*3.1)*2.-1.)*a;w+=(i==0?1.:i==1?.62:.38);c=c*vec2(2.17,1.83)+11.7;}return s/w;}
vec3 hue(vec3 c,float k){return k>0.?mix(c,min(vec3(1.),c*1.22+vec3(.10,.07,.02)),k):mix(c,c*vec3(.66,.52,.80),-k);}
void main(){int m=int(vI.x+.5);vec3 c=vC,p=vW,N=normalize(vN);bool card=m==4||m==18||m==20;if(!gl_FrontFacing&&!card)N=-N;float L=0.,e=0.,D=distance(p,cam_);
 vec3 aN=abs(N);vec2 q=aN.y>.62?p.xz:(aN.x>aN.z?p.zy:p.xy);float b=0.;bool snowy=true;
 if(m==0){b=brush(q*mat2(.8,.6,-.6,.8),3.2,.7,1.);}
 else if(m==1){float r=floor(q.y/.36);float x=q.x/.92+.5*mod(r,2.);L=max(ln(q.y/.36,.028),ln(x,.016))*.62;float k=h2(vec2(floor(x),r));c=mix(c,c*vec3(.80,.78,.92),k*.6*(1.-smoothstep(.2,.6,fwidth(q.y/.36))));b=brush(q.yx,3.5,.9,2.);}
 else if(m==2){vec2 g=vec2(q.x/1.9,q.y/2.7);g.x+=.5*mod(floor(g.y),2.);L=max(ln(g.x,.010),ln(g.y,.008))*.62;c*=.94+.12*h2(floor(g));b=brush(q,2.2,.45,3.);}
 else if(m==3){float s=vU.x/.40;float f=fwidth(s);float t=abs(fract(s)-.5)*2.;float k=1.-smoothstep(.25,.7,f);L=ln(s,.07)*.75+ln(vU.y*9.,.045)*.22;c*=mix(.86,.62+.52*sqrt(max(0.,1.-t*t)),k);b=brush(vec2(vU.x,vU.y*6.),2.6,.6,4.);snowy=true;}
 else if(m==4){vec2 u=vU*2.-1.;float w=.60*pow(max(0.,1.-u.y*u.y),.62)*(1.-.18*u.y);if(abs(u.x)>w)discard;float f=fwidth(u.x);L=max((1.-smoothstep(.02,.02+f*1.5,abs(u.x)))*.45*(1.-smoothstep(.1,.35,f)),0.);c=hue(c,(h1(vI.y*913.)-.45)*.9+u.x*.25);snowy=false;}
 else if(m==18){vec2 u=vU*2.-1.;float r=length(u),a=atan(u.y,u.x);float pe=.60+.36*pow(abs(cos(a*2.5)),.55);if(r>pe)discard;float f=fwidth(r);float ed=1.-smoothstep(0.,f*1.6+.03,pe-r);float seam=(1.-smoothstep(.03,.03+f*2.,abs(sin(a*2.5+1.5708))*r))*smoothstep(.15,.3,r);float st=(1.-smoothstep(.16,.16+f,r));
   float dt=smoothstep(.60,.75,cos(a*10.))*smoothstep(.22,.26,r)*(1.-smoothstep(.36,.42,r));L=max(max(ed*.8,seam*.4),max(dt*.7,st*.3))*(1.-smoothstep(.12,.45,f));c=mix(c*vec3(.86,.55,.62),min(vec3(1),c*1.12+.10),smoothstep(.12,.85,r));c=mix(c,vec3(1.,.82,.25),max(st,dt)*(1.-smoothstep(.2,.6,f)));snowy=false;}
 else if(m==20){float w=pow(max(0.,1.-pow(vU.y,2.6)),.5);float x=abs(vU.x*2.-1.);if(x>w)discard;float f=fwidth(vU.x);L=ln(vU.x*4.,.05)*.35*(1.-smoothstep(.05,.2,f));c=hue(c,(h1(vI.y*517.)-.5)*.9+(vU.y-.5)*.7);snowy=false;}
 else if(m==5){vec2 k=vec2(atan(N.x,N.z)*1.6+p.x*.4,p.y+p.x*.5);b=brush(k,5.,.8,5.);L=smoothstep(.18,.5,-b)*.55;c=hue(c,b*.9);b=0.;}
 else if(m==6){float s=floor(q.x/.58),r=floor(q.y/.36),f=fwidth(q.x/.58);vec3 A=vec3(.06,.20,.62),B=vec3(.05,.46,.40);c=mix(mod(s+r,2.)<1.?A:B,vec3(.10,.30,.50),smoothstep(.25,.7,f));vec2 z=fract(q/vec2(.58,.36))-.5;float o=length(z*vec2(1.,.8));float g=(1.-smoothstep(.10,.13,abs(o-.26)))*(1.-smoothstep(.12,.4,f));c=mix(c,vec3(.98,.76,.24),g);L=max(max(ln(q.x/.58,.04),ln(q.y/.36,.05))*.6,g*.35);b=brush(q,3.,.8,6.)*.5;}
 else if(m==7){vec2 g=q/vec2(.30,.30);float l=max(ln(g.x,.09),ln(g.y,.09)),fr=ln(q.x/1.8,.045);L=max(l*.6,fr);e=.88-l*.45-fr*.5;c=mix(c,vec3(.42,.12,.08),fr);snowy=false;}
 else if(m==8){snowy=false;}
 else if(m==9){vec4 t=texture(uTex,vU);if(t.a<.5)discard;L=1.-t.r;b=brush(vU*vec2(9.,5.),1.,2.,7.)*.6;snowy=false;}
 else if(m==10){snowy=false;if(vU.y>40.){float h=vU.x;c=mix(vec3(1.,.90,.48),vec3(.98,.40,.10),smoothstep(.05,1.,h));e=1.;L=ln(atan(N.x,N.z)*1.6,.02)*.25;}else{float r=vU.x*12.;float f=fwidth(r);float t=abs(fract(r)-.5)*2.;L=ln(r,.045)*.55;c*=mix(.93,.76+.34*(1.-t*t),1.-smoothstep(.3,.8,f));c=mix(c,vec3(1.,.62,.20),(1.-smoothstep(.0,.9,abs(vU.y-.45)*2.))*.38);e=1.;}}
 else if(m==11||m==21){float y=1.-aN.y;vec2 k=vec2(q.x+n3(p*.10)*3.,p.y+(aN.y>.62?q.y*.7:0.));b=brush(k,.62,.17,8.);float b2=brush(k+40.,1.5,.34,9.);if(m==21){float hh=clamp(p.y/70.,0.,1.);c=mix(vec3(.80,.34,.17),vec3(.88,.50,.25),hh);c=mix(c,vec3(.95,.58,.26),smoothstep(.05,.75,b)*.75);c=mix(c,vec3(.27,.46,.33),smoothstep(.30,.80,b2+n3(p*.07)*.6-.3)*.8);c=mix(c,vec3(.98,.74,.38),smoothstep(.35,.8,brush(k+90.,1.1,.25,3.))*.7);c=mix(c,vec3(.52,.20,.24),smoothstep(.10,.8,-b)*.75);}else c=hue(c,b*.9+b2*.4);L=smoothstep(.28,.62,-b2)*.42*smoothstep(340.,40.,D);b=b2*.5;}
 else if(m==12){b=brush(q+vec2(n2(p.xz*.05)*9.,0.),.5,.13,2.);c=mix(c,vec3(.80,.84,1.),smoothstep(0.,.6,-b)*.45);c=mix(c,vec3(1.,.93,.86),smoothstep(.1,.6,b)*.6);L=smoothstep(.42,.70,brush(q,.35,.05,7.))*.16*smoothstep(160.,20.,D);b*=.4;snowy=false;}
 else if(m==13){b=brush(q,.7,.12,4.);}
 else if(m==15){float s=clamp((p.y+17.)/17.,0.,1.);b=brush(vec2(p.y*1.2+n2(p.xz*.04)*9.,(p.x+p.z)*.5),.45,.07,6.);c=mix(vec3(.66,.42,.86),vec3(.98,.56,.60),smoothstep(.0,.45,s+b*.15));c=mix(c,vec3(1.,.88,.74),smoothstep(.42,.95,s+b*.18));L=0.;snowy=false;}
 else if(m==16){vec4 t=texture(uTex,vU);c=t.rgb;L=t.a<.9?1.-t.a:0.;snowy=false;}
 else if(m==17){vec2 k=vec2(vU.x*2.,vU.y*2.);k.x+=.5*mod(floor(k.y),2.);float f=fwidth(k.x);float d=length((fract(k)-vec2(.5,0.))*vec2(1.,.92));float a=1.-smoothstep(.25,.8,f);L=smoothstep(.41,.47,d)*(1.-smoothstep(.54,.64,d))*.6*a;c*=mix(1.,mix(1.22,.74,smoothstep(.05,.62,d)),a);snowy=false;}
 else if(m==19){float x=vU.x*2.-1.;float w=vU.y<.80?1.:sqrt(max(0.,1.-pow((vU.y-.80)/.20,2.)));if(abs(x)>w)discard;float f=fwidth(x);L=max((1.-smoothstep(.04,.04+f*1.5,abs(x)))*.5,ln(vU.y*18.+abs(x)*3.,.05)*.22)*(1.-smoothstep(.1,.5,f));c=hue(c,-x*.35+(vU.y-.5)*.3);snowy=false;}
 c=hue(c,b*.75);
 if(uSnow>0.&&snowy){float s=smoothstep(.50,.72,N.y+(n3(p*1.3)-.5)*.42+(n3(p*4.1)-.5)*.12*(1.-smoothstep(20.,60.,D)))*uSnow;vec3 sc=vec3(.97,.955,.96)*(1.+.05*b);c=mix(c,sc,s);L*=1.-s*.72;}
 o0=vec4(c,L);o1=vec4(N,vI.y);o2=vec4(p,float(m)+uFlag*64.+min(e,.95)*.0);if(m==7)o1.w=vI.y+0.;}`;
export const SV=`in vec4 aM;out float vD;out vec2 vU;flat out float vM;void main(){vec4 w=modelMatrix*vec4(position,1.);vM=aM.x;vU=aM.zw;if(aM.x>8.5&&aM.x<10.5)w.y-=1e4;gl_Position=projectionMatrix*viewMatrix*w;vD=gl_Position.z;}`;
export const SF=`in float vD;in vec2 vU;flat in float vM;out vec4 o;void main(){if(vM>3.5&&vM<4.5||vM>17.5&&vM<18.5){if(length(vU*2.-1.)>.72)discard;}o=vec4(vD,0,0,1);}`;
export const FS=`out vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export const SKY=`
uniform float uSky,sunR,sunUp;uniform vec3 sunV;uniform float uT;
// 一层长椭圆笔触: g 网格坐标(x 沿笔向), 返回 (遮罩, 随机)
vec3 dab(vec2 g,float sd){vec2 i=floor(g);vec3 r=vec3(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=0;x++){vec2 c=i+vec2(x,y);vec2 h=h22(c+sd);vec2 d=g-c-vec2(.55+.4*h.x,.25+.5*h.y);float l=.62+.55*h.y,w=.30+.24*h.x;float k=length(vec2(d.x/l,(d.y+.07*sin(d.x*5.+h.x*6.))/w));float a=1.-smoothstep(.80,1.,k);float z=h2(c*1.7+sd);if(a>0.&&z>=r.y)r=vec3(max(r.x*(1.-a),0.)+a,z,h.x);}return r;}
vec3 pal(float y,float az){
 if(uSky<.5){vec3 c=mix(vec3(1.,.93,.78),vec3(.99,.80,.62),smoothstep(0.,.14,y));c=mix(c,vec3(.66,.84,.95),smoothstep(.10,.34,y));c=mix(c,vec3(.24,.58,.93),smoothstep(.30,.62,y));return mix(c,vec3(.10,.36,.80),smoothstep(.6,1.,y));}
 if(uSky<1.5){vec3 c=mix(vec3(1.,.95,.62),vec3(1.,.80,.25),smoothstep(.04,.28,y));c=mix(c,vec3(.99,.54,.16),smoothstep(.26,.62,y));c=mix(c,vec3(.93,.30,.28),smoothstep(.60,.95,y));return mix(c,vec3(.50,.20,.52),smoothstep(.95,1.5,y));}
 if(uSky<2.5){vec3 c=mix(vec3(.20,.40,.86),vec3(.07,.20,.68),smoothstep(0.,.35,y));c=mix(c,vec3(.03,.09,.42),smoothstep(.3,.8,y));return c;}
 {vec3 c=mix(vec3(1.,.96,.70),vec3(1.,.84,.38),smoothstep(.05,.26,y));c=mix(c,vec3(1.,.62,.34),smoothstep(.24,.52,y));c=mix(c,vec3(.98,.50,.50),smoothstep(.48,.78,y));c=mix(c,vec3(.52,.58,.93),smoothstep(.74,1.06,y));return mix(c,vec3(.16,.44,.93),smoothstep(1.0,1.45,y));}
}
vec3 skyCol(vec3 d){vec3 S=sunV;float a=acos(clamp(dot(d,S),-1.,1.));bool ray=uSky>.5&&uSky<1.5||uSky>2.5;vec2 pl=d.xy/(.55+abs(d.z)*.45);float az=pl.x;vec3 c;
 vec2 g;float base;vec3 X=normalize(cross(S,vec3(0,1,.01))),Y=cross(X,S);float th=atan(dot(d,Y),dot(d,X));
 if(ray){base=a;}else base=clamp(d.y*1.15,0.,1.2);
 c=pal(base,az);
 for(int l=0;l<3;l++){float s=l==0?1.:l==1?1.7:2.7;vec2 q;
  if(ray){float rr=log(a+.09);float nA=floor(26.*s);q=vec2(rr*2.6*s,th/6.28318*nA*2.6);q.y+=h1(floor(q.x)*0.)*1.;}
  else{q=mat2(.965,.26,-.26,.965)*pl;q=vec2(q.x*(3.4*s),q.y*(21.*s)+sin(q.x*3.+float(l))*.5);}
  vec3 k=dab(q,float(l)*17.3+3.);float o=(k.y-.5)*(ray?.42:.26)+(k.z-.5)*.06;vec3 cc=pal(max(0.,base+o),az)*(.93+.15*k.z);if(uSky>1.5&&uSky<2.5)cc*=.86+.5*k.y*k.y;c=mix(c,cc,k.x*(l==0?.85:.72)*(l==2?step(.45,k.z):1.));}
 if(uSky>1.5&&uSky<2.5){for(int l=0;l<2;l++){float s=l==0?15.:27.;vec2 q=pl*s;vec2 i=floor(q),f=fract(q)-.5;vec2 h=h22(i+float(l)*31.);if(h2(i+float(l)*7.)>.52){vec2 z=mat2(.94,.34,-.34,.94)*(f-(h-.5)*.6);float r=length(z*vec2(.72,1.));float w=.045+.05*h.x;c=mix(c,vec3(1.,.97,.86),(1.-smoothstep(w*.6,w,r))*(.55+.45*sin(uT*1.3+h.y*40.)*.4+.2)*smoothstep(.02,.22,d.y));}}}
 if(sunR>0.){float ed=smoothstep(sunR+.004,sunR-.004,a);vec3 sc=uSky>1.5&&uSky<2.5?mix(vec3(1.,.985,.90),vec3(.96,.93,.80),n2(d.xy*22.)*.6+n2(d.xy*48.)*.4):mix(vec3(1.,.42,.16),vec3(1.,.24,.10),smoothstep(0.,sunR,a));if(uSky>1.5&&uSky<2.5)c+=vec3(.42,.46,.60)*exp(-max(a-sunR,0.)*7.)*.55;else c=mix(c,vec3(1.,.97,.74),exp(-max(a-sunR,0.)*7.)*.75*sunUp);c=mix(c,sc,ed*sunUp);}
 return c;}
`;
export const COMP=`
layout(location=0)out vec4 o;in vec2 v;uniform sampler2D g0,g1,g2,sh;uniform mat4 iVP,VPm,uSM;uniform vec3 cam,sunD,shadowC,lightC;uniform vec2 res;uniform float night,uDim,uWarm;
uniform vec4 bP[40];uniform vec2 bT[40];uniform int nB;uniform vec4 skyO,fogC;
${N}${SKY}
float hl(float x){float d=abs(fract(x)-.5);return smoothstep(.30,.46,d);}
// 排线: 随距离换档并交叉淡化, 线距在屏幕上恒定, 位置固定在物体上
float hatch(vec2 q,float D){float l=log2(max(D,.5)/7.);float f=fract(l),b=exp2(-floor(l));float w=(n2(q*b*.7)-.5)*1.4;float a=hl(q.x*5.2*b+w)*(.55+.45*n2(vec2(q.x*5.2*b,q.y*b*.8))),c=hl(q.x*2.6*b+w)*(.55+.45*n2(vec2(q.x*2.6*b,q.y*b*.4)));return mix(a,c,f);}
void main(){vec2 px=1./res;vec4 P=texture(g2,v),A=texture(g0,v),G=texture(g1,v);vec4 wf=iVP*vec4(v*2.-1.,1.,1.);vec3 rd=normalize(wf.xyz/wf.w-cam);
 float D=length(P.xyz-cam);bool sky=P.w<-.5,force=P.w>63.5;float m=mod(P.w,64.);vec3 X=P.xyz;bool fol=m>3.5&&m<4.5||m>17.5&&m<18.5||m>19.5&&m<20.5;
 // 描边
 float e=0.,dc=sky?1e4:D;vec2 of[8]=vec2[8](vec2(1,0),vec2(0,1),vec2(-1,0),vec2(0,-1),vec2(.7,.7),vec2(-.7,.7),vec2(-.7,-.7),vec2(.7,-.7));float R=res.y/1080.*.95;
 float gz=sky?1.:max(.12,abs(dot(G.xyz,rd)));float idf=fol?clamp(26./D,0.,1.):clamp(70./D,.12,1.);
 for(int i=0;i<4;i++){vec2 u=v+of[i]*R*px;vec4 q=texture(g2,u),n=texture(g1,u);float dq=q.w<-.5?1e4:length(q.xyz-cam);float th=.012+.010/gz;e=max(e,smoothstep(th,th*2.6,(dq-dc)/min(dc,dq))*(fol?mix(.35,.95,idf):.95));
  if(!sky&&q.w>-.5){e=max(e,smoothstep(.30,.85,1.-dot(n.xyz,G.xyz))*.55*(fol?0.:idf));if(abs(n.w-G.w)>.0003)e=max(e,.62*idf);}}
 float line=max(e,A.a*(sky?0.:1.));
 // 环境遮蔽(定点采样)
 float ao=1.;if(!sky&&D<220.){float r=clamp(1.3/D*.9,.004,.09),occ=0.;for(int i=0;i<8;i++){vec2 u=v+of[i]*r*(i<4?1.:.55)*vec2(res.y/res.x,1.);vec4 q=texture(g2,u);if(q.w>-.5){vec3 d=q.xyz-X;float l=length(d);occ+=max(0.,dot(d/max(l,1e-3),G.xyz)-.12)*(1.-smoothstep(.8,2.8,l));}}ao=clamp(1.-occ*.24,.35,1.);}
 // 颜色到达
 float arr=1e6;if(!sky&&!(m>8.5&&m<9.5)){float nz=(n3(X*.16)-.5)*1.1+(n3(X*vec3(.7,.35,.7))-.5)*.5+(n3(X*vec3(2.2,1.1,2.2))-.5)*.16;for(int i=0;i<nB;i++){float r=length((X-bP[i].xyz)*vec3(1.,.8,1.));if(r<bT[i].y*(1.+nz*.35))arr=min(arr,bT[i].x+r*(1.+nz*.38)/bP[i].w);}}
 else{float a=acos(clamp(dot(rd,skyO.xyz),-1.,1.));vec2 pl=rd.xy/(.55+abs(rd.z)*.45);vec3 k=dab(mat2(.965,.26,-.26,.965)*pl*vec2(3.,16.),5.);arr=skyO.w+a*.75+(k.y-.5)*.55*k.x;}
 float col=force?1.:smoothstep(0.,.38,uT-arr);
 // 光
 float nl=dot(G.xyz,sunD);float s=1.;if(!sky){vec4 q=uSM*vec4(X+G.xyz*(.10+D*.002),1.);vec3 z=q.xyz*.5+.5;if(all(greaterThan(z.xy,vec2(.002)))&&all(lessThan(z.xy,vec2(.998)))){s=0.;for(int i=0;i<8;i++)s+=step(q.z-.0022,texture(sh,z.xy+of[i]*.00075).r)*.125;}}
 float lit=smoothstep(-.12,.42,nl)*s;if(fol)lit=mix(lit,smoothstep(-.5,.7,nl)*s,.6);if(m>8.5&&m<10.5)lit=1.;if(force)lit=max(lit,.62+.38*smoothstep(-.4,.6,nl));
 // 线稿
 vec3 bw;if(sky){vec2 q=mat2(.86,.5,-.5,.86)*rd.xy/(.55+abs(rd.z)*.45);float a=n2(q*vec2(430.,5.)),b=n2(q*vec2(250.,3.)+9.);float g=mix(.90,.66,smoothstep(-.02,.5,rd.y));g-=.13*smoothstep(.50,.72,a)*smoothstep(.0,.25,rd.y);g+=.085*smoothstep(.56,.76,b);bw=vec3(g);}
 else{vec3 aN=abs(G.xyz);vec2 q=aN.y>.62?X.xz*mat2(.8,.6,-.6,.8):(aN.x>aN.z?X.zy:X.xy);float t=lit*.8+.2;t*=mix(1.,ao,.85);float b=mix(.83,.955,smoothstep(.2,.95,t));float dk=1.-smoothstep(.28,.80,t);if(!fol)b-=hatch(q,D)*.26*dk;else b-=.10*dk;if(m>7.5&&m<8.5)b=.90;b=mix(b,.90,1.-exp(-D*D/(520.*520.)));bw=vec3(b);}
 bw=mix(bw,vec3(.17,.165,.16),line*(sky?.85:.88));bw*=vec3(1.,.992,.975);
 // 油彩
 vec3 c;if(sky)c=skyCol(rd);else{vec3 a=A.rgb;vec3 Lc=a*lightC*(.90+.20*smoothstep(.2,1.,nl));float sn=smoothstep(.75,.95,min(a.r,min(a.g,a.b)));vec3 K=a*shadowC*mix(1.35,1.05,sn)+shadowC*.07;c=mix(K,Lc,lit);c*=mix(vec3(.62,.50,.78),vec3(1.),ao);
  c+=skyCol(normalize(G.xyz+vec3(0.,.4,0.)))*a*.10;
  if(m>6.5&&m<7.5){float on=step(.22,h1(floor(G.w*7919.)*.13+.7));float g=(1.-A.a*.85);c=mix(c,mix(vec3(1.,.58,.16),vec3(1.,.85,.46),n2(X.xy*.9+X.z)),g*on*mix(.55,.96,night));}
  if(m>9.5&&m<10.5)c=A.rgb*(1.+.10*night);
  if(m>8.5&&m<9.5){c=mix(skyCol(normalize(rd+vec3(0,.10,0))),night>.5?vec3(.66,.74,.98):vec3(1.,.93,.90),night>.5?.42:.62)*(.94+.10*A.r);}
  if(night>.5&&!(m>8.5&&m<10.5)&&!(m>6.5&&m<7.5)){c*=force?mix(uDim,1.,.75):uDim;if(uWarm>0.){float wl=0.;for(int i=0;i<nB;i++)if(bT[i].y<30.){vec3 d=(X-bP[i].xyz)*vec3(.55,1.,1.);wl+=exp(-dot(d,d)/46.)*smoothstep(0.,.5,uT-bT[i].x);}c+=a*vec3(1.,.56,.24)*min(wl,1.6)*uWarm*(force?.16:1.);}}
  c=mix(c,fogC.rgb,(1.-exp(-pow(D/fogC.w,1.7)))*.88);c=mix(c,c*vec3(.30,.18,.34),line*(m>8.5&&m<9.5?.55:clamp(120./D,.25,.78)));}
 if(sky)c=mix(c,c*.42,e*.6);
 float wt=force?0.:exp(-pow((uT-arr-.16)/.20,2.))*.22;c=c*(1.+wt)+wt*vec3(.10,.05,0.);
 o=vec4(mix(bw,c,col),(m>7.5&&m<8.5&&!sky)?1.+col:0.);}`;
// 水面: 屏幕空间倒影(含烟花/灯火)
export const WATER=`
out vec4 o;in vec2 v;uniform sampler2D t0,g2;uniform mat4 VPm,iVP;uniform vec3 cam,watC;uniform vec2 res;uniform float uRip;${N}${SKY}
void main(){vec4 c=texture(t0,v);if(c.a<.5){o=vec4(c.rgb,1.);return;}float col=c.a-1.;vec3 X=texture(g2,v).xyz;vec3 rd=normalize(X-cam);float D=length(X-cam);
 float lod=1.-smoothstep(25.,260.,D);vec2 w=X.xz;float a=n2(w*vec2(.30,.85)+vec2(uT*.35,uT*.22)),b=n2(w*vec2(.75,2.1)-vec2(uT*.45,-uT*.3)),d=n2(w*vec2(1.9,4.6)+uT*.5);vec3 N=normalize(vec3(((a-.5)*.5+(b-.5)*.35*lod+(d-.5)*.16*lod*lod)*uRip,1.,((a-.5)*.6+(b-.5)*.4*lod)*uRip));
 vec3 r=reflect(rd,N);r.y=abs(r.y)+.004;r=normalize(r);vec3 hc=vec3(0);float hit=0.;float st=.35+D*.012;vec3 p=X;vec2 uv=v;float ed=1.;
 for(int i=0;i<26;i++){p+=r*st;st*=1.26;vec4 q=VPm*vec4(p,1.);if(q.w<=.1)break;vec2 u=q.xy/q.w*.5+.5;if(u.x<.002||u.x>.998||u.y>.998||u.y<0.)break;vec4 g=texture(g2,u);uv=u;if(g.w>-.5&&!(mod(g.w,64.)>7.5&&mod(g.w,64.)<8.5)){float dg=length(g.xyz-cam),dp=length(p-cam);if(dg<dp&&dp-dg<st*2.4){hc=texture(t0,u).rgb;hit=1.;break;}}}
 if(hit<.5){vec4 q=VPm*vec4(cam+r*2000.,1.);vec2 u=q.xy/q.w*.5+.5;bool in_=q.w>0.&&u.x>0.&&u.x<1.&&u.y<1.&&u.y>0.;if(in_&&texture(g2,u).w<-.5)hc=texture(t0,u).rgb;else hc=mix(vec3(.80),skyCol(r),col);}
 float fr=mix(.50,.93,pow(1.-max(0.,dot(-rd,N)),2.));vec3 k=mix(watC,hc,fr);k=mix(vec3(dot(k,vec3(.33)))*.5+.42,k,col);k*=.94+.12*b;
 float gl=smoothstep(.70,.80,n2(w*vec2(.35,1.7)+uT*.3))*lod;k=mix(k,mix(vec3(.55),hc*1.15+.10,col),gl*.30);o=vec4(k,1.);}`;
export const PV=`
in vec3 aO,aD;in vec4 aP,aC;uniform float uT,asp;uniform mat4 VP;out vec2 vU;out vec4 vC;out float vS,vZ;
vec3 pos(float k){float e=1.-exp(-k*2.6);return aO+aD*e+vec3(0.,-aP.w*k*k,0.);}
void main(){float k=uT-aP.x;vU=uv*2.-1.;vS=aP.z*37.+aP.x;vZ=0.;vC=vec4(0.);if(k<0.||k>aP.y){gl_Position=vec4(9.,9.,9.,1.);return;}float tl=aC.w;vec3 a=pos(k),b=pos(max(0.,k-tl));vec4 A=VP*vec4(a,1.),B=VP*vec4(b,1.);if(A.w<.5||B.w<.5){gl_Position=vec4(9.,9.,9.,1.);return;}
 vec2 sa=A.xy/A.w*vec2(asp,1.),sb=B.xy/B.w*vec2(asp,1.);vec2 d=sa-sb;float L=length(d);d=L>1e-5?d/L:vec2(1.,0.);vec2 n=vec2(-d.y,d.x);float f=1.-smoothstep(.45,1.,k/aP.y);float w=min(aP.z*1.6/A.w,.05)*(.45+.55*f),l=min(L*.5+w,.5);vec2 c=(sa+sb)*.5;vec2 p=c+d*vU.x*l+n*vU.y*w;gl_Position=vec4(p/vec2(asp,1.),0.,1.);vZ=A.w;vU.x*=l/w;vS=l/w;vC=vec4(aC.rgb,f);}`;
export const PF=`
in vec2 vU;in vec4 vC;in float vS,vZ;out vec4 o;uniform sampler2D g2;uniform vec3 cam;uniform vec2 res;uniform float uGlow;
void main(){vec4 P=texture(g2,gl_FragCoord.xy/res);if(P.w>-.5&&length(P.xyz-cam)<vZ-.3)discard;float x=max(0.,abs(vU.x)-(vS-1.));float r=length(vec2(x,vU.y));float a=1.-smoothstep(.55,1.,r);float t=vU.x/vS*.5+.5;a*=mix(.25,1.,smoothstep(0.,.7,t));vec3 c=mix(vC.rgb,vec3(1.,.98,.90),uGlow*smoothstep(.55,1.,t)*(1.-smoothstep(0.,.6,r))*.75);o=vec4(c,a*vC.a);}`;
export const SNV=`
in vec3 aS;uniform float uT,asp;uniform mat4 VP;uniform vec3 cam;out vec2 vU;out float vZ,vK,vA;
void main(){vec3 B=vec3(44.,28.,44.);vec3 p=aS+vec3(.010*uT+.010*sin(uT*.7+aS.y*40.),-.040*uT*(.7+.6*fract(aS.x*91.)),.006*sin(uT*.8+aS.z*50.));p=(fract(p-cam/B)-.5)*B+cam;vec4 A=VP*vec4(p,1.);vU=uv*2.-1.;vZ=A.w;vK=fract(aS.z*77.);if(A.w<2.2){gl_Position=vec4(9.,9.,9.,1.);return;}float s=clamp(.075*(.5+.9*vK)/A.w*1.6,.0016,.013);vA=smoothstep(2.2,4.,A.w)*(1.-smoothstep(16.,24.,length(p-cam)));gl_Position=vec4(A.xy/A.w+(uv-.5)*2.*s*vec2(1./asp,1.),0.,1.);}`;
export const SNF=`
in vec2 vU;in float vZ,vK,vA;out vec4 o;uniform sampler2D g2;uniform vec3 cam;uniform vec2 res;uniform float uAm;
void main(){if(vK>uAm)discard;vec4 P=texture(g2,gl_FragCoord.xy/res);if(P.w>-.5&&length(P.xyz-cam)<vZ)discard;float a=1.-smoothstep(.35,1.,length(vU));o=vec4(1.,.995,.985,a*vA*.92);}`;
export const ACC=`out vec4 o;in vec2 v;uniform sampler2D t0;uniform float k;void main(){o=vec4(texture(t0,v).rgb*k,1.);}`;
export const FIN=`
out vec4 o;in vec2 v;uniform sampler2D t0,tx;uniform float uT,uText,uFade,uSilk,uMist;uniform vec2 res;uniform vec3 uSC,uMC;${N}
void main(){vec3 c=texture(t0,v).rgb;float asp=res.x/res.y;vec2 q=vec2(v.x*asp,v.y);
 c=mix(c,uMC,uMist);
 if(uText>0.){vec4 t=texture(tx,v);float w=v.x*.8+(1.-v.y)*.2;float a=smoothstep(0.,.16,uText*1.3-w+(n2(q*vec2(9.,22.))-.5)*.10)*t.a;vec4 s=texture(tx,v+vec2(-.003,.004));c=mix(c,vec3(.22,.04,.14),smoothstep(0.,.16,uText*1.3-w)*s.a*.32*(1.-t.a));c=mix(c,t.rgb/max(t.a,.01),a);}
 if(uSilk>-1.&&uSilk<1.){ // 红绸拂过镜头转场
  float x=q.x*.92+q.y*.42;float W=asp*.92+.42;float wv=sin(q.y*3.1+uT*3.)*.10+sin(q.y*7.3-uT*2.)*.035;float hd=mix(-.35,W+.35,smoothstep(-1.,0.,uSilk)*1.)+wv,tl=mix(-.45,W+.45,smoothstep(0.,1.,uSilk))+wv*1.3;float a=smoothstep(0.,.006,hd-x)*smoothstep(0.,.006,x-tl);
  float u=x*3.2-uT*2.6+wv*4.;float f=sin(u*2.1+sin(q.y*2.2+u*.6)*1.5)*.5+.5,g=sin(u*4.7+q.y*2.6)*.5+.5;vec3 s=mix(uSC*vec3(.50,.30,.42),uSC,smoothstep(.05,.75,f));s=mix(s,min(vec3(1.),uSC*1.15+vec3(.12,.14,.08)),smoothstep(.72,1.,f)*.75);s*=.93+.12*g;float st=n2(vec2(q.y*90.+u*3.,u*3.));s*=.95+.09*st;
  float ed=min(hd-x,x-tl);s=mix(s,vec3(1.,.80,.34),smoothstep(.030,.024,ed)*smoothstep(.010,.014,ed));float sd=smoothstep(.10,0.,max(x-hd,tl-x))*(1.-a);c*=1.-.35*sd*step(-.2,hd)*step(tl,W+.2);c=mix(c,s,a);}
 vec2 z=v-.5;c*=1.-dot(z,z)*.30;c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.06);o=vec4(clamp(c*uFade,0.,1.),1.);}`;
