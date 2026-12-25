// Sancak Kale (Gunduz Kusku ve Parladir 2025): 1657, 1691, 1829 ve 1891 evreleri. Yerel eksen: v burnun ucuna (kuzeye), u doguya; birim metre. Betik: sancak.py
import * as M3 from './model.js';
import {Top,Yigin,iceri} from './model.js';
import {ExtrudeGeometry,Shape,CylinderGeometry,SphereGeometry,ConeGeometry,PlaneGeometry} from 'three';
const PI=Math.PI,T1='#cdbb97',T2='#bfae8c',T3='#dccbaa',AL='#a3957a',KR='#b5623f',KR2='#a4563a',SV='#ece0c6',KO='#2f2b27',DM='#4b4a48',OT='#8d9a5b',OT2='#7e8c50',TO='#b8a273',KY='#6b4d33',KUR='#8a9094';
const h_=(x,y)=>{const s=Math.sin(x*12.9898+y*78.233)*43758.5453;return s-Math.floor(s)};
const cift=a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push([a[i],a[i+1]]);return o};
const seri=(T,P,z0,z1,r)=>{const s=new Shape();P.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));T.ek(new ExtrudeGeometry(s,{depth:z1-z0,bevelEnabled:false}).translate(0,0,z0),r)};
/* sur: govde, ustte siper ve mazgallar; lum = deniz seviyesine yakin top mazgali sayisi (disarisi soldadir: s=+1 / -1) */
function sur(T,a,b,h,w,lum=0,s=1,dis=1){const u=Math.hypot(b[0]-a[0],b[1]-a[1]),q=Math.atan2(b[1]-a[1],b[0]-a[0]),X=(a[0]+b[0])/2,Y=(a[1]+b[1])/2,c=Math.cos(q),e=Math.sin(q),k=(t,n)=>[X+c*t-e*n,Y+e*t+c*n];
 T.kutu(X,Y,-1,u,w,h+1,T1,q);T.kutu(X,Y,-1,u+.1,w+.5,1.9,AL,q);if(dis){const n=Math.max(1,Math.round(u/2.5));for(let i=0;i<n;i++)T.kutu(...k(((i+.5)/n-.5)*u,s*(w/2-.4)),h,1.6,.8,1.25,T3,q);T.kutu(...k(0,s*(w/2-.4)),h,u,.8,.5,T3,q)}
 for(let i=0;i<lum;i++){const t=((i+.5)/lum-.5)*u;T.kutu(...k(t,s*(w/2+.02)),1.1,1.5,.3,1.3,KO,q);T.kutu(...k(t,s*(w/2+.06)),2.4,2.1,.3,.35,T3,q)}}
function kule(T,P,h,lum=[]){let a=0;P.forEach((p,i)=>{const q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1]});if(a<0)P=[...P].reverse();seri(T,P,-1,h,T2);P.forEach((p,i)=>{const q=P[(i+1)%P.length],u=Math.hypot(q[0]-p[0],q[1]-p[1]),g=Math.atan2(q[1]-p[1],q[0]-p[0]),n=Math.max(1,Math.round(u/2.4)),nx=Math.sin(g),ny=-Math.cos(g);for(let k=0;k<n;k++){const t=(k+.5)/n;T.kutu(p[0]+(q[0]-p[0])*t-nx*.4,p[1]+(q[1]-p[1])*t-ny*.4,h,1.5,.8,1.25,T3,g)}if(lum===1?u>3:lum.includes(i))T.kutu((p[0]+q[0])/2+nx*.03,(p[1]+q[1])/2+ny*.03,1.2,1.4,.3,1.3,KO,g)})}
const ngen=(x,y,r,n,a=0)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(a+i*2*PI/n),y+r*Math.sin(a+i*2*PI/n)]),dik=(x,y,w,d)=>[[x-w/2,y-d/2],[x+w/2,y-d/2],[x+w/2,y+d/2],[x-w/2,y+d/2]];
// kirma catili ev
function ev(T,x,y,w,d,h,q=0,r=SV,c=KR,z=0){T.kutu(x,y,z-1,w,d,h+1,r,q);const s=.45,W=w/2+s,D=d/2+s,k=(u,v,e)=>[x+u*Math.cos(q)-v*Math.sin(q),y+u*Math.sin(q)+v*Math.cos(q),z+h+e],m=Math.min(W,D),y1=m*.55,uz=W>D,a=uz?k(-W+m,0,y1):k(0,-D+m,y1),b=uz?k(W-m,0,y1):k(0,D-m,y1),A=k(-W,-D,0),B=k(W,-D,0),C=k(W,D,0),E=k(-W,D,0),V=uz?[A,B,b,A,b,a,B,C,b,C,E,a,C,a,b,E,A,a]:[A,B,a,B,C,b,B,b,a,C,E,b,E,A,a,E,a,b],g=new M3.BufferGeometry();g.setAttribute('position',new M3.Float32BufferAttribute(V.flat(),3));g.computeVertexNormals();T.ek(g,c)}
function top_(T,x,y,q,b=1){T.ek(new CylinderGeometry(.24*b,.4*b,4.4*b,10).rotateZ(-PI/2).rotateZ(q).translate(x,y,.62*b+.3),DM);T.kutu(x-Math.cos(q)*.6*b,y-Math.sin(q)*.6*b,-.1,2.6*b,1.1*b,.65*b,KY,q)}
function agac(T,x,y,b=1){T.pr(x,y,-.5,.22,.16,2.4*b+.5,6,KY);T.ek(new SphereGeometry(2*b,7,5).scale(1,1,.85).translate(x,y,3.6*b),h_(x,y)>.5?'#6f7f45':'#62733d')}
function cami(T,x,y,w,d,min=1){ev(T,x,y,w,d,4.6,0,SV,KR2);T.pr(x,y,4.6+Math.min(w,d)*.3,.07,.04,1.6,6,'#c9a227');for(const u of[-1,1])for(const v of[-.25,.25])T.kutu(x+u*(w/2+.02),y+v*d,1.2,.2,1,1.8,KO);if(min){const X=x+w/2+.9,Y=y-d/2+1;T.pr(X,Y,-1,1.1,1,5.6,8,SV);T.pr(X,Y,4.6,.68,.6,8,12,SV);T.pr(X,Y,12.2,1.05,1.05,.5,12,T3);T.pr(X,Y,12.7,.55,.5,2,10,SV);T.pr(X,Y,14.7,.75,.03,3.2,12,KUR)}}
function bayrak(T,x,y,z,h=9){T.pr(x,y,z,.12,.07,h,6,KY);T.ek(new PlaneGeometry(4.2,2.6,6,1).rotateX(PI/2).translate(x+2.1,y,z+h-1.4),'#b3202a')}
/* burnun 1840 planindaki kiyisi; bugun buyuk bolumu suyun altinda */
export function burun(d){const Y=new Yigin(),P=cift(d.burun);let a=0;P.forEach((p,i)=>{const q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1]});if(a<0)P.reverse();const I=iceri(P,3);Y.taban(P,[],.3,'#d9c79c');if(I)Y.taban(I,[],.42,'#d5cda6');return Y.bit(0)}
/* 1. evre, 1657-1688: De Combes plani (1686) */
export function evre1(d){const T=new Top();T.zt=0;const w=2.2,h=7.5,W=25,S=-26.7,N=31.6;
 sur(T,[W,N],[-W,N],h,w,3,-1);sur(T,[-W,N-3],[-W,S],h,w,6,-1);sur(T,[W,S],[W,N-3],h,w,2,-1);sur(T,[-W,S],[-4,S],h,w,0,-1);sur(T,[4,S],[W,S],h,w,0,-1);
 for(const x of[-27.5,27.5]){kule(T,ngen(x,N+1.5,9,8,PI/8),9.5,1);kule(T,dik(x*1.07,S-.5,11.5,8.5),9.5)}for(const x of[-1,1])kule(T,[[x*24.5,-1.5],[x*28,-3.2],[x*27.4,0],[x*28,3.2],[x*24.5,1.5]],8.6);
 // kapi
 T.kutu(0,S-.8,-1,8.4,5,10.2,T2);T.kutu(0,S-3.35,0,3,.3,4,KO);T.kutu(0,S-.8,9.2,9,5.6,.4,T3);ev(T,0,S-.8,7.6,4.4,1.4,0,SV,KR2,9.6);
 // ic yapilar: kislalar ve kale mescidi
 ev(T,10.6,5,16.5,40,3.6,0,SV,KR);ev(T,-9.5,14.5,15.5,18,3.6,0,SV,KR);cami(T,-9.5,-7,12.5,13);
 // dis avlu: guneyde kalin duvar, batida bes mazgalli duvar
 {const y=-55;T.kutu(28.5,y,-1,49,6.4,5,T1);T.kutu(-19.5,y,-1,38,6.4,5,T1);sur(T,[-34,S-5],[-37.5,y],5,2.6,5,-1);ev(T,30,-47.5,9,3,2.8,0,SV,KR);ev(T,21.5,-47.5,6,2.6,2.8,0,SV,KR)}
 top_(T,1.5,46,PI/2,2.1);bayrak(T,0,S-.8,12.2);koy(T,d,1);return T.bit()}
/* burun koyu: 1686 planindaki evler; k evlerin kacta birinin cizilecegi */
function koy(T,d,k){d.ev.forEach(([x,y,w,l,q],i)=>{if(i%k)return;const h=h_(x,y);ev(T,x,y,w,l,3+h*1.6,q,[SV,'#e6d6b6','#efe6d2'][Math.floor(h*2.99)],h>.5?KR:KR2);if(h>.45)agac(T,x+w*.5+3,y+l*.5+2.4,.8+h*.4)});for(let i=0;i<14;i++){const x=(h_(i,3)-.5)*60,y=-66-h_(i,7)*22;if(Math.abs(x)>4)agac(T,x,y,1)}}
export const koy2=d=>{const T=new Top();T.zt=0;koy(T,d,3);return T.bit()};
/* 2. ve 3. evrenin ortak dis duvari (1840 plani): dikdortgen govde, kuzeyde cokgen cephe */
const S_=-26.7,N_=41.8,W_=26.7,AP=[0,43.6,17.8];
function govde(T,yuz){const w=2.5,h=7.8;sur(T,[-W_,N_-3],[-W_,4],h,w,5,-1);sur(T,[-W_,-4],[-W_,S_],h,w,0,-1);sur(T,[W_,S_],[W_,N_-3],h,w,0,-1);sur(T,[-W_,S_],[-4.5,S_],h,w,0,-1);sur(T,[4.5,S_],[W_,S_],h,w,0,-1);sur(T,[W_,N_],[2.5,N_],h,2,0,-1,0);sur(T,[-2.5,N_],[-W_,N_],h,2,0,-1,0);T.kutu(0,N_,5,5.2,2,h-5,T1);
 for(let i=0;i<yuz;i++){const a=PI*i/yuz,b=PI*(i+1)/yuz,k=t=>[AP[0]+(AP[2]-1.2)*Math.cos(t),AP[1]+(AP[2]-1.2)*Math.sin(t)];sur(T,k(a),k(b),h-.8,2.4,1,-1)}
 kule(T,dik(-27.6,.4,7.4,9.8),9.4);kule(T,dik(27.8,1,4.6,6),9.4);kule(T,dik(-27.5,-26,6.6,8.4),9.4);kule(T,dik(26.4,-26.7,7.4,7.4),9.4)}
const topYan=(T,n=5)=>{for(let i=0;i<n;i++){const y=30.8-i*5.8;T.kutu(-22.2,y,-.5,5.4,2.4,1.4,TO);top_(T,-21.5,y,PI,1)}for(let i=0;i<9;i++){const a=PI*(i+.5)/9;T.kutu(AP[0]+11.6*Math.cos(a),AP[1]+11.6*Math.sin(a),-.5,5,2.6,1.4,TO,a);top_(T,AP[0]+12*Math.cos(a),AP[1]+12*Math.sin(a),a,1)}};
/* 2. evre, 1691-1828: 1700 plani ve Aubriet'in gravuru (1702) */
export function evre2(){const T=new Top();T.zt=0;govde(T,7);for(const s of[-1,1])kule(T,ngen(s*28,N_+.8,7.2,6,PI/2),9.8,1);topYan(T,6);
 T.kutu(0,S_-.4,-1,11,5.4,11.4,T2);T.kutu(0,S_-3.15,0,3.2,.3,4.2,KO);ev(T,0,S_-.4,10.4,5,2.6,0,SV,KR2,10.4);bayrak(T,0,S_-.4,15);return T.bit()}
export function mescit2(){const T=new Top();T.zt=0;cami(T,3,14,13,11,0);return T.bit()}
/* 3. evre, 1829-1890: 1840 plani (Topkapi Sarayi Muzesi Arsivi) */
export function evre3(){const T=new Top();T.zt=0;govde(T,9);for(const s of[-1,1])kule(T,[[s*22,N_-6],[s*28,N_-6.2],[s*31,N_-1.5],[s*31,N_+3.6],[s*26,N_+6.6],[s*19.5,N_+3.4]],9.6,1);topYan(T);
 T.kutu(0,S_-.4,-1,9,4.6,10.2,T2);T.kutu(0,S_-2.75,0,3,.3,4.2,KO);T.kutu(0,S_-.4,9.2,9.6,5.2,.5,T3);
 // kuzeyde fener; ambar, sundurma, uc kogus, zabit dairesi
 T.pr(0,AP[1]+AP[2]-1.2,6.8,1.1,.95,3.4,8,SV);T.pr(0,AP[1]+AP[2]-1.2,10.2,.8,.8,1.2,8,'#f3d98a');T.pr(0,AP[1]+AP[2]-1.2,11.4,1.05,.05,1.2,8,KUR);
 ev(T,14.6,38.6,21,4,3.4,0,SV,KR);ev(T,-11,38.6,19,4,2.8,0,'#d9c39a',KR2);ev(T,22.8,28.2,5.4,17,3.4,0,SV,KR);ev(T,22.8,11,5.4,16.6,3.4,0,SV,KR);ev(T,22.8,-7.2,5.4,14.6,3.4,0,SV,KR);
 ev(T,-15.8,-16.5,10.2,5,3.2,0,SV,KR);ev(T,-2.8,-13.4,5.4,12,3,0,SV,KR2);ev(T,-9.5,-23,17,3.6,3,0,SV,KR);T.kutu(-12.2,-6.8,-.5,23.5,.4,2.6,T3);agac(T,-19.5,-11.5,.8);agac(T,-13.6,-11.5,.8);
 // guneyde tabyali avlu
 const tb=(P,s)=>bank(T,P,5,3.6,s);const yay=(x,y,r,a0,a1,n=9)=>Array.from({length:n},(_,i)=>{const a=a0+(a1-a0)*i/(n-1);return[x+r*Math.cos(a),y+r*Math.sin(a)]});
 tb([...yay(-37,-42.7,11.4,PI*.5-.35,PI*1.5+.1).map(p=>p),[-43.5,-58],[-70,-131],...yay(-75,-143.6,12.2,PI*.5-.1,PI*1.5+.35)],1);tb([...yay(37.4,-43.6,11.4,PI*.5+.35,-PI*.5-.1),[43.6,-58],[70,-131],...yay(74,-145,12.2,PI*.5+.1,-PI*.5-.35)],-1);
 // guney duvari ve hendek
 T.kutu(-73,-158.6,-1,54,.9,3.6,T1);T.kutu(28.5,-158.6,-1,138,.9,3.6,T1);T.kutu(-2,-165.2,.36,203,8,.16,'#6fa6ba');T.kutu(-2,-161,.3,203,.5,.5,AL);T.kutu(-2,-169.4,.3,203,.5,.5,AL);T.kutu(-43,-165.2,.45,4,9.6,.4,KY);
 // mescit, cesme ve su terazisi
 cami(T,-28.8,-149.5,7.2,8.4,0);T.kutu(-46,-142.4,-1,2.4,3.4,3.2,SV);T.kutu(-47.4,-142.4,-.4,1,2.6,.9,'#7fb0c0');T.pr(-46,-137,-1,1,.7,6.4,4,T2);for(const[x,y]of[[-50.5,-140],[-50,-147],[-49.5,-136]])agac(T,x,y,1.1);
 bayrak(T,0,S_-.4,9.7);return T.bit()}
/* toprak siper: distan egimli tas eteklik, ustu cim */
function bank(T,P,w,h,s=1){for(let i=0;i+1<P.length;i++){const[a,b]=[P[i],P[i+1]],u=Math.hypot(b[0]-a[0],b[1]-a[1]);if(u<.3)continue;const q=Math.atan2(b[1]-a[1],b[0]-a[0]),X=(a[0]+b[0])/2,Y=(a[1]+b[1])/2,f=new Shape(),W=w/2;f.moveTo(-W*1.5,-1);f.lineTo(W*1.5,-1);f.lineTo(W*.75,h);f.lineTo(-W*.75,h);const L=u+w*.42;T.ek(new ExtrudeGeometry(f,{depth:L,bevelEnabled:false}).translate(0,0,-L/2).rotateX(PI/2).rotateZ(PI/2+q).translate(X,Y,0),i%2?TO:'#b29c6e');T.kutu(X,Y,h-.05,L,w*.7,.3,OT,q)}}
/* 4. evre, 1891'den bugune: tas etekli, toprak damli tabya */
export function evre4(d){const T=new Top();T.zt=0;const P=cift(d.tab),I=[],n=P.length;for(let i=0;i+1<n;i++)sur(T,P[i],P[i+1],3.4,1.6,0,1,0);
 let mx=0,my=0;P.forEach(p=>{mx+=p[0]/n;my+=p[1]/n});const K=P.map(p=>{const u=Math.hypot(mx-p[0],my-p[1]);return[p[0]+(mx-p[0])/u*7,p[1]+(my-p[1])/u*7]});bank(T,K,9,5.4);
 const[a,b]=cift(d.orta);bank(T,[a,b],13,5);const g=[(P[0][0]+P[n-1][0])/2,(P[0][1]+P[n-1][1])/2],q=Math.atan2(P[n-1][1]-P[0][1],P[n-1][0]-P[0][0]),u=Math.hypot(P[n-1][0]-P[0][0],P[n-1][1]-P[0][1]);T.kutu(...g,-1,u,1.2,4.2,T1,q);T.kutu(...g,-1,6.4,2.2,6.6,T3,q);T.kutu(g[0]+Math.sin(q)*1.1,g[1]-Math.cos(q)*1.1,0,3.2,.3,3.8,KO,q);return T.bit()}
