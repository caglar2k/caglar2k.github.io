// Kent dokusu: bugunku binalar OpenStreetMap sinirlarindan, yukseklikleri GHSL'den (100 m'lik ortalama) aninda uretilir.
// Kent 300 m'lik gozlere bolunur; goz ancak gorununce kurulur. Birim metre.
import * as M3 from './model.js';
import {Yigin,catiKur} from './model.js';
import {al,dar} from './cekirdek.js';
const G=300,DUVAR=['#efe7d6','#f4efe4','#e9dcc0','#e6d3b3','#dfd9cf','#f2e3cf','#e8cfc0','#d9dcd8','#f0e2b8','#e3d8c8'],KIREMIT=['#c0694a','#b75f42','#c97a55','#ad5f46','#c27556','#a9664f','#cf8a63'],BETON=['#cfc8bb','#bdb6a9','#d8d2c6','#c2bcb4'];
const YESIL={forest:95,park:190,garden:170,cemetery:140,grass:520,scrub:260,village_green:260,recreation_ground:520,orchard:120,grassland:900};
const karma=(x,y)=>{let h=Math.imul(Math.round(x*2),374761393)^Math.imul(Math.round(y*2),668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const alanS=r=>{let a=0;for(let i=0,j=r.length-1;i<r.length;j=i++)a+=r[j][0]*r[i][1]-r[i][0]*r[j][1];return a/2};
export const icte=(p,h)=>{let c=false;for(let i=0,j=h.length-1;i<h.length;j=i++){const a=h[i],b=h[j];if((a[1]>p[1])!=(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
export function dokuKur({sahne,xy,yuk,mt,golgeM,agacG,agacM,disari,bitti,gorus}){
 const H=new Map();let is=0,kur=false,GH=null,GZ,acik=true,agac=true;
 al('yukseklik.json').then(j=>{GZ=Uint8Array.from(atob(j.z),c=>c.charCodeAt(0));GH=j;for(const g of H.values())g.k=1;sur()});
 const boy=(lo,la)=>{const x=(lo-GH.b)/GH.d-.5,y=(GH.k-la)/GH.d-.5,i=Math.floor(x),j=Math.floor(y);if(i<0||j<0||i>=GH.w-1||j>=GH.h-1)return 9;const v=(a,b)=>GZ[b*GH.w+a],fx=x-i,fy=y-j;return((v(i,j)*(1-fx)+v(i+1,j)*fx)*(1-fy)+(v(i,j+1)*(1-fx)+v(i+1,j+1)*fx)*fy)/GH.o};
 const goz=(x,y)=>{const i=Math.floor(x/G),j=Math.floor(y/G),k=i+','+j;let g=H.get(k);if(!g)H.set(k,g={i,j,b:new Map(),a:new Map(),k:0,o:null});g.t=performance.now();return g};
 function cevir(h){const r=[];for(const q of h){const[x,y]=xy(q);const s=r[r.length-1];if(!s||Math.hypot(s[0]-x,s[1]-y)>.3)r.push([x,y])}if(r.length>1&&Math.hypot(r[0][0]-r[r.length-1][0],r[0][1]-r[r.length-1][1])<.3)r.pop();
  // neredeyse dogrusal koseleri at
  for(let i=0;i<r.length&&r.length>4;i++){const a=r[(i+r.length-1)%r.length],b=r[i],c=r[(i+1)%r.length],u=Math.hypot(c[0]-a[0],c[1]-a[1])||1;if(Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/u<.35){r.splice(i,1);i--}}return r}
 function ekle(polis,yesil){
  for(const p of polis){const r=cevir(p[0]);if(r.length<3)continue;let A=alanS(r);if(Math.abs(A)<9)continue;if(A<0){r.reverse();A=-A}let x=0,y=0;for(const q of r){x+=q[0]/r.length;y+=q[1]/r.length}const g=goz(x,y),k=Math.round(x)+','+Math.round(y);if(g.b.has(k))continue;g.b.set(k,{r,d:p.slice(1).map(cevir).filter(q=>q.length>2).map(q=>alanS(q)>0?q.reverse():q),A,x,y,lo:p[0][0][0],la:p[0][0][1]});g.k=1}
  for(const[t,p]of yesil){const r=cevir(p[0]);if(r.length<3)continue;const ara=Math.sqrt(YESIL[t]),d=p.slice(1).map(cevir);let a=1e9,b=-1e9,c=1e9,e=-1e9;for(const q of r){a=Math.min(a,q[0]);b=Math.max(b,q[0]);c=Math.min(c,q[1]);e=Math.max(e,q[1])}
   for(let i=Math.ceil(a/ara);i*ara<b;i++)for(let j=Math.ceil(c/ara);j*ara<e;j++){const h=karma(i*7.3,j*3.1),x=(i+(h-.5)*.8)*ara,y=(j+(karma(j*5.7,i*2.9)-.5)*.8)*ara;if(!icte([x,y],r)||d.some(q=>icte([x,y],q)))continue;const g=goz(x,y),k=Math.round(x)+','+Math.round(y);if(!g.a.has(k)){g.a.set(k,[x,y,h]);g.k=1}}}
  sur()}
 function bina(T,o){const h=karma(o.x,o.y),h2=karma(o.y,o.x),z=yuk(o.x,o.y);let zt=z;for(const q of o.r)zt=Math.min(zt,yuk(q[0],q[1]));
  // olculen deger 100 m'lik ortalama: kucuk yapilar biraz altinda, buyukler biraz ustunde
  let b=(GH?boy(o.lo,o.la):9)*(.86+.3*h)*(o.A<60?.72:o.A<120?.9:1.04);b=Math.max(3.4,Math.min(b,60));const kat=Math.max(1,Math.round(b/3.1)),y=kat*3.1+.5,u=z+y,rd=DUVAR[Math.floor(h2*DUVAR.length)];
  const kir=o.A<650&&(h<.74||kat<4),kr=KIREMIT[Math.floor(h2*97)%KIREMIT.length];
  const cat=kir&&!o.d.length&&catiKur(T,o.r,u,kr,.42,3.4);
  T.duvar(o.r,zt-1,u+(cat?0:.7),z,rd,cat?y:y-.2);for(const q of o.d)T.duvar(q,zt-1,u+.7,z,rd,y-.2);
  if(!cat){T.taban(o.r,o.d,u,kir?kr:BETON[Math.floor(h*83)%BETON.length]);if(o.A>130&&o.r.length<9){const e=o.r[0],k=.35;T.kutu(o.x+(e[0]-o.x)*k,o.y+(e[1]-o.y)*k,u,3.4,3,2.5,'#e4ddd0',Math.atan2(o.r[1][1]-e[1],o.r[1][0]-e[0]))}}}
 const M=new M3.Matrix4(),R=new M3.Color();
 function goster(g){if(g.o){g.o.visible=acik;g.t_&&(g.t_.visible=acik&&agac);g.z_&&(g.z_.visible=acik)}}
 function sok(g){for(const k of['o','t_','z_'])if(g[k]){sahne.remove(g[k]);k!='t_'&&g[k].geometry.dispose();k=='t_'&&g[k].dispose();g[k]=null}}
 function yap(g){g.k=0;const T=new Yigin();for(const o of g.b.values())bina(T,o);sok(g);if(!T.P.length&&!g.a.size)return;
  g.o=new M3.Mesh(T.bit(),mt);g.o.castShadow=g.o.receiveShadow=true;sahne.add(g.o);
  if(g.a.size){const L=[...g.a.values()].filter(([x,y])=>{for(const o of g.b.values())if(Math.abs(o.x-x)<40&&Math.abs(o.y-y)<40&&icte([x,y],o.r))return false;return true}),o=new M3.InstancedMesh(agacG,agacM,Math.max(1,L.length));L.forEach(([x,y,h],i)=>{const k=.42+h*.42;M.makeRotationZ(h*50).scale(new M3.Vector3(k,k,k*(.95+h*.35))).setPosition(x,y,yuk(x,y)-.3);o.setMatrixAt(i,M);o.setColorAt(i,R.setHSL(.2+h*.08,.5,.74+((h*7)%1)*.26))});o.count=L.length;o.castShadow=true;o.computeBoundingSphere();g.t_=o;sahne.add(o)}
  // golge dusecek zemin (eski kentin kendi zemini disinda)
  if(disari((g.i+.5)*G,(g.j+.5)*G)){const n=12,P=[],I=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=(g.i+i/n)*G,y=(g.j+j/n)*G;P.push(x,y,yuk(x,y)+.35);if(i<n&&j<n){const a=j*(n+1)+i;I.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}}const q=new M3.BufferGeometry();q.setAttribute('position',new M3.Float32BufferAttribute(P,3));q.setIndex(I);q.computeVertexNormals();g.z_=new M3.Mesh(q,golgeM);g.z_.receiveShadow=true;g.z_.renderOrder=-1;sahne.add(g.z_)}
  goster(g)}
 function adim(){is=0;if(!GH)return;const t=performance.now();let n=0;const[cx,cy,cr]=gorus(),uz=g=>Math.hypot((g.i+.5)*G-cx,(g.j+.5)*G-cy);for(const g of[...H.values()].filter(g=>g.k&&uz(g)<cr+G*.75).sort((a,b)=>uz(a)-uz(b))){g.t=t;yap(g);n++;if(performance.now()-t>14)break}
  // en cok 90 (telefonda 45) gozun agi bellekte kalir; otekilerin yalniz sinirlari tutulur
  const s=dar()?45:90,D=[...H.values()].filter(g=>g.o);if(D.length>s)D.sort((a,b)=>uz(b)-uz(a)).slice(0,D.length-s).forEach(g=>{sok(g);g.k=1});
  if(n){bitti();sur()}}
 // uzaktaki gozler cizilmeyi bekler, goruse girince kurulur
 function sur(){if(!is)is=setTimeout(adim,16)}
 return{ekle,bak:sur,goster(v){acik=v;for(const g of H.values())goster(g)},agac(v){agac=v;for(const g of H.values())goster(g)},yenile(){for(const g of H.values())g.k=1;sur()},say:()=>[H.size,[...H.values()].reduce((s,g)=>s+g.b.size,0),[...H.values()].reduce((s,g)=>s+(g.t_?g.t_.count:0),0)]};
}
