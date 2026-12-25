// Sayfadaki 3B modeller: Saat Kulesi ayrintili, digerleri yapi turunu anlatan semalar. Birim metre, z yukari.
import {ShapeUtils,BufferGeometry,Float32BufferAttribute,BoxGeometry,CylinderGeometry,SphereGeometry,ExtrudeGeometry,Shape,Path,Color,Mesh,Group,Scene,Camera,Matrix4,WebGLRenderer,HemisphereLight,DirectionalLight,MeshStandardMaterial,MeshLambertMaterial,CanvasTexture,RepeatWrapping,SRGBColorSpace,PlaneGeometry,CircleGeometry,LatheGeometry,Vector2,InstancedMesh,Raycaster,Vector3,DoubleSide,ShadowMaterial,PCFShadowMap} from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export {ShapeUtils,Vector2,Mesh,Group,Scene,Camera,Matrix4,WebGLRenderer,HemisphereLight,DirectionalLight,MeshLambertMaterial,Raycaster,Vector3,DoubleSide,ShadowMaterial,PCFShadowMap,BufferGeometry,Float32BufferAttribute};
const PI=Math.PI;
// parca toplayici: her geometriye renk verip tek agda birlestirir
export class Top{constructor(){this.g=[];this.zt=0}
 ek(g,r){g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');const n=g.attributes.position.count,c=new Color(r),a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3);g.setAttribute('color',new Float32BufferAttribute(a,3));g.setAttribute('zt',new Float32BufferAttribute(this.zt===null?Float32Array.from({length:n},(_,i)=>g.attributes.position.getZ(i)):new Float32Array(n).fill(this.zt),1));g.setAttribute('p3',new Float32BufferAttribute(new Float32Array(n*3),3));this.g.push(g);return this}
 kutu(x,y,z,w,d,h,r,a=0){return this.ek(new BoxGeometry(w,d,h).translate(0,0,h/2).rotateZ(a).translate(x,y,z),r)}
 // n kenarli prizma; rA alt, rU ust yaricap (kenar ortasina)
 pr(x,y,z,rA,rU,h,n,r,a=0){const k=n<16?1/Math.cos(PI/n):1;return this.ek(new CylinderGeometry(rU*k,rA*k,h,n,1).rotateX(PI/2).rotateZ((n%2?0:PI/n)+PI/2+a).translate(x,y,z+h/2),r)}
 kub(x,y,z,r,re,bas=1,n=20){return this.ek(new SphereGeometry(r,n,Math.ceil(n/2),0,2*PI,0,PI/2).rotateX(PI/2).scale(1,1,bas).translate(x,y,z),re)}
 bit(){return mergeGeometries(this.g)}}
// kemerli pano: genislik w, yukseklik h, n kemer; xz duzleminde, d kalinlik
export function pano(w,h,n,kw,ay,ust,d,sivri=0){const s=new Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h);s.lineTo(-w/2,h);for(let i=0;i<n;i++){const cx=-w/2+w*(i+.5)/n,p=new Path();p.moveTo(cx-kw/2,ay);p.lineTo(cx+kw/2,ay);p.lineTo(cx+kw/2,ust);if(sivri){p.quadraticCurveTo(cx+kw*.52,ust+kw*.5,cx,ust+kw*.85);p.quadraticCurveTo(cx-kw*.52,ust+kw*.5,cx-kw/2,ust)}else p.absarc(cx,ust,kw/2,0,PI,false);p.lineTo(cx-kw/2,ay);s.holes.push(p)}
 return new ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:7}).rotateX(PI/2)}
const cevre=(T,r,n,z,f)=>{for(let i=0;i<n;i++){const a=i*2*PI/n;T.ek(f(i).translate(0,-r,0).rotateZ(a).translate(0,0,z),f.r)}};
const mazgal=(T,r,n,z,adet,w,h,renk,cx=0,cy=0)=>{const kn=2*r*Math.tan(PI/n);for(let i=0;i<n;i++)for(let k=0;k<adet;k++)T.ek(new BoxGeometry(w,.16,h).translate(-kn/2+kn*(k+.5)/adet,-r+.08,h/2).rotateZ(i*2*PI/n).translate(cx,cy,z),renk)};
/* ---- Saat Kulesi: 25 m, haç planli basamaklar, dort cesme, sutunlu kat, sekizgen govde, saat kati, fener ---- */
export function saatKulesi(){const G=new Group(),T=new Top(),T2='#f2eee3',T1='#e6dfcf',T0='#cfc6b2',GR='#dedbd2',KR='#2c2a26',P8=2*Math.tan(PI/8);
 // basamaklar: hac + sekizgen
 for(let i=0;i<4;i++){const r=7.6-i*.55,h=.27;T.pr(0,0,i*h,r*.93,r*.93,h,8,i%2?GR:'#ece9e1');T.kutu(0,0,i*h,2*r+.6,5.4-i*.5,h-.01,i%2?GR:'#ece9e1');T.kutu(0,0,i*h,5.4-i*.5,2*r+.6,h-.01,i%2?GR:'#ece9e1')}
 const z0=1.08;
 // zemin kat
 T.pr(0,0,z0,3,3,4.7,8,T1);T.pr(0,0,z0,3.15,3.05,.5,8,T2);
 for(let i=0;i<4;i++){const a=i*PI/2;const q=pano(2.3,4.4,1,1.5,.015,2.4,.35,1).translate(0,-3-.02,0).rotateZ(a).translate(0,0,z0);T.ek(q,T2);T.ek(new BoxGeometry(1.5,.06,3.6).translate(0,-3.05,1.8).rotateZ(a).translate(0,0,z0),KR);
  for(const x of[-.45,0,.45])T.ek(new BoxGeometry(.05,.08,3.2).translate(x,-3.12,1.6).rotateZ(a).translate(0,0,z0),'#6d675b')}
 // dort cesme
 for(let i=0;i<4;i++){const a=PI/4+i*PI/2,x=Math.cos(a)*4.15,y=Math.sin(a)*4.15;T.pr(x,y,z0,1.05,1.2,.75,12,'#efeadf');T.pr(x,y,z0+.75,.9,.9,.02,12,'#7fb3c4');
  for(let k=0;k<6;k++){const b=a+(k-2.5)*.72,cx=x+Math.cos(b)*1.32,cy=y+Math.sin(b)*1.32;T.pr(cx,cy,z0,.2,.17,.5,8,T2);T.pr(cx,cy,z0+.5,.12,.1,2,10,'#f6f0e2');T.pr(cx,cy,z0+2.5,.11,.2,.28,8,T1);
   if(k<5){const b2=b+.36;const g=pano(.98,1.75,1,.68,.015,.85,.22,1).translate(0,.11,0).rotateZ(b2+PI/2).translate(x+Math.cos(b2)*1.24,y+Math.sin(b2)*1.24,z0+2.78);T.ek(g,T1)}}
  T.pr(x,y,z0+4.5,1.42,1.5,.3,16,T2);for(let k=0;k<11;k++){const b=a+(k-5)*.36;T.kutu(x+Math.cos(b)*1.42,y+Math.sin(b)*1.42,z0+4.8,.12,.26,.36,T2,b)}
  T.kub(x,y,z0+4.78,1.02,T0,.95);T.kub(x,y,z0+5.7,.14,T2,2.2,8)}
 T.pr(0,0,z0+4.7,3.25,3.25,.3,8,T2);mazgal(T,3.25,8,z0+5,6,.24,.38,T2);
 T.pr(0,0,z0+5,2.95,2.75,.62,8,T1);
 // sutunlu kat
 const z1=z0+5.62;T.pr(0,0,z1,1.55,1.55,2.9,8,'#a89a7c');T.pr(0,0,z1,2.72,2.72,.16,8,T2);
 for(let i=0;i<8;i++){const w=2.62*P8;T.ek(pano(w,1.35,3,w/3-.14,.015,.42,.2,1).translate(0,-2.62,0).rotateZ(i*PI/4).translate(0,0,z1+1.65),T2);for(let k=0;k<3;k++){const x=-w/2+w*k/3,X=x*Math.cos(i*PI/4)+2.52*Math.sin(i*PI/4),Y=x*Math.sin(i*PI/4)-2.52*Math.cos(i*PI/4);T.pr(X,Y,z1+.16,k?.075:.12,k?.07:.11,1.42,8,'#f6f0e2')}}
 T.pr(0,0,z1+3,2.72,2.95,.22,8,T2);mazgal(T,2.95,8,z1+3.22,6,.22,.36,T2);
 // ust kisimlar
 const z2=z1+3.22;T.pr(0,0,z2,1.55,1.42,.4,8,T2);
 for(let i=0;i<8;i++){const a=i*PI/4+PI/8,k=1.33/Math.cos(PI/8);T.pr(Math.cos(a)*k,Math.sin(a)*k,z2+.4,.1,.1,7.3,8,T2)}
 for(let i=0;i<4;i++){const f=g=>T.ek(g.rotateZ(i*PI/2),T2);f(pano(.8,1.15,1,.42,.15,.62,.12,1).translate(0,-1.32,z2+3));T.ek(new BoxGeometry(.42,.04,.9).translate(0,-1.335,z2+3.55).rotateZ(i*PI/2),KR);f(new BoxGeometry(.95,.5,.14).translate(0,-1.5,z2+2.75));f(new BoxGeometry(.95,.06,.42).translate(0,-1.73,z2+2.98));f(new BoxGeometry(.7,.3,.3).translate(0,-1.45,z2+2.5));}
 const z3=z2+7.7;for(let k=0;k<4;k++)T.pr(0,0,z3+k*.2,1.4+k*.07,1.46+k*.07,.2,8,k%2?T1:T2);for(let i=0;i<8;i++)for(let k=0;k<5;k++)T.ek(new BoxGeometry(.12,.16,.5).translate(-.5+k*.25,-1.52,.35).rotateZ(i*PI/4).translate(0,0,z3),k%2?T0:T2);
 const z4=z3+.8;T.pr(0,0,z4,1.52,1.52,2.35,8,T1);T.pr(0,0,z4,1.62,1.62,.14,8,T2);T.pr(0,0,z4+2.2,1.56,1.72,.3,8,T2);
 for(let i=0;i<8;i++){const a=i*PI/4+PI/8,k=1.52/Math.cos(PI/8);T.pr(Math.cos(a)*k,Math.sin(a)*k,z4+.1,.09,.09,2.1,8,T2)}
 mazgal(T,1.74,8,z4+2.5,4,.2,.4,T2);
 const z5=z4+2.5;T.pr(0,0,z5,1.05,1.05,.35,8,T2);T.pr(0,0,z5+.3,.42,.42,1.5,8,'#8d8068');for(let i=0;i<8;i++)T.ek(pano(.98*P8,1.75,1,.5,.05,1.1,.14,1).translate(0,-.98,0).rotateZ(i*PI/4).translate(0,0,z5+.35),T2);
 T.pr(0,0,z5+2.1,1.05,1.18,.2,8,T2);mazgal(T,1.18,8,z5+2.3,3,.17,.26,T2);T.kub(0,0,z5+2.25,.98,'#bfc2b2',.78);
 T.pr(0,0,z5+2.95,.07,.05,.5,8,'#3a3a36');T.ek(new SphereGeometry(.13,10,8).translate(0,0,z5+3.5),'#3a3a36');T.pr(0,0,z5+3.6,.03,.015,.7,6,'#3a3a36');
 const govde=new Mesh(T.bit(),new MeshLambertMaterial({vertexColors:true,side:DoubleSide}));G.add(govde);
 // govdenin kafes isli yuzeyi
 const c=document.createElement('canvas');c.width=128;c.height=128;const x=c.getContext('2d');x.fillStyle='#e8e0cf';x.fillRect(0,0,128,128);x.strokeStyle='#a8987a';x.lineWidth=7;for(let i=-1;i<3;i++)for(let j=-1;j<3;j++){const X=i*64+(j&1?32:0),Y=j*64;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+34,Y+18,X+32,Y+64);x.moveTo(X+64,Y);x.quadraticCurveTo(X+30,Y+18,X+32,Y+64);x.stroke();x.beginPath();x.arc(X+32,Y+22,7,0,7);x.stroke()}
 const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.wrapS=t.wrapT=RepeatWrapping;t.anisotropy=8;t.generateMipmaps=true;const km=new MeshLambertMaterial({map:t});
 const w=1.3*P8;for(let i=0;i<8;i++){const g=new PlaneGeometry(w,7.3).rotateX(PI/2).translate(0,-1.33,z2+4.05).rotateZ(i*PI/4);const u=g.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,u.getX(k)*2,u.getY(k)*13);G.add(new Mesh(g,km))}
 {const T3=new Top();T3.pr(0,0,z2+.4,1.31,1.31,7.3,8,T1);G.add(new Mesh(T3.bit(),new MeshLambertMaterial({vertexColors:true})))}
 // dort saat
 const s=document.createElement('canvas');s.width=s.height=256;const y=s.getContext('2d');y.translate(128,128);y.fillStyle='#20303a';y.beginPath();y.arc(0,0,127,0,7);y.fill();y.fillStyle='#fbfaf4';y.beginPath();y.arc(0,0,108,0,7);y.fill();y.fillStyle='#1b1b1b';y.font='bold 30px Georgia,serif';y.textAlign='center';y.textBaseline='middle';'XII,I,II,III,IV,V,VI,VII,VIII,IX,X,XI'.split(',').forEach((r,i)=>{y.save();y.rotate(i*PI/6);y.translate(0,-86);y.fillText(r,0,0);y.restore()});y.strokeStyle='#1b1b1b';y.lineCap='round';const kol=(a,l,k)=>{y.lineWidth=k;y.beginPath();y.moveTo(0,0);y.lineTo(Math.sin(a)*l,-Math.cos(a)*l);y.stroke()};kol(PI/6*10.17,48,11);kol(PI/30*10,72,7);
 const st=new CanvasTexture(s);st.colorSpace=SRGBColorSpace;st.anisotropy=8;const sm=new MeshLambertMaterial({map:st});for(let i=0;i<4;i++)G.add(new Mesh(new CircleGeometry(.58,32).rotateX(PI/2).translate(0,-1.6,z4+1.2).rotateZ(i*PI/2),sm));
 return G}
/* ---- tarihi yapilar: taban OSM siniri, yukseklik ve cati yapi turune gore sema ---- */
const RENK={cami:'#2f7d4a',kilise:'#7a4fa3',sinagog:'#2458a6',han:'#c0621c',hamam:'#168a8f',cesme:'#4aa3df',kamu:'#a58100',ticaret:'#9a5470',antik:'#a2391f',anit:'#3b4a52'};
const ac=(r,k)=>'#'+new Color(r).lerp(new Color('#fff8ea'),k).getHexString();
/* ---- hizli yapi kurucu: duvar, cati ve taban ucgenlerini tek agda toplar.
   p3 = (pencere sirasi, tabandan yukseklik, duvar yuksekligi); ucuncu deger 0 ise penceresiz ---- */
const RC=new Map(),renk=r=>{let c=RC.get(r);if(!c){c=new Color(r);RC.set(r,c)}return c};
export class Yigin{constructor(){this.P=[];this.C=[];this.W=[]}
 uc3(a,b,c,r,w){this.P.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);const q=renk(r);for(let i=0;i<3;i++)this.C.push(q.r,q.g,q.b);if(w)this.W.push(...w);else this.W.push(0,0,0,0,0,0,0,0,0)}
 // halka saat yonunun tersine; z0 alt, z1 ust, zt pencerelerin baslangici, hp pencereli yukseklik
 duvar(R,z0,z1,zt,r,hp=0,gen=3){for(let i=0;i<R.length;i++){const p=R[i],q=R[(i+1)%R.length],u=Math.hypot(q[0]-p[0],q[1]-p[1]);if(u<.2)continue;const n=u<2.2?0:Math.max(1,Math.round(u/gen)),v=hp&&n?hp:0,a=[p[0],p[1],z0],b=[q[0],q[1],z0],c=[q[0],q[1],z1],d=[p[0],p[1],z1],A=[0,z0-zt,v],B=[n,z0-zt,v],E=[n,z1-zt,v],F=[0,z1-zt,v];this.uc3(a,b,c,r,[...A,...B,...E]);this.uc3(a,c,d,r,[...A,...E,...F])}return this}
 taban(R,D,z,r){const h=R.map(p=>new Vector2(p[0],p[1])),d=D.map(q=>q.map(p=>new Vector2(p[0],p[1]))),T=[...h,...d.flat()];for(const[a,b,c]of ShapeUtils.triangulateShape(h,d))this.uc3([T[a].x,T[a].y,z],[T[b].x,T[b].y,z],[T[c].x,T[c].y,z],r);return this}
 kutu(x,y,z,w,d,h,r,a=0){const c=Math.cos(a),s=Math.sin(a),K=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([X,Y])=>[x+X*c-Y*s,y+X*s+Y*c]);return this.duvar(K,z,z+h,z,r).taban(K,[],z+h,r)}
 bit(zt=0){const g=new BufferGeometry(),n=this.P.length/3;g.setAttribute('position',new Float32BufferAttribute(this.P,3));g.setAttribute('color',new Float32BufferAttribute(this.C,3));g.setAttribute('p3',new Float32BufferAttribute(this.W,3));g.setAttribute('zt',new Float32BufferAttribute(new Float32Array(n).fill(zt),1));g.computeVertexNormals();return g}}
const kes=(p,a,b)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
// halkayi d kadar iceri al; bozulursa null
export function iceri(R,d){const n=R.length,O=[];for(let i=0;i<n;i++){const a=R[(i+n-1)%n],b=R[i],c=R[(i+1)%n],u=Math.hypot(b[0]-a[0],b[1]-a[1]),v=Math.hypot(c[0]-b[0],c[1]-b[1]);if(!u||!v)return null;const n1=[-(b[1]-a[1])/u,(b[0]-a[0])/u],n2=[-(c[1]-b[1])/v,(c[0]-b[0])/v],k=1+n1[0]*n2[0]+n1[1]*n2[1];if(k<.25)return null;O.push([b[0]+(n1[0]+n2[0])*d/k,b[1]+(n1[1]+n2[1])*d/k])}
 for(let i=0;i<n;i++){const j=(i+1)%n;if((O[j][0]-O[i][0])*(R[j][0]-R[i][0])+(O[j][1]-O[i][1])*(R[j][1]-R[i][1])<=0)return null}return O}
// kiremit cati: dort koseli yapida kirma cati, otekilerde kenarlari egimli cati. Olmazsa false
export function catiKur(T,R,z,r,eg=.42,en=4){const n=R.length;
 if(n==4){const U=[0,1,2,3].map(i=>Math.hypot(R[(i+1)%4][0]-R[i][0],R[(i+1)%4][1]-R[i][1])),k=U[0]+U[2]>=U[1]+U[3]?0:1,Q=[0,1,2,3].map(i=>R[(i+k)%4]),L=(U[k]+U[k+2>3?k-2:k+2])/2,B=(U[(k+1)%4]+U[(k+3)%4])/2;for(let i=0;i<4;i++)if(kes(Q[(i+2)%4],Q[i],Q[(i+1)%4])<=0)return false;
  const h=Math.min(B/2*eg,en),m1=[(Q[1][0]+Q[2][0])/2,(Q[1][1]+Q[2][1])/2],m0=[(Q[0][0]+Q[3][0])/2,(Q[0][1]+Q[3][1])/2],t=Math.min(.48,B*.5/L),a=[m0[0]+(m1[0]-m0[0])*t,m0[1]+(m1[1]-m0[1])*t,z+h],b=[m1[0]+(m0[0]-m1[0])*t,m1[1]+(m0[1]-m1[1])*t,z+h],q=Q.map(p=>[p[0],p[1],z]);
  T.uc3(q[0],q[1],b,r);T.uc3(q[0],b,a,r);T.uc3(q[1],q[2],b,r);T.uc3(q[2],q[3],a,r);T.uc3(q[2],a,b,r);T.uc3(q[3],q[0],a,r);return true}
 if(n>14)return false;let I=null,d=en;for(const k of[4.2,2.8,1.7]){I=iceri(R,k);if(I){d=k;break}}if(!I)return false;const h=d*eg;for(let i=0;i<n;i++){const j=(i+1)%n,a=[...R[i],z],b=[...R[j],z],c=[...I[j],z+h],e=[...I[i],z+h];T.uc3(a,b,c,r);T.uc3(a,c,e,r)}T.taban(I,[],z+h,r);return true}
/* tarihi yapilar: taban OSM siniri; duvar ve cati gercege yakin renkte, sacak alti seridi yapi turunun renginde */
const DOGAL={cami:['#ebe3d2','#b9bcb6',4],kilise:['#ead9bd','#b9603f',4.5],sinagog:['#efe4cd','#bb6343',3.6],han:['#d8bf97','#b85c3b',3.6],hamam:['#cdb999','#a9a196',0],cesme:['#ece6d8','#8a9492',0],kamu:['#efd9a0','#b95f3f',3.4],ticaret:['#ecdccb','#bd6544',3.2],anit:['#e6e0d2','#c9c1b0',0]};
export function yapi(b){const T=new Top(),Y=new Yigin(),r=RENK[b.tp]||'#a2391f',[dr,cr,gen]=DOGAL[b.tp]||['#e6d8bd','#b9603f',3.4],don=(q,s)=>{q=q.slice();const f=q[0],l=q[q.length-1];if(Math.hypot(f[0]-l[0],f[1]-l[1])<.05)q.pop();let a=0;for(let i=0,j=q.length-1;i<q.length;j=i++)a+=q[j][0]*q[i][1]-q[i][0]*q[j][1];return a*s<0?q.reverse():q},R=don(b.p[0],1),D=b.p.slice(1).map(q=>don(q,-1));
 const H=b.y+b.dz,sr=Math.min(.9,b.y*.12),[mx,my,mr]=b.mr,[uz,en,a]=b.r,cati=!['cami','hamam','cesme','anit'].includes(b.tp);
 for(const q of[R,...D]){Y.duvar(q,-4,H-sr,b.dz,dr,gen?b.y-sr:0,gen||3);Y.duvar(q,H-sr,H,0,r)}
 const kc=cati&&!D.length&&catiKur(Y,R,H,cr,.45,5);if(!kc)Y.taban(R,D,H,cati?cr:b.tp=='cami'?'#c9cac3':cr);T.g.push(Y.bit(0));
 if(b.tp=='cami'){const R=Math.min(mr*.86,9);T.pr(mx,my,H,R*1.06,R*1.03,R*.22+.6,16,'#e2d9c6');T.kub(mx,my,H+R*.22+.6,R,'#7d8c8f',.82,28);T.pr(mx,my,H+R*1.04+.5,.14,.05,1.5,6,'#c9a227');
  // minare: siniri en uzak koseye yakin
  const k=b.p[0].reduce((q,p)=>{const u=Math.hypot(p[0]-mx,p[1]-my);return u>q[0]?[u,p]:q},[0,null]),t=Math.max(0,1-1.6/k[0]),X=mx+(k[1][0]-mx)*t,Y=my+(k[1][1]-my)*t,h=Math.max(19,H+R+9);T.pr(X,Y,0,1.5,1.4,H+1,8,'#e2d9c6');T.pr(X,Y,H+1,1,.85,h-H-1,16,'#f1ebde');T.pr(X,Y,h-2.6,.95,1.5,.6,16,'#d9cdb2');T.pr(X,Y,h-2,1.5,1.5,.7,16,'#f1ebde');T.pr(X,Y,h-1.3,.8,.75,3,12,'#f1ebde');T.pr(X,Y,h+1.7,.95,.02,4.2,16,'#5d6f73');T.pr(X,Y,h+5.8,.09,.03,.9,6,'#c9a227')}
 else if(b.tp=='hamam'){const R=Math.min(mr*.6,4.5);T.pr(mx,my,H,R*1.05,R,.6,12,'#b9a98c');T.kub(mx,my,H+.6,R,'#a59d92',.75);T.pr(mx,my,H+.5+R*.75,.35,.3,.6,8,'#efe9da')}
 else if(b.tp=='kilise'){const L=uz*.7,R=Math.min(en*.36,mr*.75);T.kutu(mx,my,H,3,3,9,dr,a);T.pr(mx,my,H+9,2.1,.03,3.6,4,'#b0603f',a);T.kutu(mx,my,H+12.4,.18,.18,1.7,'#3a3a36');T.kutu(mx,my,H+13.3,1,.18,.18,'#3a3a36',a)}
 return T.bit()}
/* ---- surlar ve antik alanlar: c = [x,y,z] metre dizisi ---- */
export function duvar(L,{h=8,w=3,r='#c98f62',kesik=0,dis=1,T=new Top()}={}){for(let i=0;i+1<L.length;i++){if(kesik&&i%3==2)continue;const[p,q]=[L[i],L[i+1]],u=Math.hypot(q[0]-p[0],q[1]-p[1]),a=Math.atan2(q[1]-p[1],q[0]-p[0]),z=Math.min(p[2],q[2]),H=h+Math.abs(p[2]-q[2])*.7;T.zt=z;if(u<.3)continue;const X=(p[0]+q[0])/2,Y=(p[1]+q[1])/2;T.kutu(X,Y,z-3,u+(kesik?0:w*.5),w,H+3,r,a);if(dis)for(let k=0;k<Math.floor(u/2.6);k++){const t=(k+.5)*2.6-u/2;for(const s of[-1,1])T.kutu(X+Math.cos(a)*t-Math.sin(a)*s*(w/2-.35),Y+Math.sin(a)*t+Math.cos(a)*s*(w/2-.35),z+H,1.4,.7,1.3,r,a)}}return T.bit()}
export function sutunlar(L,h=6,z=null){const T=new Top();L.forEach((p,i)=>{const Z=z??p[2];T.zt=Z;T.pr(p[0],p[1],Z-2,.75,.75,2.4,8,'#e2d7bf');T.pr(p[0],p[1],Z+.4,.42,.36,h-1,10,'#f0e8d6');T.kutu(p[0],p[1],Z+h-.6,1.1,1.1,.5,'#e2d7bf');const q=L[i+1];if(q){const u=Math.hypot(q[0]-p[0],q[1]-p[1]);if(u>.3)T.kutu((p[0]+q[0])/2,(p[1]+q[1])/2,Z+h-.1,u+1,1,.9,'#d9ccb0',Math.atan2(q[1]-p[1],q[0]-p[0]))}});return T.bit()}
// tapinak: dortgen alanin cevresine sutun, uzerine besik cati
export function tapinak(L){const T=new Top();let cx=0,cy=0,z=1e9;const P=L.slice(0,-1);P.forEach(p=>{cx+=p[0]/P.length;cy+=p[1]/P.length;z=Math.min(z,p[2])});let a=0;
 // yon: en uzun dogrultu
 let xx=0,xy=0,yy=0;P.forEach(p=>{const X=p[0]-cx,Y=p[1]-cy;xx+=X*X;xy+=X*Y;yy+=Y*Y});a=.5*Math.atan2(2*xy,xx-yy);const c=Math.cos(a),s=Math.sin(a);let A=0,B=0;P.forEach(p=>{A=Math.max(A,Math.abs((p[0]-cx)*c+(p[1]-cy)*s));B=Math.max(B,Math.abs(-(p[0]-cx)*s+(p[1]-cy)*c))});
 const top=Math.max(...P.map(p=>p[2]))+1.6,koy=(x,y)=>[cx+x*c-y*s,cy+x*s+y*c];T.zt=z;T.kutu(cx,cy,z-3,2*A,2*B,top-z+3,'#e2d7bf',a);const K=(x,y)=>{const[X,Y]=koy(x,y);T.pr(X,Y,top,.6,.5,8,12,'#f3ecdc')};const na=Math.max(5,Math.round(2*A/4)),nb=Math.max(4,Math.round(2*B/4));for(let i=0;i<=na;i++)for(const y of[-1,1])K(-A+1.2+(2*A-2.4)*i/na,y*(B-1.2));for(let i=1;i<nb;i++)for(const x of[-1,1])K(x*(A-1.2),-B+1.2+(2*B-2.4)*i/nb);
 T.kutu(cx,cy,top,2*A-9,2*B-9,8,'#e9dfc8',a);T.kutu(cx,cy,top+8,2*A,2*B,1.2,'#e2d7bf',a);const f=new Shape();f.moveTo(-B,0);f.lineTo(B,0);f.lineTo(0,B*.42);T.ek(new ExtrudeGeometry(f,{depth:2*A,bevelEnabled:false}).translate(0,0,-A).rotateX(PI/2).rotateZ(a+PI/2).translate(cx,cy,top+9.2),'#b0603f');return T.bit()}
export {Color};

/* ---- Kadifekale: Müller-Wiener plani; yukseklikler temsili ---- */
const TAS='#a99f91',TAS2='#988c7c';
function yuvKule(T,x,y,z,r,h,renk){T.zt=z;T.pr(x,y,z-5,r*1.08,r,h+5,18,renk);T.pr(x,y,z+h,r*1.1,r*1.1,.6,18,'#857b6e');T.pr(x,y,z+h+.6,r*.8,r*.8,.05,18,'#b8ae9f');const n=Math.max(6,Math.round(r*2.2));for(let i=0;i<n;i++){const a=i*2*PI/n;T.kutu(x+Math.cos(a)*r*.98,y+Math.sin(a)*r*.98,z+h+.6,.8,1.3,1.3,renk,a)}}
function karKule(T,x,y,z,w,d,a,h,renk){T.zt=z;T.kutu(x,y,z-5,w,d,h+5,renk,a);T.kutu(x,y,z+h,w+.6,d+.6,.6,'#857b6e',a);const c=Math.cos(a),s=Math.sin(a);for(const[L,E,q]of[[w,d,0],[d,w,1]]){const n=Math.max(2,Math.round(L/2.6));for(let i=0;i<=n;i++)for(const k of[-1,1]){const u=-L/2+L*i/n,v=k*(E/2),X=q?v:u,Y=q?u:v;T.kutu(x+X*c-Y*s,y+X*s+Y*c,z+h+.6,1.1,1.1,1.3,renk,a)}}}
export function kaleEski(k){const T=new Top();duvar(k.eski,{h:9,w:3.2,r:TAS,T});for(const v of k.yuv)if(+v[0].slice(1)>=13)yuvKule(T,v[1],v[2],v[4],v[3],12.5,TAS);for(const v of k.kare)if(['K12','K16','K20','K21','K22'].includes(v[0]))karKule(T,v[1],v[2],v[6],v[3],v[4],v[5],12.5,TAS);return T.bit()}
export function kaleOrta(k){const T=new Top();k.orta.forEach((l,i)=>duvar(l,{h:[10,9,9,5][i],w:[3.4,2.6,2.6,1.6][i],r:TAS2,T}));for(const v of k.yuv)if(+v[0].slice(1)<13)yuvKule(T,v[1],v[2],v[4],v[3],['K6','K9'].includes(v[0])?16:14,TAS2);for(const v of k.kare)if(['K7','K7b','K11','KG'].includes(v[0]))karKule(T,v[1],v[2],v[6],v[3],v[4],v[5],13,TAS2);return T.bit()}
const blok=(T,P,h,r,alt=3)=>{const z=Math.min(...P.map(p=>p[2]));T.zt=z;const s=new Shape();P.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));T.ek(new ExtrudeGeometry(s,{depth:h+alt,bevelEnabled:false}).translate(0,0,z-alt),r);return z};
// sarnic yer altinda: ustten gorunen duvar ve ayak sirasi
export function sarnic(P){{const u=Math.max(...P.map(p=>p[2]));P=P.map(p=>[p[0],p[1],u-.4])}const T=new Top(),z=blok(T,P,1.1,'#b59a78');const cx=P.reduce((a,p)=>a+p[0],0)/P.length,cy=P.reduce((a,p)=>a+p[1],0)/P.length;const I=P.map(p=>[cx+(p[0]-cx)*.88,cy+(p[1]-cy)*.88,z]);const s=new Shape();I.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));T.ek(new ExtrudeGeometry(s,{depth:.06,bevelEnabled:false}).translate(0,0,z+1.1),'#4f6b70');const a=Math.atan2(P[1][1]-P[0][1],P[1][0]-P[0][0])+.5;for(let i=0;i<5;i++)for(let j=0;j<4;j++){const u=(i-2)*5.2,v=(j-1.5)*5.6;T.kutu(cx+u*Math.cos(a)-v*Math.sin(a),cy+u*Math.sin(a)+v*Math.cos(a),z+1.1,1.5,1.5,1.5,'#a4503a',a)}return T.bit()}
export function mescit(P){const T=new Top(),z=blok(T,P,4.6,'#c9b493');const c=[0,1].map(k=>P.reduce((a,p)=>a+p[k],0)/P.length),a=Math.atan2(P[1][1]-P[0][1],P[1][0]-P[0][0]);T.pr(c[0],c[1],z+4.6,8.2,.4,2.6,4,'#b0603f',a);const m=[c[0]+(P[3][0]-c[0])*.86,c[1]+(P[3][1]-c[1])*.86];T.pr(m[0],m[1],z,1.4,1.3,6,8,'#d8cab0');T.pr(m[0],m[1],z+6,.85,.75,5,12,'#efe9da');return T.bit()}
// dusey abarti: her kose zemininin yuksekligi kadar kayar
export function abart(o,e){const g=o.geometry,p=g.attributes.position,z=g.attributes.zt;if(!g.z0)g.z0=Float32Array.from({length:p.count},(_,i)=>p.getZ(i));for(let i=0;i<p.count;i++)p.setZ(i,g.z0[i]+z.getX(i)*(e-1));p.needsUpdate=true;g.computeBoundingSphere();g.boundingBox=null}

/* ---- Antik Smyrna Tiyatrosu: Walter-Berg plani uzerine olasi plan (Ersoy 2015, Resim 20-21). Orkestra merkezi 0,0; kuzey +y.
   Oturma yeri yamaca oturdugu icin araziyle birlikte abartilir (zt = kendi yuksekligi) ---- */
export function tiyatro(z,olc=1){const T=new Top(),M='#e9e1cf',M2='#f6f1e4',KAY='#cdbf9f';T.zt=null;
 const duz=g=>{g.computeVertexNormals();return g},ring=(p,r,n=80)=>{const g=duz(new LatheGeometry(p.map(q=>new Vector2(q[0],q[1])),n,-PI/2,PI).rotateX(PI/2).toNonIndexed());return T.ek(g,r)};
 let h=z+1.1,R=16.3;const EG=.4,kad=[[34,24,11],[56,24,11],[77,24,21]],gec=[3,2.4,0],bas=[R,37,58.4],prof=[[16.3,h]];
 ring([[14.4,z+.02],[14.4,z+.5],[16.3,z+.5],[16.3,h]],M2);T.ek(new CylinderGeometry(14.4,14.4,.2,64).rotateX(PI/2).translate(0,0,z),'#ddd0b2');
 kad.forEach(([ds,n,m],k)=>{const r0=bas[k],d=(ds-r0)/n,P=[[r0,h]],h0=h;for(let i=0;i<n;i++){h+=EG;P.push([r0+i*d,h],[r0+(i+1)*d,h])}ring(P,M);
  // merdivenler
  for(let i=0;i<m;i++){const f=-PI/2+PI*i/(m-1),L=Math.hypot(ds-r0,h-h0),a=Math.atan2(h-h0,ds-r0);if(i==0||i==m-1)continue;T.ek(new BoxGeometry(L,.95,.3).rotateY(-a).translate((r0+ds)/2,0,(h+h0)/2+.32).rotateZ(-PI/2+f),M2)}
  prof.push([ds,h]);if(gec[k]){ring([[ds,h],[ds+gec[k],h],[ds+gec[k],h+1.5]],KAY);h+=1.5;prof.push([ds+gec[k],h])}});
 const ust=h;ring([[77,ust],[87,ust]],KAY);ring([[86.5,z-26],[86.5,ust+5]],'#d9ccae',96);
 // yan istinat duvarlari ve bati gecidi (3,66 m)
 for(const s of[-1,1]){const S_=new Shape();S_.moveTo(16.3,z-26);S_.lineTo(86.5,z-26);S_.lineTo(86.5,ust+.9);S_.lineTo(77,ust+.9);[...prof].reverse().forEach(p=>S_.lineTo(p[0],p[1]+.6));S_.lineTo(16.3,z-26);T.ek(new ExtrudeGeometry(S_,{depth:1.6,bevelEnabled:false}).rotateX(PI/2).scale(s,1,1).translate(0,1.7,0),'#dccfb2')}
 T.ek(new BoxGeometry(3.66,.3,4.6).translate(-52,1.8,z+2),'#2f2a24');T.ek(new CylinderGeometry(1.83,1.83,.3,20).translate(-52,1.8,0).rotateX(0).translate(0,0,z+4.3),'#2f2a24');
 for(let i=0;i<=40;i++){const f=-PI/2+PI*i/40;T.ek(new BoxGeometry(.9,1.2,ust+5-z+26).translate(86.9,0,(ust+5+z-26)/2).rotateZ(-PI/2+f),'#e6dcc4')}
 // ustteki sutunlu galeri
 T.zt=ust;for(let i=0;i<=56;i++){const f=-PI/2+PI*i/56,x=80*Math.sin(f),y=-80*Math.cos(f);T.pr(x,y,ust,.5,.42,4.3,8,M2)}
 ring([[79.2,ust+4.3],[79.2,ust+5],[87.2,ust+5]],M2);ring([[78.8,ust+5],[83.2,ust+6.9],[87.6,ust+5]],'#b0603f');
 // sahne binasi
 T.zt=z-1;const D_='#e3d3ab',D2='#d6c293',KR='#2f2a24',Zt='#b0603f',b=(x0,x1,y0,y1,h0,h1,r)=>T.kutu((x0+x1)/2,(y0+y1)/2,z+h0,x1-x0,y1-y0,h1-h0,r),al=-34;
 b(-32.3,32.5,7.6,24.8,al,-.1,D2);b(-24,24,24.8,32.5,al,0,D2);
 b(-30.6,30.8,7.6,19.4,0,3.1,D_);b(-31,31.2,5.2,7.8,2.9,3.4,M2);for(let i=0;i<=22;i++)T.pr(-30+i*2.73,5.7,z-.2,.27,.23,3.1,8,M2);
 b(-32.3,32.5,19.4,24.8,0,16.5,D_);b(-24,24,24.8,32.5,0,14,D_);b(-32.3,-30.6,7.6,19.4,0,15.5,D2);b(30.8,32.5,7.6,19.4,0,15.5,D2);
 for(const[x,w,k]of[[0,3.6,6],[-9.5,2.6,5],[9.5,2.6,5],[-19,2.2,4.4],[19,2.2,4.4]]){b(x-w/2,x+w/2,19.2,19.5,3.1,3.1+k,KR);b(x-w/2-.4,x+w/2+.4,19.15,19.45,3.1+k,3.6+k,M2);b(x-w/2,x+w/2,19.2,19.5,11.2,11.2+k*.55,KR)}
 for(const c of[-26.5,-14.2,-4.8,4.8,14.2,26.5]){for(const q of[-1.1,1.1]){T.pr(c+q,18.1,z+3.1,.55,.55,.6,8,M2);T.pr(c+q,18.1,z+3.7,.42,.36,5.6,12,'#c9b6a8');T.pr(c+q,18.1,z+10.2,.36,.3,4.4,12,'#c9b6a8')}b(c-1.9,c+1.9,17.3,19.4,9.3,10.2,M2);b(c-1.9,c+1.9,17.3,19.4,14.6,15.4,M2);const f=new Shape();f.moveTo(-2.1,0);f.lineTo(2.1,0);f.lineTo(0,1.1);T.ek(new ExtrudeGeometry(f,{depth:2.1,bevelEnabled:false}).rotateX(PI/2).translate(c,19.4,z+15.4),M2)}
 b(-32.8,33,19.2,25.2,16.5,17,M2);const cat=(x0,x1,y0,y1,h0,k)=>{const f=new Shape();f.moveTo(y0,0);f.lineTo(y1,0);f.lineTo((y0+y1)/2,k);T.ek(new ExtrudeGeometry(f,{depth:x1-x0,bevelEnabled:false}).rotateX(PI/2).rotateZ(PI/2).translate(x0,0,z+h0),Zt)};cat(-33,33.2,18.9,25.4,17,1.7);cat(-24.5,24.5,24.6,33,14,1.9);
 for(let i=-5;i<=5;i++)b(i*4.4-.4,i*4.4+.4,32.4,33,al+18,14,M2);
 // yan yapilar: yalniz duvar izleri
 const oda=(x0,x1,y0,y1,h1)=>{b(x0,x1,y0,y1,al,-.3,'#cbb98f');b(x0,x1,y0,y0+1,-.3,h1,D2);b(x0,x1,y1-1,y1,-.3,h1,D2);b(x0,x0+1,y0,y1,-.3,h1,D2);b(x1-1,x1,y0,y1,-.3,h1,D2)};oda(-65,-32.3,8,25,3.6);oda(37,48,7.6,25,3.6);
 const g=T.bit(),p=g.attributes.position,q=g.attributes.zt;for(let i=0;i<p.count;i++){p.setXYZ(i,p.getX(i)*olc,p.getY(i)*olc,z+(p.getZ(i)-z)*olc);q.setX(i,z+(q.getX(i)-z)*olc)}g.computeVertexNormals();return g}
/* ---- agac kumesi: bes yassi top; ornekleme (InstancedMesh) ile cogaltilir ---- */
export {InstancedMesh};
export function agac(){const T=new Top();for(const[x,y,z,r,k]of[[0,0,4.4,5.2,'#6c7446'],[6.2,2.6,3.6,4.3,'#626a3f'],[-5.4,4,3.3,4,'#747b4c'],[-3.2,-5.6,3.7,4.4,'#5f673d'],[4.4,-4.8,3,3.6,'#6d7447']])T.ek(new SphereGeometry(r,6,4).scale(1,1,.78).rotateX(.4*x).rotateZ(y).translate(x,y,z),k);return T.bit()}
/* ---- bayrak: olculer Turk Bayragi Kanunu'na gore (G: en, boy 1,5 G) ---- */
export function bayrak(G){const c=document.createElement('canvas'),g=256;c.width=g*1.5;c.height=g;const x=c.getContext('2d');x.fillStyle='#e30a17';x.fillRect(0,0,g*1.5,g);const d=(X,r,f)=>{x.fillStyle=f;x.beginPath();x.arc(X*g,g/2,r*g,0,7);x.fill()};d(.5,.25,'#fff');d(.5625,.2,'#e30a17');
 const yx=(.5625-.2+1/3+.125)*g;x.fillStyle='#fff';x.beginPath();for(let i=0;i<10;i++){const a=Math.PI+i*Math.PI/5,r=(i%2?.125*.381966:.125)*g;x.lineTo(yx+Math.cos(a)*r,g/2+Math.sin(a)*r)}x.fill();
 const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.anisotropy=8;const L=G*1.5,ge=new PlaneGeometry(L,G,24,10).rotateX(PI/2).translate(L/2,0,0),m=new Mesh(ge,new MeshLambertMaterial({map:t,side:DoubleSide})),p0=ge.attributes.position.array.slice();
 m.dalga=s=>{const p=ge.attributes.position;for(let i=0;i<p.count;i++){const X=p0[i*3],Z=p0[i*3+2],k=X/L,f=X*1.05-s*4.2+Z*.22;p.setXYZ(i,X*(1-.05*k),Math.sin(f)*.95*k**.7+Math.sin(f*1.9+1)*.22*k,Z-k*k*G*.1+Math.cos(f)*.18*k)}p.needsUpdate=true;ge.computeVertexNormals()};m.dalga(0);return m}
export function direk(h){const T=new Top();T.pr(0,0,-2,4.2,4,2.5,24,'#c9c2b4');T.pr(0,0,.5,.42,.2,h,12,'#eceae4');T.ek(new SphereGeometry(.42,10,8).translate(0,0,h+.8),'#d8b54a');return T.bit()}

/* ---- Sari Kisla: 1876 planindaki U, uc kat, kirma cati; kuzeyde anitsal kapi. Yerel eksen: s guneye (dogu kanat boyunca), t denize ---- */
export function sariKisla(kapi=1){const T=new Top(),D='#e3c47e',D0='#d2a75a',B='#8d6a44',C='#a9523a',P='#33373c',S='#f1e7cf';T.zt=0;
 // T(t,s) -> x=t, y=s ; kutu ve kirma cati
 const blok=(t0,s0,t1,s1,h,c=3.4,sac=.55)=>{const w=t1-t0,d=s1-s0,x=(t0+t1)/2,y=(s0+s1)/2;T.kutu(x,y,-3,w,d,3+h*.34,D0);T.kutu(x,y,h*.34,w,d,h*.66,D);for(const z of[h*.34,h*.67])T.kutu(x,y,z-.14,w+.24,d+.24,.28,B);T.kutu(x,y,h-.25,w+2*sac,d+2*sac,.3,S);
  if(c){const a=[t0-sac,s0-sac,h],b=[t1+sac,s0-sac,h],e=[t1+sac,s1+sac,h],f=[t0-sac,s1+sac,h],k=Math.min(w,d)/2,m=w>d?[t0+k,y,h+c]:[x,s0+k,h+c],n=w>d?[t1-k,y,h+c]:[x,s1-k,h+c],V=[],u=(...q)=>q.forEach(p=>V.push(...p));
   if(w>d){u(a,b,n,a,n,m,b,e,n,e,f,m,e,m,n,f,a,m)}else{u(a,b,m,b,e,n,b,n,m,e,f,n,f,a,m,f,m,n)}const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(V,3));g.computeVertexNormals();T.ek(g,C)}};
 // cephe pencereleri: baslangic, yon, uzunluk; disa bakan normal
 const pen=(x0,y0,x1,y1,nx,ny,h,adim=4.3,at)=>{const L=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.round(L/adim)),a=Math.atan2(y1-y0,x1-x0);for(let i=0;i<n;i++){const f=(i+.5)/n;if(at&&at(f))continue;const x=x0+(x1-x0)*f+nx*.06,y=y0+(y1-y0)*f+ny*.06;for(let k=0;k<3;k++){const z=h*(k/3)+[1.5,1.5,1.35][k],b=[2.1,1.9,1.7][k];T.ek(new BoxGeometry(1.55,.12,b+.45).translate(0,0,z+b/2).rotateZ(a).translate(x,y,0),S);T.ek(new BoxGeometry(1.05,.2,b).translate(0,0,z+b/2).rotateZ(a).translate(x+nx*.03,y+ny*.03,0),P)}}};
 const H=13.6,W=14,L=172,TK=75,TG=83;
 blok(0,0,W,L,H);blok(-14,0,TK,W,H);blok(W-1,L-W,TG,L,H);
 // koseler ve deniz uclari cikintili
 blok(TK-15,-1.8,TK+.5,W+1.8,H+.2,3.6);blok(TG-15,L-W-1.8,TG+.5,L+1.8,H+.2,3.6);blok(-17,-1.8,-3,W+1.8,H+.2,3.6);blok(-1.6,L-W-.6,W+2,L+1.8,H+.2,3.6);blok(-3,L/2-8,W+.6,L/2+8,H+.2,3.6);
 pen(-3.05,L/2-8,-3.05,L/2+8,-1,0,H);pen(-.02,W+1,-.02,L/2-9,-1,0,H);pen(-.02,L/2+9,-.02,L-W-2,-1,0,H);pen(W,W+1,W,L-W-1,1,0,H,4.3,f=>Math.abs(f-.5)<.055);
 pen(-2.5,0,TK-16,0,0,-1,H,4.3,f=>kapi&&Math.abs(-2.5+f*(TK-13.5)-25)<13.6);pen(W+3,W,TK-16,W,0,1,H);pen(W+3,L,TG-16,L,0,1,H,4.3,f=>Math.abs(f-.5)<.03);pen(W+3,L-W,TG-16,L-W,0,-1,H);
 for(const[y0,y1,x]of[[-1.8,W+1.8,TK+.5],[L-W-1.8,L+1.8,TG+.5]]){pen(x,y0+1,x,y1-1,1,0,H);pen(x-14,y0,x-1,y0,0,-1,H);pen(x-14,y1,x-1,y1,0,1,H)}
 pen(-17,-1,-17,W+1,-1,0,H);pen(-16.5,-1.8,-3.5,-1.8,0,-1,H);pen(-16.5,W+1.8,-3.5,W+1.8,0,1,H);pen(-3,W,0,W,0,1,H);pen(-1.6,L-W+.5,-1.6,L+1,-1,0,H);pen(-1,L+1.8,W+1,L+1.8,0,1,H);
 // guney kanadin ve dogunun kapilari
 T.kutu((W+TG-15)/2+1,L+.4,0,3.4,1,4.4,S);T.kutu((W+TG-15)/2+1,L+.75,0,2,.5,3.4,P);T.kutu(-3.3,L/2,0,1,4,4.6,S);T.kutu(-3.7,L/2,0,.5,2.4,3.6,P);T.kutu(W+.4,L/2,0,1,4,4.6,S);T.kutu(W+.75,L/2,0,.5,2.4,3.6,P);
 // deniz tarafi avlu duvari
 T.kutu(TK+4,L/2-1,-2,.8,L+4,4.2,'#cdb68a');T.kutu(TK+2.4,-1.8,-2,3.6,.8,4.2,'#cdb68a');T.kutu(TG+5,L+1.4,-2,9,.8,4.2,'#cdb68a');
 // 1880-1904 arasinda eklenen anitsal kapi
 if(kapi){const c=25,G=24,y=-4.6,h=16.6,d=W+6.4;T.kutu(c,y+d/2,-3,G,d,3+h/3,D0);T.kutu(c,y+d/2,h/3,G,d,h*2/3,'#ead8a8');for(const z of[h/3,h*2/3])T.kutu(c,y+d/2,z-.16,G+.35,d+.35,.34,B);T.kutu(c,y+d/2,h,G+1.2,d+1.2,.5,S);T.kutu(c,y+d/2,h+.5,G+.4,d+.4,1.3,'#e6cf97');T.kutu(c,y+d/2,h+1.8,G+.9,d+.9,.25,S);
  for(const x of[-G/2+.5,-4.7,4.7,G/2-.5])for(let k=0;k<13;k++)T.kutu(c+x,y-.12,k*h/13,1,.5,h/13-.14,k%2?B:'#9c7850');
  for(let k=0;k<3;k++){const z=k*h/3+.3,q=h/3-.6;T.kutu(c,y-.03,z,8.2,.1,q,'#4a4038');T.ek(pano(8.4,q,3,2,.02,q-1.75,.5).translate(c,y-.02,z),'#f6eedb');if(k)for(let i=0;i<17;i++)T.kutu(c-3.9+i*.49,y-.42,z,.16,.16,1,'#f6eedb')}
  for(const x of[-9.7,-6.8,6.8,9.7])for(let k=0;k<3;k++){const z=k*h/3+1.4;T.kutu(c+x,y-.03,z-.2,1.7,.14,3,S);T.kutu(c+x,y-.08,z,1.15,.16,2.55,P)}
  // yuvarlak alinlik
  {const q=new Shape();q.moveTo(-5.2,0);q.lineTo(-5.2,.6);q.quadraticCurveTo(-3.6,.8,-3,2);q.absarc(0,2,3,PI,0,true);q.quadraticCurveTo(3.6,.8,5.2,.6);q.lineTo(5.2,0);T.ek(new ExtrudeGeometry(q,{depth:.9,bevelEnabled:false,curveSegments:14}).rotateX(PI/2).translate(c,y+.6,h+1.8),'#e6cf97')}
  T.ek(new CylinderGeometry(1.5,1.5,.3,22).rotateX(0).translate(0,0,0).translate(c,y-.4,h+3.9),B)}
 return T.bit()}

/* pencere cizen yuzey: p3 niteligi olmayan aglarda etkisizdir */
export function yuzey(ek={}){const M=new MeshLambertMaterial({vertexColors:true,side:DoubleSide,...ek});M.onBeforeCompile=s=>{
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 p3;varying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=p3;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP;').replace('#include <color_fragment>',`#include <color_fragment>
 if(vP.z>.5){float f=vP.y/3.1,wx=fwidth(vP.x),wy=fwidth(f),k=floor(f),x=fract(vP.x),y=fract(f);
  float a=smoothstep(.27-wx,.27+wx,x)*(1.-smoothstep(.73-wx,.73+wx,x))*smoothstep(.26-wy,.26+wy,y)*(1.-smoothstep(.8-wy,.8+wy,y));
  a=mix(a,.25,smoothstep(.3,.8,max(wx,wy)));
  float ic=step(0.,f)*step(vP.y,vP.z-.35);
  vec3 cam=mix(vec3(.10,.15,.19),vec3(.22,.30,.36),fract(sin(dot(vec2(floor(vP.x),k),vec2(12.99,78.2)))*43758.5));
  diffuseColor.rgb=mix(diffuseColor.rgb,cam,a*ic*.82);
  diffuseColor.rgb*=mix(.8,1.,smoothstep(-.5,5.,vP.y));}`)};return M}
