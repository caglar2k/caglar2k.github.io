// 1876 planindaki yapi adalari: alcak kutleler. Sinir plandan; iki kat, cephe ve cati temsili. Yamacta duvar ve cati araziyi izler.
import * as M3 from './model.js';
import {iceri,catiKur,Yigin} from './model.js';
const DUV=['#efe4cf','#e9d9bd','#f2ead9','#e4cfb0','#ecdcc6','#dfd3bf','#efd9c4','#e6dccb'],KR=['#b9694c','#ad6047','#c27857','#a65c46','#bb7052','#b4664a','#c58263'],TAS=['#d9c49c','#d3bb8f','#dfcca8'],KRT=['#94493a','#8c4436','#9b5040'];
const h_=(x,y)=>{const s=Math.sin(x*12.9898+y*78.233)*43758.5453;return s-Math.floor(s)},alan=r=>{let a=0;for(let i=0,j=r.length-1;i<r.length;j=i++)a+=r[j][0]*r[i][1]-r[i][0]*r[j][1];return a/2};
// halkayi iceri alir; bir kenar ters donerse (halka kendini kesmeye baslar) vazgecer
const dar_=(r,d)=>{const I=iceri(r,d);if(!I)return null;for(let i=0;i<r.length;i++){const j=(i+1)%r.length;if((r[j][0]-r[i][0])*(I[j][0]-I[i][0])+(r[j][1]-r[i][1])*(I[j][1]-I[i][1])<=.05)return null}return I};
/* J: plan.json; doner: Map(son -> geometri) */
export function adaKur(J,xy,adim=9){const G=new Map(),nokta=e=>{const r=[];let x=0,y=0;for(let i=0;i<e.length;i+=2){x+=e[i];y+=e[i+1];r.push(xy([J.o[0]+x/1e6,J.o[1]+y/1e6]))}return r};
 for(const[t,son,z,...H]of J.a){let g=G.get(son);if(!g)G.set(son,g={T:new Yigin(),Z:[]});const T=g.T,L=H.map(nokta);let k=0;const Z=L.map(r=>r.map(()=>typeof z=='number'?z:z[k++]));
  L.forEach((r,i)=>{if(alan(r)*(i?-1:1)<0){r.reverse();Z[i].reverse()}});
  if(t==2){// ustu ortulu carsi sokagi: duvari yok, yalniz iki yana egimli cati
    const r=L[0],I=L.length==1&&(dar_(r,2)||dar_(r,1.2)),q3=(p,q,s)=>{T.uc3([p[0],p[1],p[2]+p[3]],[q[0],q[1],q[2]+q[3]],[s[0],s[1],s[2]+s[3]],p[4]);g.Z.push(p[2],q[2],s[2])},N=L.map((h,i)=>h.map((p,j)=>[p[0],p[1],Z[i][j],4.9,'#c4a468']));
    let U=N;if(I){const M=I.map((p,j)=>[p[0],p[1],Z[0][j],6.1,'#cdb07a']);for(let i=0;i<r.length;i++){const j=(i+1)%r.length;q3(N[0][i],N[0][j],M[j]);q3(N[0][i],M[j],M[i])}U=[M]}
    const v=U.map(h=>h.map(p=>new M3.Vector2(p[0],p[1]))),F=U.flat();for(const[a,b,e]of M3.ShapeUtils.triangulateShape(v[0],v.slice(1)))q3(F[a],F[b],F[e]);continue}
  const R=L[0],c=h_(R[0][0],R[0][1]),B=t?9.6:5.9+c*1.3,A=alan(R),D=t?TAS:DUV,K=t?KRT:KR,duz=typeof z=='number',say=(n,q)=>{while(g.Z.length<T.P.length/3)g.Z.push(q)};
  const uc=(p,q,s,r,w)=>{T.uc3([p[0],p[1],p[2]+p[3]],[q[0],q[1],q[2]+q[3]],[s[0],s[1],s[2]+s[3]],r,w);g.Z.push(p[2],q[2],s[2])};
  // kucuk, duz ve tek parca yapida gercek kirma cati
  const kucuk=duz&&L.length==1&&A<420&&R.length<=8;let cat=false;
  if(kucuk){cat=catiKur(T,R,z+B,K[Math.floor(c*97)%K.length],.42,3.6);say(0,z)}
  L.forEach((r,li)=>{const n=r.length,I=cat?null:dar_(r,Math.min(5,Math.sqrt(A)*.16))||dar_(r,1.6);r.I=I;
   for(let i=0;i<n;i++){const j=(i+1)%n,a=r[i],b=r[j],u=Math.hypot(b[0]-a[0],b[1]-a[1]);if(u<.3)continue;const m=t?1:Math.max(1,Math.round(u/adim));
    for(let s=0;s<m;s++){const f=s/m,e=(s+1)/m,l=(p,q,v)=>p+(q-p)*v,P=v=>[l(a[0],b[0],v),l(a[1],b[1],v),l(Z[li][i],Z[li][j],v)],p=P(f),q=P(e),x=h_(p[0]+q[0],p[1]+q[1]),d=D[Math.floor(x*D.length)],n_=u/m<2.2?0:Math.max(1,Math.round(u/m/3)),v=n_?B:0;
     const a0=[...p,-1.5],b0=[...q,-1.5],b1=[...q,B],a1=[...p,B];uc(a0,b0,b1,d,[0,-1.5,v,n_,-1.5,v,n_,B,v]);uc(a0,b1,a1,d,[0,-1.5,v,n_,B,v,0,B,v]);
     if(I){const Q=v=>[l(I[i][0],I[j][0],v),l(I[i][1],I[j][1],v),l(Z[li][i],Z[li][j],v),B+1.8],o=Q(f),w=Q(e),r_=K[Math.floor(h_(x*91,x*17)*K.length)];uc(a1,b1,w,r_);uc(a1,w,o,r_)}}}
   // buyuk adada cati sirtlari ice dogru sirayla iner ve cikar
   if(I&&!li&&L.length==1&&A>900){let p=I,h=1.8;for(let k=0;k<9;k++){const q=dar_(p,4.6);if(!q||alan(q)<30)break;const g_=h>1?.2:1.8;for(let i=0;i<n;i++){const j=(i+1)%n,a=[...p[i],Z[0][i],B+h],b=[...p[j],Z[0][j],B+h],c=[...q[j],Z[0][j],B+g_],d=[...q[i],Z[0][i],B+g_],r_=K[Math.floor(h_(a[0]+k,b[1])*K.length)];uc(a,b,c,r_);uc(a,c,d,r_)}p=q;h=g_}r.I=p;r.h=h}});
  if(!cat){const E=L.map(r=>r.I||r),V=L.flatMap((r,i)=>E[i].map((p,j)=>[p[0],p[1],Z[i][j],B+(r.h??(r.I?1.8:0))])),v2=r=>r.map(p=>new M3.Vector2(p[0],p[1]));for(const[a,b,q]of M3.ShapeUtils.triangulateShape(v2(E[0]),E.slice(1).map(v2)))uc(V[a],V[b],V[q],t?'#a25a47':'#c08a6c')}}
 const S=new Map();for(const[son,{T,Z}]of G){const g=T.bit();g.setAttribute('zt',new M3.Float32BufferAttribute(Z,1));S.set(son,g)}return S}
