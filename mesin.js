// MESIN UMUM horor 3D: tidak berisi cerita, latar, atau tokoh apa pun. Dipakai dari main.js (lihat main.js bawaan).
// Isi: bahan, model, lampu berkabut, hujan/debu, langit, efek per adegan (efek.js), pascaproses, dan kamera berbasis pose.
import * as T from 'three';
import * as FX from './efek.js';
import {smin,smax,cap,ell,jaring} from './sdf.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const Q=new URLSearchParams(location.search),W=+(Q.get('w')||1080),H=+(Q.get('h')||1920);
const R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H);document.body.appendChild(R.domElement);
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.shadowMap.autoUpdate=false;R.toneMapping=T.NoToneMapping;R.outputColorSpace=T.LinearSRGBColorSpace;
await Promise.all(['bold 40px Poppins','40px Poppins'].map(f=>document.fonts.load(f)));
const S=new T.Scene(),C=new T.PerspectiveCamera(66,W/H,.04,140),V=(x,y,z)=>new T.Vector3(x,y,z);S.add(C);
let sd=11;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647},rr=(a,b)=>a+(b-a)*rnd();
const h2=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)},vn=(x,y)=>{let i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return (h2(i,j)*(1-f)+h2(i+1,j)*f)*(1-g)+(h2(i,j+1)*(1-f)+h2(i+1,j+1)*f)*g};
const n1=(t,s)=>vn(t,s*17.3)*2-1,ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
const JD=await (await fetch('jadwal.json')).json(),K=JD.kunci;window.K=K;
const U={time:{value:0},kilat:{value:0}};
const NOISE=`float hs(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}\n`;

const tl=new T.TextureLoader();
async function tex(n,rep=1,ry){const o={};for(const [k,m] of [['map','Diffuse'],['normalMap','nor_gl'],['roughnessMap','Rough']]){const t=await tl.loadAsync(`tex/${n}_${m}.jpg`);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,ry||rep);t.anisotropy=8;if(k=='map')t.colorSpace=T.SRGBColorSpace;o[k]=t}return o}
const RIM={value:.04},RIMC={value:new T.Color(.55,.75,1)};
function rich(m,{rim=.25,noda=0,wet=0}={}){m.onBeforeCompile=s=>{s.uniforms.uRim=RIM;s.uniforms.uRimC=RIMC;s.uniforms.uDR=DR;s.uniforms.uDY=DY;
 s.uniforms.uD={value:0};
 s.vertexShader='varying vec3 vWp;\n'+s.vertexShader.replace('#include <project_vertex>',`vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
wq=modelMatrix*wq;vWp=wq.xyz;vec4 mvPosition=viewMatrix*wq;gl_Position=projectionMatrix*mvPosition;`);
 s.vertexShader=s.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n#if defined( USE_SHADOWMAP ) || NUM_SPOT_LIGHT_COORDS > 0\nworldPosition=wq;\n#endif');s.fragmentShader='varying vec3 vWp;uniform float uRim,uD;uniform vec4 uDR[3];uniform vec3 uDY;uniform vec3 uRimC;\n'+NOISE+s.fragmentShader
 .replace('#include <map_fragment>',`#include <map_fragment>
float nd=0.;${noda?`nd=smoothstep(.42,.72,fbm((vWp-vec3(0.,0.,uD))*vec3(1.3,.55,1.3)+3.))*${noda.toFixed(2)};float al=smoothstep(.5,.62,fbm(vec3(vWp.x*7.,vWp.y*.5,(vWp.z-uD)*7.)))*smoothstep(.9,2.9,vWp.y)*${noda.toFixed(2)};nd=max(nd,al);diffuseColor.rgb*=mix(vec3(1.),vec3(.50,.43,.33),nd);diffuseColor.rgb*=.82+.36*fbm((vWp-vec3(0.,0.,uD))*9.);`:''}`)
 .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*(1.-.25*nd)-${wet.toFixed(2)}*(.5+.7*ns((vWp-vec3(0.,0.,uD))*3.)),.06,1.);`)
 .replace('#include <lights_fragment_maps>',`#if defined( USE_ENVMAP ) && defined( RE_IndirectDiffuse )
vec3 ir0=irradiance,ra0=radiance;
#endif
#include <lights_fragment_maps>
#if defined( USE_ENVMAP ) && defined( RE_IndirectDiffuse )
float luar=1.;for(int i=0;i<3;i++)if(vWp.x>uDR[i].x&&vWp.x<uDR[i].y&&vWp.z>uDR[i].z&&vWp.z<uDR[i].w&&vWp.y<uDY[i])luar=.06;irradiance=mix(ir0,irradiance,luar);radiance=mix(ra0,radiance,luar);
#endif`)
 .replace('#include <opaque_fragment>',`float fr=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),3.5);outgoingLight+=uRimC*fr*uRim*${rim.toFixed(2)};\n#include <opaque_fragment>`)};m.userData.r=1;return m}

const std=(t,c=0xffffff,o={},r={})=>rich(new T.MeshStandardMaterial({...t,color:c,...o}),r);
const em=(c,k)=>rich(new T.MeshStandardMaterial({color:0x000000,emissive:c,emissiveIntensity:k}),{rim:0}); // benda menyala
// cahaya langit (waktu:'mendung'|'subuh'|'magrib') tidak masuk ke daerah ini: dalamRuang([[x0,x1,z0,z1,tinggi],...]) maks 3
const DR={value:[0,1,2].map(()=>new T.Vector4(1e4,1e4,1e4,1e4))},DY={value:V(0,0,0)},dalamRuang=L=>L.slice(0,3).forEach((b,i)=>{DR.value[i].set(b[0],b[1],b[2],b[3]);DY.value.setComponent(i,b[4]??99)});
const scaleUV=(g,k)=>{const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i));u.setXY(i,(ax>.5?p.getZ(i):p.getX(i))*k,(ay>.5?p.getZ(i):p.getY(i))*k)}return g};
class Tumpuk{constructor(){this.m=new Map()}kotak(mat,w,h,d,x,y,z,uv=.4,ry=0){const g=scaleUV(new T.BoxGeometry(w,h,d),uv);if(ry)g.rotateY(ry);g.translate(x,y,z);this.geo(mat,g)}geo(mat,g){if(!this.m.has(mat))this.m.set(mat,[]);this.m.get(mat).push(g.index?g.toNonIndexed():g)}jadi(G){for(const [mat,L] of this.m){for(const g of L)for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);const o=new T.Mesh(mergeGeometries(L),mat);o.frustumCulled=false;G.add(o)}}}
const GL=new GLTFLoader(),muat=async n=>{const s=(await GL.loadAsync(`m/${n}/${n}.gltf`)).scene;s.updateMatrixWorld(true);const P=[];s.traverse(o=>{if(o.isMesh){const m=o.material;if(!m.userData.r){if(m.alphaTest||m.transparent){m.transparent=false;m.alphaTest=.45;m.side=T.DoubleSide;m.alphaToCoverage=true}m.metalness*=.3;rich(m,{wet:.25,rim:.4})}P.push([o.geometry.clone().applyMatrix4(o.matrixWorld),m,o.name])}});return P};
const pasang=(G,P,x,y,z,ry=0,s=1,filt)=>{const g=new T.Group();for(const [ge,m,n] of P)if(!filt||filt(n)){const o=new T.Mesh(ge,m);o.frustumCulled=false;g.add(o)}g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);G.add(g);return g};
const tengah=P=>P.map(([g,m,n])=>{const h=g.clone();h.computeBoundingBox();const c=h.boundingBox.getCenter(V(0,0,0));h.translate(-c.x,-h.boundingBox.min.y,-c.z);return [h,m,n]});
const papan=(txt,bg,fg,w=512,h=128)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.font=`bold ${Math.floor(h*.58)}px Poppins`;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,h/2+4,w-30);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
const tabur=(G,P,L0)=>{for(const [pk,[g,m]] of P.entries()){const L=L0.filter((_,i)=>i%P.length==pk);if(!L.length)continue;const I=new T.InstancedMesh(g,m,L.length),D=new T.Object3D();L.forEach(([x,y,z,s],i)=>{D.position.set(x,y,z);D.rotation.set((rnd()-.5)*.2,rnd()*6.28,(rnd()-.5)*.2);D.scale.setScalar(s);D.updateMatrix();I.setMatrixAt(i,D.matrix)});I.frustumCulled=false;G.add(I)}};
// kulit manusia (dengan cahaya tembus)
const kulitManusia=()=>{const m=rich(new T.MeshStandardMaterial({color:0xffffff,roughness:.46,vertexColors:true}),{rim:.35,wet:.15});FX.kulitHidup(m);return m};
// ================= LAMPU: maksimal 4 titik dan 2 sorot ikut membentuk kabut =================
const NT=4,NS=2,LU={tp:{value:[...Array(NT)].map(()=>new T.Vector4())},tc:{value:[...Array(NT)].map(()=>V(0,0,0))},sp:{value:[...Array(NS)].map(()=>new T.Vector4())},sa:{value:[...Array(NS)].map(()=>new T.Vector4(0,-1,0,.9))},sc:{value:[...Array(NS)].map(()=>V(0,0,0))}};
const LT=[],LS=[];
// lampuTitik({warna,kuat,pos,jarak,kabut}) dan lampuSorot({...,ke,sudut,lembut,bayang}); ubah .l.intensity, .l.position, .ke di susun(t)
const lampuTitik=({warna=0xffffff,kuat=1,pos=[0,2,0],jarak=0,kabut=1}={})=>{const l=new T.PointLight(warna,kuat,jarak,1.6);l.position.set(...pos);S.add(l);const o={l,kabut,kuat};if(kabut>0){if(LT.length>=NT)console.log('Error: maksimal 4 lampu titik berkabut, pakai kabut:0');else LT.push(o)}return o};
const lampuSorot=({warna=0xfff0d8,kuat=30,pos=[0,2,0],ke=[0,0,-3],sudut=.45,lembut=.8,jarak=40,kabut=1,bayang=true}={})=>{const l=new T.SpotLight(warna,kuat,jarak,sudut,lembut,1.3);l.position.set(...pos);l.target.position.set(...ke);S.add(l,l.target);if(bayang){l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.camera.near=.15;l.shadow.camera.far=jarak;l.shadow.bias=-.0012;l.shadow.normalBias=.025;l.shadow.radius=2.5}const o={l,ke:l.target.position,kabut,kuat};if(LS.length>=NS)console.log('Error: maksimal 2 lampu sorot');else LS.push(o);return o};
const hemi=new T.HemisphereLight(0x2c3a4c,0x17130f,.22);S.add(hemi);const petir=new T.DirectionalLight(0xc4d6ff,0);petir.position.set(-3,6,4);S.add(petir);
const warnaL=l=>l.visible?V(l.color.r,l.color.g,l.color.b):V(0,0,0);
function salinLampu(){for(let i=0;i<NT;i++){const o=LT[i];if(!o||!o.l.visible){LU.tp.value[i].w=0;continue}LU.tp.value[i].set(o.l.position.x,o.l.position.y,o.l.position.z,o.l.intensity*o.kabut);LU.tc.value[i].copy(warnaL(o.l))}
 for(let i=0;i<NS;i++){const o=LS[i];if(!o||!o.l.visible){LU.sp.value[i].w=0;continue}const d=o.ke.clone().sub(o.l.position).normalize();o.l.target.updateMatrixWorld();LU.sp.value[i].set(o.l.position.x,o.l.position.y,o.l.position.z,o.l.intensity*o.kabut);LU.sa.value[i].set(d.x,d.y,d.z,Math.cos(o.l.angle));LU.sc.value[i].copy(warnaL(o.l))}}
const GLSLL=`uniform vec4 tp[4],sp[2],sa[2];uniform vec3 tc[4],sc[2];`;
// ================= WAKTU: mendung, subuh, magrib =================
// senja('magrib') menggantikan langit(): langit berawan, cahaya langit dari segala arah, matahari rendah berbayangan, dan warna udara jauh.
const WAKTU={mendung:{atas:[.30,.335,.37],cakra:[.50,.53,.555],tepi:[.46,.485,.50],awan:.55,rona:0,mt:[.9,.92,.95],kuat:.55,arah:[-.35,.80,-.45],env:.62,udara:[.30,.325,.345],tebal:.85,gambar:{angkat:[-.004,.001,.004],gamma:[.98,1,1.01],kali:[.97,1,1.02],sat:.62,terang:1.0,udara:[.25,.272,.29],tebal:.75,kabut:.8}},
 subuh:{atas:[.026,.046,.088],cakra:[.085,.120,.175],tepi:[.235,.205,.215],awan:.45,rona:.45,mt:[1,.62,.48],kuat:.16,arah:[.55,.06,-1],env:.75,udara:[.075,.096,.130],tebal:1.5,gambar:{angkat:[-.004,.002,.010],gamma:[.98,1.01,1.05],kali:[.95,1,1.07],sat:.70,terang:1.75,udara:[.062,.080,.108],tebal:1.25,kabut:1.3}},
 magrib:{atas:[.050,.062,.115],cakra:[.235,.150,.150],tepi:[.88,.34,.115],awan:.60,rona:1.15,mt:[1,.46,.20],kuat:2.1,arah:[-.60,.13,-1],env:.62,udara:[.215,.125,.095],tebal:.9,gambar:{angkat:[-.004,.001,.010],gamma:[1,1,1.02],kali:[1.05,.99,.97],sat:.90,terang:1.4,udara:[.165,.100,.083],tebal:.9,kabut:1}}};
let matahari=null;const SJ={at:{value:V(0,0,0)},ck:{value:V(0,0,0)},tp2:{value:V(0,0,0)},mw:{value:V(1,1,1)},ma:{value:V(0,1,0)},aw:{value:.5},rn:{value:0}};
function senja(nama,{arah,awan,kuat=1,bayang=14}={}){const w=WAKTU[nama];if(!w)throw Error('waktu tidak dikenal: '+nama+' (pilih mendung, subuh, magrib)');const a=V(...(arah||w.arah)).normalize();SJ.at.value.set(...w.atas);SJ.ck.value.set(...w.cakra);SJ.tp2.value.set(...w.tepi);SJ.mw.value.set(...w.mt);SJ.ma.value.copy(a);SJ.aw.value=awan??w.awan;SJ.rn.value=w.rona;
 const fs=NOISE+`varying vec3 d;uniform vec3 at,ck,tp2,mw,ma;uniform float aw,rn,time,kilat;float aw5(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*ns(p);p=p*2.07+7.1;a*=.52;}return s;}
void main(){vec3 r=normalize(d);float y=max(r.y,0.);float ar=max(dot(normalize(vec3(r.x,0.,r.z)+1e-5),normalize(vec3(ma.x,0.,ma.z)+1e-5)),0.);vec3 k=mix(ck,at,smoothstep(.0,.62,y));k=mix(k,tp2*mix(.42,1.,pow(ar,1.6)),exp(-y*mix(9.,5.,ar*rn)));
vec2 q=r.xz/(y+.16);float c1=aw5(vec3(q*.85+vec2(time*.006,0.),time*.004)),c2=aw5(vec3(q*2.3+5.+vec2(time*.010,0.),1.7));float c=smoothstep(.62-aw*.42,.80,c1*.72+c2*.34);float tb=aw5(vec3(q*.85+ma.xz*.10+vec2(time*.006,0.),time*.004));float ld=clamp((c1-tb)*5.+.45,0.,1.);
vec3 gl=mix(ck,at,.35)*.62,tr=mix(ck*1.12,tp2*1.35+mw*.10,clamp(rn,0.,1.)*pow(ar,1.2)*exp(-y*2.6));k=mix(k,mix(gl,tr,ld),c*mix(.88,.55,exp(-y*7.)));
float s=max(dot(r,ma),0.);k+=mw*rn*(pow(s,7.)*.20+pow(s,60.)*.45+pow(s,900.)*3.)*(1.-c*.72);if(r.y<0.)k=mix(k,tp2*.28,smoothstep(0.,-.12,r.y));k+=kilat*vec3(.45,.55,.8)*(.10+pow(c1,2.2)*1.2);gl_FragColor=vec4(k,1.);}`;
 const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{...U,...SJ},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);}',fragmentShader:fs});const s=new T.Mesh(new T.SphereGeometry(60,32,20),m);s.frustumCulled=false;s.renderOrder=-10;S.add(s);
 const sE=new T.Scene();sE.add(new T.Mesh(s.geometry,m));const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(sE,.02,.1,100).texture;S.environmentIntensity=w.env;hemi.intensity=.10;
 matahari=new T.DirectionalLight(new T.Color(...w.mt),w.kuat*kuat*3);matahari.castShadow=true;const c=matahari.shadow.camera;c.left=c.bottom=-bayang;c.right=c.top=bayang;c.near=1;c.far=90;matahari.shadow.mapSize.set(2048,2048);matahari.shadow.bias=-.0009;matahari.shadow.normalBias=.05;matahari.shadow.radius=nama=='magrib'?3.5:7;matahari.userData={arah:a,maju:bayang*.55};S.add(matahari,matahari.target);SUASANA[nama]=w.gambar;CU.lgt.value=nama=='mendung'?.35:.72;UJ.value.copy(SJ.tp2.value).multiplyScalar(w.rona*.42);UA.value.copy(a);DT.value=nama=='mendung'?.0018:nama=='subuh'?.0010:.0016;return {matahari,langit:s}}
const UJ={value:V(0,0,0)},UA={value:V(0,1,0)},DT={value:0};
function ikutMatahari(cam){if(!matahari)return;const u=matahari.userData,f=V(0,0,-1).applyQuaternion(cam.quaternion);f.y=0;f.normalize();const p=cam.position.clone().addScaledVector(f,u.maju),k=u.maju/14;p.set(Math.round(p.x/k)*k,0,Math.round(p.z/k)*k);matahari.target.position.copy(p);matahari.position.copy(p).addScaledVector(u.arah,45);matahari.target.updateMatrixWorld()}
// ================= LANGIT dan PARTIKEL =================
function langit({bawah=[.006,.009,.012],atas=[.007,.010,.016],awan=1.6}={}){const u={...U,ba:{value:V(...bawah)},at:{value:V(...atas)}};const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:u,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);}',fragmentShader:NOISE+`varying vec3 d;uniform vec3 ba,at;uniform float time,kilat;void main(){vec3 r=normalize(d);float c=fbm(vec3(r.xz/(abs(r.y)+.25)*1.6,time*.03));float hz=exp(-max(r.y,0.)*4.);vec3 k=at*(.4+${awan.toFixed(2)}*c)+ba*hz;k+=kilat*vec3(.45,.55,.8)*(.10+pow(c,2.2)*1.5);gl_FragColor=vec4(k,1.);}`});const s=new T.Mesh(new T.SphereGeometry(60,24,16),m);s.frustumCulled=false;s.renderOrder=-10;S.add(s);return u}
const inst=(N,vs,fs,un)=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));g.setIndex([0,1,2,0,2,3]);for(const n of ['a','b']){const a=new Float32Array(N*4);for(let i=0;i<N*4;i++)a[i]=rnd();g.setAttribute(n,new T.InstancedBufferAttribute(a,4))}g.instanceCount=N;const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:un,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:'attribute vec4 a,b;varying vec3 vC;varying vec2 vU;\n'+vs,fragmentShader:'varying vec3 vC;varying vec2 vU;\n'+fs}));m.frustumCulled=false;m.renderOrder=6;S.add(m);return m};
const PU={time:U.time,kilat:U.kilat,cam:{value:V(0,0,0)},...LU,at:{value:[0,1,2].map(()=>new T.Vector4(1e4,1e4,1e4,1e4))},ay:{value:V(0,0,0)},kr:{value:1}};
const CHY=GLSLL+`uniform float time,kilat,kr;uniform vec3 cam,ay;uniform vec4 at[3];vec3 cahaya(vec3 p){vec3 c=vec3(.55,.7,.9)*(.014+kilat);for(int i=0;i<4;i++){vec3 l=tp[i].xyz-p;c+=tc[i]*tp[i].w*.014/(.5+dot(l,l)*.22);}for(int i=0;i<2;i++){vec3 h=p-sp[i].xyz;float d=length(h);c+=sc[i]*sp[i].w*.030*smoothstep(sa[i].w,mix(sa[i].w,1.,.5),dot(h/max(d,.01),sa[i].xyz))/(.8+d*d*.10);}return c;}
float teduh(vec3 p){float k=1.;for(int i=0;i<3;i++)if(p.x>at[i].x&&p.x<at[i].y&&p.z>at[i].z&&p.z<at[i].w&&p.y<ay[i])k=0.;return k;}\n`;
// hujan({jumlah, teduh:[[x0,x1,z0,z1,tinggi],...]}) : daerah teduh (dalam rumah, di bawah atap) tidak kena hujan, maks 3
function hujan({jumlah=8500,teduh=[],percik=2200}={}){teduh.slice(0,3).forEach((b,i)=>{PU.at.value[i].set(b[0],b[1],b[2],b[3]);PU.ay.value.setComponent(i,b[4]??99)});
 const a=inst(jumlah,CHY+`void main(){vec3 L=vec3(12.,8.,16.);vec3 p=a.xyz*L;p.y-=time*(8.+a.w*2.5);p.x+=time*.6;vec3 o=vec3(cam.x,2.8,cam.z)-L*.5;p=mod(p-o,L)+o;float d=distance(p,cam);vec3 vel=normalize(vec3(.6,-9.,.4));vec3 sd=normalize(cross(vel,p-cam));vec3 q=p-vel*position.y*(.24+.16*b.x)+sd*position.x*(.0016+.0009*d);vC=cahaya(p)*smoothstep(.45,1.3,d)*teduh(p)*kr;if(p.y<0.)vC*=0.;vU=vec2(position.x+.5,position.y);gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,`void main(){float e=smoothstep(0.,.3,vU.y)*smoothstep(1.,.6,vU.y)*(1.-abs(vU.x*2.-1.));gl_FragColor=vec4(vC*e*.42,1.);}`,PU);
 const b=inst(percik,CHY+`void main(){float Tt=.26+.16*b.x,ph=time/Tt+a.w,t=fract(ph)*Tt,id=floor(ph);vec2 r=fract(sin(vec2(id*12.98+a.x*78.2,id*39.3+a.y*11.1))*43758.5);vec3 p=vec3(cam.x+(r.x-.5)*11.,0.,cam.z+(r.y-.5)*14.);float tk=teduh(p+vec3(0.,.01,0.));vec3 v=vec3((b.y-.5)*1.2,1.0+b.z,(a.z-.5)*1.2);p+=v*t-vec3(0.,4.9*t*t,0.);vec3 f=normalize(cam-p),x=normalize(cross(vec3(0,1,0),f)),y=cross(f,x);float sz=.006+.0011*distance(cam,p);p+=(x*position.x+y*position.y)*sz;vC=cahaya(p)*(1.-t/Tt)*tk*kr;vU=vec2(position.x+.5,position.y);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,`void main(){float d=length(vU-.5);gl_FragColor=vec4(vC*smoothstep(.5,.1,d)*.55,1.);}`,PU);return [a,b]}
// debu melayang untuk ruang tertutup, hanya terlihat saat kena cahaya
function debu({jumlah=500,ukuran=.0035}={}){return inst(jumlah,CHY+`void main(){vec3 L=vec3(5.,3.,6.);vec3 p=a.xyz*L+vec3(sin(time*.21+b.x*9.),time*-.02+.2*sin(time*.17+b.y*9.),cos(time*.19+b.z*9.))*.25;vec3 o=cam-L*.5;p=mod(p-o,L)+o;vec3 f=normalize(cam-p),x=normalize(cross(vec3(0,1,0),f)),y=cross(f,x);p+=(x*position.x+y*(position.y-.5))*${ukuran.toFixed(4)}*(.5+b.w);vC=cahaya(p)*smoothstep(.25,.8,distance(p,cam));vU=vec2(position.x+.5,position.y);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,`void main(){float d=length(vU-.5);gl_FragColor=vec4(vC*smoothstep(.5,.0,d)*1.6,1.);}`,PU)}
// ================= PASCAPROSES =================
const HF={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false},RT=(w,h)=>new T.WebGLRenderTarget(w,h,HF);
const rt=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:4});rt.depthTexture=new T.DepthTexture(W,H,T.UnsignedIntType);
const hw=W>>1,hh=H>>1,rAO=RT(hw,hh),rAO2=RT(hw,hh),rV=RT(hw,hh),B1=[RT(W>>2,H>>2),RT(W>>2,H>>2)],B2=[RT(W>>3,H>>3),RT(W>>3,H>>3)],B3=[RT(W>>5,H>>5),RT(W>>5,H>>5)];
const PS=new T.Scene(),PC=new T.OrthographicCamera(-1,1,1,-1,0,1),qm=new T.Mesh(new T.PlaneGeometry(2,2));qm.frustumCulled=false;PS.add(qm);
const G={tC:{value:rt.texture},tD:{value:rt.depthTexture},ip:{value:new T.Matrix4()},pj:{value:new T.Matrix4()},cw:{value:new T.Matrix4()},cam:PU.cam,time:U.time,kilat:U.kilat,...LU,uD:{value:0},uK:{value:0},uI:{value:0},bs:{value:new T.Vector4(1,-1,1,-1)},res:{value:new T.Vector2(W,H)}};
const pas=(fs,un={})=>new T.ShaderMaterial({uniforms:{...G,...un},depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 v;uniform sampler2D tC,tD;uniform mat4 ip,pj,cw;uniform vec3 cam;uniform vec4 bs;uniform float time,kilat,uD,uK,uI;uniform vec2 res;${GLSLL}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 vp(vec2 u){vec4 e=ip*vec4(u*2.-1.,texture2D(tD,u).r*2.-1.,1.);return e.xyz/e.w;}\n`+fs});
const mAO=pas(`void main(){vec3 p=vp(v);if(-p.z>40.){gl_FragColor=vec4(1.,40.,0.,1.);return;}vec2 e=2./res;vec3 r=vp(v+vec2(e.x,0.)),l=vp(v-vec2(e.x,0.)),u=vp(v+vec2(0.,e.y)),d=vp(v-vec2(0.,e.y));vec3 dx=abs(r.z-p.z)<abs(p.z-l.z)?r-p:p-l,dy=abs(u.z-p.z)<abs(p.z-d.z)?u-p:p-d;vec3 n=normalize(cross(dx,dy));
float a=ign(gl_FragCoord.xy)*6.283,o=0.;float R=.34;float s=R*pj[1][1]*.5/-p.z;s=min(s,.22);for(int i=0;i<11;i++){float f=(float(i)+.5)/11.;float g=a+float(i)*2.39996;vec2 q=v+vec2(cos(g)*res.y/res.x,sin(g))*s*f;vec3 w=vp(q)-p;float L=length(w);o+=max(0.,dot(w,n)/max(L,.001)-.12)*smoothstep(R*1.6,R*.4,L);}
gl_FragColor=vec4(clamp(1.-o/11.*2.3,0.,1.),-p.z,0.,1.);}`);
const blur4=pas(`uniform sampler2D t0;void main(){vec2 e=2./res;vec4 c=texture2D(t0,v);float s=0.,w=0.;for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++){vec4 q=texture2D(t0,v+vec2(x,y)*e);float k=exp(-abs(q.g-c.g)*14.);s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,c.g,0.,1.);}`,{t0:{value:rAO.texture}});

const mV=pas(NOISE+`uniform float dns,dt0;uniform vec3 uj,ua;float hg(float c,float g){return (1.-g*g)/pow(1.+g*g-2.*g*c,1.5)*.0796;}
void main(){vec3 e=vp(v);vec3 wp=(cw*vec4(e,1.)).xyz;vec3 rd=wp-cam;float D=min(length(rd),34.);rd=normalize(rd);float j=ign(gl_FragCoord.xy+fract(time*7.)*53.);vec3 s=vec3(0.);const int N=24;float pt=0.;
for(int i=0;i<N;i++){float f=(float(i)+j)/float(N);float t=D*f*mix(1.,f,.6);float dt=t-pt;pt=t;vec3 p=cam+rd*t;float den=(.25+1.3*fbm(p*vec3(.45,.8,.45)+vec3(time*.25,0.,0.)))*dns;float bw=exp(-max(p.y,0.)*2.4)*smoothstep(.5,2.5,t),ge=smoothstep(.38,.74,fbm(vec3(p.x*.42+time*.16,p.y*1.6-time*.05,p.z*.42)));den+=uK*bw*ge*9.;s+=uK*bw*ge*dt*vec3(.022,.026,.030)*.5;
for(int k=0;k<4;k++){if(tp[k].w<=0.)continue;vec3 l=tp[k].xyz-p;float d=length(l);s+=tc[k]*tp[k].w*den*dt*.00022*(.4+1.6*hg(dot(l/d,rd),.6))/(.35+d*d*.13);}
for(int k=0;k<2;k++){if(sp[k].w<=0.)continue;vec3 h=p-sp[k].xyz;float d=length(h);float cn=smoothstep(sa[k].w,mix(sa[k].w,1.,.55),dot(h/max(d,.01),sa[k].xyz));s+=sc[k]*sp[k].w*cn*den*dt*.00020/(.5+d*.11+d*d*.02);}
s+=(vec3(.0009,.0011,.0014)+dt0*(vec3(.62,.80,1.)*.16+uj*(.35+2.2*pow(max(dot(rd,ua),0.),4.)))+vec3(.30,.40,.62)*kilat*.012)*den*dt;}
gl_FragColor=vec4(s,D);}`,{dns:{value:1},dt0:DT,uj:UJ,ua:UA});
const mBr=pas(`void main(){vec3 s=vec3(0.);for(int x=0;x<2;x++)for(int y=0;y<2;y++)s+=min(texture2D(tC,v+(vec2(x,y)-.5)*2./res).rgb,vec3(14.));s/=4.;float l=max(s.r,max(s.g,s.b));gl_FragColor=vec4(s*smoothstep(.75,1.8,l),1.);}`);
const mBl=pas(`uniform sampler2D t0;uniform vec2 dr;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-6;i<=6;i++){float k=exp(-float(i*i)/14.);s+=texture2D(t0,v+dr*float(i)).rgb*k;w+=k;}gl_FragColor=vec4(s/w,1.);}`,{t0:{value:null},dr:{value:new T.Vector2()}});
// komposit: AO, scattering per panjang gelombang, bloom, ACES (fit Hill), color grading
const CU={tA:{value:rAO2.texture},tV:{value:rV.texture},b1:{value:B1[0].texture},b2:{value:B2[0].texture},b3:{value:B3[0].texture},ex:{value:1},lift:{value:V(0,0,0)},gam:{value:V(1,1,1)},gain:{value:V(1,1,1)},sat:{value:1},fade:{value:1},fok:{value:0},beku:{value:0},zm:{value:1},gt:{value:0},tU:{value:null},hit:{value:0},lgt:{value:0},fd:{value:3},tebal:{value:1},udara:{value:V(.012,.013,.015)},tS:{value:null},...FX.KU};
const mC=pas(`uniform sampler2D tA,tV,b1,b2,b3,tU,tS;uniform float ex,sat,fade,fok,beku,zm,gt,hit,fd,tebal,lgt;uniform vec3 udara;uniform vec3 lift,gam,gain;
vec3 aces(vec3 c){const mat3 a=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777);const mat3 b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=a*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(b*c,0.,1.);}
${FX.kompKepala}
float gr(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+gt*37.7)*43758.5453);}
void main(){vec2 v0=v;vec2 v=(v0-.5)/zm+.5;${FX.kompUV}vec2 q=v-.5;float r2=dot(q*vec2(res.x/res.y,1.),q*vec2(res.x/res.y,1.));vec2 ca=q*r2*.007+vec2(pecah,0.);vec3 e=vp(v);float D=min(length(e),60.);vec3 c;
float jr=max(.12,fd*.22);float cc=fok*clamp((abs(D-fd)-jr)/max(fd*2.2,.8),0.,1.);if(cc>.02){c=vec3(0.);float w=0.;for(int i=0;i<18;i++){float a=float(i)*2.39996,r=sqrt((float(i)+.5)/18.)*.013*cc;vec2 u=v+vec2(cos(a)*res.y/res.x,sin(a))*r;float dd=length(vp(u));float k=(D>fd&&abs(dd-fd)<jr*1.5)?.02:1.;c+=min(texture2D(tS,u).rgb,vec3(8.))*k;w+=k;}c/=w;}else c=vec3(texture2D(tS,v+ca).r,texture2D(tS,v).g,texture2D(tS,v-ca).b);
c*=mix(1.,texture2D(tA,v).r,.85);
vec4 vo=vec4(0.);float w=0.;vec2 px=2./res;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){float k=(x==0?2.:1.)*(y==0?2.:1.);vo+=texture2D(tV,v+vec2(x,y)*px*1.3)*k;w+=k;}vo/=w;
float Do=D;if(texture2D(tD,v).r>.99995)Do*=1.-lgt;vec3 bR=vec3(.0058,.0135,.0331)*.75,bM=vec3(.030)*tebal;vec3 T=exp(-(bR+bM)*Do);vec3 amb=(udara+kilat*vec3(.10,.13,.19));c=c*T+amb*(1.-T)*(bR+bM)/(bR+bM);
c+=vo.rgb;c+=texture2D(b1,v).rgb*.16+texture2D(b2,v).rgb*.15+texture2D(b3,v).rgb*.16;
${FX.kompSilau}
c*=ex*(1.-r2*.95);c=aces(c*1.25);
c=pow(max(c*gain+lift*(1.-c),0.),1./gam);c=pow(c,vec3(1./2.2));float L=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(L),c,sat);c=mix(c,c*c*(3.-2.*c),.28);
${FX.kompGrain}
c=mix(c,c*vec3(.64,.64,.68),beku);vec4 ui=texture2D(tU,v0);c=mix(c,ui.rgb,ui.a);gl_FragColor=vec4(c*fade,1.);}`,CU);

const rR=RT(hw,hh),rM=RT(W,H),PX=FX.buat(pas,NOISE,'wp.x>bs.x&&wp.x<bs.y&&wp.z>bs.z&&wp.z<bs.w',{ikut:'z0<uI',dekat:'uI',lekat:true});FX.EU.tR.value=rR.texture;CU.tS.value=rM.texture;mBr.uniforms.tC={value:rM.texture};const kosong=new T.DataTexture(new Uint8Array(4),1,1);kosong.needsUpdate=true;CU.tU.value=kosong;
const run=(m,t)=>{qm.material=m;R.setRenderTarget(t);R.render(PS,PC)};
const bl2=(src,a,b)=>{const w=a.width,h=a.height;mBl.uniforms.t0.value=src;mBl.uniforms.dr.value.set(1/w,0);run(mBl,b);mBl.uniforms.t0.value=b.texture;mBl.uniforms.dr.value.set(0,1/h);run(mBl,a)};
const VS=(n,t)=>FX.nilai(JD,n,t);
// suasana gambar: panggil di susun(t) kapan pun mau berubah
const SUASANA={malam:{angkat:[-.002,.003,.008],gamma:[.98,1.02,1.06],kali:[.96,1,1.05],sat:.74,terang:1.3,udara:[.007,.009,.012],tebal:1,kabut:1},hangat:{angkat:[-.003,.003,.007],gamma:[1.02,1.01,1],kali:[1.05,1,.93],sat:.92,terang:1.1,udara:[.018,.015,.013],tebal:.8,kabut:1},neon:{angkat:[-.002,.004,.004],gamma:[1,1.03,1.01],kali:[.97,1.03,1],sat:.78,terang:1.15,udara:[.011,.014,.013],tebal:.7,kabut:.8},pucat:{angkat:[.004,.004,.006],gamma:[1.02,1.02,1.03],kali:[1,1,1.01],sat:.5,terang:1.2,udara:[.03,.032,.036],tebal:1.6,kabut:1.5}};
const suasana=(a,b=a,k=0)=>{const A=typeof a=='string'?SUASANA[a]:a,B=typeof b=='string'?SUASANA[b]:b,m=(p,q)=>Array.isArray(p)?p.map((x,i)=>mix(x,q[i],k)):mix(p,q,k);CU.lift.value.set(...m(A.angkat,B.angkat));CU.gam.value.set(...m(A.gamma,B.gamma));CU.gain.value.set(...m(A.kali,B.kali));CU.sat.value=m(A.sat,B.sat);CU.ex.value=m(A.terang,B.terang);CU.udara.value.set(...m(A.udara,B.udara));CU.tebal.value=m(A.tebal,B.tebal);mV.uniforms.dns.value=m(A.kabut,B.kabut)};
function lukis(cam,t){salinLampu();cam.updateMatrixWorld(true);cam.matrixWorldInverse.copy(cam.matrixWorld).invert();PU.cam.value.copy(cam.position);G.ip.value.copy(cam.projectionMatrixInverse);G.pj.value.copy(cam.projectionMatrix);G.cw.value.copy(cam.matrixWorld);FX.EU.vw.value.copy(cam.matrixWorldInverse);FX.EU.uP.value=VS('pantulan',t);G.uK.value=VS('kabut',t);FX.KU.uL.value=VS('lensa',t);FX.KU.uX.value=VS('glitch',t);FX.KU.uG.value=VS('grain',t);FX.KU.uS.value=VS('silau',t);FX.TEMPEL.value=VS('kulit',t);
 if(matahari){ikutMatahari(cam);matahari.shadow.intensity=Math.min(1,VS('bayangan',t))}const by=VS('bayangan',t);for(const o of LS)o.l.shadow.intensity=Math.min(1,by);R.shadowMap.needsUpdate=true;
 R.setRenderTarget(rt);R.render(S,cam);run(mAO,rAO);run(blur4,rAO2);run(mV,rV);if(FX.EU.uP.value>0&&G.bs.value.x<G.bs.value.y)run(PX.pantul,rR);else{R.setRenderTarget(rR);R.setClearColor(0,0);R.clear()}run(PX.gerak,rM);run(mBr,B1[1]);bl2(B1[1].texture,B1[0],B1[1]);bl2(B1[0].texture,B2[0],B2[1]);bl2(B2[0].texture,B3[0],B3[1]);run(mC,null)}
// lantai basah (y=0) yang memantul: basah(x0,x1,z0,z1)
const basah=(a,b,c,d)=>G.bs.value.set(a,b,c,d);
// silau dari lampu yang terlihat kamera: silau([[Vector3,kuat],...]) maks 3
const silau=L=>{FX.KU.fl.value.forEach((f,i)=>{f.set(0,0,0,0);const q=L[i];if(!q)return;const c=q[0].clone().project(C),d=-q[0].clone().applyMatrix4(C.matrixWorldInverse).z;if(d>0&&Math.abs(c.x)<1.15&&Math.abs(c.y)<1.15)f.set(c.x*.5+.5,c.y*.5+.5,q[1],d)})};
// kilat petir pada daftar waktu, 0..1
const kilat=(t,L,k=1)=>{let r=0;for(const a of L){const x=t-a;if(x>0&&x<1.1)r=Math.max(r,Math.exp(-x*6)*(x<.06?1:x<.13?.25:1))}U.kilat.value=r*.5*k;petir.intensity=.9*r*k;return r};
// interpolasi halus daftar [[waktu,nilai],...]
const LK=(t,P)=>{if(t<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(t<P[i][0]){const [a,x]=P[i-1],[b,y]=P[i];return mix(x,y,ss(a,b,t))}return P.at(-1)[1]};
// ================= KAMERA =================
// pose: {nama: {mata,lihat,fov,fokus,goyang} atau t=>({...})}; alur: [[mulai,'nama',lama pindah],...]
// goyang: 1 = berdiri memegang kamera; langkah(t) 0..1 = ayunan jalan; napas(t) = kencang napas; ambil(t) = jarak titik fokus
function jalankan({susun,pose,alur,langkah=()=>0,napas=()=>1,kabur=()=>0,ikut=()=>0,silaukan=()=>[],sesudah=()=>{},awal}){
 const P=(n,t)=>typeof pose[n]=='function'?pose[n](t):pose[n];let JL=null;const jalan=t=>{if(!JL){JL=[0];for(let i=1;i<=9000;i++)JL[i]=JL[i-1]+langkah(i/60)/60}const x=Math.max(0,t)*60,i=Math.floor(x);return mix(JL[i],JL[i+1],x-i)};
 const pandang=t=>{let e=null,l,f,fk;for(const [a,n,d] of alur){const k=ss(a,a+Math.max(d,1e-3),t);if(k<=0&&e)break;const p=P(n,t),g=p.lihat,F=p.fokus??V(...p.mata).distanceTo(V(...g));if(!e){e=V(...p.mata);l=V(...g);f=p.fov??66;fk=F}else{e.lerp(V(...p.mata),k);l.lerp(V(...g),k);f=mix(f,p.fov??66,k);fk=mix(fk,F,k)}}
  const dk=e.distanceTo(l)*f/60*.5,nf=napas(t),w=Math.min(1,langkah(t)),j=jalan(t);e.x+=n1(t*1.1,3)*.012+.022*w*Math.sin(j*5.6);e.y+=n1(t*1.7,5)*.007+.0035*nf*Math.sin(t*2.4*(.6+.4*nf))+.026*w*Math.abs(Math.sin(j*5.6));l.x+=n1(t*.6,9)*.030*dk+n1(t*3.1,13)*.006*dk*nf;l.y+=n1(t*.7,17)*.022*dk+n1(t*3.7,19)*.006*dk*nf;C.position.copy(e);C.fov=f;const rl=n1(t*.8,21)*.010+.006*w*Math.sin(j*5.6);C.up.set(Math.sin(rl),Math.cos(rl),0);C.lookAt(l);C.updateProjectionMatrix();C.updateMatrixWorld(true);C.matrixWorldInverse.copy(C.matrixWorld).invert();return fk};
 S.traverse(o=>{if(!o.isMesh||!o.material||o.material.isShaderMaterial||o.material.isMeshBasicMaterial||o.userData.beres)return;o.receiveShadow=o.userData.terima!==false;o.castShadow=o.userData.bayang!==false&&!(o.material.emissiveIntensity>1&&o.material.emissive.getHex())});
 let siap=false;window.frame=t=>{if(!siap){siap=true;if(awal)awal()}CU.gt.value=t;U.time.value=t;const a=Math.max(0,t-1/30);susun(a);pandang(a);FX.EU.pvp.value.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse);susun(t);const f=pandang(t);const fh=sesudah(t,f);C.updateMatrixWorld(true);CU.fd.value=typeof fh=='number'?fh:f;CU.fok.value=kabur(t);G.uI.value=ikut(t);FX.EU.uM.value=VS('blur',t)*.5;FX.EU.dD.value=0;CU.fade.value=K.hitam!==undefined&&t>=K.hitam?0:1;silau(silaukan(t));lukis(C,t)};
 window.grab=t=>{window.frame(t);return R.domElement.toDataURL('image/jpeg',.94)};window.ready=1}
// foto kiriman atau layar TV: potret({mata,lihat,fov,susun,rasio}) -> canvas. Panggil di awal() pada jalankan
function potret({mata,lihat,fov=50,t=1,atur=()=>{},rapi=()=>{},w=808,h=1008}){const kf=new T.PerspectiveCamera(fov,W/H,.05,140);atur();kf.position.set(...mata);kf.lookAt(...lihat);kf.updateProjectionMatrix();kf.updateMatrixWorld(true);const s0=JD.visual,sv=[CU.fok.value,CU.fade.value,FX.EU.uM.value];JD.visual={...s0,lensa:[[0,0]],pantulan:[[0,0]],kabut:[[0,0]],glitch:[[0,0]],grain:[[0,1.6]]};CU.fok.value=0;CU.fade.value=1;FX.EU.uM.value=0;for(const f of FX.KU.fl.value)f.set(0,0,0,0);lukis(kf,t);lukis(kf,t);JD.visual=s0;[CU.fok.value,CU.fade.value,FX.EU.uM.value]=sv;const c=document.createElement('canvas');c.width=w;c.height=h;const sh=Math.min(H,W*h/w);c.getContext('2d').drawImage(R.domElement,0,(H-sh)/2,W,sh,0,0,w,h);rapi();return c}
export {T,FX,S,C,R,V,W,H,JD,K,U,smin,smax,cap,ell,jaring,rnd,rr,vn,n1,ss,mix,LK,tex,rich,std,em,scaleUV,Tumpuk,muat,pasang,tengah,papan,tabur,kulitManusia,lampuTitik,lampuSorot,hemi,petir,kilat,langit,senja,WAKTU,dalamRuang,hujan,debu,PU,basah,suasana,SUASANA,CU,G,RIM,jalankan,potret,inst};
