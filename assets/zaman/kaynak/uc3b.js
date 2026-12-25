// 3B sahne: yukselti, modeller, gunes ve golge. Yalnizca kente yaklasinca iner.
import * as M3 from './model.js';
import {S,VR,V,KOK,az,dar,gor} from './cekirdek.js';
import {DOKU,DEM,UCJ} from './stil.js';
import {dokuKur,icte} from './doku.js';
import {adaKur} from './ada.js';
import {kizlaragasi,kosk} from './han.js';
export async function kur(m,ML){
const UC=await(await fetch(KOK+UCJ+'?v='+V)).json(),SK=UC.kule;
let acik=false,gunSaat={};const ayar={ada:true,plan:false,saat:1000,gun:'2026-06-21',bina:true,ab:1.5};
const O=ML.MercatorCoordinate.fromLngLat([SK[0],SK[1]],0),s1=O.meterInMercatorCoordinateUnits();
const xy=c=>{const q=ML.MercatorCoordinate.fromLngLat([c[0],c[1]],0);return[(q.x-O.x)/s1,-(q.y-O.y)/s1,c[2]||0]};
const N3=[],AGC=[];let bay,bayN,bayT=0,sahne,kamera,cizer,gunes,gok,PM=new M3.Matrix4(),kuleM,AB=1.5,zemin,golgeAc=true,agacAc=true,gd=true,izo=false,ABk=1.5,DK=null;
const ekle=(o,a,b,ek={})=>{o.visible=false;sahne.add(o);N3.push({o,a,b,t:0,h:0,...ek});return N3[N3.length-1]};
const uc={id:'uc',type:'custom',renderingMode:'3d',onAdd(map,gl){kamera=new M3.Camera();sahne=new M3.Scene();
  gok=new M3.HemisphereLight('#ffffff','#cbbd9f',1.8);sahne.add(gok);gunes=new M3.DirectionalLight('#fff3da',3);gunes.castShadow=true;gunes.shadow.mapSize.set(2048,2048);gunes.shadow.bias=0;sahne.add(gunes,gunes.target);
  {const q=UC.ag,b=Uint8Array.from(atob(q.z),c=>c.charCodeAt(0)),Zz=new Int16Array(b.buffer),n=q.w*q.h,P_=new Float32Array(n*3),zt=new Float32Array(n),I=new Uint32Array((q.w-1)*(q.h-1)*6);let k=0;for(let y=0;y<q.h;y++)for(let x=0;x<q.w;x++){const i=y*q.w+x;P_[i*3]=((q.x+x)/q.n-O.x)/s1;P_[i*3+1]=-((q.y+y)/q.n-O.y)/s1;P_[i*3+2]=zt[i]=Zz[i]/8;if(x<q.w-1&&y<q.h-1){I.set([i,i+q.w,i+1,i+1,i+q.w,i+q.w+1],k);k+=6}}
   for(let i=0;i<n;i++)P_[i*3+2]+=.35;const g=new M3.BufferGeometry();g.setAttribute('position',new M3.Float32BufferAttribute(P_,3));g.setAttribute('zt',new M3.Float32BufferAttribute(zt,1));g.setIndex([...I]);g.computeVertexNormals();zemin=new M3.Mesh(g,new M3.ShadowMaterial({color:'#1b2233',opacity:.42,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8,depthWrite:false}));zemin.receiveShadow=true;zemin.renderOrder=-1;sahne.add(zemin)}
  const mt=M3.yuzey(),sm=new M3.MeshLambertMaterial({vertexColors:true,side:M3.DoubleSide,transparent:true,opacity:.62});
  for(const b of UC.bp){const n=VR.n[b.i];if(n.ad.startsWith('Saat Kulesi'))continue;const han=n.ad=='Kızlarağası Hanı',o=new M3.Mesh(han?kizlaragasi():M3.yapi(b),mt),[x,y]=xy(b.c);o.position.set(x,y,b.z);if(han){o.rotation.z=b.r[2];const k=new M3.Mesh(kosk(),mt);k.position.copy(o.position);k.rotation.z=o.rotation.z;ekle(k,1744,1987,{i:b.i,bp:1})}ekle(o,n.a,n.b,{i:b.i,bp:1,ust:b.y+b.dz+(b.tp=='cami'?16:b.tp=='kilise'?13:2)})}
  for(const s of UC.sur)ekle(new M3.Mesh(M3.duvar(s.c.map(xy),{h:9,w:3.2,r:s.k?'#a99f91':'#bdb4a6',kesik:!s.k}),s.k?mt:sm),s.a,s.b,{ad:'Helenistik sur',yil:s.k?'':'(yeri tahmini)'});
  for(const a of UC.alan){const L=a.c.map(xy),al={a:a.a,b:a.b,ad:a.ad,yil:a.yil};let g;
   if(a.ad.startsWith('Kadifekale')||a.ad=='Tiyatro')continue;if(a.ad=='Liman Kalesi')g=M3.duvar(L,{h:12,w:3.5,r:'#b0a696'});else if(a.ad=='Agora')g=M3.sutunlar(L.slice(0,-1).concat([L[0]]),6);else if(a.ad.startsWith('Zeus'))g=M3.tapinak(L);else if(a.ad=='Stadyum'||a.ad=='Tiyatro')g=M3.duvar(L,{h:5,w:4,r:'#d8c49c',dis:0});else if(a.ad=='Mendirek')g=M3.duvar(L,{h:1.5,w:3,r:'#a99a80',dis:0});
   if(g)ekle(new M3.Mesh(g,mt),a.a,a.b,al)}
  {const k=UC.kale,q=p=>xy(p),k3={eski:k.eski.map(q),orta:k.orta.map(l=>l.map(q)),yuv:k.yuv.map(v=>{const[x,y]=xy([v[1],v[2]]);return[v[0],x,y,v[3],v[4]]}),kare:k.kare.map(v=>{const[x,y]=xy([v[1],v[2]]);return[v[0],x,y,v[3],v[4],v[5],v[6]]})};
   ekle(new M3.Mesh(M3.kaleEski(k3),mt),-300,2100,{ad:'Kadifekale (Pagos)',yil:'Helenistik–Bizans–Osmanlı'});ekle(new M3.Mesh(M3.kaleOrta(k3),mt),1230,2100,{ad:'Kadifekale iç kale',yil:'Orta Çağ'});
   ekle(new M3.Mesh(M3.sarnic(k.sarnic.map(q)),mt),VR.n.find(n=>n.ad=='Bizans Sarnıcı').a,2100,{i:VR.n.findIndex(n=>n.ad=='Bizans Sarnıcı')});ekle(new M3.Mesh(M3.mescit(k.mescit.map(q)),mt),1426,2100,{ad:'Kadifekale Mescidi',yil:'Osmanlı dönemi'})}
  {const q=UC.tiy,o=new M3.Mesh(M3.tiyatro(q[3],q[4]),mt),[x,y]=xy(q);o.position.set(x,y,0);o.rotation.z=q[2];ekle(o,-150,450,{ad:'Antik Smyrna Tiyatrosu',yil:'Helenistik-Roma'})}
  {const g=M3.agac(),mg=new M3.MeshLambertMaterial({vertexColors:true});for(const k in UC.agac){const q=UC.agac[k];if(dar())q.p=q.p.filter((_,i)=>(i/3|0)%2==0);const n=q.p.length/3,o=new M3.InstancedMesh(g,mg,n),v=[];for(let i=0;i<n;i++){const[x,y]=xy([27.1+q.p[i*3]/1e6,38.38+q.p[i*3+1]/1e6]),h=(i*9301+49297)%233280/233280;v.push([x,y,q.p[i*3+2]/10,h]);o.setColorAt(i,new M3.Color().setHSL(.2+h*.07,.4,.72+((h*7)%1)*.28))}v.sort((a,b)=>a[3]-b[3]);o.visible=false;sahne.add(o);AGC.push({o,v,a:q.a,b:q.b})}}
  {const c=xy(UC.bayrak),h=42,o=new M3.Group(),d=new M3.Mesh(M3.direk(h),mt);bay=M3.bayrak(10.5);bay.position.set(.25,0,h-5.4);bay.rotation.z=.25;o.add(d,bay);o.position.set(c[0],c[1],c[2]);bayN=ekle(o,1922.69,2100,{ad:'Kadifekale bayrağı',yil:''})}
  {const o=new M3.Mesh(M3.sariKisla(1),mt),[x,y]=xy([27.12898,38.41842]);o.position.set(x,y,SK[2]-.2);o.rotation.z=2.909;ekle(o,1829,1955,{id:'ol-sari-kisla',i:VR.n.findIndex(n=>n.ad=='Sarı Kışla')})}
  const kl=M3.saatKulesi();kl.position.set(0,0,SK[2]-.3);kl.rotation.z=.18;kuleM=ekle(kl,1901,2100,{i:VR.n.findIndex(n=>n.ad=='Saat Kulesi'),kule:1,ust:25});
  cizer=new M3.WebGLRenderer({canvas:map.getCanvas(),context:gl,antialias:true});cizer.autoClear=false;cizer.shadowMap.enabled=true;cizer.shadowMap.type=M3.PCFShadowMap;cizer.shadowMap.autoUpdate=false;{const r0=cizer.shadowMap.render;cizer.shadowMap.render=function(...a){if(!cizer.shadowMap.needsUpdate)return r0.apply(this,a);const d=gl.getParameter(gl.DEPTH_RANGE);gl.depthRange(0,1);r0.apply(this,a);gl.depthRange(d[0],d[1])}}for(const n of N3){n.z=n.o.position.z;n.o.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=o!=bay})}for(const a of AGC)a.o.castShadow=true;{const dn=(x,y)=>({lng:SK[0]+x*s1*360,lat:Math.atan(Math.sinh(Math.PI*(1-2*(O.y-y*s1))))*180/Math.PI}),q=UC.ag,x0=(q.x/q.n-O.x)/s1,x1=((q.x+q.w-1)/q.n-O.x)/s1,y1=-(q.y/q.n-O.y)/s1,y0=-((q.y+q.h-1)/q.n-O.y)/s1;
   DK=dokuKur({sahne,xy,mt,agacG:M3.agac(),agacM:new M3.MeshLambertMaterial({vertexColors:true}),golgeM:zemin.material,yuk:(x,y)=>m.queryTerrainElevation(dn(x,y))||0,gorus(){const c=m.getCenter(),k=m.getContainer(),[x,y]=xy([c.lng,c.lat]);return[x,y,Math.min(2600,61300/2**m.getZoom()*Math.hypot(k.clientWidth,k.clientHeight*1.75)/2)]},disari:(x,y)=>x<x0||x>x1||y<y0||y>y1,bitti(){gd=true;m.triggerRepaint()}})}
  abarti(AB);isik();durum()},
 render(gl,args){const mm=args.defaultProjectionData?.mainMatrix||args;PM.fromArray(mm).multiply(new M3.Matrix4().makeTranslation(O.x,O.y,0).scale(new M3.Vector3(s1,-s1,s1)));kamera.projectionMatrix=PM;kamera.projectionMatrixInverse.copy(PM).invert();
  const t=performance.now();let dev=0;
  for(const n of N3){if(!n.o.visible)continue;const k=az?1:Math.min(1,Math.max(0,(t-n.t)/900)),e=n.h?1-Math.pow(1-k,3):1-Math.pow(k,2);n.o.scale.set(1,1,Math.max(.001,e));if(k<1)dev=1;else if(!n.h){n.o.visible=false;gd=true}}
  const cv=m.getCanvas();cizer.setPixelRatio(1);cizer.setViewport(0,0,cv.width,cv.height);
  const g=golgeAc&&gunes.intensity>.05;zemin.visible=g;if(g){const mk=xy([m.getCenter().lng,m.getCenter().lat]),R=Math.max(45,Math.min(1900,1.25*78271*.7835/2**m.getZoom()*Math.max(innerWidth,700)/1.6)),im=[Math.round(mk[0]/R*6),Math.round(mk[1]/R*6),Math.round(Math.log2(R)*4)].join();if(im!=gk||gd||dev){gk=im;gd=false;const z=m.queryTerrainElevation?.(m.getCenter())||0,c=gunes.shadow.camera,u=gunes.y0;gunes.target.position.set(mk[0],mk[1],z);gunes.position.set(mk[0]+u[0]*3000,mk[1]+u[1]*3000,z+u[2]*3000);gunes.target.updateMatrixWorld();c.left=c.bottom=-R;c.right=c.top=R;c.near=3000-1.6*R-350;c.far=3000+1.6*R+350;gunes.shadow.normalBias=R/2048*2.5+.03;gunes.shadow.bias=-(R/2048*2+.05)/(3.2*R+700);c.updateProjectionMatrix();gunes.shadow.radius=R<150?3:1.5;for(const a of AGC)a.o.castShadow=R<620;cizer.shadowMap.needsUpdate=true}}
  for(const a of AGC)a.o.count=Math.ceil((ayar.ada&&a.dis!=null&&S.y>=1876&&S.y<1950?a.dis:a.v.length)*(m.getZoom()<13.6?.3:m.getZoom()<15?.6:1));
  // uzaktan golge haritasi kaba kalir; alcak catilar kendi golgesinde kararmasin
  {const g=m.getZoom()>14.9;for(const n of N3)if(n.ada||n.dusuk)n.o.receiveShadow=g;if(!g&&N3.some(n=>n.ada&&n.h))zemin.visible=false}
  if(bay&&bayN.o.visible&&!az&&m.getZoom()>14.3&&!document.hidden){bay.dalga(t/1000);if(!bayT)bayT=setTimeout(()=>{bayT=0;m.triggerRepaint()},33)}
  cizer.resetState();cizer.render(sahne,kamera);cizer.resetState();if(dev)m.triggerRepaint();}};
let gk='';
const rad=Math.PI/180,sn=x=>Math.sin(x*rad),cs=x=>Math.cos(x*rad);
function gunesYeri(Y,A,G_,dk,la=38.419,lo=27.129,sd=3){const T_=(Date.UTC(Y,A-1,G_)/864e5+2440587.5+(dk-sd*60)/1440-2451545)/36525,L=(280.46646+T_*36000.76983)%360,M=357.52911+T_*35999.05029,e=.016708634-T_*42037e-9,C=sn(M)*(1.914602-T_*.004817)+sn(2*M)*.019993+sn(3*M)*.000289,l=L+C-.00569,ep=23.439291-.0130042*T_,D=Math.asin(sn(ep)*sn(l))/rad,y=Math.tan(ep/2*rad)**2,ET=4/rad*(y*sn(2*L)-2*e*sn(M)+4*e*y*sn(M)*cs(2*L)-.5*y*y*sn(4*L)-1.25*e*e*sn(2*M)),H=(dk+ET+4*lo-60*sd)/4-180,al=Math.asin(sn(la)*sn(D)+cs(la)*cs(D)*cs(H))/rad,az=(Math.atan2(sn(H),cs(H)*sn(la)-Math.tan(D*rad)*cs(la))/rad+180+360)%360,og=720-4*lo-ET+sd*60,h0=Math.acos(cs(90.833)/(cs(la)*cs(D))-Math.tan(la*rad)*Math.tan(D*rad))/rad*4;return{al,az,dog:og-h0,bat:og+h0}}
const kr=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),hx=c=>'#'+c.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''),ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},sd_=k=>String(Math.floor(k/60)).padStart(2,'0')+':'+String(Math.floor(k%60)).padStart(2,'0');
function isik(){const[Y,A,G_]=ayar.gun.split('-').map(Number);if(!Y)return;const q=gunesYeri(Y,A,G_,ayar.saat),gun=ss(-7,9,q.al),al=ss(-2,14,q.al),kiz=ss(-7,-1,q.al)*(1-ss(4,18,q.al));
 gunSaat={dog:q.dog,bat:q.bat};
 const y=[sn(q.az)*cs(q.al),cs(q.az)*cs(q.al),Math.max(.03,sn(q.al))];if(gunes){gunes.y0=y;gunes.intensity=3.1*al;gunes.color.set(hx(kr([255,150,80],[255,243,218],ss(0,22,q.al))));gok.intensity=.55+1.35*gun;gok.color.set(hx(kr([120,145,205],[255,255,255],gun)));zemin.material.opacity=.2+.26*al;gd=true}
 if(!acik)return;m.setPaintProperty('golge','hillshade-illumination-direction',Math.round(q.az)%360);m.setPaintProperty('golge','hillshade-exaggeration',.15+.35*al);m.setPaintProperty('gece','background-opacity',.62*(1-gun));
 m.setLight({anchor:'map',position:[1.3,q.az,Math.min(88,90-q.al)],color:hx(kr([255,190,140],[255,246,230],ss(0,20,q.al))),intensity:.12+.36*al});
 m.setSky({'sky-color':hx(kr(kr([10,20,44],[112,132,176],kiz),[143,192,220],gun)),'horizon-color':hx(kr(kr([24,36,66],[243,166,112],kiz),[234,242,241],ss(1,16,q.al))),'fog-color':hx(kr(kr([18,28,52],[204,164,146],kiz),[223,233,234],ss(1,16,q.al))),'fog-ground-blend':.72,'horizon-fog-blend':.7,'sky-horizon-blend':.8,'atmosphere-blend':0});m.triggerRepaint()}
function abarti(e){AB=e;for(const n of N3){if(n.z){n.o.position.z=n.z*e}else M3.abart(n.o,e)}if(zemin)M3.abart(zemin,e);{const M=new M3.Matrix4();for(const a of AGC){a.v.forEach(([x,y,z,h],i)=>{const k=.92+(h*17%1)*.7;M.makeRotationZ(h*50).scale(new M3.Vector3(k,k,k*(.85+(h*13%1)*.35))).setPosition(x,y,z*e-.4);a.o.setMatrixAt(i,M)});a.o.instanceMatrix.needsUpdate=true;a.o.computeBoundingSphere()}}gd=true;if(acik){arazi();DK&&DK.yenile()}m.triggerRepaint()}
/* 1876 yapi adalari: her bitis yili icin bir ag; yanginda yanacaklar o gun kizarir */
const adaM=M3.yuzey(),adaR=M3.yuzey();const adaV={},adaK=new Map();
function ada(k,J,bas){if(adaV[k])return;adaV[k]=1;
 {const K=adaK,q=50;for(const[t,s,z,e]of J.a){const r=[];let x=0,y=0,a=1e9,b=-1e9,c=1e9,d=-1e9;for(let i=0;i<e.length;i+=2){x+=e[i];y+=e[i+1];const p=xy([J.o[0]+x/1e6,J.o[1]+y/1e6]);r.push(p);a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1])}for(let i=Math.floor(a/q);i<=b/q;i++)for(let j=Math.floor(c/q);j<=d/q;j++){const k=i+','+j;K.has(k)?K.get(k).push(r):K.set(k,[r])}}
  const ic=([x,y])=>(K.get(Math.floor(x/q)+','+Math.floor(y/q))||[]).some(r=>icte([x,y],r));for(const a of AGC){if(!a.v)continue;const D=[],I=[];for(const v of a.v)(ic(v)?I:D).push(v);a.v=[...D,...I];a.dis=D.length}abarti(AB)}
for(const[son,g]of adaKur(J,xy,dar()?14:9)){const n=ekle(new M3.Mesh(g,son==1922.72?adaR:adaM),bas,son-.992,{ada:1});n.z=0;n.o.castShadow=n.o.receiveShadow=true;M3.abart(n.o,AB)}durum()}
/* oren yerleri: Eski Smyrna ve Yesilova; yakinina gelince iner */
const YR=[['bay',27.1699,38.4646],['yes',27.21396,38.44153],['san',27.0178,38.4172]];let orenD=null;const orenV={};
async function oren(){if(!acik||m.getZoom()<13)return;const c=m.getCenter();for(const[k,lo,la]of YR){if(orenV[k]||Math.hypot((c.lng-lo)*.78,c.lat-la)>.022)continue;orenV[k]=1;if(k=='san'){sancak();continue}
 try{const[Q,J]=await(orenD||=Promise.all([import('./oren.js'),fetch(KOK+'oren.json?v='+V).then(r=>{if(!r.ok)throw new Error('oren '+r.status);return r.json()})])),d=J[k],o=xy(d.o),mt=M3.yuzey(),sm=new M3.MeshLambertMaterial({vertexColors:true,side:M3.DoubleSide,transparent:true,opacity:.5}),ko=(g,a,b,ek={},u=mt)=>{const n=ekle(new M3.Mesh(g,u),a,b,{id:k=='bay'?'ol-eski-smyrna':'ol-yesilova',dusuk:1,...ek});n.z=0;n.o.castShadow=!ek.yer;n.o.receiveShadow=true;M3.abart(n.o,AB)},yer={yer:1};
  if(k=='bay'){const s=Q.smyrna(d,o),e=Q.ilkSmyrna(d,o);const t=Q.tuncKoy(d,o),H={id:'ol-bayrakli-hoyuk'},I={id:'ol-iyon-smyrna'};ko(Q.zemin(d.zemin,o,'#cbb48d','#c6ae86'),-3000,-301,yer);ko(t.ev,-3000,-1051,H);ko(t.ek,-3000,-1051,H);ko(e.ku,-1050,-701);ko(e.sur,-850,-701);ko(s.sok,-700,-301,{...yer,...I});ko(s.ev,-700,-301,I);ko(s.sur,-700,-546,I);ko(s.surT,-700,-546,I,sm);ko(Q.athena(d,o),-640,-546,I)}
  else{const s=Q.yesilova(d,o);ko(Q.zemin(d.zemin,o,'#cdb78f','#c8b189'),-6500,-5700,yer);ko(Q.ilkKoy(d,o),-6500,-6001);ko(s.ev,-6000,-5700);ko(s.av,-6000,-5700)}
  durum()}catch(e){console.warn(e);orenV[k]=0;orenD=null}}}
async function sancak(){try{const[Q,d]=await Promise.all([import('./sancak.js'),fetch(KOK+'sancak.json?v='+V).then(r=>{if(!r.ok)throw new Error('sancak '+r.status);return r.json()})]),[x,y]=xy(d.o),mt=M3.yuzey(),ko=(g,a,b,ek={})=>{const o=new M3.Mesh(g,mt);o.position.set(x,y,0);o.rotation.z=.321;const n=ekle(o,a,b,{id:'ol-sancak-kale',dusuk:1,...ek});n.z=.001;o.castShadow=!ek.yer;o.receiveShadow=true};
  ko(Q.burun(d),1657,1890,{yer:1});ko(Q.evre1(d),1657,1687.53);ko(Q.evre2(),1691,1828);ko(Q.mescit2(),1691,1777);ko(Q.koy2(d),1691,1828);ko(Q.evre3(),1829,1890);ko(Q.evre4(d),1891,2100);durum()}catch(e){console.warn(e);orenV.san=0}}
m.on('moveend',oren);
function durum(){oren();const y=S.y,t=performance.now();DK&&DK.goster(ayar.bina&&y>=1950&&!ayar.plan);binalar();for(const a of AGC)a.o.visible=agacAc&&!ayar.plan&&gor(a,y);adaR.color.set(y>=1922.69?'#ff7d4d':'#ffffff');for(const n of N3){const h=gor(n,y+.001)&&(!n.ada||ayar.ada&&!ayar.plan)&&!(n.bp&&ayar.icPlan)?1:0;if(h!=n.h){n.h=h;n.t=t+(h?Math.random()*250:0);if(h)n.o.visible=true}}gd=true;m.triggerRepaint()}
const arazi=()=>m.setTerrain(acik&&ayar.arazi!==false?{source:'arazi',exaggeration:AB}:null);
const MD=.7835*111320,TN=[...UC.bp.map(b=>({c:b.c,h:b.p[0].map(q=>[b.c[0]+q[0]/MD,b.c[1]+q[1]/111320])})),{c:[SK[0],SK[1]],h:[0,1,2,3,4,5,6,7].map(i=>[SK[0]+Math.cos(i*Math.PI/4)*8.5/MD,SK[1]+Math.sin(i*Math.PI/4)*8.5/111320])}];
/* bugunku kent: gorunen OSM karolarindaki binalar ve yesil alanlar doku kurucusuna verilir. Tarihi yapilarin yeri bos birakilir */
let yeniK=true;m.on('moveend',()=>acik&&DK&&S.y>=1950&&DK.bak());m.on('data',e=>{if(e.sourceId=='osm'&&e.tile)yeniK=true});
const YS=['forest','park','garden','cemetery','grass','scrub','village_green','recreation_ground','orchard'];
function binalar(){if(!acik||!DK||!ayar.bina||S.y<1950||!yeniK||m.getZoom()<14||!m.areTilesLoaded())return;yeniK=false;
 const C=[],Y=[],C_=f=>f.geometry.type=='Polygon'?[f.geometry.coordinates]:f.geometry.type=='MultiPolygon'?f.geometry.coordinates:[];
 for(const f of m.querySourceFeatures('osm',{sourceLayer:'buildings'}))for(const p of C_(f)){const h=p[0];let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const q of h){if(q[0]<a)a=q[0];if(q[0]>b)b=q[0];if(q[1]<c)c=q[1];if(q[1]>d)d=q[1]}const o=[(a+b)/2,(c+d)/2];
  if(TN.some(t=>t.c[0]>a-3e-4&&t.c[0]<b+3e-4&&t.c[1]>c-3e-4&&t.c[1]<d+3e-4&&(icte(t.c,h)||icte(o,t.h))))continue;C.push(p)}
 for(const f of m.querySourceFeatures('osm',{sourceLayer:'land',filter:['in',['get','kind'],['literal',YS]]}))for(const p of C_(f))Y.push([f.properties.kind,p]);
 DK.ekle(C,Y)}
const sec=e=>{const r=m.getContainer().getBoundingClientRect(),x=e.point.x/r.width*2-1,y=1-e.point.y/r.height*2,I=PM.clone().invert(),a=new M3.Vector3(x,y,-1).applyMatrix4(I),b=new M3.Vector3(x,y,1).applyMatrix4(I),R=new M3.Raycaster(a,b.clone().sub(a).normalize());return R.intersectObjects(N3.filter(n=>n.h&&!n.ada).map(n=>n.o),true).map(h=>N3.find(n=>{let o=h.object;while(o){if(o==n.o)return 1;o=o.parent}}))[0]};

/* haritaya ekle */
for(const[k,v]of Object.entries(DOKU(UC)))m.addSource(k,v);
m.addSource('arazi',DEM);m.addSource('golge',{...DEM,attribution:''});
const g={visibility:'none'};
m.addLayer({id:'dogau',type:'raster',source:'dogau',layout:g,paint:{'raster-fade-duration':0}},'yedek');
m.addLayer({id:'dogay',type:'raster',source:'dogay',layout:g,paint:{'raster-fade-duration':0,'raster-opacity':['interpolate',['linear'],['zoom'],12.6,0,13.6,1]}},'yedek');
m.addLayer({id:'golge',type:'hillshade',source:'golge',layout:g,paint:{'hillshade-exaggeration':.42,'hillshade-illumination-anchor':'map','hillshade-shadow-color':'#5f5440','hillshade-highlight-color':'#fffbea','hillshade-accent-color':'#7d7355'}},'deniz0');
m.addLayer(uc,'yapi');m.on('idle',binalar);
const G3=Object.fromEntries(N3.filter(n=>n.i>=0).map(n=>[n.i,n]));
return{ayar,UC,SK,sec,durum,ada,
 ac(v){if(v==acik)return;acik=v;for(const l of['golge','uc'])m.setLayoutProperty(l,'visibility',v?'visible':'none');arazi();if(v){isik();durum()}else{m.setLight({anchor:'viewport',position:[1.15,210,30],color:'#ffffff',intensity:.5});m.setPaintProperty('gece','background-opacity',0)}},
 acik:()=>acik,isik(){isik();return gunSaat},abarti(e){ABk=e;if(!izo)abarti(e)},
 /* izometrik: olcu her yerde ayni, yukseklik abartilmaz */
 izo(v){if(v==izo)return;izo=v;abarti(v?1:ABk)},doku:()=>DK&&DK.say(),golge(v){golgeAc=v;gd=true;m.triggerRepaint()},agac(v){agacAc=v;DK&&DK.agac(v);durum()},
 bina(v){ayar.bina=v;durum()},
 /* bir yapinin tepesinin ekrandaki y degeri */
 ust(i,c){let z=UC.nz[i]||0,h=2;const n=VR.n[i],u=UC.bp.find(q=>q.i==i);if(!acik)return null;if(n.ad=='Saat Kulesi'){z=SK[2];h=25}else if(n.ad=='Sarı Kışla'){z=SK[2];h=20}else if(n.ad=='Sancak Kale'){z=0;h=13}else if(u)h=u.y+u.dz+(u.tp=='cami'?14:3);const v=new M3.Vector3(...xy(c));v.z=z*AB+h;v.applyMatrix4(PM);return(1-v.y)/2*m.getContainer().clientHeight},
 model:i=>G3[i]};
}
