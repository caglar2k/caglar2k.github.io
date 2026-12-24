import * as ML from './maplibre-gl.mjs';
const $=i=>document.getElementById(i),VR=await(await fetch('veri.json'+new URL(import.meta.url).search)).json();
/* ---- dil ---- */
let DIL='tr';try{DIL=localStorage.getItem('site-lang')=='en'?'en':'tr'}catch(e){}
const EK={'Kişiler':'People','Bu yıllarda yaşayanlar':'Living in these years','Zaman çubuğunu kaydır':'Scroll the time bar','Paleolitik ve sonrası':'','Haritadaki çizgiler':'Lines on the map','Deniz (o yılda)':'Sea (in that year)','Zamanla dolan eski deniz; ara tarihler bilinmiyor':'Former sea that filled in; dates in between unknown','Kesik çizgi: yeri tahmini':'Dashed: position estimated','En geniş deniz, MÖ 4000 dolayı (sondaj)':'Sea at its widest, about 4000 BC (cores)','Sur (kesikliyse yeri tahmini)':'City wall (estimated where broken)','Dolmuş eski deniz':'Filled-in former sea','Dalgakıran':'Breakwater','Renkler':'Colours','Bugünkü yollar ve yapılar':'Today’s roads and buildings','Antik Çağ':'Antiquity','1600–bugün':'1600–today','20.000 yıl':'20,000 years','Tam ekran':'Full screen','Sayfaya dön':'Back to the page','Yeni yapılar':'New buildings','İç liman':'Inner harbour','Kadifekale iç kale':'Inner castle of Kadifekale','Kadifekale (Pagos)':'Kadifekale (Pagos)','Zeus Akraios Tapınağı (?)':'Temple of Zeus Akraios (?)','Gösterilen yıldan hemen önce yapılanlar':'Built just before the year shown','(tarih güveni düşük)':'(uncertain date)','Volkanik kül bulundu':'Volcanic ash found','Sondaj':'Core','OpenStreetMap şu an yüklenemiyor. Eski kıyılar yedek zeminle gösteriliyor.':'OpenStreetMap cannot be loaded right now. Ancient coasts are shown on a fallback base.','Bu tarayıcı haritayı gösteremiyor (WebGL2 gerekli).':'This browser cannot show the map (WebGL2 required).','Sur':'City wall','Antik yol':'Ancient road','Su kemeri':'Aqueduct','Demiryolu':'Railway','Neolitik köyler, MÖ 6500–5700':'Neolithic villages, 6500–5700 BC','Tunç Çağı yerleşimi, yaklaşık 5000 yıllık':'Bronze Age settlement, about 5,000 years old','MÖ 3. binyıldan MÖ 4. yüzyıl sonuna':'From the 3rd millennium to the end of the 4th century BC','Tarihöncesi yerleşim':'Prehistoric settlement','Yeşilova Höyüğü':'Yeşilova mound','Yassıtepe Höyüğü':'Yassıtepe mound','İpeklikuyu Höyüğü':'İpeklikuyu mound','Helenistik-Roma':'Hellenistic–Roman','Orta Çağ (1344)':'Middle Ages (1344)','Antik':'Ancient','Helenistik–Bizans–Osmanlı':'Hellenistic–Byzantine–Ottoman','Orta Çağ':'Middle Ages','Bugünkü yol ve yapı (OpenStreetMap)':'Today’s road or building (OpenStreetMap)','Yapı sayısı':'Buildings','Zemin canlıdır: yollar, yapılar ve bugünkü yer adları OpenStreetMap’ten vektör olarak iner. Eski dönemlerde yer bulmayı kolaylaştırmak için soluk gösterilir.':'The base is live: roads, buildings and today’s place names load as vectors from OpenStreetMap. In ancient periods they are faded and only help you find your way.','Bugünkü denizi OpenStreetMap çizer. Bu bölgenin o tarihteki kıyısı çizilmedi.':'','Haritayı iki parmakla hareket ettirin':'Use two fingers to move the map'};
const T=s=>DIL=='en'&&(EK[s]||VR.en[s])||s;
/* ---- zaman ---- */
const K=[[-18000,0],[-9700,110],[-6500,200],[-4500,300],[-3000,390],[-1700,470],[-1050,540],[-300,630],[400,690],[1400,750],[1700,810],[1850,870],[1922,930],[2026,1000]];
const lin=(A,x,a,b)=>{if(x<=A[0][a])return A[0][b];for(let i=1;i<A.length;i++)if(x<=A[i][a]){const p=A[i-1],q=A[i];return p[b]+(q[b]-p[b])*(x-p[a])/(q[a]-p[a])}return A[A.length-1][b]};
const yil=p=>lin(K,p,1,0),poz=y=>lin(K,y,0,1);
const SEV=[[-18000,-130],[-17000,-121],[-15000,-114],[-13000,-107],[-12300,-103],[-12000,-87],[-11000,-83],[-9500,-77],[-9300,-56],[-9000,-49],[-8000,-38],[-7000,-28],[-6200,-19],[-5900,-12],[-5600,-8],[-5000,-5],[-4500,-1],[-4000,0],[-3000,-.1],[-2500,-.6],[-2000,-1.3],[-1200,-2],[-800,-1.7],[-300,-.7],[0,-.4],[1000,-.2],[2026,0]];
const bin=v=>v>=10000?v.toLocaleString(DIL):''+v;
const ad=y=>DIL=='en'?(y<=0?bin(Math.max(1,-y))+' BC':y<1000?'AD '+y:''+y):(y<=0?'MÖ '+bin(Math.max(1,-y)):y<1000?'MS '+y:''+y);
const yuv=y=>{y=Math.round(y);return y<-3000?Math.round(y/100)*100:y<1400?Math.round(y/10)*10:y};
let P=0,win=[0,1000],hedef='izmir',son=-1,oy=0;
/* ---- harita ---- */
const DENIZ='#5f9fb8',KARA='#e7e3d1',KOYU='#174f6b',TUG='#a2391f';
const Y1=['Kalin Bold','Segoe UI','Roboto','Helvetica Neue','Arial'],Y0=['Duz Regular','Segoe UI','Roboto','Helvetica Neue','Arial'],YI=['Egik Italic','Segoe UI','Roboto','Helvetica Neue','Arial'];
const V=['boolean',['feature-state','v'],false],op=o=>['case',V,o,0],FK=k=>['==',['get','k'],k],Z=(...a)=>['interpolate',['linear'],['zoom'],...a];
const yolK=(k,r,a)=>({id:'yol-'+k[0],type:'line',source:'osm','source-layer':'streets',filter:['all',['in',['get','kind'],['literal',k]],['!=',['get','rail'],true]],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':r,'line-width':Z(...a)}});
const nk={type:'FeatureCollection',features:VR.n.map((n,i)=>({type:'Feature',id:i+1,properties:{...n,c:undefined,i},geometry:{type:'Point',coordinates:n.c}}))};
const et={type:'FeatureCollection',features:VR.e.map(e=>({type:'Feature',properties:{...e,c:undefined},geometry:{type:'Point',coordinates:e.c}}))};
const cizgi=(id,k,w,d,r=KOYU)=>({id,type:'line',source:'eski',filter:FK(k),layout:{'line-join':'round'},paint:{'line-color':r,'line-width':w,'line-opacity':op(1),...(d?{'line-dasharray':d}:{})}});
const stil={version:8,sources:{
 osm:{type:'vector',tiles:['https://vector.openstreetmap.org/shortbread_v1/{z}/{x}/{y}.mvt'],maxzoom:14,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'},
 yedek:{type:'geojson',data:VR.yedek},eski:{type:'geojson',data:VR.f,tolerance:.3},nokta:{type:'geojson',data:nk},etiket:{type:'geojson',data:et},
 kb1:{type:'image',url:'kabartma-ege.webp',coordinates:VR.kb[0]},kb2:{type:'image',url:'kabartma-izmir.webp',coordinates:VR.kb[1]}},
layers:[{id:'zemin',type:'background',paint:{'background-color':KARA}},
 {id:'yedek',type:'fill',source:'yedek',layout:{visibility:'none'},paint:{'fill-color':DENIZ}},
 {id:'orman',type:'fill',source:'osm','source-layer':'land',filter:['in',['get','kind'],['literal',['forest','scrub','grass','park','meadow','orchard','vineyard','heath','grassland','cemetery','garden','village_green','recreation_ground','plant_nursery']]],paint:{'fill-color':['match',['get','kind'],['forest'],'#bccda0','#d2dab6'],'fill-opacity':.75}},
 {id:'sulak',type:'fill',source:'osm','source-layer':'land',filter:['in',['get','kind'],['literal',['swamp','bog','string_bog','wet_meadow','marsh']]],paint:{'fill-color':'#c3d6c3','fill-opacity':.8}},
 {id:'kent',type:'fill',source:'osm','source-layer':'land',filter:['in',['get','kind'],['literal',['residential','industrial','commercial','retail','railway','landfill','quarry']]],paint:{'fill-color':'#d3c9bb'}},
 {id:'ova',type:'fill',source:'eski',filter:FK('ova'),maxzoom:11.5,paint:{'fill-color':'#9fc487','fill-opacity':Z(8,.5,11.4,0)}},
 {id:'kb1',type:'raster',source:'kb1',paint:{'raster-opacity':Z(9.5,1,12.5,.35),'raster-fade-duration':0}},
 {id:'kb2',type:'raster',source:'kb2',minzoom:10,paint:{'raster-opacity':Z(10,0,12,.7,15,.45),'raster-fade-duration':0}},
 {id:'deniz0',type:'fill',source:'osm','source-layer':'ocean',paint:{'fill-color':DENIZ}},
 {id:'gol',type:'fill',source:'osm','source-layer':'water_polygons',paint:{'fill-color':DENIZ}},
 {id:'dere',type:'line',source:'osm','source-layer':'water_lines',filter:['!=',['get','tunnel'],true],paint:{'line-color':'#4d8fab','line-width':Z(8,.8,13,1.4,16,3)}},
 {id:'kara',type:'fill',source:'eski',filter:FK('kara'),paint:{'fill-color':'#d9d2ae','fill-opacity':op(1)}},
 {id:'tara',type:'fill',source:'eski',filter:FK('tara'),paint:{'fill-pattern':'tara','fill-opacity':op(1)}},
 {id:'deniz',type:'fill',source:'eski',filter:FK('deniz'),paint:{'fill-color':DENIZ,'fill-opacity':op(1)}},
 {id:'olasi',type:'fill',source:'eski',filter:FK('olasi'),paint:{'fill-color':DENIZ,'fill-opacity':op(.4)}},
 {id:'p9',type:'fill',source:'eski',filter:FK('p9'),paint:{'fill-color':['match',['get','ad'],'Kumsal ve kıyı oku','#e8d083','Kıyı bataklığı ve kumsal','#8fa965','Kıyı gölü','#1f4a63',DENIZ],'fill-opacity':op(1)}},
 {id:'liman',type:'fill',source:'eski',filter:FK('liman'),paint:{'fill-color':DENIZ,'fill-opacity':op(1),'fill-outline-color':KOYU}},
 {id:'bk',type:'line',source:'eski',filter:FK('bk'),layout:{'line-join':'round'},paint:{'line-color':'#c1121f','line-width':Z(8,.8,13,1.6,16,2.4),'line-opacity':0}},
 yolK(['residential','unclassified','living_street','pedestrian','road'],'#fff',[12,.6,14,1.6,17,9]),yolK(['service','track','footway','steps','path'],'#f6f2e8',[14,.5,17,3]),
 yolK(['tertiary','secondary'],'#fdf6e0',[9,.6,13,2.2,17,13]),yolK(['primary','trunk','motorway'],'#f3cf8c',[6,.7,11,2,14,4,17,17]),
 {id:'ray',type:'line',source:'osm','source-layer':'streets',filter:['==',['get','rail'],true],minzoom:9,paint:{'line-color':'#8b8b8b','line-width':Z(9,.6,15,1.8),'line-dasharray':[4,2]}},
 {id:'bina',type:'fill',source:'osm','source-layer':'buildings',minzoom:13.5,paint:{'fill-color':'#b9aa99','fill-outline-color':'#96866f'}},
 {id:'yangin',type:'fill',source:'eski',filter:FK('yangin'),paint:{'fill-color':'#d2461e','fill-opacity':op(.55)}},
 {id:'alan',type:'fill',source:'eski',filter:FK('alan'),paint:{'fill-color':TUG,'fill-opacity':op(.38)}},{...cizgi('alan-c','alan',1.8,0,TUG)},
 cizgi('irmak','irmak',2.2,0,'#2f7391'),cizgi('c-eski','cizgi_e',1.4,[4,3]),cizgi('c-olasi','cizgi_o',1.5,[1,2.2]),cizgi('c-tahmin','cizgi_t',2.4,[3.2,2]),cizgi('c-kesin','cizgi_k',3),
 {id:'hat1',type:'line',source:'eski',filter:['all',FK('hat'),['==',['get','kesin'],1],['!=',['get','tur'],'Sur']],layout:{'line-join':'round'},paint:{'line-color':['match',['get','tur'],'Antik yol','#8a5a2b','Su kemeri','#1f6f8b','#222'],'line-width':['match',['get','tur'],'Su kemeri',4,2.2],'line-opacity':op(1)}},
 {id:'hat0',type:'line',source:'eski',filter:['all',FK('hat'),['==',['get','kesin'],0],['!=',['get','tur'],'Sur']],layout:{'line-join':'round'},paint:{'line-color':['match',['get','tur'],'Antik yol','#8a5a2b','Su kemeri','#1f6f8b','#222'],'line-width':2.2,'line-dasharray':[2.4,1.6],'line-opacity':op(1)}},
 {id:'sur1',type:'line',source:'eski',filter:['all',FK('hat'),['==',['get','tur'],'Sur'],['==',['get','kesin'],1]],layout:{'line-join':'round'},paint:{'line-pattern':'sur1','line-width':Z(12,5,14,9,17,15),'line-opacity':op(1)}},
 {id:'sur0',type:'line',source:'eski',filter:['all',FK('hat'),['==',['get','tur'],'Sur'],['==',['get','kesin'],0]],layout:{'line-join':'round'},paint:{'line-pattern':'sur0','line-width':Z(12,5,14,9,17,15),'line-opacity':op(1)}},
 {id:'kk-h',type:'line',source:'eski',filter:FK('kk'),layout:{'line-join':'round','line-cap':'round'},paint:{'line-color':'#fffdf6','line-width':Z(10,2.4,14,6),'line-opacity':op(.8)}},
 {id:'kk1',type:'line',source:'eski',filter:['all',FK('kk'),['!=',['get','guven'],'düşük']],layout:{'line-join':'round','line-cap':'round'},paint:{'line-color':['get','renk'],'line-width':Z(10,1.4,14,3.4),'line-opacity':op(1)}},
 {id:'kk0',type:'line',source:'eski',filter:['all',FK('kk'),['==',['get','guven'],'düşük']],layout:{'line-join':'round'},paint:{'line-color':['get','renk'],'line-width':Z(10,1.4,14,3.4),'line-dasharray':[2,1.4],'line-opacity':op(1)}},
 {id:'halka',type:'circle',source:'nokta',filter:['==',['get','ad'],'~'],paint:{'circle-radius':Z(10,8,16,15),'circle-color':'#e0a100','circle-opacity':.35,'circle-stroke-color':'#e0a100','circle-stroke-width':2}},
 {id:'sondaj',type:'circle',source:'nokta',filter:['==',['get','t'],'sondaj'],minzoom:13.6,paint:{'circle-radius':4.5,'circle-color':['match',['get','tur'],'kul','#6a3f8f','#fff'],'circle-stroke-color':'#1d2f38','circle-stroke-width':1.4}},
 {id:'yapi',type:'circle',source:'nokta',filter:['==',['get','ad'],'~'],minzoom:10.5,paint:{'circle-radius':['interpolate',['linear'],['zoom'],10.5,['match',['get','t'],'hoyuk',6,1.6],14,['match',['get','t'],'hoyuk',8,4],17,7],'circle-color':['match',['get','t'],'hoyuk','#7c5a3c',TUG],'circle-stroke-color':'#fff','circle-stroke-width':Z(11,.5,14,1.3)}},
 {id:'yol-ad',type:'symbol',source:'osm','source-layer':'street_labels',minzoom:14,layout:{'symbol-placement':'line','text-field':['get','name'],'text-font':Y0,'text-size':Z(14,10.5,17,13)},paint:{'text-color':'#5b5348','text-halo-color':'#fffdf6','text-halo-width':1.3}},
 {id:'dere-ad',type:'symbol',source:'eski',filter:['==',['get','k'],'~'],layout:{'symbol-placement':'line','symbol-spacing':320,'text-field':['get','ad'],'text-font':YI,'text-size':Z(7,11.5,12,12.5,16,14.5),'text-max-angle':45,'text-offset':[0,-.75],'symbol-sort-key':['get','z']},paint:{'text-color':'#1f5f7c','text-halo-color':'#fffdf6','text-halo-width':1.7}},
 {id:'semt',type:'symbol',source:'osm','source-layer':'place_labels',minzoom:10.5,filter:['in',['get','kind'],['literal',['suburb','quarter','neighbourhood','village','locality','island']]],layout:{'text-field':['get','name'],'text-font':Y0,'text-size':Z(11,11,15,13.5),'text-max-width':7},paint:{'text-color':'#5d6a6c','text-halo-color':'#fffdf6','text-halo-width':1.4}},
 {id:'sehir',type:'symbol',source:'osm','source-layer':'place_labels',minzoom:7.5,filter:['in',['get','kind'],['literal',['capital','state_capital','city','town']]],layout:{'text-field':['get','name'],'text-font':Y0,'text-size':Z(7,11.5,12,15),'symbol-sort-key':['-',0,['coalesce',['get','population'],0]]},paint:{'text-color':'#46555a','text-halo-color':'#fffdf6','text-halo-width':1.5}},
 {id:'tara-ad',type:'symbol',source:'eski',filter:['==',['get','k'],'~'],minzoom:12.5,layout:{'text-field':'','text-font':YI,'text-size':12.5,'text-max-width':9},paint:{'text-color':KOYU,'text-halo-color':'#fffdf6','text-halo-width':2}},
 {id:'yapi-ad',type:'symbol',source:'nokta',filter:['==',['get','ad'],'~'],minzoom:13.8,layout:{'text-field':'','text-font':Y0,'text-size':Z(14,11.5,17,14),'text-variable-anchor':['top','bottom','left','right'],'text-radial-offset':.7,'text-max-width':9,'symbol-sort-key':['match',['get','t'],'alan',-9999,['-',0,['get','a']]]},paint:{'text-color':'#7a2a16','text-halo-color':'#fffdf6','text-halo-width':1.6}},
 {id:'yer-nk',type:'circle',source:'etiket',filter:['==',['get','ad'],'~'],paint:{'circle-radius':3.6,'circle-color':['match',['get','s'],'antik',TUG,'#1d2f38'],'circle-stroke-color':'#fff','circle-stroke-width':1.2}},
 {id:'yer',type:'symbol',source:'etiket',filter:['==',['get','ad'],'~'],layout:{'text-field':'','text-font':['match',['get','s'],['su','alan'],['literal',YI],['literal',Y1]],'text-size':['+',['get','p'],1],'text-variable-anchor-offset':['case',['==',['get','n'],1],['literal',['left',[.6,0],'right',[-.6,0],'top',[0,.5],'bottom',[0,-.5]]],['literal',['center',[0,0]]]],'text-max-width':8,'symbol-sort-key':['match',['get','s'],'antik',0,'yer',1,2]},paint:{'text-color':['match',['get','s'],'antik',TUG,'su',KOYU,'alan','#5b4a2c','#1d2f38'],'text-halo-color':'#fffdf6','text-halo-width':1.8}},
 {id:'yeni-ad',type:'symbol',source:'nokta',filter:['==',['get','ad'],'~'],minzoom:11.5,layout:{'text-field':'','text-font':Y1,'text-size':Z(12,13,16,16),'text-variable-anchor':['bottom','top','left','right'],'text-radial-offset':1,'text-max-width':9,'symbol-sort-key':['-',0,['get','a']]},paint:{'text-color':'#7a1d08','text-halo-color':'#fff6d8','text-halo-width':2.4}},
 {id:'kemer-ad',type:'symbol',source:'eski',filter:['==',['get','k'],'~'],minzoom:12.5,layout:{'text-field':'','text-font':Y1,'text-size':Z(13,11.5,17,14),'text-variable-anchor':['top','bottom','left','right'],'text-radial-offset':.8,'text-max-width':9},paint:{'text-color':['match',['get','tur'],'Sur','#5b2c16','Antik yol','#7a4c1e','Su kemeri','#155a73','#222'],'text-halo-color':'#fffdf6','text-halo-width':2}},
 {id:'bk-ad',type:'symbol',source:'eski',filter:['==',['get','k'],'~'],minzoom:12,layout:{'symbol-placement':'line','symbol-spacing':600,'text-field':'','text-font':Y1,'text-size':Z(12,11,16,13),'text-offset':[0,-.9],'text-max-angle':35},paint:{'text-color':'#a50f1a','text-halo-color':'#fffdf6','text-halo-width':2}},
 {id:'kk-ad',type:'symbol',source:'eski',filter:['==',['get','k'],'~'],minzoom:10.5,layout:{'symbol-placement':'line','symbol-spacing':190,'text-padding':1,'text-field':'','text-font':Y1,'text-size':Z(12,11.5,16,14.5),'text-offset':[0,-.95],'text-max-angle':60},paint:{'text-color':['get','renk'],'text-halo-color':'#fffdf6','text-halo-width':2}}
]};
const gomulu=self!==top,dokun=matchMedia('(pointer:coarse)').matches;
let m;const hata=s=>{$('hata').hidden=!s;$('hata').dataset.s=s||'';$('hata').textContent=T(s||'')};
try{m=new ML.Map({container:'m',style:stil,bounds:VR.g.izmir,fitBoundsOptions:{padding:10},minZoom:6,maxZoom:18,maxBounds:[[24.2,36.6],[30.2,40.4]],dragRotate:false,pitchWithRotate:false,touchPitch:false,attributionControl:false,cooperativeGestures:gomulu&&dokun,
 locale:{'CooperativeGesturesHandler.MobileHelpText':T('Haritayı iki parmakla hareket ettirin'),'NavigationControl.ZoomIn':DIL=='en'?'Zoom in':'Yakınlaştır','NavigationControl.ZoomOut':DIL=='en'?'Zoom out':'Uzaklaştır','Popup.Close':DIL=='en'?'Close':'Kapat'}})}
catch(e){hata('Bu tarayıcı haritayı gösteremiyor (WebGL2 gerekli).');throw e}
m.touchZoomRotate.disableRotation();m.addControl(new ML.NavigationControl({showCompass:false}),'top-right');m.addControl(new ML.AttributionControl({compact:false}),'bottom-right');m.addControl(new ML.ScaleControl({maxWidth:90}),'bottom-left');
// gomulu sayfada tekerlek, haritaya tiklanana kadar sayfayi kaydirir
if(gomulu&&!dokun){m.scrollZoom.disable();$('harita').addEventListener('pointerdown',()=>m.scrollZoom.enable());$('harita').addEventListener('pointerleave',()=>m.scrollZoom.disable())}
const tara=()=>{if(m.hasImage('tara'))return;const c=document.createElement('canvas');c.width=c.height=24;const x=c.getContext('2d');x.fillStyle='#d9d2ae';x.fillRect(0,0,24,24);x.strokeStyle='#7fb0c0';x.lineWidth=6;for(const k of[-24,0,24]){x.beginPath();x.moveTo(k-4,28);x.lineTo(k+28,-4);x.stroke()}m.addImage('tara',x.getImageData(0,0,24,24),{pixelRatio:2});
 // sur: tas orgulu, dis tarafi mazgalli duvar; 0 = yeri tahmini (araliklı)
 for(const t of[1,0]){const s=document.createElement('canvas');s.width=t?32:64;s.height=20;const y=s.getContext('2d');const W=t?32:44;y.fillStyle='#5b2c16';y.fillRect(0,6,W,14);for(let k=0;k<W;k+=16)y.fillRect(k+(t?0:2),0,9,7);y.fillStyle=t?'#c98f62':'#dcbfa3';y.fillRect(t?0:2,8,t?W:W-4,10);for(let k=0;k<W;k+=16)y.fillRect(k+(t?2:4),2,5,7);y.fillStyle='#5b2c16';y.fillRect(0,12,W,2);for(let k=0;k<W;k+=16){y.fillRect(k+10,8,2,5);y.fillRect(k+2,13,2,6)}m.addImage('sur'+t,y.getImageData(0,0,s.width,20),{pixelRatio:2})}};
let osmN=0,osmH=0,osmK=0;
m.on('data',e=>{if(e.sourceId=='osm'&&e.tile&&e.tile.state=='loaded')osmN++});
m.on('error',e=>{if(e.sourceId!='osm'){console.warn(e.error);return}osmH++;if(osmN>0)return;if(osmH>=3&&osmK==0){osmK=1;osmH=0;m.getSource('osm').setTiles(['https://tiles.versatiles.org/tiles/osm/{z}/{x}/{y}'])}else if(osmH>=3&&osmK==1){osmK=2;m.setLayoutProperty('yedek','visibility','visible');hata('OpenStreetMap şu an yüklenemiyor. Eski kıyılar yedek zeminle gösteriliyor.')}});
/* ---- gorunumler ---- */
const az=matchMedia('(prefers-reduced-motion:reduce)').matches;
function git(g,hiz){hedef=g;document.querySelectorAll('#gor button').forEach(b=>{const s=b.dataset.g==g;b.setAttribute('aria-pressed',s);if(s&&b.parentNode.scrollWidth>b.parentNode.clientWidth)b.parentNode.scrollTo({left:b.offsetLeft-40,behavior:'smooth'})});
 const k=innerWidth<=760;m.fitBounds(VR.g[g],{padding:k?{top:50,bottom:10,left:4,right:4}:{top:46,bottom:14,left:$('m').clientWidth>820&&$('cizgi').open?250:20,right:20},duration:az||hiz===0?0:1100})}
const KG={menderes:/Menderes|Davutlar/,bakircay:/Bakırçay|Güzelhisar|Altınova/};
/* ---- cizim ---- */
const YOK=['==',['get','k'],'~'];let yaziI='';
const surSvg='<svg viewBox="0 0 30 12" width="30" height="12"><path d="M0 12V4h2V0h5v4h3V0h5v4h3V0h5v4h3V0h4v12z" fill="#c98f62" stroke="#5b2c16"/><path d="M0 8h30" stroke="#5b2c16"/></svg>',cz=(r,d,w=3)=>`<svg viewBox="0 0 30 12" width="30" height="12"><path d="M0 6h30" stroke="${r}" stroke-width="${w}"${d?` stroke-dasharray="${d}"`:''}/></svg>`,kt=b=>`<i style="background:${b}"></i>`;
function lejant(y,hp,sm){const F=VR.f.features.map(f=>f.properties),g=p=>gorunur(p,y),var_=(k,t)=>F.some(p=>p.k==k&&(!t||p.tur==t)&&g(p)),L=[];
 L.push([kt(DENIZ),'Deniz (o yılda)']);if(var_('tara'))L.push([kt('repeating-linear-gradient(135deg,#7fb0c0 0 4px,#d9d2ae 4px 8px)'),'Zamanla dolan eski deniz; ara tarihler bilinmiyor']);
 F.filter(p=>p.k=='kka'&&(hp||g(p))).forEach(p=>L.push([cz(p.renk),p.et]));if(sm)L.push([cz('#c1121f',0,2),'Bugünkü kıyı']);if(var_('cizgi_k'))L.push([cz(KOYU),'En geniş deniz, MÖ 4000 dolayı (sondaj)']);
 if(var_('kka')||var_('cizgi_t')||hp)L.push([cz('#555','6 4'),'Kesik çizgi: yeri tahmini']);
 if(var_('hat','Sur'))L.push([surSvg,'Sur (kesikliyse yeri tahmini)']);if(var_('hat','Antik yol'))L.push([cz('#8a5a2b'),'Antik yol']);if(var_('hat','Su kemeri'))L.push([cz('#1f6f8b',0,4),'Su kemeri']);if(var_('hat','Demiryolu'))L.push([cz('#222'),'Demiryolu']);if(var_('yangin'))L.push([kt('#d2461e'),'1922 yangın alanı']);
 $('cl').innerHTML=L.map(l=>`<li>${l[0]}<span>${T(l[1])}</span></li>`).join('')}
let kiyiD='',hazir=false,imza='',onc=new Map(),yakin=0;
const D_=y=>VR.b.find(b=>y>=b.a&&y<b.b);
const gorunur=(x,y)=>y>=x.a&&y<=x.b+.99;
function ciz(){const y=yil(P),d=VR.d.reduce((a,b,i)=>y>=b.y-.5?i:a,0),q=VR.d[d];
 $('y1').textContent=ad(yuv(y));const go=2026-y,gs=(go>3000?Math.round(go/100)*100:go>200?Math.round(go/10)*10:Math.round(go)).toLocaleString(DIL);$('y2').textContent=go<1?T('bugün'):(D_(y)?T(D_(y).ad)+', ':'')+(DIL=='en'?gs+' years ago':'günümüzden '+gs+' yıl önce');
 if(d!=son){son=d;if($('izle').checked&&q.g!=hedef)git(q.g)}
 const bol=KG[hedef]&&q.g!=hedef,kl=KG[hedef]?VR.f.features.filter(f=>f.properties.koy&&KG[hedef].test(f.properties.koy)&&gorunur(f.properties,y)).map(f=>f.properties):[];
 const bas=T(bol?(hedef=='menderes'?'Efes ve Milet koyları':'Bakırçay ve Altınova kıyıları'):q.b);if($('bas').textContent!=bas){$('bas').textContent=bas;$('bas2').textContent=bas}
 $('met').textContent=T(bol?(y<-5500?'Bu bölgenin o tarihteki kıyısı çizilmedi; haritada bugünkü deniz görünüyor.':kl.length?'Bu tarihte haritada görünen kıyılar aşağıda, güven düzeyleriyle.':'Kıyı bugünkü yerinde ya da ona yakın. Kesik çizgi, denizin en içeride olduğu kıyıdır.'):q.m);
 const ub=hedef=='ege'||KG[hedef],uy=T(ub?(y<-5500?'Deniz bu tarihte bugünkünden çok alçaktı ve kıyı daha açıktaydı; bu bölge için çizilmedi. Mavi alan bugünkü denizdir. Kesik çizgi, denizin sonradan en çok nereye girdiğini gösterir.':'Kesik çizgiler tahmini kıyıdır. Noktalı, açık renkli alanlar kanıtlanmamış önerilerdir. Koyun üzerine gelince dayanağı görünür.'):q.u);$('uy').textContent=uy;$('uy').hidden=!uy;
 const kh=kl.length?'<li>'+T('Haritadaki kıyılar')+'</li>'+kl.map(k=>'<li><b>'+T(k.koy)+':</b> '+T(k.ad)+' <span>('+(DIL=='en'?T(k.guven)+' confidence':k.guven+' güven')+')</span></li>').join(''):'';if($('ky').innerHTML!=kh)$('ky').innerHTML=kh;
 $('ger').disabled=d==0;$('ile').disabled=d==VR.d.length-1;
 const u=win[1]-win[0];$('ib').style.left=$('ic2').style.left=(P-win[0])/u*100+'%';$('ib').hidden=$('ic2').hidden=P<win[0]-.01||P>win[1]+.01;$('z').value=P;$('z').setAttribute('aria-valuetext',ad(yuv(y))+', '+T(q.b));
 const s=lin(SEV,y,0,1);$('sd').textContent=Math.abs(s)<.05?'0 m':(s<0?'−':'')+Math.abs(s).toFixed(Math.abs(s)<10?1:0).replace('.',DIL=='en'?'.':',')+' m';$('su').style.height=Math.max(0,93*(130+s)/130)+'%';
 // yeni yapilar
 const esik=Math.max(yil(Math.max(0,P-u*.035)),y>1400?y-40:-1e6),yn=VR.n.map((n,i)=>({...n,i})).filter(n=>(n.t=='yapi'||n.t=='alan'||n.t=='hoyuk')&&n.a<=y+.5&&n.a>esik-.5&&y<=n.b).sort((a,b)=>b.a-a.a||(a.t=='alan'?-1:1));
 const yi=DIL+yn.map(n=>n.i).join();if($('yeni').dataset.i!=yi){$('yeni').dataset.i=yi;$('yeni').innerHTML=yn.length?'<h3>'+T('Gösterilen yıldan hemen önce yapılanlar')+'</h3><ul>'+yn.slice(0,6).map(n=>'<li><button data-i="'+n.i+'"><b></b> <span></span></button></li>').join('')+'</ul>'+(yn.length>6?'<p>'+(DIL=='en'?'and '+(yn.length-6)+' more':'ve '+(yn.length-6)+' yapı daha')+'</p>':''):'';
  $('yeni').querySelectorAll('button').forEach((b,i)=>{b.children[0].textContent=T(yn[i].ad);b.children[1].textContent=T(yn[i].yil)||''})}
 const ks_=VR.k.filter(k=>y>=k.a-.5&&y<=k.b+.99),ki=DIL+ks_.map(k=>k.ad);if($('kisi').dataset.i!=ki){$('kisi').dataset.i=ki;$('kisi').innerHTML=ks_.length?'<h3>'+T('Bu yıllarda yaşayanlar')+'</h3>'+ks_.map(k=>'<p><b>'+T(k.ad)+'</b> <span>'+ara(k)+'</span><br>'+T(k.m)+'</p>').join(''):''}
 if(!hazir)return;
 for(const f of VR.f.features){const v=f.properties.k=='ova'||gorunur(f.properties,y);if(onc.get(f.id)!==v){onc.set(f.id,v);m.setFeatureState({source:'eski',id:f.id},{v})}}
 const ys=yn.map(n=>n.i),gs2=VR.n.map((n,i)=>i).filter(i=>VR.n[i].t!='sondaj'&&gorunur(VR.n[i],y)),es=VR.e.map((e,i)=>gorunur(e,y)?i:-1).filter(i=>i>=0),im=ys+'|'+gs2.length+'|'+es+'|'+DIL;
 if(im!=imza){imza=im;const li=a=>['in',['get','i'],['literal',a]],AY=VR.n.length;
  m.setFilter('halka',li(ys));m.setFilter('yapi',['all',li(gs2),['!=',['get','t'],'alan']]);m.setFilter('yapi-ad',li(gs2.filter(i=>!ys.includes(i))));m.setFilter('yeni-ad',li(ys));
  const z=['all',['>=',['zoom'],['get','z0']],['<',['zoom'],['get','z1']],['<=',['get','a'],y],['>=',['+',['get','b'],.99],y]];m.setFilter('yer',z);m.setFilter('yer-nk',['all',z,['==',['get','n'],1]])}
 const hp=$('hepsi').checked,sm=$('simdi').checked&&y<1997,li2=[yuv(y),hp,sm,DIL].join();
 if(li2!=yaziI){yaziI=li2;const g=['all',['<=',['get','a'],y],['>=',['+',['get','b'],.99],y]];m.setFilter('kk-ad',['any',...(hp?[FK('kka')]:[]),['all',['in',['get','k'],['literal',['kka','kkb']]],g]]);m.setFilter('dere-ad',['all',FK('dere'),['<=',['get','z'],['zoom']],g]);m.setFilter('bk-ad',sm?FK('bk'):YOK);m.setFilter('kemer-ad',['all',FK('hatad'),g]);m.setFilter('tara-ad',['all',FK('tara-ad'),g]);lejant(y,hp,sm)}
 const bg=($('simdi').checked&&y<1997?.95:0)+'|'+$('hepsi').checked;if(bg!=kiyiD){kiyiD=bg;m.setPaintProperty('bk','line-opacity',parseFloat(bg));const h=$('hepsi').checked;for(const[l,o]of[['kk-h',.8],['kk1',1],['kk0',1]])m.setPaintProperty(l,'line-opacity',h?o:op(o))}
 const e=$('osm').checked?(y>=1923?3:y>=1850?2:1):0;if(e!=yakin){yakin=e;const o=[0,.32,.6,1][e];
  m.getStyle().layers.forEach(l=>{if(/^yol-(?!ad)|^ray$/.test(l.id))m.setPaintProperty(l.id,'line-opacity',o)});m.setPaintProperty('bina','fill-opacity',[0,.22,.45,.9][e]);m.setPaintProperty('kent','fill-opacity',[0,.12,.35,.8][e]);m.setPaintProperty('yol-ad','text-opacity',[0,.45,.7,1][e]);for(const l of['semt','sehir'])m.setPaintProperty(l,'text-opacity',[0,.6,.8,1][e])}}
function dilKur(){document.documentElement.lang=DIL;document.querySelectorAll('[data-t],#gor button,#yak button[data-w]').forEach(e=>{e.t0=e.t0||e.textContent;e.textContent=T(e.t0)});$('oyna').textContent=T(oy?'Durdur':'Oynat');$('tam').textContent=T(gomulu?'Tam ekran':'Sayfaya dön');if($('hata').dataset.s)hata($('hata').dataset.s);
 $('lej').innerHTML=[[DENIZ,'Deniz'],['#d9d2ae','Körfezin yeri: kara düzlüğü'],['#9fc487','Alüvyal ova (Ege görünümü)'],['#a9c9cd','Olası, kanıtlanmamış koy'],['repeating-linear-gradient(135deg,#7fb0c0 0 4px,#d9d2ae 4px 9px)','Orta Holosen denizinden bugüne dolan kuşak'],['#e8d083','Kumsal ve kıyı oku'],['#8fa965','Kıyı bataklığı'],['#1f4a63','Kıyı gölü'],[TUG,'Tarihi yapı ve alan'],['#d2461e','1922 yangın alanı'],['#b9aa99','Bugünkü yol ve yapı (OpenStreetMap)'],['#c1121f','Bugünkü kıyı (iç körfez)'],...VR.f.features.filter(f=>f.properties.k=='kk').map(f=>[f.properties.renk,f.properties.ad]).filter((a,i,q)=>q.findIndex(b=>b[1]==a[1])==i)].map(l=>`<i style="background:${l[0]}"></i><span>${T(l[1])}</span>`).join('');
 if(hazir){const ce=(a,k)=>['match',['get',k],...a.flatMap(s=>[s,T(s)]),['get',k]];const uq=[...new Set(VR.e.map(e=>e.ad))],un=[...new Set(VR.n.filter(n=>n.t!='yapi').map(n=>n.ad))];m.setLayoutProperty('yer','text-field',ce(uq,'ad'));for(const l of['yapi-ad','yeni-ad'])m.setLayoutProperty(l,'text-field',ce(un,'ad'))}
 if(hazir){const ce2=(q,...k)=>{const u=[...new Set(VR.f.features.filter(f=>k.includes(f.properties.k)).map(f=>f.properties[q]))];return['match',['get',q],...u.flatMap(s=>[s,T(s)]),'']};m.setLayoutProperty('kk-ad','text-field',ce2('kis','kka','kkb'));m.setLayoutProperty('kemer-ad','text-field',ce2('et','hatad'));m.setLayoutProperty('bk-ad','text-field',T('bugün'));m.setLayoutProperty('tara-ad','text-field',T('Dolmuş eski deniz'))} karot();bantlar();ciz()}
/* ---- zaman cubugu ---- */
function karot(){const c=$('kc'),W=c.clientWidth,q=Math.min(devicePixelRatio||1,3);if(!W)return;c.width=W*q;c.height=58*q;const x=c.getContext('2d');x.scale(q,q);const u=win[1]-win[0],X=y=>(poz(y)-win[0])/u*W,YP=p=>yil(win[0]+p/W*u),U=22,B0=32;let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
 x.save();x.beginPath();x.roundRect(0,U,W,B0,16);x.clip();
 [[-18000,-5000,'#b9744a'],[-5000,-3000,'#5f8d9c'],[-3000,-1000,'#6f7a4c'],[-1000,1400,'#c6ab78'],[1400,1850,'#a98a66'],[1850,2026,'#6d625a']].forEach(([a,b,k])=>{x.fillStyle=k;x.fillRect(X(a),U,X(b)-X(a)+1,B0)});
 x.lineWidth=1;for(let i=0;i<W*1.1;i++){const h=R()*W,v=U+R()*B0,y=YP(h);if(y<-5000){x.fillStyle=R()<.5?'rgba(70,34,16,.4)':'rgba(255,226,196,.38)';const t=1+R()*3;x.beginPath();x.ellipse(h,v,t*1.3,t*.9,R()*3,0,7);x.fill()}else if(y<-3000){if(R()<.35){x.strokeStyle='rgba(240,248,248,.75)';x.beginPath();x.arc(h,v,2+R()*2,R()*6,R()*6+2.4);x.stroke()}}else if(y<-1000){x.strokeStyle='rgba(32,42,14,.5)';x.beginPath();x.moveTo(h,v);x.lineTo(h+(R()-.5)*5,v-5-R()*4);x.stroke()}else if(y<1400){x.fillStyle='rgba(110,78,34,.45)';x.fillRect(h,v,1.6,1.6)}else if(R()<.3){x.fillStyle=y<1850?'rgba(150,52,28,.75)':'rgba(215,205,190,.5)';x.fillRect(h,v,3+R()*5,2+R()*2)}}
 x.fillStyle='#ece9f0';x.fillRect(X(-1620)-3,U,6,B0);x.fillStyle='#4a2f66';x.fillRect(X(-1620)-1.5,U,3,B0);x.fillStyle='rgba(20,30,34,.6)';VR.d.slice(1).forEach(d=>x.fillRect(Math.round(X(d.y)),U+B0-8,1,8));x.restore();
 // yapilasma yogunlugu
 const G=Math.max(4,W/110),n=Math.ceil(W/G),h=new Array(n).fill(0);VR.n.forEach(v=>{if(v.t=='yapi'||v.t=='alan'){const i=Math.floor(X(v.a)/G);if(i>=0&&i<n)h[i]++}});const mx=Math.max(4,...h);x.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--brick');h.forEach((v,i)=>{if(v){const b=2+v/mx*17;x.fillRect(i*G,U-2-b,G-1,b)}});
 const A=u>900?[-18000,-9700,-6500,-4500,-3000,-1700,-300,1400,1850,2026]:null,ad_=[1,2,5,10,20,25,50,100,200,500,1000,2000,5000],o=$('olcek');let L=A;if(!L){const a=yil(win[0]),b=yil(win[1]),ad2=ad_.find(k=>(b-a)/k<=W/64)||5000;L=[];for(let v=Math.ceil(a/ad2)*ad2;v<=b;v+=ad2)L.push(v);if(b>=2026)L.push(2026)}
 let sx=-99;o.innerHTML='';const son_=L[L.length-1];L.forEach(v=>{const px=X(v),e=document.createElement('span');e.textContent=v==2026?T('Bugün'):v==0?(DIL=='en'?'AD 1':'MS 1'):ad(v);const g=e.textContent.length*6.6;let l=Math.max(g/2,Math.min(W-g/2,px));if(l-g/2<sx+8||(v!=son_&&son_==2026&&l+g/2>W-52))return;sx=l+g/2;e.style.left=l+'px';o.appendChild(e)})}
function pencere(a,b){const u=Math.max(12,Math.min(1000,b-a));a=Math.max(0,Math.min(1000-u,a));win=[a,a+u];$('z').min=win[0];$('z').max=win[1];$('yb').disabled=u<=12.01;$('yk').disabled=u>=999;const k=(r,s)=>Math.abs(win[0]-r)<1&&Math.abs(win[1]-s)<1;document.querySelectorAll('#yak [data-w]').forEach(e=>{const w=WN(e.dataset.w);e.setAttribute('aria-pressed',k(...w))});karot();bantlar();ciz()}
/* ---- bantlar: donemler ve kisiler ---- */
const ara=k=>ad(k.a)+' – '+ad(k.b),olc=document.createElement('canvas').getContext('2d'),gen=(s,f)=>(olc.font=f+' "Source Sans 3","Segoe UI",system-ui,sans-serif',olc.measureText(s).width);
function bantlar(){const W=$('bant').clientWidth;if(!W)return;const u=win[1]-win[0],X=y=>(poz(y)-win[0])/u*W,db=$('donb'),kb=$('kisb');
 db.replaceChildren(...VR.b.map((b,i)=>{const l=Math.max(0,X(b.a)),s=Math.min(W,X(Math.min(b.b,2026)));if(s-l<2)return null;const e=document.createElement('button'),t=T(b.ad),kisa=t.replace(/ \(.*/,'');e.dataset.i=i;e.style.cssText='left:'+l+'px;width:'+(s-l)+'px;background:'+b.r;e.title=t+', '+ad(b.a)+' – '+(b.b>2026?T('Bugün'):ad(b.b));e.setAttribute('aria-label',e.title);e.textContent=gen(t,'600 13px')<s-l-10?t:gen(kisa,'600 13px')<s-l-8?kisa:'';return e}).filter(Boolean));
 const ac=$('kisd').getAttribute('aria-pressed')=='true',N=innerWidth<=760?4:innerHeight>780?5:3,SY=18,ser=Array.from({length:N},()=>[]),L=[];let top=0;
 VR.k.map((k,i)=>({k,i})).filter(({k})=>k.b>=yil(win[0])&&k.a<=yil(win[1])).sort((a,b)=>a.k.o-b.k.o).forEach(({k,i})=>{top++;const l=Math.max(0,X(k.a)),s=Math.min(W,X(k.b+1)),t=T(k.ad),g=gen(t,'600 13px')+12,ic=s-l>=g,sol=!ic&&s+g>W,a=sol?s-g-Math.min(0,0)-(s-l):l,b=ic?s:sol?s:s+g;
  const n=ser.findIndex(q=>a>=0&&q.every(([c,d])=>b+4<c||a-4>d));if(n<0)return;ser[n].push([a,b]);L.push({i,l,w:Math.max(3,s-l),n,t,ic,sol})});
 kb.hidden=!ac;kb.style.height=N*SY+'px';kb.replaceChildren(...L.sort((a,b)=>a.l-b.l).map(q=>{const e=document.createElement('button'),z=document.createElement('span');e.dataset.i=q.i;e.className=q.ic?'ic':q.sol?'sol':'';e.style.cssText='left:'+q.l+'px;width:'+q.w+'px;top:'+q.n*SY+'px';z.textContent=q.t;e.append(z);e.setAttribute('aria-label',q.t+', '+ara(VR.k[q.i]));return e}));
 $('kisd').textContent=T('Kişiler')+(ac&&top&&innerWidth>760?' '+L.length+'/'+top:'');
 const o=$('kayt');o.style.left=win[0]/10+'%';o.style.width=u/10+'%';$('kay').classList.toggle('tam',u>=999);$('kay').setAttribute('aria-valuenow',Math.round(win[0]+u/2))}
const kaydir=d=>{const u=win[1]-win[0],a=Math.max(0,Math.min(1000-u,win[0]+d));if(Math.abs(a-win[0])<1e-6)return false;pencere(a,a+u);return true};
$('kisd').onclick=()=>{$('kisd').setAttribute('aria-pressed',$('kisd').getAttribute('aria-pressed')!='true');bantlar();karot()};
const bbil=(t,x)=>{const b=$('bbil');b.hidden=!t;if(t){b.innerHTML=t;const W=$('bant').clientWidth,g=Math.min(330,W);b.style.width=g+'px';b.style.left=Math.max(0,Math.min(W-g,x-g/2))+'px'}};
{let s=null,hr=0;const B=$('bant');
 B.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('#bbil'))return;s=[e.clientX,win[0]];hr=0});
 addEventListener('pointermove',e=>{if(!s)return;const d=e.clientX-s[0];if(Math.abs(d)>5)hr=1;if(hr){B.classList.add('sur');bbil();const u=win[1]-win[0];pencere(s[1]-d/B.clientWidth*u,s[1]-d/B.clientWidth*u+u)}});
 for(const o of['pointerup','pointercancel'])addEventListener(o,()=>{s=null;B.classList.remove('sur')});
 B.addEventListener('click',e=>{if(hr){hr=0;return}const b=e.target.closest('button');if(!b)return bbil();dur();
  if(b.parentNode.id=='donb'){bbil();const q=VR.b[b.dataset.i],p0=poz(q.a),p1=poz(Math.min(q.b,2026)),k=(p1-p0)*.08;if(P<p0||P>p1)P=p0+.02;pencere(p0-k,p1+k);return}
  const k=VR.k[b.dataset.i],x=b.offsetLeft+Math.min(b.offsetWidth,40)/2;if(yil(P)<k.a||yil(P)>k.b+.9){P=poz((k.a+k.b)/2);ciz()}bbil('<b>'+T(k.ad)+'</b> <span>'+ara(k)+'</span><br>'+T(k.m),x)});
 addEventListener('keydown',e=>{if(e.key=='Escape')bbil()})}
{let s=null;const K=$('kay');K.addEventListener('pointerdown',e=>{e.preventDefault();K.setPointerCapture(e.pointerId);const r=K.getBoundingClientRect(),p=(e.clientX-r.left)/r.width*1000,u=win[1]-win[0];if(p<win[0]||p>win[1])pencere(p-u/2,p+u/2);s=p-win[0];bbil()});
 K.addEventListener('pointermove',e=>{if(s===null)return;const r=K.getBoundingClientRect(),p=(e.clientX-r.left)/r.width*1000,u=win[1]-win[0];pencere(p-s,p-s+u)});
 for(const o of['pointerup','pointercancel'])K.addEventListener(o,()=>s=null);
 K.addEventListener('keydown',e=>{const u=win[1]-win[0],d={ArrowRight:.1,ArrowLeft:-.1,PageDown:.8,PageUp:-.8}[e.key];if(d){e.preventDefault();kaydir(d*u)}})}
const WN=s=>s=='antik'?[poz(-1100),poz(700)]:s=='kent'?[poz(1600),1000]:s.split(',').map(Number);
const yak=(k,c=P)=>{const u=(win[1]-win[0])*k,o=(c-win[0])/(win[1]-win[0]);pencere(c-u*o,c-u*o+u)};
function koy(p,kay=true){P=Math.max(0,Math.min(1000,p));if(kay&&(P<win[0]||P>win[1])){const u=win[1]-win[0];pencere(P-u*(P<win[0]?.5:.2),P-u*(P<win[0]?.5:.2)+u)}else ciz()}
const dur=()=>{cancelAnimationFrame(oy);oy=0;$('oyna').textContent=T('Oynat')};
function atla(k){dur();koy(poz(VR.d[Math.max(0,Math.min(VR.d.length-1,son+k))].y)+.02)}
$('z').oninput=()=>{dur();P=+$('z').value;ciz()};$('ger').onclick=()=>atla(-1);$('ile').onclick=()=>atla(1);$('yb').onclick=()=>yak(.5);$('yk').onclick=()=>yak(2);
for(const id of['karot','bant'])$(id).addEventListener('wheel',e=>{const r=$('karot').getBoundingClientRect(),u=win[1]-win[0],yat=e.shiftKey?(e.deltaX||e.deltaY):Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:0;e.preventDefault();bbil();if(yat)kaydir(yat/r.width*u);else yak(e.deltaY>0?1.25:.8,win[0]+(e.clientX-r.left)/r.width*u)},{passive:false});
{let bas=0,son0=0;const f=t=>{if(!bas)return;const u=win[1]-win[0],dt=Math.min(60,t-son0);son0=t;const y0=P>=win[1]-u*.012?1:P<=win[0]+u*.012?-1:0;if(y0&&u<999&&kaydir(y0*u*dt*6e-4)){P=y0>0?win[1]:win[0];ciz()}requestAnimationFrame(f)};
 $('z').addEventListener('pointerdown',()=>{bas=1;son0=performance.now();bbil();requestAnimationFrame(f)});for(const o of['pointerup','pointercancel','blur'])addEventListener(o,()=>bas=0)}
document.querySelectorAll('#yak [data-w]').forEach(b=>b.onclick=()=>{dur();const w=WN(b.dataset.w);if(P<w[0]||P>w[1])P=w[0]+.02;pencere(...w);if(b.dataset.w=='kent'&&hedef!='smyrna'){$('izle').checked=false;git('smyrna')}});
$('oyna').onclick=()=>{if(oy)return dur();const u=win[1]-win[0];if(P>=999.9)P=win[0];if(P<win[0]||P>win[1])P=win[0];$('oyna').textContent=T('Durdur');let t0=performance.now();const f=t=>{const d=Math.min(100,t-t0)*u*1.6e-5;P=Math.min(1000,P+d);t0=t;if(!(P>win[0]+u*.8&&kaydir(d)))ciz();if(P<1000)oy=requestAnimationFrame(f);else dur()};oy=requestAnimationFrame(f)};
document.querySelectorAll('#gor button').forEach(b=>b.onclick=()=>{$('izle').checked=false;git(b.dataset.g);ciz()});
$('izle').onchange=e=>{if(e.target.checked)git(VR.d[son].g)};$('osm').onchange=()=>{yakin=-1;ciz()};$('simdi').onchange=ciz;$('hepsi').onchange=e=>{ciz();if(e.target.checked&&hedef!='smyrna'){$('izle').checked=false;git('smyrna')}};
$('ac').onclick=()=>{if(innerWidth<=760)$('ac').setAttribute('aria-expanded',$('ac').getAttribute('aria-expanded')!='true')};
const tam=$('tam');$('kisd').setAttribute('aria-pressed',innerWidth>760&&innerHeight>640);$('cizgi').open=innerWidth>760&&innerHeight>600;tam.href=gomulu?'harita.html':'../../kiyi-zaman.html';if(gomulu)tam.target='_top';
/* ---- bilgi ---- */
const pop=new ML.Popup({maxWidth:'260px',closeButton:true});
const goster=(c,b,s)=>{const d=document.createElement('div');[['b',b],...s.filter(Boolean).map(v=>['span',v])].forEach(([t,v],i)=>{const e=document.createElement(t);e.textContent=v;d.append(e);if(i)d.append(document.createElement('br'))});pop.setLngLat(c).setDOMContent(d).addTo(m)};
const LY=['yeni-ad','yapi-ad','halka','yapi','sondaj','kk1','kk0','sur1','sur0','hat1','hat0','alan','liman','yangin','olasi','deniz'];
function bul(pt,r){const f=m.queryRenderedFeatures([[pt.x-r,pt.y-r],[pt.x+r,pt.y+r]],{layers:LY}).filter(f=>f.source!='eski'||((onc.get(f.id)||(f.properties.k=='kk'&&$('hepsi').checked))&&f.properties.ad));return f.sort((a,b)=>LY.indexOf(a.layer.id)-LY.indexOf(b.layer.id))[0]}
function bilgi(f,ll){const p=f.properties;if(p.t=='sondaj')return goster(f.geometry.coordinates,T('Sondaj')+' '+p.ad,[p.tur=='kul'?T('Volkanik kül bulundu'):'']);
 if(p.t)return goster(f.geometry.coordinates,T(p.ad),[T(p.yil),p.g=='düşük'?T('(tarih güveni düşük)'):'']);
 if(p.koy)return goster(ll,T(p.koy),[T(p.ad),T('Güven')+': '+T(p.guven),T(p.kaynak)]);
 goster(ll,p.k=='hat'?T(p.tur):T(p.ad),[p.k=='hat'&&DIL=='tr'?p.ad:T(p.yil||'')])}
m.on('click',e=>{const f=bul(e.point,dokun?14:4);if(f)bilgi(f,e.lngLat)});
if(!dokun)m.on('mousemove',e=>{m.getCanvas().style.cursor=bul(e.point,3)?'pointer':''});
$('yeni').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const n=VR.n[b.dataset.i];$('izle').checked=false;if(innerWidth<=760)$('ac').setAttribute('aria-expanded','false');m.resize();m.flyTo({center:n.c,zoom:Math.max(15.6,m.getZoom()),duration:az?0:1200});goster(n.c,T(n.ad),[T(n.yil),n.g=='düşük'?T('(tarih güveni düşük)'):''])});
/* ---- il icindeki yer ---- */
const ks=$('ks'),KX=l=>(l-26.1)*79,KY=l=>(39.45-l)*100;ks.setAttribute('viewBox','-2 -2 192 165');const yolla=g=>(g.type=='Polygon'?[g.coordinates]:g.coordinates).map(p=>p.map(r=>'M'+r.map(c=>KX(c[0]).toFixed(1)+','+KY(c[1]).toFixed(1)).join('L')+'Z').join('')).join('');
ks.innerHTML=`<path d="${yolla(VR.il)}" fill="#c9bf9b" stroke="#6b6248"/><rect id="kd" fill="#a2391f" fill-opacity=".25" stroke="#a2391f" stroke-width="2"/>`;
const yer=()=>{const b=m.getBounds(),x=KX(b.getWest()),w=KX(b.getEast())-x,y=KY(b.getNorth()),h=KY(b.getSouth())-y,W=Math.max(w,6),H=Math.max(h,5),k=$('kd');k.setAttribute('x',x+w/2-W/2);k.setAttribute('y',y+h/2-H/2);k.setAttribute('width',W);k.setAttribute('height',H);$('kon').style.visibility=w>200?'hidden':''};m.on('move',yer);
/* ---- baslat ---- */
new ResizeObserver(()=>{karot();bantlar()}).observe($('karot'));matchMedia('(prefers-color-scheme:dark)').addEventListener('change',karot);
addEventListener('storage',e=>{if(e.key=='site-lang'){DIL=e.newValue=='en'?'en':'tr';dilKur()}});
m.once('style.load',()=>{tara();hazir=true;yaziI='';onc.clear();yakin=-1;kiyiD='';imza='';dilKur()});
window.__donem=y=>{dur();$('izle').checked=true;son=-1;koy(poz(y)+.02)};window.__m=m;window.__git=(y,g)=>{dur();$('izle').checked=false;if(g)git(g,0);koy(poz(y)+.02)};window.__pencere=pencere;
git('izmir',0);pencere(0,1000);dilKur();yer();
