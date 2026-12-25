// Kizlaragasi Hani (1744). Taban OSM siniri; avlu ve ahsap kosk 1905 Goad planindan. Yerel eksen: u avlunun uzun yonu (doguya), v kuzeye. Birim metre.
import {Top,Yigin,pano} from './model.js';
import {CylinderGeometry} from 'three';
const PI=Math.PI,TS='#ddd0b8',TG='#a35f45',KG='#8f4e39',KRS='#8d9295',KR2='#a0a5a7',KP='#33302d',S='#ece3d0',KM='#a9553b';
export function kizlaragasi(){const T=new Top(),A=[-31.75,-28,31.75,28],C=[-23.5,-.1,5.5,16.1],H=8.7,h1=4.5;T.zt=0;
 // tas ve tugla sirali duvar: x0,y0-x1,y1 cephesi boyunca ince tugla kusaklari
 const serit=(x0,y0,x1,y1,z0,z1,nx,ny)=>{const L=Math.hypot(x1-x0,y1-y0),a=Math.atan2(y1-y0,x1-x0);for(let z=z0;z<z1;z+=.62)T.kutu((x0+x1)/2+nx*.02,(y0+y1)/2+ny*.02,z,L,.1,.26,TG,a)};
 const kutu=(x0,y0,x1,y1,z0,z1,r)=>T.kutu((x0+x1)/2,(y0+y1)/2,z0,x1-x0,y1-y0,z1-z0,r);
 // testere disli iki sira tugla sacak
 const sacak=(x0,y0,x1,y1,z)=>{kutu(x0-.22,y0-.22,x1+.22,y1+.22,z,z+.2,KG);kutu(x0-.42,y0-.42,x1+.42,y1+.42,z+.32,z+.52,KG);kutu(x0-.3,y0-.3,x1+.3,y1+.3,z+.2,z+.32,S);kutu(x0-.5,y0-.5,x1+.5,y1+.5,z+.52,z+.66,KRS)};
 const pen=(x0,y0,x1,y1,nx,ny,z,adim,w=.95,h=1.5,atla)=>{const L=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.round(L/adim)),a=Math.atan2(y1-y0,x1-x0);for(let i=0;i<n;i++){const f=(i+.5)/n;if(atla&&atla(f*L))continue;const x=x0+(x1-x0)*f,y=y0+(y1-y0)*f;T.kutu(x+nx*.05,y+ny*.05,z-.12,w+.36,.16,h+.24,S,a);T.kutu(x+nx*.09,y+ny*.09,z,w,.16,h,KP,a);
   // sivri kemer aynasi
   const g=new CylinderGeometry(w*.72,w*.72,.14,14,1,false,-PI/2,PI);T.ek(g.scale(1,1,1.1).rotateZ(a).translate(x+nx*.06,y+ny*.06,z+h+.12),TG)}};
 const U=[A[0],-12.2,17.6,A[3]];
 // iki katli dort kanat avluyu cevreler; guneyde ve doguda tek katli bedesten ve dukkanlar
 const W=[[A[0],U[1],C[0],U[3]],[C[2],U[1],U[2],U[3]],[C[0],C[3],C[2],U[3]],[C[0],U[1],C[2],C[1]]];
 for(const w of W)kutu(...w,-3,H,TS);
 kutu(A[0],A[1],A[2],U[1],-3,h1,TS);kutu(U[2],U[1],A[2],A[3],-3,h1,TS);kutu(C[0],C[1],C[2],C[3],-3,.12,'#b5aa98');
 // tek katli bolumun sacagi ve kursun damlari
 {const z=h1;kutu(A[0]-.25,A[1]-.25,A[2]+.25,U[1],z,z+.22,KG);kutu(A[0]-.4,A[1]-.4,A[2]+.4,U[1],z+.22,z+.36,KRS);kutu(U[2],U[1]-.02,A[2]+.25,A[3]+.25,z,z+.22,KG);kutu(U[2],U[1]-.02,A[2]+.4,A[3]+.4,z+.22,z+.36,KRS)}
 // bedesten koridorlari: besik tonoz (Cevahir guneyde, koridor doguda) ve isiklik kubbecikleri
 const tonoz=(x0,y0,x1,y1,r,z)=>{const u=x1-x0>y1-y0,L=u?x1-x0:y1-y0,g=new CylinderGeometry(r,r,L,16,1,false,-PI/2,PI).scale(1,1,.8);if(u)g.rotateZ(PI/2);T.ek(g.translate((x0+x1)/2,(y0+y1)/2,z),KR2);for(let i=0,n=Math.round(L/6.5);i<n;i++){const f=(i+.5)/n,x=u?x0+L*f:(x0+x1)/2,y=u?(y0+y1)/2:y0+L*f;T.pr(x,y,z+r*.78,.5,.45,.45,8,S);T.kub(x,y,z+r*.78+.45,.46,KRS,.7,8)}};
 tonoz(A[0]+.4,-20,A[2]-.4,-20,2.7,h1+.3);tonoz(24.6,U[1]+1,24.6,A[3]-.4,2.7,h1+.3);
 // ust kat catisi: kursun kapli kirma catilar
 const Y=new Yigin();
 {const z=H+.62,o=.5,D=[[A[0]-o,U[1]-o],[U[2]+o,U[1]-o],[U[2]+o,U[3]+o],[A[0]-o,U[3]+o]],I=[[C[0]+o,C[1]+o],[C[2]-o,C[1]+o],[C[2]-o,C[3]-o],[C[0]+o,C[3]-o]],M=D.map((p,i)=>[(p[0]+I[i][0])/2,(p[1]+I[i][1])/2]),h=1.25;for(let i=0;i<4;i++){const j=(i+1)%4,q=(a,b,c,d,r)=>{Y.uc3(a,b,c,r);Y.uc3(a,c,d,r)};q([...D[i],z],[...D[j],z],[...M[j],z+h],[...M[i],z+h],i%2?KRS:KR2);q([...I[j],z],[...I[i],z],[...M[i],z+h],[...M[j],z+h],i%2?KRS:KR2);
   // sacaklar
   const e=(a,b,n,g,z0,z1,r)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),t=Math.atan2(b[1]-a[1],b[0]-a[0]);T.kutu((a[0]+b[0])/2,(a[1]+b[1])/2,z0,L+g*n,g*2,z1-z0,r,t)};const d=[[A[0],U[1]],[U[2],U[1]],[U[2],U[3]],[A[0],U[3]]],c=[[C[0],C[1]],[C[2],C[1]],[C[2],C[3]],[C[0],C[3]]];for(const[P,n]of[[d,2],[c,-2]]){e(P[i],P[j],n,.2,H-.02,H+.16,KG);e(P[i],P[j],n,.3,H+.16,H+.26,S);e(P[i],P[j],n,.4,H+.26,H+.44,KG);e(P[i],P[j],n,.52,H+.44,H+.62,KRS)}}}
 // bacalar: her odanin ocagi
 const baca=(x,y)=>{T.kutu(x,y,H+.6,.75,.75,1.5,TG);T.kutu(x,y,H+2.1,.95,.95,.16,KG);T.pr(x,y,H+2.26,.34,.3,.4,8,TG);T.pr(x,y,H+2.66,.36,.05,.35,8,KG)};
 for(let x=-29;x<17;x+=4.1){baca(x,U[3]-2.4);baca(x,U[1]+2.4)}for(let x=-20;x<5;x+=4.1){baca(x,C[3]+2.6);baca(x,C[1]-2.6)}for(let y=-7;y<25;y+=4.1){baca(U[2]-2.4,y);if(y>0&&y<16)baca(C[2]+2.6,y)}for(let y=-6;y<24;y+=5)baca(A[0]+2,y);
 // dis cepheler
 serit(A[0],U[1],A[0],U[3],.6,H-.4,-1,0);serit(A[0],A[1],A[0],U[1],.6,h1-.3,-1,0);serit(A[0],A[1],A[2],A[1],.6,h1-.3,0,-1);serit(A[2],A[1],A[2],A[3],.6,h1-.3,1,0);serit(A[0],A[3],U[2],A[3],.6,H-.4,0,1);serit(U[2],A[3],A[2],A[3],.6,h1-.3,0,1);serit(A[0],U[1],U[2],U[1],h1+.6,H-.4,0,-1);serit(U[2],U[1],U[2],U[3],h1+.6,H-.4,1,0);
 pen(A[0],U[3]-1,A[0],U[1]+1,-1,0,h1+1.15,3.3,.95,1.5,s=>Math.abs(s-(U[3]-1-8))<4.2||s<4||s>35);pen(U[2]-1,U[3],A[0]+1,U[3],0,1,h1+1.15,3.6);pen(A[0]+1,U[1],U[2]-1,U[1],0,-1,h1+1.15,3.6);pen(U[2],U[1]+1,U[2],U[3]-1,1,0,h1+1.15,3.6);
 // zemin kat dukkanlari: guney (Sacmahane) ve bati
 for(let x=A[0]+3;x<A[2]-2;x+=4){T.kutu(x,A[1]-.04,0,2.8,.16,2.9,'#5a4634');T.kutu(x,A[1]-.75,3,3.4,1.5,.12,KM)}for(let y=A[1]+3;y<A[3]-2;y+=4)if(Math.abs(y-8)>3.4)T.kutu(A[0]-.04,y,0,.16,2.7,2.9,'#5a4634');
 T.kutu(A[2]+.03,-20,0,.2,3.4,3.6,KP);T.kutu(A[2]+.03,15,0,.2,3.4,3.6,KP);T.kutu(A[0]-.05,-20,0,.24,3.4,3.7,KP);
 // bati cephesi: ortada tac kapi, ustte ve iki ucta tas konsollu cumba
 T.kutu(A[0]-.35,8,-1,.9,7,6.1,S);T.ek(pano(5,4.6,1,3.2,.02,2.2,.35,1).rotateZ(-PI/2).translate(A[0]-.82,8,0),'#e6d8bd');T.kutu(A[0]-.6,8,0,.3,3.2,3.4,KP);T.kutu(A[0]-.84,8,5.2,.1,2.6,.6,'#c7b98f');
 const cumba=(y,w)=>{for(let i=0;i<5;i++)for(let k=0;k<3;k++)T.kutu(A[0]-.25-k*.28,y-w/2+.35+i*(w-.7)/4,h1-.15+k*.24,.6+k*.2,.32,.24,S);T.kutu(A[0]-.65,y,h1+.6,1.3,w,H-h1-.65,'#e4d8bf');for(let z=h1+.9;z<H-.5;z+=.62)T.kutu(A[0]-1.31,y,z,.06,w,.24,TG);const n=Math.round(w/1.7);for(let i=0;i<n;i++){const v=y-w/2+w*(i+.5)/n;T.kutu(A[0]-1.33,v,h1+1.25,.1,1.15,1.75,S);T.kutu(A[0]-1.37,v,h1+1.37,.1,.85,1.5,KP)}T.kutu(A[0]-.7,y,H-.05,1.7,w+.4,.25,KG);T.kutu(A[0]-.75,y,H+.2,1.9,w+.6,.42,KRS)};cumba(8,8.2);cumba(U[3]-2.6,5);cumba(U[1]+2.7,5);
 // avlu: batida alti kemerli revak, ust katta bes sutun
 const kd=C[3]-C[1],ym=(C[1]+C[3])/2,rv=C[0];T.kutu(rv+.02,ym,.1,.1,kd,H-.4,'#5d5146');
 T.ek(pano(kd,h1-.1,6,1.95,.02,2.1,.5).rotateZ(PI/2).translate(rv+.9,ym,0),TS);T.kutu(rv+.6,ym,h1-.2,1.5,kd,.3,S);T.ek(pano(kd,H-h1-.1,6,2.3,.9,1.75,.42).rotateZ(PI/2).translate(rv+1,ym,h1+.1),'#d08c6a');
 for(let i=1;i<6;i++){const y=C[1]+kd*i/6;T.pr(rv+1.05,y,h1+.1,.3,.3,.25,10,S);T.pr(rv+1.05,y,h1+.35,.2,.18,1.35,10,'#f3ecdd');T.pr(rv+1.05,y,h1+1.7,.2,.36,.35,4,S)}T.kutu(rv+.75,ym,H-.1,1.7,kd,.35,KG);T.kutu(rv+.8,ym,H+.25,1.9,kd,.37,KRS);
 // avlu duvarlari ve zemin kat dukkanlarinin kiremit sundurmasi
 serit(C[0],C[3],C[2],C[3],h1+.5,H-.3,0,-1);serit(C[0],C[1],C[2],C[1],h1+.5,H-.3,0,1);serit(C[2],C[1],C[2],C[3],h1+.5,H-.3,-1,0);
 pen(C[0]+2,C[3],C[2],C[3],0,-1,h1+1.1,3.5);pen(C[2],C[1],C[0]+2,C[1],0,1,h1+1.1,3.5);pen(C[2],C[3],C[2],C[1],-1,0,h1+1.1,3.2);
 for(let x=C[0]+3.6;x<C[2]-1;x+=3.6)for(const[y,s]of[[C[3],-1],[C[1],1]]){T.kutu(x,y+s*.05,.1,2.5,.14,2.7,'#5a4634')}for(let y=C[1]+2;y<C[3]-1;y+=3.4)T.kutu(C[2]-.05,y,.1,.14,2.4,2.7,'#5a4634');
 {const q=(a,b,c,d)=>{Y.uc3(a,b,c,KM);Y.uc3(a,c,d,KM)},z=4.1,k=3.2,g=1.9;q([C[0]+1.5,C[3]-g,k],[C[2]-g,C[3]-g,k],[C[2],C[3],z],[C[0]+1.5,C[3],z]);q([C[2]-g,C[1]+g,k],[C[0]+1.5,C[1]+g,k],[C[0]+1.5,C[1],z],[C[2],C[1],z]);q([C[2]-g,C[3]-g,k],[C[2]-g,C[1]+g,k],[C[2],C[1],z],[C[2],C[3],z])}
 T.g.push(Y.bit(0));return T.bit()}
/* avlunun ortasindaki ahsap kosk mescit: 1905 planinda var, 1988-1992 onariminda kaldirildi */
export function kosk(){const T=new Top();T.zt=0;const x=-7.6,y=7.8;for(const[a,b]of[[-1.8,-1.8],[1.8,-1.8],[1.8,1.8],[-1.8,1.8]])T.kutu(x+a,y+b,0,.35,.35,2.6,'#6e4c30');T.pr(x,y,2.5,2.5,2.5,.25,4,'#7d5a3a');T.kutu(x,y,2.7,4.4,4.4,2.4,'#a87b4e');for(const[a,b,w,d]of[[0,-2.22,3.4,.1],[0,2.22,3.4,.1],[-2.22,0,.1,3.4],[2.22,0,.1,3.4]])T.kutu(x+a,y+b,3.4,w,d,1.1,KP);T.pr(x,y,5.1,2.9,.05,1.6,4,KRS);T.pr(x,y,6.6,.08,.03,.8,6,'#c9a227');return T.bit()}
