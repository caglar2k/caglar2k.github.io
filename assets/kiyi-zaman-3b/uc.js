import * as ML from '../kiyi-zaman/maplibre-gl.mjs';
const $=i=>document.getElementById(i),S_=new URL(import.meta.url).search,M3=await import('./model.js'+S_);
const u_=p=>new URL(p,import.meta.url).href;
const[VR,UC]=await Promise.all([fetch(u_('../kiyi-zaman/veri.json')+S_),fetch(u_('uc.json')+S_)].map(async r=>(await r).json()));
/* ---- dil ve zaman (2B haritayla ayni eksen) ---- */
const dil=()=>document.documentElement.lang=='en'?'en':'tr';let DIL=dil();
const EK={'Oynat':'Play','Durdur':'Pause','Kapat':'Close','bugün':'today','Bugün':'Today','(tarih güveni düşük)':'(uncertain date)','Döndür':'Orbit','Deniz':'Sea','Yakınlaştır':'Zoom in','Uzaklaştır':'Zoom out','Kuzeye çevir':'Reset to north'};
const T=s=>DIL=='en'&&(EK[s]||VR.en[s])||s;
const TIP={cami:['Cami, mescit','Mosque'],kilise:['Kilise','Church'],sinagog:['Sinagog','Synagogue'],han:['Han, çarşı','Inn, bazaar'],hamam:['Hamam','Bathhouse'],cesme:['Çeşme, sebil, su yapısı','Fountain, waterwork'],kamu:['Kamu, okul, müze, sahne','Public, school, museum, stage'],ticaret:['Otel, banka, atölye, konak','Hotel, bank, workshop, mansion'],antik:['Antik yapı','Ancient building'],anit:['Anıt, kule','Monument, tower']};
const TR_={cami:'#2f7d4a',kilise:'#7a4fa3',sinagog:'#2458a6',han:'#c0621c',hamam:'#168a8f',cesme:'#4aa3df',kamu:'#a58100',ticaret:'#9a5470',antik:'#a2391f',anit:'#3b4a52'};
const OR={deprem:'#c0392b',savas:'#5a4a8a',yonetim:'#2f6b57',yapim:'#a58100'};
const K=[[-18000,0],[-9700,110],[-6500,200],[-4500,300],[-3000,390],[-1700,470],[-1050,540],[-300,630],[400,690],[1400,750],[1700,810],[1850,870],[1922,930],[2026,1000]];
const lin=(A,x,a,b)=>{for(let i=1;i<A.length;i++)if(x<=A[i][a]||i==A.length-1){const p=A[i-1],q=A[i];return p[b]+(q[b]-p[b])*(x-p[a])/(q[a]-p[a])}};
const P0=lin(K,-4000,0,1),yil=p=>lin(K,P0+p/1000*(1000-P0),1,0),poz=y=>(lin(K,y,0,1)-P0)/(1000-P0)*1000;
const ad=y=>DIL=='en'?(y<=0?Math.max(1,-y)+' BC':y<1000?'AD '+y:''+y):(y<=0?'MÖ '+Math.max(1,-y):y<1000?'MS '+y:''+y);
const yuv=y=>{y=Math.round(y);return y<-3000?Math.round(y/100)*100:y<1400?Math.round(y/10)*10:y};
const DN=VR.d.filter(d=>d.y>=-4000&&d.g!='menderes'),gor=(x,y)=>y>=x.a&&y<=x.b+.99;
const az=matchMedia('(prefers-reduced-motion:reduce)').matches,dar=()=>innerWidth<=760;
/* ---- harita ---- */
const DENIZ='#5f9fb8',KOYU='#174f6b',TUG='#a2391f';
const Y1=['Segoe UI Semibold','Roboto Medium','Helvetica Neue','Arial'],Y0=['Segoe UI','Roboto','Helvetica Neue','Arial'];
const op=o=>['case',['boolean',['feature-state','v'],false],o,0],FK=k=>['==',['get','k'],k],Z=(...a)=>['interpolate',['linear'],['zoom'],...a];
const yol=(k,r,a)=>({id:'yol-'+k[0],type:'line',source:'osm','source-layer':'streets',filter:['all',['in',['get','kind'],['literal',k]],['!=',['get','rail'],true]],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':r,'line-width':Z(...a)}});
const dol=(id,k,r,o=1)=>({id,type:'fill',source:'eski',filter:FK(k),paint:{'fill-color':r,'fill-opacity':op(o)}});
const dem={type:'raster-dem',tiles:[u_('dem/')+'{z}/{x}/{y}.webp?d=3'],tileSize:256,encoding:'terrarium',minzoom:8,maxzoom:12,bounds:[26.72,38.22,27.5,38.75],attribution:'Yükseklik: SRTM (NASA)'};
const et={type:'FeatureCollection',features:VR.e.map(e=>({type:'Feature',properties:{...e,c:undefined},geometry:{type:'Point',coordinates:e.c}}))};
const stil={version:8,transition:{duration:0,delay:0},projection:{type:'mercator'},light:{anchor:'map',position:[1.3,220,38],color:'#fff6e6',intensity:.42},
 sky:{'sky-color':'#8fc0dc','horizon-color':'#eaf2f1','fog-color':'#dfe9ea','fog-ground-blend':.72,'horizon-fog-blend':.7,'sky-horizon-blend':.8,'atmosphere-blend':0},
 sources:{osm:{type:'vector',tiles:['https://vector.openstreetmap.org/shortbread_v1/{z}/{x}/{y}.mvt'],maxzoom:14,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'},yedek:{type:'geojson',data:VR.yedek},eski:{type:'geojson',data:VR.f,tolerance:.3},dogau:{type:'image',url:u_('doga-uzak.webp'+S_),coordinates:UC.doku[0]},dogay:{type:'image',url:u_('doga-yakin.webp'+S_),coordinates:UC.doku[1]},bugun:{type:'geojson',data:{type:'FeatureCollection',features:[]},tolerance:.1,maxzoom:16},etiket:{type:'geojson',data:et},arazi:dem,golge:{...dem,attribution:''},osmr:{type:'raster',tiles:['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],tileSize:256,maxzoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'}},
 terrain:{source:'arazi',exaggeration:1.5},
 layers:[{id:'zemin',type:'background',paint:{'background-color':'#e7e3d1'}},{id:'dogau',type:'raster',source:'dogau',paint:{'raster-fade-duration':0}},{id:'dogay',type:'raster',source:'dogay',paint:{'raster-fade-duration':0,'raster-opacity':Z(12.6,0,13.6,1)}},{id:'yedek',type:'fill',source:'yedek',layout:{visibility:'none'},paint:{'fill-color':DENIZ}},
 {id:'orman',type:'fill',source:'osm','source-layer':'land',filter:['in',['get','kind'],['literal',['forest','scrub','grass','park','meadow','orchard','vineyard','heath','grassland','cemetery','garden','village_green','recreation_ground']]],paint:{'fill-color':['match',['get','kind'],['forest'],'#a9c08c','#cdd6ae'],'fill-opacity':.85}},
 {id:'kent',type:'fill',source:'osm','source-layer':'land',filter:['in',['get','kind'],['literal',['residential','industrial','commercial','retail','railway','landfill','quarry']]],paint:{'fill-color':'#d3c9bb'}},
 {id:'golge',type:'hillshade',source:'golge',paint:{'hillshade-exaggeration':.42,'hillshade-illumination-anchor':'map','hillshade-shadow-color':'#5f5440','hillshade-highlight-color':'#fffbea','hillshade-accent-color':'#7d7355'}},
 {id:'deniz0',type:'fill',source:'osm','source-layer':'ocean',paint:{'fill-color':DENIZ}},{id:'gol',type:'fill',source:'osm','source-layer':'water_polygons',paint:{'fill-color':DENIZ}},
 {id:'dere',type:'line',source:'osm','source-layer':'water_lines',filter:['!=',['get','tunnel'],true],paint:{'line-color':'#4d8fab','line-width':Z(8,.8,13,1.4,16,3)}},
 dol('kara','kara','#d9d2ae'),dol('tara','tara','#c5cdb0'),dol('deniz','deniz',DENIZ),dol('p9','p9',['match',['get','ad'],'Kumsal ve kıyı oku','#e8d083','Kıyı bataklığı ve kumsal','#8fa965','Kıyı gölü','#1f4a63',DENIZ]),dol('liman','liman',DENIZ),
 yol(['residential','unclassified','living_street','pedestrian','road'],'#fff',[12,.6,14,1.6,17,9]),yol(['tertiary','secondary'],'#fdf6e0',[9,.6,13,2.2,17,13]),yol(['primary','trunk','motorway'],'#f3cf8c',[6,.7,11,2,14,4,17,17]),
 {id:'osmr',type:'raster',source:'osmr',layout:{visibility:'none'},paint:{'raster-opacity':.4,'raster-fade-duration':200}},
 dol('yangin','yangin','#d2461e',.5),
 {id:'alan',type:'fill',source:'eski',filter:FK('alan'),paint:{'fill-color':'#cdb48c','fill-opacity':op(.75)}},
 {id:'hat',type:'line',source:'eski',filter:['all',FK('hat'),['!=',['get','tur'],'Sur']],layout:{'line-join':'round'},paint:{'line-color':['match',['get','tur'],'Antik yol','#8a5a2b','Su kemeri','#1f6f8b','#222'],'line-width':Z(13,2,17,7),'line-opacity':op(1)}},
 {id:'kk-h',type:'line',source:'eski',filter:FK('kk'),paint:{'line-color':'#fffdf6','line-width':Z(10,2.4,14,6),'line-opacity':op(.8)}},
 {id:'kk',type:'line',source:'eski',filter:FK('kk'),layout:{'line-join':'round'},paint:{'line-color':['get','renk'],'line-width':Z(10,1.6,14,3.6),'line-opacity':op(1)}},
 {id:'cizgi',type:'line',source:'eski',filter:['in',['get','k'],['literal',['cizgi_k','cizgi_t']]],paint:{'line-color':KOYU,'line-width':2.4,'line-opacity':op(1)}},
 {id:'bina0',type:'fill',source:'osm','source-layer':'buildings',minzoom:13,layout:{visibility:'none'},paint:{'fill-opacity':0}},
 {id:'bina',type:'fill-extrusion',source:'bugun',minzoom:13.5,layout:{visibility:'none'},paint:{'fill-extrusion-color':'#d8cfc2','fill-extrusion-height':Z(13.5,0,14.3,7),'fill-extrusion-opacity':.8}},
 {id:'gece',type:'background',paint:{'background-color':'#0a1630','background-opacity':0}},
 {id:'yer',type:'symbol',source:'etiket',filter:['==',['get','k'],'~'],layout:{'text-field':['get','ad'],'text-font':Y1,'text-size':['+',['get','p'],1],'text-max-width':8,'text-anchor':'bottom'},paint:{'text-color':['match',['get','s'],'antik',TUG,'su',KOYU,'#1d2f38'],'text-halo-color':'#fffdf6','text-halo-width':1.8}},
 {id:'kk-ad',type:'symbol',source:'eski',filter:FK('~'),minzoom:12,layout:{'symbol-placement':'line','symbol-spacing':260,'text-field':['get','kis'],'text-font':Y1,'text-size':13,'text-offset':[0,-.95]},paint:{'text-color':['get','renk'],'text-halo-color':'#fffdf6','text-halo-width':2}}]};
const SK=UC.kule,G={
 kule:{center:[SK[0],SK[1]],zoom:18.95,pitch:74,bearing:18,dy:.33},konak:{center:[27.1312,38.4188],zoom:15.95,pitch:63,bearing:62},agora:{center:[27.1388,38.4181],zoom:16.7,pitch:62,bearing:150},tiyatro:{center:[27.1441,38.4160],zoom:17.1,pitch:58,bearing:150,dy:.06},kadifekale:{center:[27.14475,38.41395],zoom:17.35,pitch:70,bearing:-52,dy:.17},smyrna:{center:[27.1385,38.4180],zoom:14.45,pitch:58,bearing:118,dy:.05},bayrakli:{center:[27.172,38.4615],zoom:14.6,pitch:62,bearing:18},korfez:{center:[27.150,38.434],zoom:12.7,pitch:58,bearing:62}};
let m;const hata=s=>{$('hata').hidden=!s;$('hata').textContent=s||''};
const kam=(g)=>({center:g.center,zoom:g.zoom-(dar()?.75:0),pitch:g.pitch,bearing:g.bearing,offset:[0,(g.dy||.06)*$('m').clientHeight*(dar()?.7:1)]});
try{const g=G.kule;m=new ML.Map({container:'m',style:stil,center:g.center,zoom:g.zoom,pitch:g.pitch,bearing:g.bearing,minZoom:11,maxZoom:20.5,maxPitch:80,maxBounds:[[26.88,38.28],[27.42,38.58]],attributionControl:false,canvasContextAttributes:{antialias:true}})}
catch(e){hata(DIL=='en'?'This browser cannot show the 3D map (WebGL2 is needed).':'Bu tarayıcı 3B haritayı gösteremiyor (WebGL2 gerekli).');throw e}
m.addControl(new ML.NavigationControl({visualizePitch:true}),'bottom-right');m.addControl(new ML.AttributionControl({compact:true}),'bottom-left');
let osmN=0,osmH=0,osmK=0;m.on('data',e=>{if(e.sourceId=='osm'&&e.tile&&e.tile.state=='loaded')osmN++});
m.on('error',e=>{if(e.sourceId!='osm'){console.warn(e.error);return}osmH++;if(osmN>0)return;if(osmH>=3&&osmK==0){osmK=1;osmH=0;m.getSource('osm').setTiles(['https://tiles.versatiles.org/tiles/osm/{z}/{x}/{y}'])}else if(osmH>=3&&osmK==1){osmK=2;m.setLayoutProperty('yedek','visibility','visible');hata(DIL=='en'?'OpenStreetMap cannot be loaded right now; a fallback ground is shown.':'OpenStreetMap şu an yüklenemiyor; yedek zemin gösteriliyor.')}});
/* ---- 3B katman ---- */
const O=ML.MercatorCoordinate.fromLngLat([SK[0],SK[1]],0),s1=O.meterInMercatorCoordinateUnits();
const xy=c=>{const q=ML.MercatorCoordinate.fromLngLat([c[0],c[1]],0);return[(q.x-O.x)/s1,-(q.y-O.y)/s1,c[2]||0]};
const N3=[],AGC=[];let bay,bayN,bayT=0,sahne,kamera,cizer,gunes,gok,PM=new M3.Matrix4(),kuleM,AB=1.5,zemin,golgeAc=true,agacAc=true,gd=true;const ayar={saat:1080,gun:null};
const ekle=(o,a,b,ek={})=>{o.visible=false;sahne.add(o);N3.push({o,a,b,t:0,h:0,...ek});return N3[N3.length-1]};
const uc={id:'uc',type:'custom',renderingMode:'3d',onAdd(map,gl){kamera=new M3.Camera();sahne=new M3.Scene();
  gok=new M3.HemisphereLight('#ffffff','#cbbd9f',1.8);sahne.add(gok);gunes=new M3.DirectionalLight('#fff3da',3);gunes.castShadow=true;gunes.shadow.mapSize.set(2048,2048);gunes.shadow.bias=0;sahne.add(gunes,gunes.target);
  {const q=UC.ag,b=Uint8Array.from(atob(q.z),c=>c.charCodeAt(0)),Zz=new Int16Array(b.buffer),n=q.w*q.h,P_=new Float32Array(n*3),zt=new Float32Array(n),I=new Uint32Array((q.w-1)*(q.h-1)*6);let k=0;for(let y=0;y<q.h;y++)for(let x=0;x<q.w;x++){const i=y*q.w+x;P_[i*3]=((q.x+x)/q.n-O.x)/s1;P_[i*3+1]=-((q.y+y)/q.n-O.y)/s1;P_[i*3+2]=zt[i]=Zz[i]/8;if(x<q.w-1&&y<q.h-1){I.set([i,i+q.w,i+1,i+1,i+q.w,i+q.w+1],k);k+=6}}
   for(let i=0;i<n;i++)P_[i*3+2]+=.35;const g=new M3.BufferGeometry();g.setAttribute('position',new M3.Float32BufferAttribute(P_,3));g.setAttribute('zt',new M3.Float32BufferAttribute(zt,1));g.setIndex([...I]);g.computeVertexNormals();zemin=new M3.Mesh(g,new M3.ShadowMaterial({color:'#1b2233',opacity:.42,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8,depthWrite:false}));zemin.receiveShadow=true;zemin.renderOrder=-1;sahne.add(zemin)}
  const mt=new M3.MeshLambertMaterial({vertexColors:true,side:M3.DoubleSide}),sm=new M3.MeshLambertMaterial({vertexColors:true,side:M3.DoubleSide,transparent:true,opacity:.62});
  for(const b of UC.bp){const n=VR.n[b.i];if(n.ad.startsWith('Saat Kulesi'))continue;const o=new M3.Mesh(M3.yapi(b),mt),[x,y]=xy(b.c);o.position.set(x,y,b.z);ekle(o,n.a,n.b,{i:b.i,ust:b.y+b.dz+(b.tp=='cami'?16:b.tp=='kilise'?13:2)})}
  for(const s of UC.sur)ekle(new M3.Mesh(M3.duvar(s.c.map(xy),{h:9,w:3.2,r:s.k?'#a99f91':'#bdb4a6',kesik:!s.k}),s.k?mt:sm),s.a,s.b,{ad:'Helenistik sur',yil:s.k?'':'(yeri tahmini)'});
  for(const a of UC.alan){const L=a.c.map(xy),al={a:a.a,b:a.b,ad:a.ad,yil:a.yil};let g;
   if(a.ad.startsWith('Kadifekale')||a.ad=='Tiyatro')continue;if(a.ad=='Liman Kalesi')g=M3.duvar(L,{h:12,w:3.5,r:'#b0a696'});else if(a.ad=='Agora')g=M3.sutunlar(L.slice(0,-1).concat([L[0]]),6);else if(a.ad.startsWith('Zeus'))g=M3.tapinak(L);else if(a.ad=='Stadyum'||a.ad=='Tiyatro')g=M3.duvar(L,{h:5,w:4,r:'#d8c49c',dis:0});else if(a.ad=='Mendirek')g=M3.duvar(L,{h:1.5,w:3,r:'#a99a80',dis:0});
   if(g)ekle(new M3.Mesh(g,mt),a.a,a.b,al)}
  {const k=UC.kale,q=p=>xy(p),k3={eski:k.eski.map(q),orta:k.orta.map(l=>l.map(q)),yuv:k.yuv.map(v=>{const[x,y]=xy([v[1],v[2]]);return[v[0],x,y,v[3],v[4]]}),kare:k.kare.map(v=>{const[x,y]=xy([v[1],v[2]]);return[v[0],x,y,v[3],v[4],v[5],v[6]]})};
   ekle(new M3.Mesh(M3.kaleEski(k3),mt),-300,2100,{ad:'Kadifekale (Pagos)',yil:'Helenistik–Bizans–Osmanlı'});ekle(new M3.Mesh(M3.kaleOrta(k3),mt),1230,2100,{ad:'Kadifekale iç kale',yil:'Orta Çağ'});
   ekle(new M3.Mesh(M3.sarnic(k.sarnic.map(q)),mt),VR.n.find(n=>n.ad=='Bizans Sarnıcı').a,2100,{i:VR.n.findIndex(n=>n.ad=='Bizans Sarnıcı')});ekle(new M3.Mesh(M3.mescit(k.mescit.map(q)),mt),1426,2100,{ad:'Kadifekale Mescidi',yil:'Osmanlı dönemi'})}
  {const q=UC.tiy,o=new M3.Mesh(M3.tiyatro(q[3],q[4]),mt),[x,y]=xy(q);o.position.set(x,y,0);o.rotation.z=q[2];ekle(o,-150,450,{ad:'Antik Smyrna Tiyatrosu',yil:'Helenistik-Roma'})}
  {const g=M3.agac(),mg=new M3.MeshLambertMaterial({vertexColors:true});for(const k in UC.agac){const q=UC.agac[k];if(dar())q.p=q.p.filter((_,i)=>(i/3|0)%2==0);const n=q.p.length/3,o=new M3.InstancedMesh(g,mg,n),v=[];for(let i=0;i<n;i++){const[x,y]=xy([27.1+q.p[i*3]/1e6,38.38+q.p[i*3+1]/1e6]),h=(i*9301+49297)%233280/233280;v.push([x,y,q.p[i*3+2]/10,h]);o.setColorAt(i,new M3.Color().setHSL(.2+h*.05,.25,.62+((h*7)%1)*.3))}v.sort((a,b)=>a[3]-b[3]);o.visible=false;sahne.add(o);AGC.push({o,v,a:q.a,b:q.b})}}
  {const c=xy(UC.bayrak),h=42,o=new M3.Group(),d=new M3.Mesh(M3.direk(h),mt);bay=M3.bayrak(10.5);bay.position.set(.25,0,h-5.4);bay.rotation.z=.25;o.add(d,bay);o.position.set(c[0],c[1],c[2]);bayN=ekle(o,1922.69,2100,{ad:'Kadifekale bayrağı',yil:''})}
  const kl=M3.saatKulesi();kl.position.set(0,0,SK[2]-.3);kl.rotation.z=.18;kuleM=ekle(kl,1901,2100,{i:VR.n.findIndex(n=>n.ad=='Saat Kulesi'),kule:1,ust:25});
  cizer=new M3.WebGLRenderer({canvas:map.getCanvas(),context:gl,antialias:true});cizer.autoClear=false;cizer.shadowMap.enabled=true;cizer.shadowMap.type=M3.PCFShadowMap;cizer.shadowMap.autoUpdate=false;{const r0=cizer.shadowMap.render;cizer.shadowMap.render=function(...a){if(!cizer.shadowMap.needsUpdate)return r0.apply(this,a);const d=gl.getParameter(gl.DEPTH_RANGE);gl.depthRange(0,1);r0.apply(this,a);gl.depthRange(d[0],d[1])}}for(const n of N3){n.z=n.o.position.z;n.o.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=o!=bay})}for(const a of AGC)a.o.castShadow=true;abarti(AB);isik();durum()},
 render(gl,args){const mm=args.defaultProjectionData?.mainMatrix||args;PM.fromArray(mm).multiply(new M3.Matrix4().makeTranslation(O.x,O.y,0).scale(new M3.Vector3(s1,-s1,s1)));kamera.projectionMatrix=PM;kamera.projectionMatrixInverse.copy(PM).invert();
  const t=performance.now();let dev=0;const zk=Math.max(1,Math.min(5,2**(15.8-m.getZoom())));
  for(const n of N3){if(!n.o.visible)continue;const k=az?1:Math.min(1,Math.max(0,(t-n.t)/900)),e=n.h?1-Math.pow(1-k,3):1-Math.pow(k,2),f=n.kule?zk:1;n.o.scale.set(f,f,Math.max(.001,e)*f);if(k<1)dev=1;else if(!n.h){n.o.visible=false;gd=true}}
  const cv=m.getCanvas();cizer.setPixelRatio(1);cizer.setViewport(0,0,cv.width,cv.height);
  const g=golgeAc&&gunes.intensity>.05;zemin.visible=g;if(g){const mk=xy([m.getCenter().lng,m.getCenter().lat]),R=Math.max(45,Math.min(1900,1.25*78271*.7835/2**m.getZoom()*Math.max(innerWidth,700)/1.6)),im=[Math.round(mk[0]/R*6),Math.round(mk[1]/R*6),Math.round(Math.log2(R)*4)].join();if(im!=gk||gd||dev){gk=im;gd=false;const z=m.queryTerrainElevation?.(m.getCenter())||0,c=gunes.shadow.camera,u=gunes.y0;gunes.target.position.set(mk[0],mk[1],z);gunes.position.set(mk[0]+u[0]*3000,mk[1]+u[1]*3000,z+u[2]*3000);gunes.target.updateMatrixWorld();c.left=c.bottom=-R;c.right=c.top=R;c.near=3000-1.6*R-350;c.far=3000+1.6*R+350;gunes.shadow.normalBias=R/2048*2.5+.03;gunes.shadow.bias=-(R/2048*2+.05)/(3.2*R+700);c.updateProjectionMatrix();gunes.shadow.radius=R<150?3:1.5;for(const a of AGC)a.o.castShadow=R<620;cizer.shadowMap.needsUpdate=true}}
  for(const a of AGC)a.o.count=Math.ceil(a.v.length*(m.getZoom()<13.6?.3:m.getZoom()<15?.6:1));
  if(bay&&bayN.o.visible&&!az&&m.getZoom()>14.3&&!document.hidden){bay.dalga(t/1000);if(!bayT)bayT=setTimeout(()=>{bayT=0;m.triggerRepaint()},33)}
  cizer.resetState();cizer.render(sahne,kamera);cizer.resetState();if(dev)m.triggerRepaint();}};
let gk='';
/* ---- gunes (NOAA), dusey abarti ---- */
const rad=Math.PI/180,sn=x=>Math.sin(x*rad),cs=x=>Math.cos(x*rad);
function gunesYeri(Y,A,G_,dk,la=38.419,lo=27.129,sd=3){const T_=(Date.UTC(Y,A-1,G_)/864e5+2440587.5+(dk-sd*60)/1440-2451545)/36525,L=(280.46646+T_*36000.76983)%360,M=357.52911+T_*35999.05029,e=.016708634-T_*42037e-9,C=sn(M)*(1.914602-T_*.004817)+sn(2*M)*.019993+sn(3*M)*.000289,l=L+C-.00569,ep=23.439291-.0130042*T_,D=Math.asin(sn(ep)*sn(l))/rad,y=Math.tan(ep/2*rad)**2,ET=4/rad*(y*sn(2*L)-2*e*sn(M)+4*e*y*sn(M)*cs(2*L)-.5*y*y*sn(4*L)-1.25*e*e*sn(2*M)),H=(dk+ET+4*lo-60*sd)/4-180,al=Math.asin(sn(la)*sn(D)+cs(la)*cs(D)*cs(H))/rad,az=(Math.atan2(sn(H),cs(H)*sn(la)-Math.tan(D*rad)*cs(la))/rad+180+360)%360,og=720-4*lo-ET+sd*60,h0=Math.acos(cs(90.833)/(cs(la)*cs(D))-Math.tan(la*rad)*Math.tan(D*rad))/rad*4;return{al,az,dog:og-h0,bat:og+h0}}
const kr=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),hx=c=>'#'+c.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''),ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},sd_=k=>String(Math.floor(k/60)).padStart(2,'0')+':'+String(Math.floor(k%60)).padStart(2,'0');
function isik(){const[Y,A,G_]=$('tarih').value.split('-').map(Number);if(!Y)return;const q=gunesYeri(Y,A,G_,ayar.saat),gun=ss(-7,9,q.al),al=ss(-2,14,q.al),kiz=ss(-7,-1,q.al)*(1-ss(4,18,q.al));
 $('saatY').textContent=sd_(ayar.saat);$('gunY').textContent=(DIL=='en'?'Sunrise ':'Doğuş ')+sd_(q.dog)+(DIL=='en'?', sunset ':', batış ')+sd_(q.bat);
 const y=[sn(q.az)*cs(q.al),cs(q.az)*cs(q.al),Math.max(.03,sn(q.al))];if(gunes){gunes.y0=y;gunes.intensity=3.1*al;gunes.color.set(hx(kr([255,150,80],[255,243,218],ss(0,22,q.al))));gok.intensity=.55+1.35*gun;gok.color.set(hx(kr([120,145,205],[255,255,255],gun)));zemin.material.opacity=.2+.26*al;gd=true}
 if(!m.style||!hazir)return;m.setPaintProperty('golge','hillshade-illumination-direction',Math.round(q.az)%360);m.setPaintProperty('golge','hillshade-exaggeration',.15+.35*al);m.setPaintProperty('gece','background-opacity',.62*(1-gun));
 m.setLight({anchor:'map',position:[1.3,q.az,Math.min(88,90-q.al)],color:hx(kr([255,190,140],[255,246,230],ss(0,20,q.al))),intensity:.12+.36*al});
 m.setSky({'sky-color':hx(kr(kr([10,20,44],[112,132,176],kiz),[143,192,220],gun)),'horizon-color':hx(kr(kr([24,36,66],[243,166,112],kiz),[234,242,241],ss(1,16,q.al))),'fog-color':hx(kr(kr([18,28,52],[204,164,146],kiz),[223,233,234],ss(1,16,q.al))),'fog-ground-blend':.72,'horizon-fog-blend':.7,'sky-horizon-blend':.8,'atmosphere-blend':0});m.triggerRepaint()}
function abarti(e){AB=e;for(const n of N3){if(n.z){n.o.position.z=n.z*e}else M3.abart(n.o,e)}if(zemin)M3.abart(zemin,e);{const M=new M3.Matrix4();for(const a of AGC){a.v.forEach(([x,y,z,h],i)=>{const k=.92+(h*17%1)*.7;M.makeRotationZ(h*50).scale(new M3.Vector3(k,k,k*(.85+(h*13%1)*.35))).setPosition(x,y,z*e-.4);a.o.setMatrixAt(i,M)});a.o.instanceMatrix.needsUpdate=true;a.o.computeBoundingSphere()}}gd=true;if(hazir)m.setTerrain({source:'arazi',exaggeration:e});m.triggerRepaint()}
function durum(){const y=yil(P),t=performance.now();for(const a of AGC)a.o.visible=agacAc&&gor(a,y);for(const n of N3){const h=gor(n,y+.001)?1:0;if(h!=n.h){n.h=h;n.t=t+(h?Math.random()*250:0);if(h)n.o.visible=true}}gd=true;m.triggerRepaint()}
/* ---- bugunku binalar ---- */
const icte=(p,h)=>{let c=false;for(let i=0,j=h.length-1;i<h.length;j=i++){const a=h[i],b=h[j];if((a[1]>p[1])!=(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const MD=.7835*111320,TN=[...UC.bp.map(b=>({c:b.c,h:b.p[0].map(q=>[b.c[0]+q[0]/MD,b.c[1]+q[1]/111320])})),{c:[SK[0],SK[1]],h:[0,1,2,3,4,5,6,7].map(i=>[SK[0]+Math.cos(i*Math.PI/4)*8.5/MD,SK[1]+Math.sin(i*Math.PI/4)*8.5/111320])}];
let bk='';function binalar(){if(!hazir||!$('kent').checked||yil(P)<1950||m.getZoom()<13)return;const F=m.querySourceFeatures('osm',{sourceLayer:'buildings'}),k=F.length+'|'+F.reduce((s,f)=>s+(f.geometry.coordinates.length||0)*7+Math.round((f.geometry.coordinates[0]?.[0]?.[0]?.[0]||f.geometry.coordinates[0]?.[0]?.[0]||0)*1e4),0);if(k==bk||!F.length)return;bk=k;
 const C=[];for(const f of F)for(const p of f.geometry.type=='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates){const h=p[0];let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const q of h){if(q[0]<a)a=q[0];if(q[0]>b)b=q[0];if(q[1]<c)c=q[1];if(q[1]>d)d=q[1]}const o=[(a+b)/2,(c+d)/2];
  if(TN.some(t=>t.c[0]>a-3e-4&&t.c[0]<b+3e-4&&t.c[1]>c-3e-4&&t.c[1]<d+3e-4&&(icte(t.c,h)||icte(o,t.h))))continue;C.push(p)}
 m.getSource('bugun').setData({type:'Feature',properties:{},geometry:{type:'MultiPolygon',coordinates:C}})}
m.on('idle',binalar);
/* ---- tabelalar ---- */
const tb=new Map();
function tabela(){const y=yil(P),b=m.getBounds(),p=P,L=[];
 if(gor({a:1901,b:2100},y))L.push({i:kuleM?.i,c:SK,h:25*Math.max(1,Math.min(5,2**(15.8-m.getZoom()))),ad:'Saat Kulesi',r:TR_.anit});
 const yn=VR.n.map((n,i)=>({n,i})).filter(({n})=>n.t=='yapi'&&!/^Saat Kulesi|Agora|Bouleuterion/.test(n.ad)&&gor(n,y)&&p-poz(n.a)<14&&b.contains(n.c)).sort((a,b)=>b.n.a-a.n.a);
 const say=dar()?1:3;for(const{n,i}of yn){if(L.length>say)break;if(L.some(q=>q.ad==n.ad))continue;const u=UC.bp.find(q=>q.i==i);L.push({i,c:[...n.c,UC.nz[i]],h:u?u.y+u.dz+(u.tp=='cami'?14:3):2,ad:n.ad,r:TR_[n.tp]||TUG})}
 for(const[ad_,c,h]of[['Agora',[27.139058,38.418641],7],['Liman Kalesi',[27.132731,38.422034],13],['Kadifekale (Pagos)',[27.1455,38.4139],14],['Tiyatro',[UC.tiy[0],UC.tiy[1]],36],['Zeus Akraios Tapınağı (?)',[27.127492,38.413474],20],['Stadyum',[27.140437,38.412196],6]]){const a=UC.alan.find(q=>q.ad==ad_);if(a&&gor(a,y)&&b.contains(c)&&(y<1300||ad_=='Agora'||ad_=='Tiyatro'||ad_[0]=='K'||ad_[0]=='L'))L.push({i:ad_,c:[...c,ad_=='Tiyatro'?UC.tiy[3]:a.c.reduce((s,q)=>s+q[2],0)/a.c.length],h:ad_=='Tiyatro'&&y>450?3:h,ad:ad_,r:TUG,yil:a.yil})}
 const ids=new Set(L.map(q=>q.i));for(const[i,t]of tb)if(!ids.has(i)){tb.delete(i);t.e.classList.add('git');setTimeout(()=>t.m.remove(),200)}
 let s=0;for(const q of L){let t=tb.get(q.i);if(!t){const e=document.createElement('div'),d=document.createElement('button');e.className='tab';d.innerHTML='<span></span><i></i>';d.style.setProperty('--r',q.r);d.style.animationDelay=(s++*130)+'ms';d.onclick=v=>{v.stopPropagation();const n=VR.n[q.i];kart(q.ad,n?[T(n.yil),n.tp?TIP[n.tp][DIL=='en'?1:0]:'',n.g=='düşük'?T('(tarih güveni düşük)'):'']:[T(q.yil)]);if(q.ad=='Saat Kulesi')git('kule')};e.append(d);tb.set(q.i,t={e,b:d,m:new ML.Marker({element:e,anchor:'bottom',opacityWhenCovered:'1'}).setLngLat([q.c[0],q.c[1]]).addTo(m)})}t.q=q;d_(t,T(q.ad))}yerles()}
const d_=(t,s)=>{if(t.b.firstChild.textContent!=s)t.b.firstChild.textContent=s};
function yerles(){$('m').classList.toggle('uzak',m.getZoom()<12.6);const R=$('m'),KT=[],ek=(c,h)=>{const v=new M3.Vector3(...xy(c));v.z=v.z*AB+h;v.applyMatrix4(PM);return(1-v.y)/2*R.clientHeight};
 [...tb.values()].map(t=>({t,p:m.project([t.q.c[0],t.q.c[1]])})).sort((a,b)=>b.p.y-a.p.y).forEach(({t,p})=>{const w=t.b.offsetWidth/2+4,h=t.b.offsetHeight+4,ta=Math.max(4,Math.min(700,p.y-ek(t.q.c,t.q.h)+4));let d=ta+16;for(let k=0;k<9;k++,d+=h){const u=p.y-d-h;if(!KT.some(q=>Math.abs(q.x-p.x)<q.w+w&&u<q.b&&u+h>q.u))break}KT.push({x:p.x,w,u:p.y-d-h,b:p.y-d});t.b.style.setProperty('--d',d+'px');t.b.style.setProperty('--u',(d-ta)+'px');t.e.style.zIndex=40-KT.length;t.e.style.visibility=p.y>0&&p.y-d-h<(dar()?0:52)?'hidden':''})}
/* ---- bilgi karti ---- */
function kart(b,s){const k=$('kart');k.hidden=!b;if(!b)return;$('kartA').textContent=T(b);$('kartB').textContent=s.filter(Boolean).join('  |  ')}
$('kartK').onclick=()=>kart();
const sec=e=>{const r=$('m').getBoundingClientRect(),x=e.point.x/r.width*2-1,y=1-e.point.y/r.height*2,I=PM.clone().invert(),a=new M3.Vector3(x,y,-1).applyMatrix4(I),b=new M3.Vector3(x,y,1).applyMatrix4(I),R=new M3.Raycaster(a,b.clone().sub(a).normalize());return R.intersectObjects(N3.filter(n=>n.h).map(n=>n.o),true).map(h=>N3.find(n=>{let o=h.object;while(o){if(o==n.o)return 1;o=o.parent}}))[0]};
m.on('click',e=>{const n=sec(e);if(!n)return kart();if(n==bayN)return kart(DIL=='en'?'Flag at Kadifekale':'Kadifekale bayrağı',[DIL=='en'?'after 9 September 1922':'9 Eylül 1922’den sonra']);const v=VR.n[n.i];if(v)kart(v.ad,[T(v.yil),v.tp?TIP[v.tp][DIL=='en'?1:0]:'',v.g=='düşük'?T('(tarih güveni düşük)'):'']);else kart(n.ad,[DIL=='en'&&n.yil=='(yeri tahmini)'?'(position estimated)':T(n.yil)])});
let fi=0;if(!matchMedia('(pointer:coarse)').matches)m.on('mousemove',e=>{if(fi||m.isMoving())return;fi=1;setTimeout(()=>{fi=0;m.getCanvas().style.cursor=sec(e)?'pointer':''},60)});
/* ---- cizim ---- */
let P=poz(1901)+.6,hazir=false,onc=new Map(),im='',don=0,oy=0,hedef='kule';const kapali=new Set();
const TM={dogal:{su:'#20505f',dere:'#3b7180',kara:'#7f776a',tara:'#6b7050',zemin:'#6a6343',kent:'#8d857a',orman:'#4c5530',cim:'#6b7345',yol:['#a79d8d','#b3a892','#bba987'],hal:0,kum:'#a89873',bataklik:'#5f6d42',gol:'#1a3c4b',bina:'#c9b9a2',osm:0},
 harita:{su:DENIZ,dere:'#4d8fab',kara:'#d9d2ae',tara:'#c5cdb0',zemin:'#e7e3d1',kent:'#d3c9bb',orman:'#a9c08c',cim:'#cdd6ae',yol:['#fff','#fdf6e0','#f3cf8c'],hal:.8,kum:'#e8d083',bataklik:'#8fa965',gol:'#1f4a63',bina:'#d8cfc2',osm:35}};let tm='dogal';
function tema(k,ilk){tm=k;const q=TM[k],R=(l,p,v)=>m.setPaintProperty(l,p,v);document.querySelectorAll('#gorn button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m==k));for(const l of['deniz0','gol','deniz','liman','yedek'])R(l,'fill-color',q.su);R('dere','line-color',q.dere);R('kara','fill-color',q.kara);R('tara','fill-color',q.tara);R('zemin','background-color',q.zemin);R('kent','fill-color',q.kent);R('orman','fill-color',['match',['get','kind'],['forest'],q.orman,q.cim]);
 ['yol-residential','yol-tertiary','yol-primary'].forEach((l,i)=>R(l,'line-color',q.yol[i]));R('kk-h','line-opacity',op(q.hal));R('kk','line-opacity',op(k=='dogal'?.6:1));R('alan','fill-color',k=='dogal'?'#a3967c':'#cdb48c');R('hat','line-color',['match',['get','tur'],'Antik yol',k=='dogal'?'#9d907a':'#8a5a2b','Su kemeri',k=='dogal'?'#6f8c92':'#1f6f8b','#222']);R('p9','fill-color',['match',['get','ad'],'Kumsal ve kıyı oku',q.kum,'Kıyı bataklığı ve kumsal',q.bataklik,'Kıyı gölü',q.gol,q.su]);R('bina','fill-extrusion-color',q.bina);for(const l of['dogau','dogay'])m.setLayoutProperty(l,'visibility',k=='dogal'?'visible':'none');
 $('osmo').value=q.osm;osmAyar();im='';if(!ilk)ciz()}
function ciz(){const y=yil(P),d=DN.reduce((a,b)=>y>=b.y-.5?b:a),go=2026-y,gs=(go>200?Math.round(go/10)*10:Math.round(go)).toLocaleString(DIL),b=VR.b.find(b=>y>=b.a&&y<b.b);
 $('yy').textContent=ad(yuv(y));$('yd').textContent=(b?T(b.ad)+', ':'')+(go<1?T('bugün'):DIL=='en'?gs+' years ago':gs+' yıl önce');$('yb').textContent=T(d.b);$('ym').textContent=T(d.m);
 $('z').value=P;$('z').setAttribute('aria-valuetext',ad(yuv(y))+', '+T(d.b));$('ger').disabled=P<=poz(DN[0].y)+.05;$('ile').disabled=d==DN[DN.length-1];
 const o=VR.o.filter(o=>o.a>=-4000&&Math.abs(poz(o.a)-P)<4);for(const k of kapali)if(!o.some(q=>q.ad==k))kapali.delete(k);const q=o.filter(o=>!kapali.has(o.ad)).sort((a,b)=>Math.abs(poz(a.a)-P)-Math.abs(poz(b.a)-P))[0];
 $('olay').hidden=!q;if(q){$('olay').style.borderLeftColor=OR[q.t];$('olayA').textContent=T(q.ad);$('olayY').textContent=/\d/.test(q.ad)?'':ad(Math.floor(q.a));$('olayM').textContent=T(q.m);$('olayK').onclick=()=>{kapali.add(q.ad);ciz()}}
 if(!hazir)return;for(const f of VR.f.features){const v=gor(f.properties,y);if(onc.get(f.id)!==v){onc.set(f.id,v);m.setFeatureState({source:'eski',id:f.id},{v})}}
 const z=yuv(y)+DIL;if(z!=im){im=z;const g=['all',['<=',['get','a'],y],['>=',['+',['get','b'],.99],y]];m.setFilter('kk-ad',['all',['in',['get','k'],['literal',['kka','kkb']]],g]);m.setFilter('yer',['all',['>=',['zoom'],['get','z0']],['<',['zoom'],['get','z1']],['!=',['get','s'],'alan'],g]);
  const u=[...new Set(VR.e.map(e=>e.ad))];m.setLayoutProperty('yer','text-field',['match',['get','ad'],...u.flatMap(s=>[s,T(s)]),['get','ad']]);
  const kn=$('kent').checked,bg=y>=1950;m.setFilter('alan',['all',FK('alan'),['!',['in',['get','ad'],['literal',[...(tm=='dogal'?['Kadifekale (Pagos)','Kadifekale iç kale']:[]),...(y<=450?['Tiyatro']:[])]]]]]);for(const l of['bina0','bina'])m.setLayoutProperty(l,'visibility',kn&&bg?'visible':'none');m.getStyle().layers.forEach(l=>{if(/^yol-/.test(l.id))m.setPaintProperty(l.id,'line-opacity',!kn?0:bg?1:tm=='dogal'?(y>1850?.4:0):y>1850?.5:.28)});m.setPaintProperty('kent','fill-opacity',!kn?0:bg?.85:tm=='dogal'?0:.25);m.setPaintProperty('gol','fill-opacity',tm=='dogal'&&y<1936?0:1);m.setPaintProperty('orman','fill-opacity',tm=='dogal'?(bg?.7:0):.85);m.setPaintProperty('yangin','fill-opacity',op(.5))}
 durum();tabela()}
function git(g,s){hedef=g;kart();document.querySelectorAll('#gor button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.g==g));m.easeTo({...kam(G[g]),duration:az||s===0?0:1700})}
/* ---- zaman cubugu ---- */
function bant(){const W=$('bant').clientWidth;$('bant').replaceChildren(...VR.b.filter(b=>b.b>-4000).map(b=>{const e=document.createElement('button'),l=Math.max(0,poz(Math.max(-4000,b.a))),s=poz(Math.min(2026,b.b));e.style.cssText=`left:${l/10}%;width:${(s-l)/10}%;background:${b.r}`;e.title=T(b.ad);e.setAttribute('aria-label',e.title);const k=T(b.ad).replace(/ \(.*/,'');e.textContent=(s-l)/1000*W>k.length*7.6+10?k:'';e.onclick=()=>{dur();P=l+.3;ciz()};return e}));
 $('ol').replaceChildren(...VR.o.filter(o=>o.a>=-4000).map(o=>{const e=document.createElement('button');e.style.cssText=`left:${poz(o.a)/10}%;--r:${OR[o.t]}`;e.title=T(o.ad);e.setAttribute('aria-label',T(o.ad)+', '+ad(Math.floor(o.a)));e.onclick=()=>{dur();kapali.clear();P=Math.min(1000,poz(o.a)+.05);if(o.ad=='Saat Kulesi')git('kule');else if(o.g!='izmir'&&G[o.g]&&(hedef=='kule'||(o.g=='bayrakli')!=(hedef=='bayrakli')))git(o.g);ciz()};return e}))}
const dur=()=>{cancelAnimationFrame(oy);oy=0;$('oyna').textContent=T('Oynat')};
$('z').oninput=()=>{dur();P=+$('z').value;ciz()};
const atla=k=>{dur();const y=yil(P),i=DN.reduce((a,b,i)=>y>=b.y-.5?i:a,0),q=DN[Math.max(0,Math.min(DN.length-1,k<0&&P>poz(DN[i].y)+1?i:i+k))];P=Math.min(1000,poz(q.y)+.05);if((q.g=='bayrakli'||q.g=='korfez')!=(hedef=='bayrakli'||hedef=='korfez'))git(q.g=='izmir'?'korfez':q.g);ciz()};
$('ger').onclick=()=>atla(-1);$('ile').onclick=()=>atla(1);
$('oyna').onclick=()=>{if(oy)return dur();if(P>=999.9)P=0;$('oyna').textContent=T('Durdur');let t0=performance.now();const f=t=>{P=Math.min(1000,P+Math.min(100,t-t0)*.02);t0=t;ciz();if(P<1000)oy=requestAnimationFrame(f);else dur()};oy=requestAnimationFrame(f)};
/* ---- dugmeler ---- */
document.querySelectorAll('#gor button').forEach(b=>b.onclick=()=>{if(b.dataset.g=='kule'&&yil(P)<1901){dur();P=poz(1901)+.6;ciz()}if(b.dataset.g=='tiyatro'&&(yil(P)<-150||yil(P)>450)){dur();P=poz(200);ciz()}git(b.dataset.g)});
$('kent').onchange=()=>{im='';ciz()};
const donDur=()=>{don=0;$('don').setAttribute('aria-pressed',false)};
$('don').onclick=()=>{if(don)return donDur();don=1;$('don').setAttribute('aria-pressed',true);m.stop();let t0=performance.now();const f=t=>{if(!don)return;m.setBearing(m.getBearing()+(t-t0)*.009);t0=t;requestAnimationFrame(f)};requestAnimationFrame(f)};
for(const o of['mousedown','touchstart','wheel'])m.on(o,()=>don&&donDur());
m.on('render',yerles);m.on('moveend',()=>{if(!don)tabela()});
function dilKur(){DIL=dil();im='';if(!oy)$('oyna').textContent=T('Oynat');$('don').textContent=T('Döndür');bant();for(const t of tb.values())d_(t,T(t.q.ad));kart();abY();isik();ciz()}
new MutationObserver(()=>{if(dil()!=DIL)dilKur()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
/* ---- ayarlar ---- */
const osmAyar=()=>{const v=+$('osmo').value;$('osmoY').textContent='%'+v;if(!hazir)return;m.setLayoutProperty('osmr','visibility',v?'visible':'none');m.setPaintProperty('osmr','raster-opacity',v/100)};$('osmo').oninput=osmAyar;
const abY=()=>$('abY').textContent=(+$('ab').value).toLocaleString(DIL)+'×';$('ab').oninput=()=>{abY();abarti(+$('ab').value)};
{$('tarih').value=new Date().getUTCFullYear()+'-06-21';$('simdi').onclick=()=>{const s=new Date(Date.now()+108e5);$('tarih').value=s.toISOString().slice(0,10);ayar.saat=s.getUTCHours()*60+s.getUTCMinutes();$('saat').value=ayar.saat;isik()}}
$('saat').oninput=()=>{ayar.saat=+$('saat').value;isik()};$('tarih').onchange=isik;$('agaclar').onchange=e=>{agacAc=e.target.checked;durum()};document.querySelectorAll('#gorn button').forEach(b=>b.onclick=()=>tema(b.dataset.m));$('golgeler').onchange=e=>{golgeAc=e.target.checked;gd=true;m.triggerRepaint()};
let go_=0;$('gunO').onclick=()=>{if(go_){cancelAnimationFrame(go_);go_=0;$('gunO').setAttribute('aria-pressed',false);return}$('gunO').setAttribute('aria-pressed',true);let t0=performance.now();const f=t=>{ayar.saat=(ayar.saat+Math.min(100,t-t0)*.045)%1440;t0=t;$('saat').value=ayar.saat;isik();go_=requestAnimationFrame(f)};go_=requestAnimationFrame(f)};
new ResizeObserver(bant).observe($('bant'));addEventListener('keydown',e=>{if(e.key=='Escape')kart()});
if(dar())$('bilgi').open=false;else $('ayar').open=innerWidth>=1200;
const ayY=()=>$('ayar').style.top=dar()?'':$('gor').offsetTop+$('gor').offsetHeight+10+'px';new ResizeObserver(ayY).observe($('gor'));
m.once('style.load',()=>{hazir=true;m.addLayer(uc,'yer');tema('dogal',1);git('kule',0);dilKur()});
window.__uc={m,git:(y,g)=>{dur();P=Math.min(1000,poz(y)+.05);if(g)git(g,0);ciz()},N3,sec,saat:(k,t)=>{if(t)$('tarih').value=t;ayar.saat=k;$('saat').value=k;isik()}};
