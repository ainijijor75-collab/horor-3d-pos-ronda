// Pos Ronda — POV jalan keliling kampung, hantu mendekat tiap lampu berkedip.
import {T,S,C,V,K,tex,std,em,muat,pasang,Tumpuk,lampuTitik,lampuSorot,hemi,debu,suasana,ss,mix,vn,jalankan,tabur} from './mesin.js';
import {orang} from './sosok.js';
const dinding=std(await tex('worn_plaster_wall'),0x9a917e,{},{noda:.7}),
  jalan=std(await tex('asphalt_02'),0x55565a,{},{noda:.4,wet:.3}),
  kayu=std(await tex('weathered_brown_planks'),0x6b5138,{},{noda:.4}),
  atap=std(await tex('worn_corrugated_iron'),0x5a4a44,{},{noda:.5});
const G=new T.Group(),B=new Tumpuk();S.add(G);
B.kotak(jalan,4.2,.1,44,0,-.05,-14,.3);
B.kotak(std(await tex('forest_leaves_03'),0x3d4436,{},{noda:.5}),30,.08,48,0,-.09,-14,.35);
// rumah-rumah kiri kanan gang
for(let i=0;i<6;i++){
  for(const s of[-1,1]){
    const z=2-i*6.5,x=s*4.6;
    B.kotak(dinding,4.6,3.1,5.4,x,1.55,z,.4);
    B.kotak(atap,5.1,.16,6.0,x,3.3,z,1);
    B.kotak(kayu,.9,2.0,.1,s*2.28,1.0,z+1.2,1);
    const jendela=new T.Mesh(new T.PlaneGeometry(.85,1.0),
      new T.MeshBasicMaterial({color:i%2?0x2a3442:0xffc98a}));
    jendela.position.set(s*2.29,1.7,z-1.1);jendela.rotation.y=s>0?-Math.PI/2:Math.PI/2;G.add(jendela);
  }
}
// pos ronda di awal
B.kotak(kayu,2.6,.12,2.0,-2.9,.55,3.4,1);
for(const dx of[-1.1,1.1])for(const dz of[-.8,.8])
  B.kotak(kayu,.1,2.3,.1,-2.9+dx,1.15,3.4+dz,1);
B.kotak(atap,3.1,.12,2.5,-2.9,2.45,3.4,1);
B.kotak(kayu,2.4,.08,.5,-2.9,.75,3.4,1);
for(let i=0;i<5;i++){const z=-1-i*7;
  B.kotak(kayu,.06,1.7,.06,-2.15,.85,z,1);B.kotak(kayu,.06,1.7,.06,-2.15,.85,z-2.2,1);
  B.kotak(kayu,.03,.03,2.2,-2.15,1.68,z-1.1,1);
  B.kotak(dinding,.5,.7,.03,-2.15,1.3,z-.6,1);
  B.kotak(atap,.45,.6,.03,-2.15,1.35,z-1.6,1);}
for(let i=0;i<6;i++){const z=-3-i*6;
  B.kotak(kayu,.55,.4,.55,2.05,.2,z,1);
  B.kotak(kayu,.45,.35,.45,2.0,.58,z+.1,1);}
B.jadi(G);
tabur(G,await muat('shrub_02'),Array.from({length:22},()=>[(Math.random()<.5?-1:1)*(2.6+Math.random()*2),0,3-Math.random()*36,.5+Math.random()*.6]));
tabur(G,await muat('fern_02'),Array.from({length:16},()=>[(Math.random()<.5?-1:1)*(2.4+Math.random()*1.6),0,3-Math.random()*36,.35+Math.random()*.4]));
// lampu jalan
const lampuJalan=[];
for(let i=0;i<4;i++){
  const z=-2-i*9,x=i%2?1.9:-1.9;
  const tiang=new T.Mesh(new T.CylinderGeometry(.05,.07,3.6,8),
    new T.MeshStandardMaterial({color:0x33383d,roughness:.6,metalness:.5}));
  tiang.position.set(x,1.8,z);G.add(tiang);
  const bohlam=new T.Mesh(new T.SphereGeometry(.13,14,12),
    new T.MeshBasicMaterial({color:0xffb066}));
  bohlam.position.set(x,3.65,z);G.add(bohlam);
  const l=lampuTitik({warna:0xffa050,kuat:9,pos:[x,3.6,z],kabut:0});
  lampuJalan.push({bohlam,l:l.l,z});
}
// Pak RT: tua, peci, sarung, tongkat
const pakRT=orang({baju:[.10,.12,.10],celana:[.20,.26,.20],rambut:'',kulit:[.34,.24,.17]});
pakRT.scale.set(.96,.92,.96);
const uban=new T.MeshStandardMaterial({color:0xd8d8d8,roughness:.9});
const peci=new T.Mesh(new T.CylinderGeometry(.095,.105,.09,18),
  new T.MeshStandardMaterial({color:0x141414,roughness:.85}));
peci.position.set(0,1.60,0);pakRT.add(peci);
const sarung=new T.Mesh(new T.CylinderGeometry(.20,.26,.85,16,1,true),
  new T.MeshStandardMaterial({color:0x2e4a5a,roughness:.95,side:T.DoubleSide}));
sarung.position.set(0,.55,0);pakRT.add(sarung);
const tongkat=new T.Mesh(new T.CylinderGeometry(.018,.022,1.0,8),
  new T.MeshStandardMaterial({color:0x4a3421,roughness:.9}));
tongkat.position.set(.34,.5,.1);tongkat.rotation.z=.1;pakRT.add(tongkat);
pakRT.position.set(-1.1,0,2.2);G.add(pakRT);
// hantu tinggi di ujung gang
const hantu=orang({baju:[.55,.58,.55],celana:[.4,.42,.4],pakaian:'gaun',rambut:'menutup',mata:'hitam',kulit:[.55,.58,.52]});
hantu.scale.set(1,1.22,1);
hantu.position.set(.3,0,-20);hantu.rotation.y=Math.PI;G.add(hantu);
const bulan=lampuSorot({warna:0xbdd2ff,kuat:34,pos:[-6,10,4],target:[0,0,-10],sudut:.8,kabut:.35});
const senter=lampuSorot({warna:0xfff2d8,kuat:15,pos:[.45,1.5,2],target:[0,1,-8],sudut:.5,kabut:.3});
const senterBenda=new T.Group();
const badanSenter=new T.Mesh(new T.CylinderGeometry(.035,.045,.17,14),
  new T.MeshStandardMaterial({color:0x1c1e22,roughness:.4,metalness:.6}));
badanSenter.rotation.x=Math.PI/2;senterBenda.add(badanSenter);
const kacaSenter=new T.Mesh(new T.CircleGeometry(.04,16),
  new T.MeshBasicMaterial({color:0xfff3cf}));
kacaSenter.position.z=-.09;kacaSenter.rotation.y=Math.PI;senterBenda.add(kacaSenter);
const tanganSenter=new T.Mesh(new T.SphereGeometry(.055,12,10),
  new T.MeshStandardMaterial({color:0x6b4a33,roughness:.7}));
tanganSenter.scale.set(1,.8,1.3);tanganSenter.position.set(0,-.045,.03);senterBenda.add(tanganSenter);
G.add(senterBenda);
debu();
const kedip=(t,a)=>t>a&&t<a+.9?(Math.sin(t*40)>0?.15:1):1;
function susun(t){
  // kamera jalan maju lalu mundur
  const maju=ss(0,K.lihat,t)*7-ss(K.kedip2,K.gelap,t)*2.5;
  const camZ=3.2-maju;
  // hantu mendekat tiap kedip
  const dekat=ss(K.kedip1,K.kedip1+1,t)*5+ss(K.kedip2,K.kedip2+1,t)*5+ss(K.gelap,K.gelap+1,t)*6.5;
  hantu.position.z=-20+dekat;
  hantu.position.x=.3-.25*ss(K.gelap,K.depan,t);
  hantu.gerak(t,{jarak:dekat*.4,gaya:'seret'});
  // Pak RT jalan di samping kamera
  pakRT.position.z=camZ-1.5;pakRT.position.x=-.35;
  pakRT.rotation.y=(t>K.kedip2?.35:0);
  pakRT.gerak(t,{jarak:maju*.9});
  // lampu berkedip lalu mati
  const faktor=Math.min(kedip(t,K.kedip1),kedip(t,K.kedip2))*(t>=K.gelap?.06:1);
  for(const L of lampuJalan){
    L.l.intensity=6*faktor;
    L.bohlam.material.color.set(faktor>.5?0xffb066:0x3a3f45);}
  senterBenda.position.set(.52,.92,camZ-.42);senterBenda.scale.setScalar(1.5);
  senter.l.intensity=t>=K.gelap?8+5*Math.sin(t*23):15;
  hemi.intensity=.32;
  suasana('malam','malam',.55);
  return {camZ};
}
const halus=x=>x*x*(3-2*x);
function posePOV(t){
  const maju=ss(0,K.lihat,t)*7-ss(K.kedip2,K.gelap,t)*2.5;
  const z=3.2-maju;
  // awal menengok Pak RT, lalu ke ujung gang
  const keRT=1-ss(2.5,5,t);
  const lihat=[-.35*keRT+.2*(1-keRT),1.3*keRT+1.15*(1-keRT),(z-1.5)*keRT+(z-11)*(1-keRT)];
  return {mata:[.45,1.58,z],lihat,fov:55};}
jalankan({susun,pose:{pov:posePOV},alur:[[-9,'pov',0]],
  langkah:t=>t<K.lihat?.6:0,napas:t=>1+1.5*ss(K.kedip1,K.depan,t),kabur:()=>.25});
