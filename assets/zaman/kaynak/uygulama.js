// İzmir Zaman Haritası: 2B ve 3B tek uygulama. Metin ve resim notlardan (icerik/), cizim QGIS katmanindan (veri.json) gelir.
import * as ML from '../../kiyi-zaman/maplibre-gl.mjs';
import {$,S,VR,N,OL,DON,KENT,ANL,TIP,OT,KT,SEV,lin,L,T,ad,yuv,en,gor,az,dar,dokun,kac,turu,al} from './cekirdek.js';
import {stil,op,FK,TM,DENIZ,KOYU,TUG,TR} from './stil.js';
import * as Z from './serit.js';
import * as K from './kart.js';
const Q=new URLSearchParams(location.search),YOK=['==',['get','k'],'~'],nid=new Map(N.map(n=>[n.id,n]));
/* ---- gorunumler ----
   ucAc=false: izometrik (paralel izdusum: dar gorus acisi + sabit egim), ucAc=true: perspektif 3B. Uzakta ikisi de duz haritadir. */
const hatir=(k,v)=>{try{return v===undefined?localStorage.getItem(k):localStorage.setItem(k,v)}catch(e){return null}};
const IZE=54.7,IZY=40,FOV=()=>ucAc?36.87:5;
const G={...VR.g};
const KAM={'ol-saat-kulesi':{zoom:18.35,pitch:68,bearing:196},'ol-sari-kisla':{zoom:17.15,pitch:62,bearing:146},'yer-kadifekale':{zoom:16.9,pitch:64,bearing:-52},'yer-tiyatro':{zoom:17,pitch:58,bearing:150},'yer-agora':{zoom:16.7,pitch:58,bearing:150},'ol-liman-kalesi':{zoom:16.4,pitch:58,bearing:120},'ol-kurtulus':{zoom:15.8,pitch:60,bearing:110},'ol-1875':{zoom:14.9,pitch:52,bearing:70},'ol-kordon-dolgu':{zoom:14.7,pitch:48,bearing:60},'ol-pagos':{zoom:14.9,pitch:58,bearing:150}};
let uc=null,ucY=null,ucAc=(Q.get('g')||hatir('zaman-gorunum'))=='3b',ucHata=false,izle=true,hazir=false,temaS='oto',tema_='',osmOto=true,osmV=1,seciliI=null,hedef='';
const buyukEkran=()=>innerWidth>900;
const m=(()=>{try{return new ML.Map({container:'m',style:stil,bounds:G.ege,fitBoundsOptions:{padding:0},minZoom:5.6,maxZoom:20,maxPitch:78,maxBounds:[[23.95,36.4],[29.15,40.4]],attributionControl:false,canvasContextAttributes:{antialias:true},pixelRatio:Math.min(devicePixelRatio||1,2),locale:{'Popup.Close':'×'}})}catch(e){hata(en()?'This browser cannot show the map (WebGL2 is needed).':'Bu tarayıcı haritayı gösteremiyor (WebGL2 gerekli).');throw e}})();
function hata(s){$('hata').hidden=!s;$('hata').textContent=s||''}
m.addControl(new ML.NavigationControl({visualizePitch:true,showZoom:!dokun}),'top-right');m.addControl(new ML.AttributionControl({compact:true}),'bottom-right');m.addControl(new ML.ScaleControl({maxWidth:80}),'bottom-right');
let osmN=0,osmH=0,osmK=0;m.on('data',e=>{if(e.sourceId=='osm'&&e.tile&&e.tile.state=='loaded')osmN++});
m.on('error',e=>{if(e.sourceId!='osm'){console.warn(e.error&&e.error.message);return}osmH++;if(osmN>0)return;if(osmH>=3&&osmK==0){osmK=1;osmH=0;m.getSource('osm').setTiles(['https://tiles.versatiles.org/tiles/osm/{z}/{x}/{y}'])}else if(osmH>=3&&osmK==1){osmK=2;m.setLayoutProperty('yedek','visibility','visible');hata(en()?'OpenStreetMap cannot be loaded right now; a simple base is shown.':'OpenStreetMap şu an yüklenemiyor; yedek zemin gösteriliyor.');setTimeout(()=>hata(),6000)}});
/* ---- kamera ---- */
const pay=()=>{const k=K.gorunen();if(!k)return{top:20,bottom:20,left:20,right:20};return dar()?{top:60,bottom:Math.min(k.offsetHeight,m.getContainer().clientHeight*.45)+10,left:10,right:10}:{top:30,bottom:30,left:k.offsetWidth+30,right:60}};
m.setVerticalFieldOfView(FOV());
const egik=z=>z>=13,egim=p=>ucAc?p:IZE;
const IZG={smyrna:[[27.1352,38.4203],15.3,IZY],bayrakli:[[27.1702,38.4645],14.4,18]};
let otoZ=hatir('zaman-yakinlas')!='0';
let ucusT=0;const ucus=(o,s=1700)=>{ucusT=performance.now()+(az?0:s)+200;return{...o,duration:az||s===0?0:s}};
export function gorunum(g,s){hedef=g;if(!ucAc&&IZG[g]){const[c,z,b]=IZG[g];return m.easeTo(ucus({center:c,zoom:z-(dar()?.6:0),pitch:IZE,bearing:b,padding:pay(),essential:true},s))}const b=G[g],p=pay(),c=m.cameraForBounds(b,{padding:{top:Math.min(p.top,60),bottom:p.bottom,left:p.left,right:p.right},maxZoom:15});if(!c)return;const e=egik(c.zoom);m.easeTo(ucus({center:c.center,zoom:c.zoom+(e?.25:0),pitch:e?egim(50):0,bearing:e?(g=='bayrakli'?18:ucAc?75:IZY):0,padding:p,essential:true},s))}
/* otomatik yakinlasma kapaliyken olcu degismez; yer gorunmuyorsa harita yalnizca oraya kayar */
function kay(n){if(!n.c)return;const p=pay(),q=m.project(n.c),k=m.getContainer();if(q.x>p.left+20&&q.x<k.clientWidth-p.right-20&&q.y>p.top+20&&q.y<k.clientHeight-p.bottom-20)return;m.easeTo(ucus({center:n.c,padding:p,essential:true},1100))}
function yere(n,s){if(!n.c)return;n.t??='yapi';hedef='';const k=KAM[n.id]||{},z=(k.zoom||(turu(n)[0]=='kent'?10.6:n.z)||13)-(dar()&&(n.z||13)>12?.55:0);m.flyTo(ucus({center:n.c,zoom:z,pitch:egik(z)?egim(k.pitch??52):0,bearing:egik(z)?(k.bearing??IZY):0,padding:pay(),essential:true,curve:1.3},s??2300))}
m.on('dragstart',()=>{izle=false});m.on('wheel',()=>{izle=false});
/* ---- secim ---- */
function vurgula(n){if(vurgula.m){vurgula.m.remove();vurgula.m=null}if(!n||!n.c||turu(n)[0]=='kent'||KAM[n.id]&&uc)return;const e=document.createElement('div');e.className='nabiz';e.style.setProperty('--r',(OT[turu(n)[1]]||[TUG])[0]);vurgula.m=new ML.Marker({element:e}).setLngLat(n.c).addTo(m)}
export function sec(id,{zaman=true,buyut=false,hiz,yakin}={}){const n=nid.get(id);if(!n)return;seciliI=id;const t=turu(n)[0];
 if(zaman&&(t=='olay'||!gor(n,S.y)))Z.git(t=='olay'?n._y||n.a:t=='kent'?-550:t=='kisi'?(n.a+n.b)/2:Math.max(n.a+.01,Math.min(S.y,(n.b||2026)-.01)),{yumusak:true});
 if(t=='donem')return donem(n);K.ac(n,{buyut});vurgula(n);if(n.c)requestAnimationFrame(()=>otoZ||yakin||hiz===0?yere(n,hiz):kay(n));adres(id)}
function donem(d){seciliI=d.id;Z.git(d.a+1e-3,{yumusak:true});K.ac(d);vurgula();izle=true;donemeGit(1);adres(d.id)}
const adres=id=>{try{const u=new URL(location);u.searchParams.delete('olay');u.searchParams.delete('yil');if(id)u.searchParams.set('olay',id);history.replaceState(null,'',u)}catch(e){}};
const olaySira=()=>[...OL].sort((a,b)=>a._y-b._y);
function olayGec(k){const O=olaySira(),i=O.findIndex(o=>o.id==seciliI);let j;if(i>=0&&Math.abs(O[i]._y-S.y)<1e-3)j=i+k;else j=k>0?O.findIndex(o=>o._y>S.y+1e-5):O.length-1-[...O].reverse().findIndex(o=>o._y<S.y-1e-5);if(j<0||j>=O.length)return;sec(O[j].id)}
function donemGec(k){const i=Z.donemNo()+k;if(i>=0&&i<DON.length)donem(DON[i])}
/* ---- katman durumu ---- */
const onc=new Map();let imza='',yazi='',buz='',osmS='',dl='',donemY='';
let buzulV=null;const buzulAl=()=>buzulV||(buzulV=al('buzul.json').then(d=>{m.getSource('buzul').setData(d);return d}).catch(()=>{buzulV=null}));
const LV=[-10,-20,-30,-42,-55,-68,-82,-100,-120];
function buzulCiz(){const s=lin(SEV,S.y),e=S.y<-5400&&s<-5;let l=0;if(e)l=LV.reduce((a,b)=>Math.abs(b-s)<Math.abs(a-s)?b:a);const i=l+tema_;if(i==buz||!hazir)return;buz=i;const v=l?'visible':'none',q=TM[tema_];
 if(l)buzulAl();for(const k of['buzul','buzul-c']){m.setLayoutProperty(k,'visibility',v);m.setFilter(k,['==',['get','s'],l])}
 for(const k of['deniz0','gol','yedek'])m.setPaintProperty(k,'fill-color',l?q.acik:q.su)}
function donemeGit(z){const a=ANL.reduce((p,q)=>q.y<=S.y+.5?q:p,ANL[0]),g=S.y<-9000?'ege':a.g,i=a.y+g;if(i!=donemY||z){donemY=i;if(otoZ&&izle&&(z||g!=hedef))gorunum(g)}}
function ciz(kim){const y=S.y;if(kim=='kay'||kim=='oynat'){if(seciliI){seciliI=null;vurgula();K.birak();adres()}}
 K.zaman();$('oGeri').disabled=y<=olaySira()[0]._y+1e-5;$('oIleri').disabled=y>=olaySira().at(-1)._y-1e-5;$('dGeri').disabled=Z.donemNo()<=0;$('dIleri').disabled=Z.donemNo()>=DON.length-1;
 if(!hazir)return;if(kim=='kay'||kim=='oynat')donemeGit();temaSec();buzulCiz();
 for(const f of VR.f.features){const p=f.properties,v=p.k=='ova'||gor(p,y);if(onc.get(f.id)!==v){onc.set(f.id,v);m.setFeatureState({source:'eski',id:f.id},{v})}}
 const esik=y>1400?y-(dar()?14:22):y>-3500?y-260:-1e9,yn=VR.n.map((n,i)=>({n,i})).filter(({n})=>(n.t=='yapi'||n.t=='alan'||n.t=='hoyuk')&&n.ad!='Saat Kulesi Çeşmeleri'&&gor(n,y)&&n.a>esik).sort((a,b)=>b.n.a-a.n.a),var_=VR.n.map((n,i)=>i).filter(i=>VR.n[i].t!='sondaj'&&gor(VR.n[i],y)),es=VR.e.filter(e=>gor(e,y)).length;
 const im=yn.map(q=>q.i)+'|'+var_.length+'|'+es+'|'+S.dil+'|'+ay.kent+'|'+(uc&&uc.acik())+ucAc;
 if(im!=imza){imza=im;const li=a=>['in',['get','i'],['literal',a]],ts=yn.filter((q,k)=>yn.findIndex(r=>r.n.ad==q.n.ad)==k).slice(0,dar()?3:5).map(q=>q.i);if(y>=1901&&uc&&uc.acik()&&!ts.includes(KU))ts.push(KU);if(gor(VR.n[KI],y)&&uc&&uc.acik()&&!ts.includes(KI))ts.push(KI);tabela(ts);
  {const u=uc&&uc.acik(),b=u?var_.filter(i=>!/^Saat Kulesi/.test(VR.n[i].ad)):var_,k=u&&!ucAc;m.setFilter('binap',li(b));m.setFilter('binap-c',li(b));m.setLayerZoomRange('yapi-ad',k?16.4:14.2,24);m.setLayerZoomRange('yol-ad',k?17.2:14,24);m.setLayerZoomRange('yapi',k?15.6:10.5,24)}m.setFilter('binap-y',li(uc&&uc.acik()?ts.filter(i=>i!=KU):ts));m.setFilter('yapi',['all',li(uc&&uc.acik()?var_.filter(i=>VR.n[i].ad!='Saat Kulesi Çeşmeleri'):var_),['!=',['get','t'],'alan']]);m.setFilter('yapi-ad',li(var_.filter(i=>!ts.includes(i)&&VR.n[i].ad!='Saat Kulesi Çeşmeleri')));
  const z=['all',['>=',['zoom'],['get','z0']],['<',['zoom'],['get','z1']],['<=',['get','a'],y],['>=',['+',['get','b'],.99],y]];m.setFilter('yer',z);m.setFilter('yer-nk',['all',z,['==',['get','n'],1]]);
  const kf=ay.kent?['all',['<=',['get','a'],y],['>=',['get','b'],y]]:YOK;m.setFilter('kent-n',kf);m.setFilter('kent-ad',kf)}
 const li2=[yuv(y),ay.hepsi,ay.simdi,S.dil].join();if(li2!=yazi){yazi=li2;const g=['all',['<=',['get','a'],y],['>=',['+',['get','b'],.99],y]],sm=ay.simdi&&y<1997&&y>-7000;m.setFilter('kk-ad',['any',...(ay.hepsi?[FK('kka')]:[]),['all',['in',['get','k'],['literal',['kka','kkb']]],g]]);m.setFilter('dere-ad',['all',FK('dere'),['<=',['get','z'],['zoom']],g]);m.setFilter('bk-ad',sm?FK('bk'):YOK);m.setFilter('kemer-ad',['all',FK('hatad'),g]);m.setFilter('tara-ad',['all',FK('tara-ad'),g]);
  m.setPaintProperty('bk2','line-opacity',sm?.9:0);const h=ay.hepsi,d=tema_=='dogal';m.setPaintProperty('kk-h','line-opacity',h?.8:op(d?0:.8));for(const l of['kk1','kk0'])m.setPaintProperty(l,'line-opacity',h?1:op(d?.75:1));if(kim!='kay'&&kim!='oynat')lejant()}
 planCiz();osmCiz();if(uc&&uc.acik())uc.durum()}
/* 1876 plani: yapi adalari 1876-1949, plan goruntusu istenince her yilda */
const pl={},plY={},planV={'76':.85,'09':.85},HR={'76':1876,'09':1909},planVar=()=>ay.plan['76']||ay.plan['09'];let plM=null;
const yakin76=()=>{const c=m.getCenter();return m.getZoom()>=12&&c.lng>27.06&&c.lng<27.23&&c.lat>38.36&&c.lat<38.49};
function planCiz(){const y=S.y,u=!!(uc&&uc.acik());for(const k in HR){const g=ay.ada&&y>=HR[k]&&y<1950;
  if(!pl[k]){if((g||ay.plan[k])&&yakin76()&&!plY[k])plY[k]=import('./plan.js').then(q=>{plM=q;return q.kur(m,k)}).then(p=>{pl[k]=p;osmS='';ciz('son')}).catch(e=>{console.warn(e);setTimeout(()=>{plY[k]=null},5000)});continue}
  pl[k].ciz({y,plan:ay.plan,op:planV,ada:ay.ada,uc:u,kara:TM[tema_||'harita'].kara});if(uc)uc.ada(k,pl[k].J,HR[k])}
 if(uc){uc.ayar.plan=planVar();uc.ayar.ada=ay.ada}}
/* bugunku kent: saydamlik (OpenStreetMap) */
function osmCiz(){const y=S.y;if(osmOto)osmV=y>=1950?1:y>=1850?.2:y>=-9000?.25:0;if(!$('osmA').matches(':active'))$('osmA').value=Math.round(osmV*100);$('osmY').textContent='%'+Math.round(osmV*100);$('osmOto').checked=osmOto;const u=uc&&uc.acik(),e76=pl['76']&&ay.ada&&y>=1876&&y<1950,i=[osmV,tema_,u,y>=1950,e76].join();if(i==osmS)return;osmS=i;const o=osmV;
 for(const l of m.getStyle().layers)if(/^yol-(?!ad)|^ray$/.test(l.id))m.setPaintProperty(l.id,'line-opacity',o);
 const u3=u&&y>=1950&&o>0;m.setPaintProperty('bina','fill-opacity',u3?0:.9*o);m.setPaintProperty('kent-z','fill-opacity',.8*o);m.setPaintProperty('orman','fill-opacity',tema_=='dogal'?.6*o:.75);m.setPaintProperty('yol-ad','text-opacity',e76?0:Math.min(1,o*1.3));const a=o>0?Math.min(1,.35+o*.7):0;for(const l of['semt','sehir'])m.setPaintProperty(l,'text-opacity',e76&&l=='semt'?0:a)}
/* tema */
function temaSec(){const u=uc&&uc.acik(),t=temaS=='oto'?(u&&m.getZoom()>=12.6&&m.getPitch()>20?(ucAc?'dogal':'izo'):'harita'):temaS;if(t==tema_)return;if(t=='dogal'&&!uc)return;tema_=t;const q=TM[t],R=(l,p,v)=>m.getLayer(l)&&m.setPaintProperty(l,p,v),d=t=='dogal';buz=osmS=yazi='';
 for(const l of['deniz','olasi','liman','buzul'])R(l,'fill-color',q.su);R('kara','fill-color',q.kara);R('zemin','background-color',q.zemin);R('kent-z','fill-color',q.kent);R('orman','fill-color',['match',['get','kind'],['forest'],q.orman,q.cim]);['yol-residential','yol-service','yol-tertiary','yol-primary'].forEach((l,i)=>R(l,'line-color',q.yol[i]));R('dere-c','line-color',q.dere);R('bina','fill-color',q.bz);
 R('p9','fill-color',['match',['get','ad'],'Kumsal ve kıyı oku',q.kum,'Kıyı bataklığı ve kumsal',q.bat,'Kıyı gölü',q.gol,q.su]);R('tara','fill-opacity',op(d?0:1));R('alan','fill-color',d?'#a3967c':'#cdb48c');if(uc)for(const l of['dogau','dogay'])m.setLayoutProperty(l,'visibility',d?'visible':'none');for(const l of['kb1','kb2'])m.setLayoutProperty(l,'visibility',d?'none':'visible');R('gol','fill-opacity',1);document.querySelectorAll('#temaS button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m==temaS));buzulCiz()}
/* ---- 3B: kente yaklasinca iner ---- */
const zayif=navigator.connection&&navigator.connection.saveData;
async function ucYukle(){if(uc||ucY||ucHata||!hazir)return ucY;$('m').classList.add('yukluyor');ucY=import('./uc3b.js').then(q=>q.kur(m,ML)).then(u=>{uc=u;u.izo(!ucAc);window.__uc=u;ucDurum();ciz('son')}).catch(e=>{console.warn(e);ucY=null;ucHata=true}).finally(()=>$('m').classList.remove('yukluyor'));return ucY}
function ucDurum(){const c=m.getCenter(),yer=c.lng>26.72&&c.lng<27.5&&c.lat>38.22&&c.lat<38.75;const v=m.getZoom()>=(ucAc?11.6:12.8)&&yer;if(v&&!uc&&!zayif&&m.getZoom()>=12.8)ucYukle();if(uc&&uc.acik()!=v){uc.ac(v);if(v&&KAM[seciliI])vurgula();imza='';osmS='';temaSec();ciz('son')}else temaSec()}
const ucDugme=()=>{$('ucB').setAttribute('aria-pressed',ucAc);$('ucB').title=ucAc?(en()?'Isometric view':'İzometrik görünüm'):(en()?'Perspective 3D view':'Perspektif 3B görünüm')};
$('ucB').onclick=async()=>{ucAc=!ucAc;ucHata=false;hatir('zaman-gorunum',ucAc?'3b':'izo');ucDugme();m.setVerticalFieldOfView(FOV());uc&&uc.izo(!ucAc);tema_='';temaSec();ciz('son');const c=m.getCenter(),z=m.getZoom();if(z<13.2||!(c.lng>26.95&&c.lng<27.3&&c.lat>38.35&&c.lat<38.5))m.flyTo(ucus({center:[27.1335,38.4190],zoom:ucAc?14.7:16,pitch:egim(56),bearing:ucAc?75:IZY,padding:pay()},2300));else m.easeTo(ucus({pitch:egim(56),bearing:m.getBearing()||IZY},1100));(await ucYukle(),ucDurum())};
/* elle yaklasinca izometrige yatar, uzaklasinca duzlesir */
let zOnce=0;m.on('moveend',()=>setTimeout(()=>{if(m.isMoving())return;const z=m.getZoom(),o=zOnce;zOnce=z;if(ucAc)return;if(o<13.4&&z>=13.4&&m.getPitch()<5)m.easeTo(ucus({pitch:IZE,bearing:m.getBearing()||IZY},900));else if(o>=12.4&&z<12.4&&m.getPitch()>5)m.easeTo(ucus({pitch:0,bearing:0},900))},180));
m.on('moveend',()=>{ucDurum();tabYer();if(!(pl['76']&&pl['09'])&&hazir)planCiz()});m.on('zoom',()=>{if(!ucY&&!ucHata&&m.getZoom()>13)ucDurum()});
/* yavas aygit: hareket sirasinda kare 45 ms'yi gecerse once golge, sonra agaclar kapanir */
{let t0=0,D=[];m.on('render',()=>{const t=performance.now(),d=t-t0;t0=t;if(!uc||!uc.acik()||!m.isMoving()||d>400)return;D.push(d);if(D.length<24)return;const o=D.sort((a,b)=>a-b)[12];D=[];if(o<45||document.hidden)return;for(const k of['golge','agac'])if($('a_'+k).checked&&!$('a_'+k).elle){$('a_'+k).checked=false;uc[k](false);return}})}
/* ---- tabelalar ---- */
const tb=new Map(),KU=VR.n.findIndex(n=>n.ad=='Saat Kulesi'),KI=VR.n.findIndex(n=>n.ad=='Sarı Kışla');let tbS=0;
const NID={'Saat Kulesi':'ol-saat-kulesi','Sarı Kışla':'ol-sari-kisla','Agora':'yer-agora','Tiyatro':'yer-tiyatro','Kadifekale (Pagos)':'yer-kadifekale','Kadifekale iç kale':'yer-kadifekale','Liman Kalesi':'ol-liman-kalesi','Bayraklı Höyüğü':'ol-eski-smyrna','Yeşilova Höyüğü':'ol-yesilova'};
function yapiAc(i){const n=VR.n[i];seciliI=NID[n.ad]||'yapi';vurgula();K.yapi({...n,id:NID[n.ad]})}
function tabela(ys){for(const[i,t]of tb)if(!ys.includes(i)){tb.delete(i);t.e.classList.add('git');setTimeout(()=>t.m.remove(),az?0:220)}const simdi=performance.now();tbS=Math.max(tbS,simdi);
 ys.forEach(i=>{if(tb.has(i))return;const n=VR.n[i],e=document.createElement('div'),b=document.createElement('button');e.className='tab';b.innerHTML='<i></i><span></span>';b.style.setProperty('--r',(TIP.find(t=>t[0]==n.tp)||[0,TUG])[1]);const s=Math.min(1200,tbS-simdi);tbS=simdi+s+120;b.style.animationDelay=s+'ms';b.onclick=v=>{v.stopPropagation();yapiAc(i);yere({id:NID[n.ad],c:n.c,z:Math.max(16.2,m.getZoom())},1300)};e.append(b);tb.set(i,{e,b,m:new ML.Marker({element:e,anchor:'bottom',opacityWhenCovered:'1'}).setLngLat(n.c).addTo(m)})});
 for(const[i,t]of tb)t.b.lastChild.textContent=T(VR.n[i].ad);tabYer()}
function tabYer(){if(!tb.size)return;$('m').classList.toggle('uzak',m.getZoom()<12.4);const Kt=[],r0=m.getContainer().getBoundingClientRect(),engel=[K.gorunen(),$('sag'),$('sol')].filter(Boolean).map(e=>{const r=e.getBoundingClientRect();return{l:r.left-r0.left-4,r:r.right-r0.left+4,u:r.top-r0.top-4,b:r.bottom-r0.top+4}});
 [...tb].map(([i,t])=>({i,t,p:m.project(VR.n[i].c)})).sort((a,b)=>b.p.y-a.p.y).forEach(({i,t,p})=>{const w=t.b.offsetWidth/2+4,h=t.b.offsetHeight+4,q=uc&&uc.ust(i,VR.n[i].c),ta=q==null?0:Math.max(0,Math.min(600,p.y-q));let d=ta+16;for(let k=0;k<9;k++,d+=h){const u=p.y-d-h;if(!Kt.some(q=>Math.abs(q.x-p.x)<q.w+w&&u<q.b&&u+h>q.u))break}const u=p.y-d-h;Kt.push({x:p.x,w,u,b:p.y-d});t.b.style.setProperty('--d',d+'px');t.b.style.setProperty('--u',(d-ta)+'px');t.e.style.zIndex=20-Kt.length;
  // tabela kartin ya da dugmelerin altina girmez: orada gizlenir
  t.e.style.visibility=engel.some(e=>p.x+w>e.l&&p.x-w<e.r&&u+h>e.u&&u<e.b)?'hidden':''})}
let ty=0;m.on('move',()=>{if(!ty)ty=requestAnimationFrame(()=>{ty=0;tabYer()})});
/* ---- tiklama ---- */
const LY=['kent-ad','kent-n','yapi-ad','yapi','y09-ad','y09','y76-ad','y76','binap','s09-ad','s09-c','s76-ad','s76-c','et09','kk1','kk0','sur1','sur0','hat1','hat0','alan','liman','yangin','olasi','deniz'];
function bul(pt,r){const f=m.queryRenderedFeatures([[pt.x-r,pt.y-r],[pt.x+r,pt.y+r]],{layers:LY.filter(l=>m.getLayer(l))}).filter(f=>f.source!='eski'||(onc.get(f.id)||f.properties.k=='kk'&&ay.hepsi)&&f.properties.ad);return f.sort((a,b)=>LY.indexOf(a.layer.id)-LY.indexOf(b.layer.id))[0]}
m.on('click',e=>{if(uc&&uc.acik()){const q=uc.sec(e);if(q){if(q.id)return sec(q.id,{zaman:false});if(q.i>=0)return yapiAc(q.i);const id=NID[q.ad]||(/Kadifekale/.test(q.ad)?'yer-kadifekale':/Tiyatro/.test(q.ad)?'yer-tiyatro':'');if(id)return sec(id,{zaman:false})}}
 const f=bul(e.point,dokun?14:4);if(!f){if(K.secili()){seciliI=null;vurgula();K.birak()}return}const p=f.properties;if(f.source=='kent')return sec(p.id,{zaman:false});if(f.source=='binap')return yapiAc(p.i);const pk=/^(s|y|ek)(76|09)$/.exec(f.source);if(pk){const e=en(),k=pk[2],s=pk[1]=='s',t=plM.TUR[p.tur],Y=''+HR[k];seciliI='yer';vurgula();if(pk[1]=='ek')return K.serbest({ad:e?'Tram line':'Tramvay hattı',tur:e?'Transport':'Ulaşım',tarih:Y,r:'#7a2f6b',m:e?`As drawn ${plM.HRT[k].d[1]}.`:`${plM.HRT[k].d[0]} çizildiği yer.`.replace(/^./,q=>q.toUpperCase())});
  return K.serbest({ad:e?p.en:p.tr,tur:s?(e?'Street':'Sokak'):t?t[e?2:1]:p.tur,tarih:Y,r:s?TUG:p.r,m:(e?`Turkish reading: ${p.tr}.`:`Haritadaki yazım: “${p.en}”.`)+(p.h?(e?' The reading is a guess.':' Okunuşu tahmin.'):'')+(s||!p.no?'':e?` No. ${p.no} in the legend.`:` Lejanttaki numarası: ${p.no}.`)})}if(p.t)return yapiAc(p.i);const id=NID[p.ad];if(id)return sec(id,{zaman:false});
 seciliI='yer';vurgula();if(p.koy)return K.serbest({ad:T(p.koy),tur:en()?'Old coast':'Eski kıyı',tarih:T(p.ad),r:p.renk||DENIZ,m:(en()?'Confidence: ':'Güven: ')+T(p.guven)+'. '+(en()?'Source: ':'Kaynak: ')+T(p.kaynak)});if(p.k=='yangin')return sec('ol-yangin',{zaman:false});K.serbest({ad:p.k=='hat'?T(p.tur):T(p.ad),tur:en()?'Remains':'Kalıntı',tarih:T(p.yil||''),r:TUG,m:p.k=='hat'&&!en()?p.ad:''})});
if(!dokun){let fi=0;m.on('mousemove',e=>{if(fi||m.isMoving())return;fi=1;setTimeout(()=>{fi=0;m.getCanvas().style.cursor=bul(e.point,3)||uc&&uc.acik()&&uc.sec(e)?'pointer':''},60)})}
/* ---- lejant ve paneller ---- */
const ay={ada:true,plan:{'76':/^1$|1876/.test(Q.get('plan')||''),'09':/1909/.test(Q.get('plan')||'')},kent:true,simdi:true,hepsi:false};
const cz=(r,d,w=3)=>`<svg viewBox="0 0 30 12" width="30" height="12"><path d="M0 6h30" stroke="${r}" stroke-width="${w}"${d?` stroke-dasharray="${d}"`:''}/></svg>`,kt=b=>`<i style="background:${b}"></i>`,surS='<svg viewBox="0 0 30 12" width="30" height="12"><path d="M0 12V4h2V0h5v4h3V0h5v4h3V0h5v4h3V0h4v12z" fill="#c98f62" stroke="#5b2c16"/></svg>';
function lejant(){const y=S.y,Fp=VR.f.features.map(f=>f.properties),v=(k,t)=>Fp.some(p=>p.k==k&&(!t||p.tur==t)&&gor(p,y)),A=[],e=en(),ek=(s,t,i)=>A.push([s,e?i:t]);ek(kt(TM[tema_||'harita'].su),'Deniz (o yılda)','Sea (in that year)');if(y<-5400&&lin(SEV,y)<-5)ek(kt(TM[tema_||'harita'].acik),'Bugün deniz, o zaman kara','Sea today, land then');if(v('tara'))ek(kt('repeating-linear-gradient(135deg,#7fb0c0 0 4px,#d9d2ae 4px 8px)'),'Zamanla dolan eski deniz','Former sea that filled in over time');
 Fp.filter(p=>p.k=='kka'&&(ay.hepsi||gor(p,y))).filter((p,i,q)=>q.findIndex(r=>r.et==p.et)==i).forEach(p=>A.push([cz(p.renk),T(p.et)]));if(ay.simdi&&y<1997&&y>-7000)ek(cz('#c1121f',0,2),'Bugünkü kıyı','Today’s coast');if(v('cizgi_t'))ek(cz('#555','6 4'),'Kesik çizgi: yeri tahmini','Dashed: position estimated');if(v('hat','Sur'))ek(surS,'Sur (kesikliyse yeri tahmini)','City wall (estimated where broken)');if(v('hat','Antik yol'))ek(cz('#8a5a2b'),'Antik yol','Ancient road');if(v('hat','Su kemeri'))ek(cz('#1f6f8b',0,4),'Su kemeri','Aqueduct');if(v('hat','Demiryolu'))ek(cz('#222'),'Demiryolu','Railway');if(planVar())for(const[r,a,i]of[['#2f7d4a','Eski haritada cami, tekke','Mosque or lodge on the old map'],['#7a4fa3','Eski haritada kilise','Church on the old map'],['#c0621c','Eski haritada han, çarşı','Inn or bazaar on the old map'],['#b5342b','Eski haritada hastane','Hospital on the old map'],['#3b4a52','Eski haritada konsolosluk','Consulate on the old map']])ek(kt(r),a,i);else if(ay.ada&&y>=1876&&y<1950){ek(kt('#cf9d7c'),y>=1909?'Yapı adası (1876 ve 1909 haritaları)':'Yapı adası (1876 planı)',y>=1909?'City block (maps of 1876 and 1909)':'City block (plan of 1876)');ek(kt('#a4513f'),'Haritada ayrıca işaretlenmiş yapı','Building marked separately on the map');if(y>=1909)ek(cz('#7a2f6b','2 5',6),'Tramvay (1909)','Tram (1909)')}if(v('yangin'))ek(kt('#d2461e'),'1922 yangın alanı','Area burnt in 1922');
 if(ay.kent&&KENT.some(k=>gor(k,y)))for(const k in KT)A.push([kt(KT[k][0]),KT[k][e?2:1]]);const tv=new Set(VR.n.filter(n=>n.tp&&gor(n,y)).map(n=>n.tp));TIP.filter(t=>tv.has(t[0])).forEach(t=>A.push([kt(t[1]),T(t[2])]));$('lej').innerHTML=A.map(a=>`<li>${a[0]}<span>${kac(a[1])}</span></li>`).join('')}
const paneller=['menuP','yerP','katP'],pan=i=>{for(const p of paneller){const a=p==i&&$(p).hidden;$(p).hidden=!a;$(p+'B').setAttribute('aria-expanded',a)}if(i=='katP')lejant()};for(const p of paneller)$(p+'B').onclick=e=>{e.stopPropagation();pan(p)};
$('m').addEventListener('pointerdown',()=>pan());addEventListener('keydown',e=>{if(e.key=='Escape'){pan();if(!$('buyukR').open)K.birak()}if(e.target.closest&&e.target.closest('input,#serit'))return;if(e.key=='ArrowRight'&&!e.target.closest('#m'))olayGec(1);if(e.key=='ArrowLeft'&&!e.target.closest('#m'))olayGec(-1)});
const YER=[['ege','Bütün Ege','The whole Aegean'],['izmir','İzmir Körfezi','Gulf of İzmir'],['smyrna','Konak ve Kemeraltı','Konak and Kemeraltı'],['bayrakli','Bayraklı','Bayraklı'],['menderes','Efes ve Milet','Ephesus and Miletus'],['bakircay','Bergama kıyısı','The Pergamon coast']],YERM=['ol-saat-kulesi','ol-sari-kisla','yer-kadifekale','yer-tiyatro','yer-agora','ol-liman-kalesi'];
function yerler(){$('yerL').innerHTML=YER.map(y=>`<button data-g="${y[0]}">${y[en()?2:1]}</button>`).join('');$('yerM').innerHTML=YERM.map(i=>{const n=nid.get(i);return`<button data-id="${i}">${kac(L(n.ad))}</button>`}).join('')}
$('yerP').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(dar())pan();if(b.dataset.g){izle=false;gorunum(b.dataset.g)}else sec(b.dataset.id,{yakin:true})};
$('osmA').oninput=()=>{osmOto=false;osmV=$('osmA').value/100;osmCiz()};$('osmOto').onchange=e=>{osmOto=e.target.checked;osmCiz()};
function planAc(k,v){ay.plan[k]=v;$('a_plan'+k).checked=v;osmS='';ciz('son');lejant();if(v){const c=m.getCenter();if(m.getZoom()<13||c.lng<27.105||c.lng>27.18||c.lat<38.4||c.lat>38.453)m.flyTo(ucus({center:[27.1405,38.4215],zoom:dar()?14.2:14.9,pitch:ucAc?0:IZE,bearing:ucAc?0:IZY,padding:pay()},1900))}}
for(const k in HR){const c=$('a_plan'+k),a=$('planA'+k);c.checked=ay.plan[k];c.onchange=()=>planAc(k,c.checked);a.oninput=()=>{planV[k]=a.value/100;$('planY'+k).textContent='%'+a.value;if(!ay.plan[k])planAc(k,true);else planCiz()}}
$('a_ada').onchange=e=>{ay.ada=e.target.checked;osmS='';ciz('son');lejant()};
for(const k of['kent','simdi','hepsi'])$('a_'+k).onchange=e=>{ay[k]=e.target.checked;imza=yazi='';ciz('son');if(k=='hepsi'&&ay.hepsi&&otoZ)gorunum('smyrna')};
$('a_kisi').onchange=e=>Z.kisiler(e.target.checked);$('a_yon').onchange=e=>Z.yoneticiler(e.target.checked);
document.querySelectorAll('.otoZ').forEach((e,i,A)=>{e.checked=otoZ;e.onchange=()=>{otoZ=e.checked;hatir('zaman-yakinlas',otoZ?'1':'0');A.forEach(q=>q.checked=otoZ)}});
for(const k of['agac','golge'])$('a_'+k).onchange=e=>{e.target.elle=1;uc&&uc[k](e.target.checked)};
document.querySelectorAll('#temaS button').forEach(b=>b.onclick=async()=>{temaS=b.dataset.m;if(temaS=='dogal'&&!uc)await ucYukle();tema_='';temaSec();ciz('son')});
$('ab').oninput=()=>{const v=+$('ab').value;$('abY').textContent=v.toLocaleString(S.dil)+'×';if(uc)uc.abarti(v)};
const sa=k=>String(Math.floor(k/60)).padStart(2,'0')+':'+String(Math.floor(k%60)).padStart(2,'0');$('saat').oninput=()=>{const v=+$('saat').value;$('saatY').textContent=sa(v);if(uc){uc.ayar.saat=v;uc.isik()}};
$('tam').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{});if(!document.documentElement.requestFullscreen)$('tam').hidden=true;
if(Q.get('tam')=='1'){document.body.classList.add('tam');const f=()=>{removeEventListener('pointerup',f);if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().catch(()=>{})};addEventListener('pointerup',f)}
/* ---- dugmeler ---- */
$('oGeri').onclick=()=>olayGec(-1);$('oIleri').onclick=()=>olayGec(1);$('dGeri').onclick=()=>donemGec(-1);$('dIleri').onclick=()=>donemGec(1);$('oyna').onclick=()=>{izle=true;Z.oynat()};$('bilgiAc').onclick=()=>K.ackapa();
/* ---- dil ---- */
function dilKur(){document.documentElement.lang=document.documentElement.dataset.lang=S.dil;document.querySelectorAll('[data-en]').forEach(e=>{e.t0??=e.textContent;e.textContent=en()?e.dataset.en:e.t0});document.querySelectorAll('[data-al]').forEach(e=>{e.a0??=e.getAttribute('aria-label');const t=en()?e.dataset.al:e.a0;e.setAttribute('aria-label',t);if(!e.matches('#serit'))e.title=t});document.querySelectorAll('[data-dil]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.dil==S.dil));document.title=en()?'İzmir Time Map':'İzmir Zaman Haritası';
 yerler();Z.ciz();K.dil();imza=yazi='';if(hazir){const ce=(a,k)=>['match',['get',k],...a.flatMap(s=>[s,T(s)]),['get',k]],F_=VR.f.features.map(f=>f.properties),u=(q,...k)=>[...new Set(F_.filter(p=>k.includes(p.k)).map(p=>p[q]))],ce2=(q,...k)=>['match',['get',q],...u(q,...k).flatMap(s=>[s,T(s)]),''];
  m.setLayoutProperty('yer','text-field',ce([...new Set(VR.e.map(e=>e.ad))],'ad'));m.setLayoutProperty('yapi-ad','text-field',ce([...new Set(VR.n.filter(n=>n.t!='yapi').map(n=>n.ad))],'ad'));m.setLayoutProperty('kk-ad','text-field',ce2('kis','kka','kkb'));m.setLayoutProperty('kemer-ad','text-field',ce2('et','hatad'));m.setLayoutProperty('bk-ad','text-field',en()?'today':'bugün');m.setLayoutProperty('tara-ad','text-field',T('Dolmuş eski deniz'));m.setLayoutProperty('kent-ad','text-field',['get',en()?'en':'tr'])}
 ucDugme();ciz('son')}
document.querySelectorAll('[data-dil]').forEach(b=>b.onclick=()=>{S.dil=b.dataset.dil;try{localStorage.setItem('site-lang',S.dil)}catch(e){}dilKur()});
/* ---- baslat ---- */
function desenler(){const c=document.createElement('canvas');c.width=c.height=24;const x=c.getContext('2d');x.fillStyle='#d9d2ae';x.fillRect(0,0,24,24);x.strokeStyle='#7fb0c0';x.lineWidth=6;for(const k of[-24,0,24]){x.beginPath();x.moveTo(k-4,28);x.lineTo(k+28,-4);x.stroke()}m.addImage('tara',x.getImageData(0,0,24,24),{pixelRatio:2});
 for(const t of[1,0]){const s=document.createElement('canvas');s.width=t?32:64;s.height=20;const y=s.getContext('2d'),W=t?32:44;y.fillStyle='#5b2c16';y.fillRect(0,6,W,14);for(let k=0;k<W;k+=16)y.fillRect(k+(t?0:2),0,9,7);y.fillStyle=t?'#c98f62':'#dcbfa3';y.fillRect(t?0:2,8,t?W:W-4,10);for(let k=0;k<W;k+=16)y.fillRect(k+(t?2:4),2,5,7);y.fillStyle='#5b2c16';y.fillRect(0,12,W,2);m.addImage('sur'+t,y.getImageData(0,0,s.width,20),{pixelRatio:2})}}
Z.kur({ciz,sec,donem,yonetici(q){seciliI='yon';vurgula();Z.git(q.x0+(q.x1-q.x0)/2,{yumusak:true});K.yonetici(q)}});K.kur({sec,git:n=>yere(n),boy:()=>requestAnimationFrame(tabYer)});
Z.ciz();const bas=Q.get('olay')&&nid.get(Q.get('olay')),yil0=parseFloat(Q.get('yil')??(ay.plan['09']?'1909.5':ay.plan['76']?'1876.5':''));
S.y=bas?(bas._y||bas.a+.01):isNaN(yil0)?-20000:Math.max(-125000,Math.min(2026.9,yil0));Z.git(S.y);dilKur();
m.once('style.load',()=>{hazir=true;desenler();temaSec();osmS='';dilKur();const g=Q.get('g');if(bas)sec(bas.id,{hiz:0});else if(g=='3b'){if(isNaN(yil0))Z.git(1903);izle=false;m.jumpTo({center:[27.1318,38.4183],zoom:dar()?14.9:15.5,pitch:60,bearing:62,padding:pay()});ucDurum()}else if(G[g])gorunum(g,0);else if(isNaN(yil0))sec('ol-buzul-dorugu',{hiz:0,zaman:false});else donemeGit(1)});
if('serviceWorker'in navigator===false)0;
window.__z={m,S,Z,K,sec,git:(y,g)=>{izle=false;Z.git(y);if(g)gorunum(g,0)},gorunum,ucDurum};
