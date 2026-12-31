// Permukaan organik dari SDF (surface nets): tidak ada sambungan antar bagian.
import * as T from 'three';
export const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25},smax=(a,b,k)=>-smin(-a,-b,k);
export const cap=(x,y,z,a,b,r0,r1)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2];let h=(px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz);h=h<0?0:h>1?1:h;const dx=px-bx*h,dy=py-by*h,dz=pz-bz*h;return Math.sqrt(dx*dx+dy*dy+dz*dz)-(r0+(r1-r0)*h)};
export const ell=(x,y,z,c,r)=>{const a=(x-c[0])/r[0],b=(y-c[1])/r[1],d=(z-c[2])/r[2],k0=Math.sqrt(a*a+b*b+d*d),e=a/r[0],f=b/r[1],g=d/r[2],k1=Math.sqrt(e*e+f*f+g*g);return k1<1e-6?-Math.min(...r):k0*(k0-1)/k1};
export function jaring(f,lo,hi,s,col){const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/s)+1),[X,Y,Z]=n,F=new Float32Array(X*Y*Z),id=(i,j,k)=>i+X*(j+Y*k);
 for(let k=0;k<Z;k++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++)F[id(i,j,k)]=f(lo[0]+i*s,lo[1]+j*s,lo[2]+k*s);
 const vi=new Int32Array(X*Y*Z).fill(-1),P=[],N=[],C=[],UV=[],I=[];const E=[];for(let a=0;a<8;a++)for(const b of [1,2,4])if(!(a&b))E.push([a,a|b]);
 for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){const v=[];let m=0;for(let c=0;c<8;c++){v[c]=F[id(i+(c&1),j+(c>>1&1),k+(c>>2))];if(v[c]<0)m|=1<<c}if(m==0||m==255)continue;let sx=0,sy=0,sz=0,q=0;for(const [a,b] of E)if((v[a]<0)!=(v[b]<0)){const t=v[a]/(v[a]-v[b]);sx+=(a&1)+((b&1)-(a&1))*t;sy+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;sz+=(a>>2)+((b>>2)-(a>>2))*t;q++}
  const x=lo[0]+(i+sx/q)*s,y=lo[1]+(j+sy/q)*s,z=lo[2]+(k+sz/q)*s,e=s*.7;let nx=f(x+e,y,z)-f(x-e,y,z),ny=f(x,y+e,z)-f(x,y-e,z),nz=f(x,y,z+e)-f(x,y,z-e);const l=Math.hypot(nx,ny,nz)||1;vi[id(i,j,k)]=P.length/3;P.push(x,y,z);N.push(nx/l,ny/l,nz/l);UV.push(x*4+z*2,y*4+z*2);const c=col?col(x,y,z):[1,1,1];C.push(...c)}
 for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){const a=F[id(i,j,k)]<0;const Qd=(p,q,r,t,fl)=>{p=vi[p];q=vi[q];r=vi[r];t=vi[t];if(p<0||q<0||r<0||t<0)return;fl?I.push(p,q,r,p,r,t):I.push(p,r,q,p,t,r)};
  if(a!=F[id(i+1,j,k)]<0)Qd(id(i,j-1,k-1),id(i,j,k-1),id(i,j,k),id(i,j-1,k),a);if(a!=F[id(i,j+1,k)]<0)Qd(id(i-1,j,k-1),id(i-1,j,k),id(i,j,k),id(i,j,k-1),a);if(a!=F[id(i,j,k+1)]<0)Qd(id(i-1,j-1,k),id(i,j-1,k),id(i,j,k),id(i-1,j,k),a)}
 const g=new T.BufferGeometry();for(const [n,a,q] of [['position',P,3],['normal',N,3],['color',C,3],['uv',UV,2]])g.setAttribute(n,new T.Float32BufferAttribute(a,q));g.setIndex(I);return g}
