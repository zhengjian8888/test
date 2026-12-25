// 着色器: G-Buffer / 线稿+油画合成 / 笔触与速度模糊 / 颜料粒子
export const NOISE=`
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
export const GV=`
in vec3 color;in vec4 aM; // aM: mat,id,u,v
uniform float uT;uniform mat4 uPrev;out vec3 vN,vC,vW;flat out vec2 vI;out vec2 vU;
void main(){vec4 w=modelMatrix*vec4(position,1.);
 if(abs(aM.x-10.)<.1&&aM.w>50.){float s=aM.w-50.;w.y+=(uT-22.)*(1.1+.9*fract(s*7.3));w.x+=sin(uT*.6+s*9.)*.7;}
 vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vC=color;vI=aM.xy;vU=aM.zw;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const GF=`
layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;layout(location=2)out vec4 o2;
in vec3 vN,vC,vW;flat in vec2 vI;in vec2 vU;uniform vec3 cameraPos_;uniform float uFlag;uniform sampler2D uTex;uniform float uT;
${NOISE}
float ln(float x,float w){float f=fwidth(x);float d=abs(fract(x-.5)-.5);return (1.-smoothstep(w,w+f*1.3,d))*clamp(.55/(f+.02)*.25,0.,1.);}
void main(){int m=int(vI.x+.5);vec3 c=vC;vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;float L=0.;vec3 p=vW;float e=0.;
 vec2 q=abs(N.y)>.6?p.xz:(abs(N.x)>abs(N.z)?p.zy:p.xy);
 if(m==1){float r=floor(q.y/.42);float a=ln(q.y/.42,.035),b=ln(q.x/1.05+.5*mod(r,2.),.02);L=max(a,b)*.75;c*=.86+.28*h21(vec2(floor(q.x/1.05+.5*mod(r,2.)),r));}
 else if(m==2){vec2 g=vec2(q.x/2.4,q.y/3.2);L=max(ln(g.x,.012),ln(g.y,.010))*.8;c*=.90+.2*h21(floor(g));}
 else if(m==3){float s=vU.x/.46;L=ln(s,.09)*.85+.35*ln(vU.y*7.,.05);float t=abs(fract(s)-.5)*2.;c*=.66+.5*t;}
 else if(m==5){L=smoothstep(.55,.8,n2(vec2(atan(N.x,N.z)*7.,p.y*1.3+p.x*2.)))*.7;}
 else if(m==6){float s=floor(q.x/.62),r=floor(q.y/.40);float k=h21(vec2(mod(s,4.),r));vec3 A=vec3(.05,.16,.62),B=vec3(.03,.48,.33),G=vec3(.98,.70,.12);
   c=mod(s+r,2.)<1.?A:B;if(k>.72)c=vec3(.82,.12,.08);float l=max(ln(q.x/.62,.09),ln(q.y/.40,.11));c=mix(c,G,l*.75);L=l*.75;}
 else if(m==7){vec2 g=q/vec2(.34,.34);float l=max(ln(g.x,.10),ln(g.y,.10));float w=max(ln(q.x/2.2,.05),0.);L=max(l*.7,w);e=1.-l*.55;}
 else if(m==9){vec4 t=texture(uTex,vU);if(t.a<.5)discard;L=1.-t.r;}
 else if(m==10){float r=ln(vU.x*8.,.05);L=r*.6;e=1.;c*=1.15-.45*vU.y*step(vU.y,40.);if(vU.y>40.)c=mix(vec3(1.,.86,.36),vec3(1.,.33,.05),clamp(vU.x,0.,1.)),L=0.;}
 else if(m==11){float s=n2(vec2(q.x*1.7+n3(p*.2)*4.,q.y*.22));L=smoothstep(.70,.78,s)*.45*smoothstep(260.,30.,distance(p,cameraPos_));c*=.72+.6*n3(p*vec3(.35,.16,.35));if(vC.r>.6&&vC.g<.6){float a=n3(p*vec3(.10,.03,.10)+3.),b=n3(p*vec3(.22,.05,.22)+9.);c=mix(c,vec3(.08,.42,.24),smoothstep(.60,.70,a));c=mix(c,vec3(.80,.10,.06),smoothstep(.56,.68,b));c=mix(c,vec3(1.,.66,.10),smoothstep(.62,.74,n3(p*vec3(.3,.06,.3)+20.)));}}
 else if(m==15){float s=clamp((p.y+17.)/15.,0.,1.);c=mix(vec3(.72,.36,.80),vec3(1.,.55,.50),smoothstep(.05,.45,s));c=mix(c,vec3(1.,.86,.68),smoothstep(.5,.95,s+(n3(p*.12)-.5)*.3));float r=n3(p*vec3(.055,.10,.055));L=ln(r*7.,.03)*.55*smoothstep(330.,60.,distance(p,cameraPos_));}
 else if(m==14){vec4 t=texture(uTex,vU);c=mix(vec3(.04,.10,.42),vec3(1.,.80,.22),t.g);L=t.g*.9;}
 else if(m==17){vec2 k=vec2(vU.x*2.,vU.y*2.);k.x+=.5*mod(floor(k.y),2.);float d=length((fract(k)-vec2(.5,0.))*vec2(1.,.95));L=smoothstep(.40,.47,d)*(1.-smoothstep(.55,.66,d))*.9;c*=mix(1.18,.72,smoothstep(.1,.6,d));}
 else if(m==16){vec4 t=texture(uTex,vU);c=t.rgb;L=smoothstep(.35,.6,t.g);}
 else if(m==4){c*=.78+.5*h11(vI.y*91.7);}
 float mm=float(m)+uFlag*32.;
 o0=vec4(c,L);o1=vec4(N,vI.y+e*0.);o2=vec4(p,mm);}`;
export const SV=`in vec4 aM;out float vD;uniform float uT;void main(){vec4 w=modelMatrix*vec4(position,1.);if(aM.x>8.5&&aM.x<10.5)w.y-=1e4;gl_Position=projectionMatrix*viewMatrix*w;vD=gl_Position.z;}`;
export const SF=`in float vD;out vec4 o;void main(){o=vec4(vD,0,0,1);}`;
export const FS=`out vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export const COMP=`
layout(location=0)out vec4 o;layout(location=1)out vec4 oV;in vec2 v;uniform sampler2D g0,g1,g2,sh;uniform mat4 iVP,uPrev,uSM;uniform vec3 cam,sunV,sunD,shadowC,lightC;uniform vec2 res;uniform float uT,night,uSky,shadowOn;
uniform vec4 bP[48];uniform vec2 bT[48];uniform int nB; // 位置+速度, 时刻+最大半径
uniform vec4 skyO;  // 天空染色起点方向 + 时刻
uniform float sunR,sunUp,uBoil,uDim;uniform vec4 fogC;
${NOISE}
float streak(vec2 p){return n2(p)*.6+n2(p*vec2(2.3,1.9)+7.)*.4;}
vec3 skyCol(vec3 d,vec3 S){
 float a=acos(clamp(dot(d,S),-1.,1.));vec3 X=normalize(cross(S,vec3(0,1,.01))),Y=cross(X,S);float th=atan(dot(d,Y),dot(d,X));
 float cl=th*18.,r=a*7.;float s1=streak(vec2(cl*1.2,r*.8+h11(floor(cl))*4.)),s2=streak(vec2(cl*3.1+3.,r*2.2));
 float az=atan(d.x,-d.z);vec3 c;
 vec2 hs=mat2(.87,.5,-.5,.87)*vec2(az,d.y)*vec2(1.);float h1=streak(hs*vec2(5.,46.)),h2=streak(hs*vec2(9.,90.)+5.);
 if(uSky<.5){float y=clamp(d.y*1.35+(h1-.5)*.32,0.,1.);c=mix(vec3(1.,.90,.50),vec3(.38,.84,.98),smoothstep(.0,.28,y));c=mix(c,vec3(.05,.42,.95),smoothstep(.22,.62,y));c=mix(c,vec3(.02,.20,.78),smoothstep(.6,1.,y));c*=.86+.3*h2;}
 else if(uSky<1.5||uSky>2.5){float y=a+(s1-.5)*.38+(s2-.5)*.18;c=mix(vec3(1.,.97,.62),vec3(1.,.80,.16),smoothstep(.05,.32,y));c=mix(c,vec3(1.,.50,.06),smoothstep(.3,.72,y));c=mix(c,vec3(.97,.27,.20),smoothstep(.68,1.05,y));
   if(uSky>2.5){c=mix(c,vec3(.98,.45,.50),smoothstep(.75,1.05,y));c=mix(c,vec3(.13,.45,.97),smoothstep(1.0,1.35,y+(h1-.5)*.4));}else c=mix(c,vec3(.80,.16,.42),smoothstep(1.05,1.5,y));c*=.90+.22*s2;}
 else{float y=clamp(d.y+(h1-.5)*.35,0.,1.);c=mix(vec3(.06,.28,.95),vec3(.02,.06,.55),smoothstep(0.,.55,y));c=mix(c,vec3(.01,.02,.28),smoothstep(.5,1.,y));c*=.70+.6*h2;c+=vec3(.0,.10,.32)*smoothstep(.62,.8,h1)*.6;
   vec2 g=vec2(az*20.,d.y*24.);vec2 i=floor(g),f=fract(g)-.5;float k=h21(i);vec2 j=(vec2(h21(i+3.),h21(i+9.))-.5)*.6;vec2 q=mat2(.85,.52,-.52,.85)*(f-j);float st=(1.-smoothstep(.02,.07,length(q*vec2(.38,1.))))*step(.45,k);c=mix(c,vec3(.93,.96,1.),st*smoothstep(-.02,.2,d.y));}
 if(sunR>0.){float w=(s2-.5)*.012;float dk=smoothstep(sunR+.006,sunR-.004,a+w);
   vec3 sc=uSky>1.5&&uSky<2.5?vec3(.97,.96,.90):mix(vec3(1.,.30,.10),vec3(1.,.16,.06),smoothstep(0.,sunR,a));c=mix(c,sc*(.95+.12*s2),dk*sunUp);if(uSky>1.5&&uSky<2.5)c+=vec3(.4,.5,.8)*exp(-max(a-sunR,0.)*9.)*.45;}
 return c;}
void main(){vec2 px=1./res;float sc=res.y/1080.;vec2 wob=(vec2(n2(v*res/sc*.045+uBoil),n2(v*res/sc*.045+40.+uBoil))-.5)*2.8*sc*px;vec2 u=v+wob;
 vec4 P=texture(g2,u);vec4 A=texture(g0,u);vec4 G=texture(g1,u);
 vec4 ndc=vec4(v*2.-1.,1.,1.);vec4 wf=iVP*ndc;vec3 rd=normalize(wf.xyz/wf.w-cam);
 float pap=.955+.05*(h21(floor(v*res))-.5)+.03*(n2(v*res*.02)-.5);
 float D=length(P.xyz-cam);bool sky=P.w<-.5;bool force=P.w>31.5;float m=mod(P.w,32.);
 // --- 勾线
 float e=0.;float R=1.15*sc;if(!sky){}
 vec2 of[4]=vec2[4](vec2(1,0),vec2(0,1),vec2(-1,0),vec2(0,-1));float dc=sky?1e4:D;
 for(int i=0;i<4;i++){vec4 q=texture(g2,u+of[i]*R*px),n=texture(g1,u+of[i]*R*px);float dq=q.w<-.5?1e4:length(q.xyz-cam);
   float a=smoothstep(.02,.06,(dq-dc)/min(dc,dq));e=max(e,a);if(!sky&&q.w>-.5){e=max(e,smoothstep(.35,.8,1.-dot(n.xyz,G.xyz))*.75);if(abs(n.w-G.w)>.0004)e=max(e,.72);}}
 float fade=sky?1.:clamp(55./D,.22,1.);float line=clamp(max(e*mix(.62,1.,fade),A.a*fade*.95),0.,1.)*(.72+.5*n2(v*res/sc*.09));
 // --- 染色到达
 float arr=1e6;int bi=0;vec3 X=P.xyz;
 if(!sky&&!(m>8.5&&m<9.5)){float nz=(n3(X*.55)-.5)*.9+(n3(X*2.1)-.5)*.5;
  for(int i=0;i<nB;i++){vec3 d=X-bP[i].xyz;float r=length(d*vec3(1.,.85,1.));if(r<bT[i].y*(1.+nz*.35)){float a=bT[i].x+r*(1.+nz*.30)/bP[i].w;if(a<arr){arr=a;bi=i;}}}
  vec3 dd=normalize(X-bP[bi].xyz+1e-3);vec3 b3=dd*13.;float sp=n3(b3+vec3(0,length(X-bP[bi].xyz)*.12,0));arr+=(sp-.5)*.55;}
 else{float a=acos(clamp(dot(rd,skyO.xyz),-1.,1.));vec3 q=normalize(rd-skyO.xyz*dot(rd,skyO.xyz)+1e-4);arr=skyO.w+a*1.15+(n3(q*17.+a*.6)-.5)*.85+(n3(rd*30.)-.5)*.2;}
 float col=force?1.:smoothstep(0.,.07,uT-arr);float wet=force?0.:exp(-pow((uT-arr-.05)/.16,2.))*step(arr,uT);
 // --- 光影
 float nl=dot(G.xyz,sunD);float s=1.;
 if(!sky&&shadowOn>.5){vec4 q=uSM*vec4(X+G.xyz*.25,1.);vec3 z=q.xyz*.5+.5;if(all(greaterThan(z.xy,vec2(.002)))&&all(lessThan(z.xy,vec2(.998)))){vec2 jj=(vec2(n3(X*1.6),n3(X*1.6+9.))-.5)*.003;s=0.;for(int i=0;i<4;i++)s+=step(q.z-.0035,texture(sh,z.xy+jj+of[i]*.0005).r)*.25;}}
 float lit=smoothstep(-.05,.22,nl)*s;if(m>8.5&&m<10.5)lit=1.;if(force)lit=max(lit,.72);
 // --- 线稿
 vec3 bw;
 if(sky){vec2 q=mat2(.86,.5,-.5,.86)*rd.xy;float h=n2(q*vec2(300.,5.)+n2(q*5.)*1.2)*.65+n2(q*vec2(620.,9.)+4.)*.35;float g=mix(.94,.66,smoothstep(-.02,.45,rd.y));bw=vec3(mix(g,g-.27,smoothstep(.50,.72,h)));}
 else{float b=mix(.76,.965,lit);if(lit<.55){vec2 q=v*res/sc;float h=n2(mat2(.80,.6,-.6,.80)*q*vec2(.30,.022));b-=.20*smoothstep(.46,.68,h);}
   if(m>7.5&&m<8.5){b=.92-.22*smoothstep(.62,.74,n2(X.xz*vec2(.5,1.6)+uT*.6));}
   if(m<4.5&&m>3.5)b=mix(.80,.97,lit);
   b=mix(b,.93,1.-exp(-D*D/(420.*420.)));bw=vec3(b);}
 if(m>8.5&&m<9.5)bw=vec3(.95);
 bw=mix(bw,vec3(.13),line*(sky?.9:1.));bw*=pap*vec3(1.,.995,.975);
 // --- 油彩
 vec3 c;vec3 S=normalize(sunV);if(sky)c=skyCol(rd,S);
 else{vec3 a=A.rgb;float br=n3(X*vec3(2.6,.7,2.6)+G.xyz*3.);float b2=n3(X*vec3(6.,2.,6.));a*=.82+.42*br;a=mix(a,a.brg,(b2-.5)*.22);
  vec3 L=a*lightC*(1.02+.25*clamp(nl,0.,1.));vec3 K=mix(a*shadowC*1.05,shadowC*(.55+.25*br),.36);c=mix(K,L,lit);
  if(m>7.5&&m<8.5){vec3 r=reflect(rd,normalize(vec3((n2(X.xz*vec2(.35,1.1)+uT*.5)-.5)*.30,1.,(n2(X.xz*vec2(.9,.5)-uT*.4)-.5)*.2)));r.y=abs(r.y);c=mix(a,skyCol(normalize(r),S),.55)*(.75+.45*n2(X.xz*vec2(.7,2.6)));
    vec2 uu=v;vec4 cp=uPrev*vec4(X,1.);float gl=0.;c=mix(c,vec3(1.,.93,.70),smoothstep(.72,.80,n2(X.xz*vec2(.45,1.9)+uT*.7))*(night>.5?.25:.6));}
  if(night>.5){c*=force?1.06:uDim;if(m>6.5&&m<7.5)c=mix(c,vec3(1.,.72,.18)*(.8+.4*br),(1.-A.a*.8)*step(.30,h11(floor(G.w*7919.)*.13+.7)));}
  if(m>9.5&&m<10.5)c=A.rgb*(1.05+.12*br);
  if(m>8.5&&m<9.5){vec3 k=skyCol(normalize(rd+vec3(0,.12,0)),S);c=mix(k,vec3(1.,.90,.88),night>.5?.16:.52);}
  c=mix(c,fogC.rgb*(.9+.2*br),(1.-exp(-pow(D/fogC.w,2.)))*.9);
  c=mix(c,c*vec3(.22,.12,.30),clamp(line*(D<140.?.85:.4),0.,1.));}
 if(sky)c=mix(c,c*.35,e*.5);
 c=mix(c,c*1.25+vec3(.10,.04,0.),wet*.8);
 vec3 f=mix(bw,c,col);
 o=vec4(f,col);
 // 运动矢量
 vec4 pc=uPrev*vec4(sky?cam+rd*3000.:X,1.);vec2 mv=(pc.xy/pc.w*.5+.5)-v;if(force||pc.w<=0.)mv=vec2(0.);float ml=length(mv);if(ml>.07)mv*=.07/ml;
 float dirA=sky?0.:(abs(G.y)>.6?0.:1.57);oV=vec4(mv,sky?1.:0.,force?1.:0.);
}`;
export const POST=`
out vec4 o;in vec2 v;uniform sampler2D t0,t1;uniform vec2 res;uniform float uT,uBlur;${NOISE}
void main(){float sc=res.y/1080.;vec2 px=1./res;vec4 c0=texture(t0,v);vec4 V=texture(t1,v);
 vec2 q=v*res/sc;float an=V.z>.5?-.52:floor(n2(q*.010+3.)*5.+.5*h21(floor(q/46.)))*.42+.35;vec2 bd=vec2(cos(an),sin(an))*px*sc*9.*c0.a*(1.-V.w);
 vec2 mv=V.xy*uBlur;vec2 d=mv+bd*(1.-smoothstep(.004,.02,length(mv))*.7);
 // 沿笔势拖色, 每缕鬃毛偏移不同
 vec2 nn=normalize(d+1e-6);vec2 pp=vec2(-nn.y,nn.x);float ld=length(d*res/sc);float bris=n2(vec2(dot(q,pp)*.42,dot(q,nn)*.018));
 vec3 s=vec3(0);float w=0.;for(int i=0;i<13;i++){float k=(float(i)/12.-.5)+(bris-.5)*.75;vec4 c=texture(t0,v+d*k);vec4 vv=texture(t1,v+d*k);float g=1.-vv.w*.98;if(V.w>.5)g=1.;s+=c.rgb*g;w+=g;}
 vec3 c=s/max(w,.001);if(V.w>.5)c=c0.rgb;
 c=mix(c,c*(.86+.28*bris),c0.a*(1.-V.w)*.9);
 // 上色处提饱和
 float l=dot(c,vec3(.3,.59,.11));c=mix(c,mix(vec3(l),c,1.18),c0.a);
 o=vec4(c,1.);}`;
export const PV=`
in vec3 aO,aD;in vec4 aP,aC; // O 起点 D 位移方向(已乘距离) P: t0,life,size,grav  C: 颜色+hold
uniform float uT,asp;uniform mat4 VP,PJ;out vec2 vU;out vec4 vC;out float vS,vZ;
vec3 pos(float k,float h){float e=1.-exp(-k*mix(3.2,5.,step(.5,h)));return aO+aD*e+vec3(0.,-aP.w*k*k,0.);}
void main(){float k=uT-aP.x;vC=vec4(0);vU=uv;vS=aP.z*37.+aP.x;vZ=0.;if(k<0.||k>aP.y){gl_Position=vec4(9.,9.,9.,1.);return;}
 float h=aC.w;vec3 a=pos(k,h),b=pos(max(0.,k-.07-.05*h),h);bool wp=aP.w==0.;vec4 A=wp?PJ*vec4(a,1.):VP*vec4(a,1.),B=wp?PJ*vec4(b,1.):VP*vec4(b,1.);if(A.w<.3||B.w<.3){gl_Position=vec4(9.,9.,9.,1.);return;}
 vec2 sa=A.xy/A.w*vec2(asp,1.),sb=B.xy/B.w*vec2(asp,1.);vec2 d=sa-sb;float L=length(d);d=L>1e-4?d/L:vec2(.7,.7);vec2 n=vec2(-d.y,d.x);
 float w=min(aP.z*1.35/A.w,aP.w==0.?.17:.042);float len=max(L*.5,w*mix(2.6,1.25,h));len=min(len,.40);float f=1.-smoothstep(mix(.62,.86,h),1.,k/aP.y);
 vec2 c=(sa+sb)*.5;vec2 p=c+d*(uv.x-.5)*2.*len*(.4+.6*f)+n*(uv.y-.5)*2.*w*f;
 gl_Position=vec4(p/vec2(asp,1.),0.,1.);vZ=wp?0.:A.w;vC=vec4(aC.rgb,1.);}`;
export const PF=`
in vec2 vU;in vec4 vC;in float vS,vZ;out vec4 o;uniform sampler2D g2;uniform vec3 cam;uniform vec2 res;uniform float uGlow;${NOISE}
void main(){vec4 P=texture(g2,gl_FragCoord.xy/res);if(P.w>-.5&&length(P.xyz-cam)<vZ*.985-.4)discard;
 vec2 q=vU*2.-1.;float b=n2(vec2(vU.y*9.+vS,vU.x*1.6+vS));float a=1.-smoothstep(.78,1.,length(q*vec2(1.,1.))+(b-.5)*.45);if(a<.4)discard;
 vec3 c=vC.rgb*(.74+.55*b);c=mix(c,vec3(1.),uGlow*smoothstep(.6,1.,b)*.35);o=vec4(c,1.);}`;
export const FIN=`
out vec4 o;in vec2 v;uniform sampler2D t0,tx;uniform float uT,uText,uFade,uZoom,uScale,uFlash,uOut;uniform vec2 res,uTC;uniform vec3 uFC;${NOISE}
vec3 src(vec2 p){return texture(t0,p).rgb;}
void main(){vec2 d0=v-.5;vec3 c=vec3(0);float j=h21(v*res)*.6;if(abs(uZoom)>.0015){for(int i=0;i<10;i++){float k=(float(i)+j)/10.;c+=src(v-d0*uZoom*k);}c/=10.;}else c=src(v);
 if(uText>0.){vec2 q=(v-uTC)/uScale+uTC;float w=q.x*.75+(1.-q.y)*.25;float nz=(n2(q*vec2(90.,24.))-.5)*.16;float in_=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);float a0=smoothstep(0.,.05,uText*1.35-w-nz)*in_*(1.-uOut);vec4 t=texture(tx,q);float a=a0*t.a;vec4 s=texture(tx,q+vec2(-.0035,.0045));c=mix(c,vec3(.20,.03,.18),a0*s.a*.40*(1.-t.a));c=mix(c,t.rgb/max(t.a,.01),a);}
 c=mix(c,uFC,uFlash);vec2 q=v-.5;c*=1.-dot(q,q)*.42;c+=(h21(v*res+fract(uT)*91.)-.5)*.022;c*=uFade;o=vec4(clamp(c,0.,1.),1.);}`;
export const SNV=`
in vec3 aS;uniform float uT,asp;uniform mat4 VP;uniform vec3 cam;out vec2 vU;out float vZ,vK;
void main(){vec3 B=vec3(56.,34.,56.);vec3 p=aS+vec3(.018*uT+.012*sin(uT*.9+aS.y*40.),-.055*uT*(.7+.6*fract(aS.x*91.)),.006*sin(uT+aS.z*50.));p=(fract(p-cam/B)-.5)*B+cam;vec4 A=VP*vec4(p,1.);vU=uv*2.-1.;vZ=A.w;vK=fract(aS.z*77.);if(A.w<1.6){gl_Position=vec4(9.,9.,9.,1.);return;}float s=clamp(.055*(.6+.8*vK)/A.w*1.6,.0011,.011);gl_Position=vec4(A.xy/A.w+(uv-.5)*2.*s*vec2(1./asp,1.),0.,1.);}`;
export const SNF=`
in vec2 vU;in float vZ,vK;out vec4 o;uniform sampler2D g2;uniform vec3 cam;uniform vec2 res;uniform float uBW,uAm;
void main(){if(vK>uAm)discard;vec4 P=texture(g2,gl_FragCoord.xy/res);if(P.w>-.5&&length(P.xyz-cam)<vZ)discard;float r=length(vU);if(r>1.)discard;vec3 c=mix(vec3(1.,.99,.97),vec3(.45),uBW*smoothstep(.62,.85,r));o=vec4(c,1.);}`;
