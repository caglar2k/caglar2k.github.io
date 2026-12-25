// Oren yerleri: Eski Smyrna (Bayrakli) ve Yesilova koyu. Yerlesim oren.json'dan (betik: oren.py); yalnizca yaninda durunca iner. Birim metre.
import * as M3 from './model.js';
import {Top,Yigin,catiKur} from './model.js';
import {ExtrudeGeometry,Shape,CylinderGeometry,SphereGeometry,ConeGeometry} from 'three';
const PI=Math.PI,K='#b98f63',K2='#c9a277',K3='#a9825a',TAS='#8f8a86',TAS2='#a19b94',DAM=['#cbb08a','#c2a57e','#d2b992','#bda07a'],SAZ=['#b79a5e','#a98c52','#c1a568'],TUF='#eee4cc';
const h_=(x,y)=>{const s=Math.sin(x*12.9898+y*78.233)*43758.5453;return s-Math.floor(s)};
/* zemin: arazinin biraz ustunde, dokunun oturdugu toprak */
export function zemin(d,[ox,oy],r1,r2,dz=0){const Y=new Yigin(),Z=[],p=i=>[d.p[i*3]+ox,d.p[i*3+1]+oy,d.p[i*3+2]+dz];for(let i=0;i<d.i.length;i+=3){const a=p(d.i[i]),b=p(d.i[i+1]),c=p(d.i[i+2]),h=h_(Math.round(a[0]+c[0]),Math.round(b[1]));Y.uc3(a,b,c,'#'+new M3.Color(r1).lerp(new M3.Color(r2),h).getHexString());Z.push(a[2],b[2],c[2])}return zt(Y,Z)}
const zt=(Y,Z)=>{const g=Y.bit();g.setAttribute('zt',new M3.Float32BufferAttribute(Z,1));return g};
/* agac govdeli, saz catili kulube */
function kulube(T,x,y,z,a,b,q,h,r,sr,n=12){T.zt=z;const s=(g,k)=>T.ek(g.rotateX(PI/2).scale(a,b,1).rotateZ(q).translate(x,y,z+k),r);s(new CylinderGeometry(1,1,h+1.5,n,1,true),(h-1.5)/2);T.ek(new ConeGeometry(1.24,h*1.25,n,1).rotateX(PI/2).scale(a,b,1).rotateZ(q).translate(x,y,z+h*.86+h*.62),sr);T.ek(new CylinderGeometry(.14,.2,.4,6).rotateX(PI/2).translate(x,y,z+h*2.08),'#8c7443');
 const c=Math.cos(q),e=Math.sin(q);T.kutu(x+c*a*.985,y+e*a*.985,z,.25,1,Math.min(1.7,h*.85),'#4b3a2a',q)}
/* kerpic ustlu tas sur: alt kismi andezit, ustu kerpic, mazgalli. c = duz dizi x,y,z */
function sur(T,L,[ox,oy],w,ht,hk){for(let i=0;i+5<L.length;i+=3){const p=[L[i]+ox,L[i+1]+oy,L[i+2]],q=[L[i+3]+ox,L[i+4]+oy,L[i+5]],u=Math.hypot(q[0]-p[0],q[1]-p[1]),a=Math.atan2(q[1]-p[1],q[0]-p[0]),X=(p[0]+q[0])/2,Y=(p[1]+q[1])/2,z=Math.min(p[2],q[2]);T.zt=z;
  if(ht){T.kutu(X,Y,z-3,u+w*.35,w,ht+3,i%2?TAS:'#98928c',a)}T.kutu(X,Y,z+(ht||-3),u+w*.3,w*.86,hk+(ht?0:3),i%2?K:'#b48a5f',a);
  for(let k=0,n=Math.max(1,Math.round(u/2.3));k<n;k++)for(const s of[-1,1]){const t=((k+.5)/n-.5)*u;T.kutu(X+Math.cos(a)*t-Math.sin(a)*s*(w*.43-.35),Y+Math.sin(a)*t+Math.cos(a)*s*(w*.43-.35),z+ht+hk,1.25,.7,1.05,K2,a)}}}
const kule=(T,x,y,z,w,d,a,ht,hk)=>{T.zt=z;T.kutu(x,y,z-3,w,d,ht+3,TAS,a);T.kutu(x,y,z+ht,w*.92,d*.92,hk,K,a);const c=Math.cos(a),s=Math.sin(a);for(const[X,Y]of[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]]){const u=X*(w*.46-.6),v=Y*(d*.46-.6);T.kutu(x+u*c-v*s,y+u*s+v*c,z+ht+hk,1.2,1.2,1.1,K2,a)}};
/* Bayrakli: MÖ 7. yuzyil kenti */
export function smyrna(d,o){const kes=n=>d.sur.filter(s=>s[0]==n).map(s=>s[1]),A=new Top(),B=new Top();
 for(const l of kes(1))sur(A,l,o,6.2,3.4,4.2);for(const l of kes(0))sur(B,l,o,6.2,3.4,4.2);
 // dogu kapisi: kente giren koridorun iki duvari ve iki burc
 for(const l of[d.kapi,d.kapi2])sur(A,l,o,2.6,3.2,1.6);{const e=l=>[l.at(-3)+o[0],l.at(-2)+o[1],l.at(-1)],p=e(d.kapi),q=e(d.kapi2);kule(A,p[0]+.5,p[1]+3,p[2],8.5,9,.1,4.2,5);kule(A,q[0]+1.5,q[1]-4,q[2],8.5,9,.1,4.2,5);A.zt=q[2];A.kutu((p[0]+q[0])/2+1,(p[1]+q[1])/2,q[2]+5,3,p[1]-q[1],2.4,K,0)}
 // sokaklar
 const S=new Yigin(),SZ=[];for(const[w,k,l]of d.sok)for(let i=0;i+5<l.length;i+=3){const p=[l[i]+o[0],l[i+1]+o[1]],q=[l[i+3]+o[0],l[i+4]+o[1]],u=Math.hypot(q[0]-p[0],q[1]-p[1])||1,n=[-(q[1]-p[1])/u*w/2,(q[0]-p[0])/u*w/2],z=l[i+2],Z=l[i+5],e=k?.62:.56,P=[[p[0]-n[0],p[1]-n[1],z+e],[q[0]-n[0],q[1]-n[1],Z+e],[q[0]+n[0],q[1]+n[1],Z+e],[p[0]+n[0],p[1]+n[1],z+e]],r=k?(i%2?'#b3ada3':'#aaa49b'):'#cdb48c';S.uc3(P[0],P[1],P[2],r);S.uc3(P[0],P[2],P[3],r);SZ.push(z,Z,Z,z,Z,z)}
 // evler: tas temel, kerpic duvar, toprak dam
 const E=new Yigin(),EZ=[],dol=z=>{while(EZ.length<E.P.length/3)EZ.push(z)};for(const e of d.ev){const[z0,z1,kat]=e,R=[];for(let i=3;i<e.length;i+=2)R.push([e[i]+o[0],e[i+1]+o[1]]);const h=h_(R[0][0],R[0][1]),H=z1+(kat>1?5.6:2.9+h*.7),r=[K,K2,K3,'#c4a07a','#d8c4a0'][Math.floor(h*4.99)];
  E.duvar(R,z0-2,z1+.8,z0,TAS2);E.duvar(R,z1+.8,H,z1+.4,r,kat>1?5.4:3.1,4.6);const I=M3.iceri(R,.42);if(I){E.taban(R,[[...I].reverse()],H,K2);E.taban(I,[],H-.35,DAM[Math.floor(h*97)%4]);const J=[...I].reverse();E.duvar(J,H-.35,H,H,K3)}else E.taban(R,[],H,DAM[Math.floor(h*97)%4]);dol(z0)}
 // cesme: tas oda, ucgen bindirmeli kapi (kuzeye bakar)
 {const[x,y,z]=[d.cesme[0]+o[0],d.cesme[1]+o[1],d.cesme[2]];A.zt=z;A.kutu(x,y,z-2,6,5,5.2,TAS2);A.kutu(x,y,z+3.2,6.4,5.4,.35,TAS);const f=new Shape();f.moveTo(-1,0);f.lineTo(1,0);f.lineTo(1,1);f.lineTo(0,2.6);f.lineTo(-1,1);A.ek(new ExtrudeGeometry(f,{depth:.2,bevelEnabled:false}).rotateX(PI/2).translate(x,y+2.66,z),'#26221e');A.kutu(x,y+4.2,z-1,5,3,1.25,TAS);A.kutu(x,y+4.2,z+.2,4.2,2.2,.12,'#5f8f97')}
 return{sur:A.bit(),surT:B.bit(),sok:zt(S,SZ),ev:zt(E,EZ)}}
/* Athena Tapinagi: 6 x 10 sutun, 8,5 m yuksek Aiol baslikli sutunlar, 19 x 32 m stilobat; andezit teras */
export function athena(d,o){const T=new Top(),t=d.teras,zu=t[0],P=[];let zd=1e9;for(let i=1;i<t.length;i+=3){P.push([t[i]+o[0],t[i+1]+o[1]]);zd=Math.min(zd,t[i+2])}T.zt=zu-1.5;{let a=0;P.forEach((p,i)=>{const q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1]});if(a<0)P.reverse()}
 const s=new Shape();P.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));T.ek(new ExtrudeGeometry(s,{depth:zu-zd+2,bevelEnabled:false}).translate(0,0,zd-2),TAS2);T.ek(new ExtrudeGeometry(s,{depth:.12,bevelEnabled:false}).translate(0,0,zu),'#cdb892');
 const[cx,cy,a]=[d.tap[0]+o[0],d.tap[1]+o[1],d.tap[2]],c=Math.cos(a),e=Math.sin(a),k=(x,y)=>[cx+x*c-y*e,cy+x*e+y*c],b=(x,y,z,w,dd,h,r)=>T.kutu(...k(x,y),z,w,dd,h,r,a);
 b(0,0,zu,36.4,23.4,.9,TAS);let z=zu+.9;for(const g of[1.6,.8,0]){b(0,0,z,32+g*1.1,19+g*1.1,.38,'#e2d6ba');z+=.38}
 // dogudan basamakli rampa
 for(let i=0;i<5;i++)b(18.4+i*.8,0,zu,.8,8,2.0-i*.4,'#d5c8ab');
 const W=30.7,D=17.7,H=8.5;const sut=(x,y,yon)=>{const[X,Y]=k(x,y);T.pr(X,Y,z,.62,.6,.5,14,TUF);T.pr(X,Y,z+.5,.44,.38,H-1.75,14,TUF);T.pr(X,Y,z+H-1.25,.46,.5,.25,14,'#e0d3b4');const q=a+(yon?PI/2:0),u=Math.cos(q),v=Math.sin(q);for(const f of[-1,1])T.ek(new CylinderGeometry(.34,.34,.62,12).rotateZ(q).translate(X+u*f*.42,Y+v*f*.42,z+H-.62),'#f5edd8');T.kutu(X,Y,z+H-.85,.5,.62,.75,'#f5edd8',q);T.kutu(X,Y,z+H-.28,1.5,.8,.28,'#e8dcc0',q)};
 for(let i=0;i<10;i++)for(const y of[-1,1])sut(-W/2+W*i/9,y*D/2,0);for(let i=1;i<5;i++)for(const x of[-1,1])sut(x*W/2,-D/2+D*i/5,1);
 // cella ve on oda (pronaos)
 const m='#d9c39a';b(-2.4,-4.4,z,19.6,.8,H,m);b(-2.4,4.4,z,19.6,.8,H,m);b(-11.8,0,z,.8,9.6,H,m);b(3.4,-2.9,z,.8,3.6,H,m);b(3.4,2.9,z,.8,3.6,H,m);b(3.4,0,z+5.4,.8,2.6,H-5.4,m);b(-2,0,z,19,8.4,.1,'#8b7a60');
 // kiris ve besik cati
 z+=H;for(const y of[-1,1])b(0,y*D/2,z,W+1.6,1.15,1,'#e6dabd');for(const x of[-1,1])b(x*W/2,0,z,1.15,D+1.4,1,'#e6dabd');b(0,0,z+1,W+2.4,D+2.4,.35,'#cbb58c');b(0,0,z+.6,W,D,.4,'#b79f78');
 const f=new Shape(),B=D/2+1.4;f.moveTo(-B,0);f.lineTo(B,0);f.lineTo(0,B*.32);const L=W+2.6;T.ek(new ExtrudeGeometry(f,{depth:L-1.2,bevelEnabled:false}).translate(0,0,-(L-1.2)/2).rotateX(PI/2).rotateZ(a+PI/2).translate(cx,cy,z+1.35),'#e6dabd');
 for(const q of[-1,1]){const u=Math.hypot(B,B*.32),A_=Math.atan(.32);const g=new M3.BufferGeometry(),h=.22,P_=(x,y,zz)=>{const[X,Y]=k(x,y);return[X,Y,z+1.35+zz]},p=[P_(-L/2,q*(B+.15),h),P_(L/2,q*(B+.15),h),P_(L/2,0,B*.32+h),P_(-L/2,0,B*.32+h)],V=q<0?[p[0],p[1],p[2],p[0],p[2],p[3]]:[p[1],p[0],p[3],p[1],p[3],p[2]];g.setAttribute('position',new M3.Float32BufferAttribute(V.flat(),3));g.computeVertexNormals();T.ek(g,'#b5623f')}
 // sunak
 {const[x,y]=k(25.5,0);T.kutu(x,y,zu,2.6,4.6,1.5,TAS2,a);T.kutu(x,y,zu+1.5,3,5,.25,'#ddd0b2',a)}
 return T.bit()}
/* ilk Smyrna: oval kulubeler; sonra kerpic sur */
export function ilkSmyrna(d,o){const T=new Top(),S=new Top();d.ku.forEach(([x,y,z,a,b,q],i)=>kulube(T,x+o[0],y+o[1],z+.4,b,a,q,2.1,[K,K2,K3][i%3],SAZ[i%3],10));for(const[,l]of d.sur)sur(S,l,o,4.75,.9,4.6);return{ku:T.bit(),sur:S.bit()}}
/* Yesilova: 0 firin, 1 ogutme tasi ve kap, 2 depo cukuru */
function avlu(T,A,o,tum=1){for(const[x_,y_,z,t]of A){const x=x_+o[0],y=y_+o[1];T.zt=z;if(t==0){T.kub(x,y,z+.2,1,'#b0764a',.85,12);T.kutu(x,y-.95,z+.25,.6,.3,.55,'#2c211a');T.pr(x,y,z-.5,1.25,1.2,.75,10,'#9a7a56')}else if(t==1&&tum){T.kutu(x,y,z,.9,.5,.5,TAS2,.4);T.kutu(x+.1,y,z+.5,.35,.3,.14,TAS,.4);for(const[u,v,r]of[[1.4,.4,.32],[1.9,-.3,.26],[1.2,-.7,.22]]){T.ek(new SphereGeometry(r,8,6).translate(x+u,y+v,z+r+.25),'#8f3f2a');T.pr(x+u,y+v,z+r*1.8+.25,r*.55,r*.62,.16,8,'#8f3f2a')}}else if(tum){T.pr(x,y,z-.3,.95,.95,.65,12,'#8a6c4c');T.pr(x,y,z+.2,.72,.72,.18,12,'#3a2c20')}}}
export function yesilova(d,o){const T=new Top(),E=new Yigin(),Z=[],G=[...d.ev];for(const[x_,y_,z,w,dd,q]of G){const x=x_+o[0],y=y_+o[1],c=Math.cos(q),s=Math.sin(q),k=(u,v)=>[x+u*c-v*s,y+u*s+v*c],kr=(a,b)=>[k(-a,-b),k(a,-b),k(a,b),k(-a,b)],h=h_(x,y),r=['#cfa878','#c69d6e','#d6b286','#bf9566'][Math.floor(h*3.99)],H=z+2.35;T.zt=z;
   T.kutu(x,y,z-1.5,w+.35,dd+.35,2.05,'#9b958d',q);E.duvar(kr(w/2,dd/2),z+.5,H,z,r);
   // iki yana egimli saz cati, sacakli; tepe cizgisi uzun kenar boyunca
   const S=.55,a=w/2+S,b=dd/2+S,ry=1.75+dd*.06,p=[[-a,-b,-.12],[a,-b,-.12],[a,b,-.12],[-a,b,-.12],[-a+.25,0,ry],[a-.25,0,ry]].map(([u,v,e])=>[...k(u,v),H+e]),sr=SAZ[Math.floor(h*2.99)],sk='#94793f';E.uc3(p[0],p[1],p[5],sr);E.uc3(p[0],p[5],p[4],sr);E.uc3(p[2],p[3],p[4],sr);E.uc3(p[2],p[4],p[5],sr);const g=[[-w/2,-dd/2],[-w/2,dd/2],[w/2,-dd/2],[w/2,dd/2]].map(([u,v])=>[...k(u,v),H]),m=[[-w/2,0],[w/2,0]].map(([u,v])=>[...k(u,v),H+ry*.92]);E.uc3(g[1],g[0],m[0],r);E.uc3(g[2],g[3],m[1],r);
   while(Z.length<E.P.length/3)Z.push(z);T.kutu(x,y,H+ry-.1,w+.7,.42,.28,sk,q);
   // guneye bakan kapi, uzun kenarin ortasinda
   {const[u,v]=k(0,-dd/2-.03);T.kutu(u,v,z+.5,1.05,.16,1.6,'#3a2b1f',q);T.kutu(...k(0,-dd/2-.55),z-.4,1.5,.8,.7,'#a8a198',q);T.kutu(...k(0,-dd/2-.04),z+2.1,1.4,.2,.16,'#7c5b38',q)}}
 avlu(T,d.av,o);return{ev:zt(E,Z),av:T.bit()}}
export function ilkKoy(d,o){const T=new Top();d.ku.forEach(([x,y,z,a,b,q,dort],i)=>{const X=x+o[0],Y=y+o[1],r=['#b79a63','#c2a66e','#a98d57'][i%3],s=SAZ[i%3];kulube(T,X,Y,z+.25,dort?b*.95:b,dort?a*1.05:a,q,1.75,r,s,dort?4:11)});avlu(T,d.av.filter((_,i)=>i%2==0),o,0);return T.bit()}
/* Tunc Cagi koyu: tas temelli, kerpic duvarli, uzun dikdortgen bitisik evler; damlar temsili */
export function tuncKoy(d,o){const T=new Top(),E=new Yigin(),Z=[];d.tk.forEach(([x_,y_,z,w,l,q])=>{const x=x_+o[0],y=y_+o[1],c=Math.cos(q),s=Math.sin(q),k=(u,v)=>[x+u*c-v*s,y+u*s+v*c],kr=(a,b)=>[k(-a,-b),k(a,-b),k(a,b),k(-a,b)],h=h_(x,y),r=[K,K2,K3,'#c4a07a'][Math.floor(h*3.99)],R=kr(w/2,l/2),I=[...kr(w/2-.4,l/2-.4)],H=z+3+h*.5;
  E.duvar(R,z-2,z+.7,z,TAS2).duvar(R,z+.7,H,z,r).taban(R,[[...I].reverse()],H,K2).taban(I,[],H-.3,DAM[Math.floor(h*97)%4]).duvar([...I].reverse(),H-.3,H,H,K3);while(Z.length<E.P.length/3)Z.push(z);
  T.zt=z;T.kutu(...k(0,l/2+.03),z+.3,1.05,.16,1.75,'#3a2b1f',q);T.kutu(...k(w*.2,-l*.15),H-.3,.9,.9,.35,'#5a4634',q)});
 for(const[x,y,z,w,q]of d.td){T.zt=z;T.kutu(x+o[0],y+o[1],z-1.5,w,1,2.9,TAS,q)}
 d.tk.forEach(([x,y,z,w,l],i)=>{if(i%4)return;const X=x+o[0]+(h_(x,y)-.5)*4,Y=y+o[1]+l/2+4;T.zt=z;T.kub(X,Y,z+.4,.95,'#b0764a',.85,12);T.kutu(X,Y+.9,z+.45,.55,.3,.5,'#2c211a')});
 return{ev:zt(E,Z),ek:T.bit()}}
