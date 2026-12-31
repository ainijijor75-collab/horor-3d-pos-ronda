// EFEK VISUAL yang bisa diatur per adegan. Kekuatan dari naskah.json > "visual":
//   {"blur":[[0,1]], "glitch":[["kaget",0],["kaget+0.1",1],["kaget+0.5",0]]}   0 = mati, 1 = normal, boleh lebih dari 1.
import * as T from 'three';
export const BAWAAN={blur:1,pantulan:1,bayangan:1,lensa:.4,kulit:1,silau:1,kabut:.3,glitch:0,grain:1};
export const TEMPEL={value:0};                       // dipakai bahan kulit (SSS)
// nilai efek n pada waktu t; window.FX={blur:0} memaksa nilai (untuk perbandingan)
export const nilai=(JD,n,t)=>{const f=window.FX||{};if(n in f)return f[n];const P=(JD.visual||{})[n];if(!P||!P.length)return BAWAAN[n];if(t<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(t<P[i][0]){const [a,x]=P[i-1],[b,y]=P[i];return x+(y-x)*(t-a)/(b-a)}return P.at(-1)[1]};
// ---- kulit tembus cahaya: cahaya membungkus tepi bayangan dan memerah di peralihannya
export const kulitHidup=m=>{const o=m.onBeforeCompile;m.onBeforeCompile=s=>{o&&o(s);s.uniforms.uSSS=TEMPEL;const a='reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );',c=T.ShaderChunk.lights_physical_pars_fragment;if(!c.includes(a))throw Error('chunk kulit berubah');
 s.fragmentShader='uniform float uSSS;\n'+s.fragmentShader.replace('#include <lights_physical_pars_fragment>',c.replace(a,`float nlR=dot(geometryNormal,directLight.direction);vec3 wr=vec3(.55,.24,.16)*uSSS;vec3 bungkus=pow(clamp((vec3(nlR)+wr)/(1.+wr),0.,1.),1.+wr*.6);
 float tembus=pow(clamp(dot(geometryViewDir,-normalize(directLight.direction+geometryNormal*.35)),0.,1.),4.)*uSSS;reflectedLight.directDiffuse+=(bungkus+vec3(.42,.10,.05)*tembus)*directLight.color*diffuseBRDF*(1.-F);`))}};
// ---- bayangan: bahan kedalaman yang ikut melengkung bersama jalan
export const bahanBayang=(m,BD,NK)=>{const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:m.alphaTest?m.map:null,alphaTest:m.alphaTest||0,side:T.DoubleSide});d.onBeforeCompile=s=>{s.uniforms.uB=BD;s.uniforms.uN=NK;s.vertexShader='uniform float uB,uN;\n'+s.vertexShader.replace('#include <project_vertex>',`vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
wq=modelMatrix*wq;wq.x+=uB*wq.z*wq.z;{float zb=max(wq.z,0.);wq.y+=uN*zb*zb/(zb+6.);}vec4 mvPosition=viewMatrix*wq;gl_Position=projectionMatrix*mvPosition;`)};return d};
// ---- pass pantulan dan blur gerak
export const EU={vw:{value:new T.Matrix4()},pvp:{value:new T.Matrix4()},uP:{value:1},uM:{value:1},dD:{value:0},tR:{value:null}};
// jalan: daerah lantai basah; ikut: titik yang menempel di kendaraan atau tangan; lekat: titik itu bergerak bersama kamera
export const buat=(pas,NOISE,jalan='wp.x>-1.98&&wp.x<5.38&&wp.z<.6',{ikut='z0<2.2&&wp.y>.12&&abs(wp.x)<.75&&wp.z>-1.15',dekat='1.25',lekat=false}={})=>({
 // pantulan ruang layar di aspal basah (setengah resolusi)
 pantul:pas(NOISE+`uniform mat4 vw;uniform float uP;void main(){gl_FragColor=vec4(0.);if(uP<=0.)return;vec3 e=vp(v);if(-e.z>60.)return;vec3 wp=(cw*vec4(e,1.)).xyz;if(!(abs(wp.y)<.045+length(e)*.002&&${jalan}))return;
vec2 ju=vec2(wp.x,wp.z-uD);float pud=smoothstep(.47,.60,fbm(vec3(ju*vec2(.9,.42),4.)));vec3 rd=normalize(wp-cam);float far=length(e);
vec3 w1=vec3(ju*9.,time*3.);vec2 rp=(vec2(ns(w1),ns(w1+17.))-.5)*mix(.085,.035,pud)*smoothstep(26.,3.,far);vec3 N=normalize(vec3(rp.x,1.,rp.y));vec3 r=reflect(rd,N);r.y=abs(r.y);
float t=.12*(1.+ign(gl_FragCoord.xy)*.35);vec3 c=vec3(0.);float ok=0.;for(int i=0;i<30;i++){vec3 p=wp+r*t;vec4 q=vw*vec4(p,1.);vec4 k=pj*q;vec2 u=k.xy/k.w*.5+.5;if(k.w<=0.||u.x<0.||u.x>1.||u.y>1.||u.y<0.)break;float zs=-vp(u).z,zp=-q.z;float d=zp-zs;if(d>.02&&d<.35+t*.30&&zs>${dekat}){vec2 g=smoothstep(vec2(0.),vec2(.07),u)*smoothstep(vec2(1.),vec2(.93),u);c=min(texture2D(tC,u).rgb,vec3(9.));ok=g.x*g.y;break;}t*=1.235;if(t>75.)break;}
float F=mix(.05,1.,pow(1.-clamp(-rd.y,0.,1.),3.2));gl_FragColor=vec4(c*ok*F*mix(.30,1.15,pud)*uP,pud);}`,EU),
 // gabung pantulan + blur gerak dari perpindahan kamera dan dunia
 gerak:pas(`uniform sampler2D tR;uniform mat4 pvp;uniform float uM,dD;
vec3 amb(vec2 u){vec2 e=2./res;vec3 s=texture2D(tR,u).rgb*2.;s+=texture2D(tR,u+vec2(0.,2.2*e.y)).rgb+texture2D(tR,u-vec2(0.,2.2*e.y)).rgb+texture2D(tR,u+vec2(e.x,4.*e.y)).rgb*.7+texture2D(tR,u-vec2(e.x,4.*e.y)).rgb*.7;return texture2D(tC,u).rgb+s/5.4;}
void main(){vec3 c=amb(v);if(uM<=0.){gl_FragColor=vec4(c,1.);return;}vec3 e=vp(v);float z0=-e.z;vec3 wp=(cw*vec4(e,1.)).xyz;bool ikut=${ikut};${lekat?'if(ikut){gl_FragColor=vec4(c,1.);return;}':''}vec4 k=pvp*vec4(wp-(ikut?vec3(0.):vec3(0.,0.,dD)),1.);if(k.w<=.01){gl_FragColor=vec4(c,1.);return;}vec2 vl=(v-(k.xy/k.w*.5+.5))*uM;float L=length(vl);vl*=min(1.,.10/max(L,1e-5));if(L*res.y<1.2){gl_FragColor=vec4(c,1.);return;}
float j=ign(gl_FragCoord.xy)-.5,w=1.;for(int i=0;i<10;i++){vec2 u=v+vl*((float(i)+.5+j)/10.-.5);if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)continue;float zi=-vp(u).z;float a=(!ikut&&zi<${dekat})?0.:1.;c+=min(amb(u),vec3(12.))*a;w+=a;}gl_FragColor=vec4(c/w,1.);}`,EU)});
// ---- potongan untuk shader komposit
export const KU={uL:{value:0},uX:{value:0},uG:{value:1},uS:{value:1},fl:{value:[0,1,2].map(()=>new T.Vector4(0,0,0,0))}};
export const kompKepala=`uniform float uL,uX,uG,uS;uniform vec4 fl[3];
float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float bt(vec2 u,float s,float a){vec2 g=u*s,id=floor(g);float r=h1(id+a),lf=.35+.65*h1(id+a+3.);vec2 f=fract(g)-.5-(vec2(h1(id+a+5.),h1(id+a+9.))-.5)*.55;f.y*=.80;float umur=fract(time*.11*lf+r);float R=.05+.20*h1(id+a+7.);return smoothstep(R,0.,length(f))*step(.62,r)*smoothstep(0.,.04,umur)*smoothstep(1.,.75,umur);}
float al(vec2 u){float n=6.,c=floor(u.x*n),r=h1(vec2(c,2.)),x=fract(u.x*n)-.5+.16*sin(u.y*9.+r*9.)+.05*sin(u.y*31.),y=fract(u.y*.55+time*(.07+.16*r)+r*7.);float k=smoothstep(.075,0.,length(vec2(x,(y-.05)*7.)))*1.3+smoothstep(.05,0.,abs(x))*smoothstep(.02,.06,y)*smoothstep(.42,.08,y)*.35;return k*step(.60,r);}
float air(vec2 u){return bt(u,7.,0.)+.55*bt(u+4.3,15.,2.)+al(u);}
float buti(vec2 p,float s){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i+s),h1(i+s+vec2(1.,0.)),f.x),mix(h1(i+s+vec2(0.,1.)),h1(i+s+vec2(1.,1.)),f.x),f.y);}`;
// v: koordinat sampel yang digeser oleh air di lensa dan glitch; gl_: besar pecah warna
export const kompUV=`vec2 nA=vec2(0.);if(uL>0.){vec2 u=vec2(v.x*res.x/res.y,v.y);float e=.0025,a=air(u);if(a>0.001||true){nA=vec2(air(u+vec2(e,0.))-a,air(u+vec2(0.,e))-a);v-=clamp(nA*uL,-.6,.6)*.09;}}
float pecah=0.;if(uX>0.){float f=floor(gt*14.),y=floor(v.y*mix(9.,34.,h1(vec2(f,1.))));float q=step(1.-.42*uX,h1(vec2(y,f)));v.x+=q*(h1(vec2(y,f+3.))-.5)*.16*uX;v.x+=sin(v.y*42.+gt*31.)*.0035*uX;v.y+=step(.86,h1(vec2(f,9.)))*(h1(vec2(f,4.))-.5)*.05*uX;pecah=(.006+.016*h1(vec2(f,7.)))*uX;}v=clamp(v,.001,.999);`;
export const kompSilau=`if(uS>0.)for(int i=0;i<3;i++){if(fl[i].z<=0.)continue;vec2 fu=(fl[i].xy-.5)/1.+.5;float vis=1.;if(fl[i].w>0.){vis=0.;for(int k=0;k<4;k++){vec2 o=vec2(float(k)-1.5,float((k*2)-3)*.5)*.002;vis+=step(fl[i].w-.7,-vp(clamp(fu+o,.001,.999)).z)*.25;}}float I=fl[i].z*vis*uS;vec2 d=(v0-fu)*vec2(res.x/res.y,1.);float r=length(d);
c+=I*vec3(1.,.93,.80)*(.0022/(r*r+.0022)*.55+.010/(r+.07));c+=I*vec3(.45,.68,1.)*exp(-abs(d.y)*230.)*exp(-abs(d.x)*4.2)*.55;float an=atan(d.y,d.x);c+=I*vec3(1.,.9,.75)*pow(abs(cos(an*3.+.5)),90.)*exp(-r*18.)*.14;
vec2 ax=(.5-fu)*vec2(res.x/res.y,1.);for(int g=0;g<4;g++){float s=.55+float(g)*.48;vec2 p=d-ax*s;float R=.018+.020*float((g*3)-(g/2)*4);R=abs(R)+.012;float dd=length(p);c+=I*(g==1?vec3(.25,.6,.5):g==2?vec3(.7,.35,.2):vec3(.3,.4,.8))*(smoothstep(R,R*.86,dd)*.012+smoothstep(R*.12,0.,abs(dd-R))*.014);}}`;
export const kompGrain=`if(uX>0.){float ln=step(.5,fract(v0.y*res.y/4.));c*=1.-.10*uX*ln;float f=floor(gt*14.);c+=step(1.-.05*uX,h1(vec2(floor(v0.y*90.),f+8.)))*vec3(.16,.18,.20)*uX;}
if(uG>0.){vec2 p=v0*res*(1920./res.y);float s=floor(gt*24.)*7.13;vec3 g=vec3(buti(p/1.7,s),buti(p/1.7+31.,s),buti(p/1.9+77.,s))-.5;g=mix(vec3(dot(g,vec3(.34,.5,.16))*1.5),g,.28);g+=(buti(p/3.4,s+5.)-.5)*.45;float Lm=dot(c,vec3(.2126,.7152,.0722));c+=g*.085*uG*(.30+.70*smoothstep(0.,.22,Lm))*(1.-.62*smoothstep(.35,.95,Lm));}`;
