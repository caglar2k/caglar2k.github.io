// Eski haritalar: 1876 plani (Lamec Saad), 1905 sigorta plani (Goad) ve 1909 haritasi (Brockhaus). Yapi adalari, adlar ve goruntunun kendisi; her biri yalniz gerekince iner.
import {S,V,KOK,al,en,VR} from './cekirdek.js';
const Y0=['Duz Regular','Segoe UI','Roboto','Helvetica Neue','Arial'],Y1=['Kalin Bold',...Y0.slice(1)],Z=(...a)=>['interpolate',['linear'],['zoom'],...a];
/* tur: [renk, tr, en] */
export const TUR={Cami:['#2f7d4a','Cami','Mosque'],Tekke:['#2f7d4a','Tekke','Dervish lodge'],Kilise:['#7a4fa3','Kilise','Church'],Misyon:['#7a4fa3','Misyon','Mission'],Sinagog:['#2458a6','Sinagog','Synagogue'],Han:['#c0621c','Han','Inn (khan)'],'Çarşı':['#c0621c','Çarşı','Bazaar'],Hamam:['#168a8f','Hamam','Bathhouse'],Hastane:['#b5342b','Hastane','Hospital'],'Darülaceze':['#b5342b','Darülaceze','Almshouse'],Yetimhane:['#a58100','Yetimhane','Orphanage'],Okul:['#a58100','Okul','School'],'Müze':['#a58100','Müze','Museum'],'İdare':['#a58100','İdare ve kamu','Public service'],Tiyatro:['#a58100','Tiyatro','Theatre'],Konsolosluk:['#3b4a52','Konsolosluk','Consulate'],'Deniz hamamı':['#168a8f','Deniz hamamı','Sea bath'],Gar:['#3b3b3b','Gar','Railway station'],Sanayi:['#6b5a3a','Sanayi','Industry'],Ticaret:['#9a5470','Ticaret','Trade'],Spor:['#2f7d4a','Spor','Sports'],Antik:['#a2391f','Antik kalıntı','Ancient remains'],Yer:['#5b6f78','Yer adı','Place name'],Banka:['#9a5470','Banka','Bank'],'Otel ve lokanta':['#9a5470','Otel ve lokanta','Hotel or restaurant'],'Birahane ve kahve':['#9a5470','Birahane ve kahve','Beer hall or café'],'Kulüp':['#9a5470','Kulüp','Club'],'Vapur acentesi ve posta':['#2f7391','Vapur acentesi ve posta','Steamship agency or post'],'Mezarlık':['#5b6f78','Mezarlık','Cemetery']};
/* eski haritalar; yeni harita gelince buraya bir satir eklenir. a: haritanin yili */
export const HRT={'76':{y:1876,ad:'ad1876.json',atif:'Plan de Smyrne, Lamec Saad, 1876',b:[27.1095,38.40022,27.17963,38.45296],d:['1876 planında','on the plan of 1876']},
 '05':{y:1905,ad:'ad1905.json',atif:'Plan d’assurance de Smyrne, C. E. Goad, 1905',b:[27.13176,38.42026,27.13633,38.42322],d:['1905 sigorta planında','on the insurance plan of 1905'],zu:18,yakin:1,han:['Han','Cami']},
 '09':{y:1909,ad:'ad1909.json',atif:'Smyrna, F. A. Brockhaus, 1909',b:[27.12264,38.40946,27.15794,38.44992],d:['1909 haritasında','on the map of 1909']}};
export const son=1950;
const F=f=>({type:'FeatureCollection',features:f}),f_=(properties,type,coordinates)=>({type:'Feature',properties,geometry:{type,coordinates}}),ikili=c=>{const k=[];for(let q=0;q<c.length;q+=2)k.push([c[q],c[q+1]]);return k},g={visibility:'none'};
export async function kur(m,k){const H=HRT[k],[J,A]=await Promise.all([al(H.y+'/plan.json'),al('icerik/'+H.ad)]);
 if(!m.getLayer('plan-alt'))m.addLayer({id:'plan-alt',type:'background',layout:g,paint:{'background-opacity':0}},'yangin');
 const coz=e=>{const r=[];let x=0,y=0;for(let i=0;i<e.length;i+=2){x+=e[i];y+=e[i+1];r.push([J.o[0]+x/1e6,J.o[1]+y/1e6])}r.push(r[0]);return r};
 m.addSource('ada'+k,{type:'geojson',tolerance:.15,data:F(J.a.map(([t,s,z,...h])=>f_({t,s},'Polygon',h.map(coz))))});
 m.addSource('s'+k,{type:'geojson',data:F(J.s.map(([i,...c])=>{const a=A.s['s'+i],u=c.length%2?c.shift():1,l=ikili(c);if(l[0][0]>l.at(-1)[0])l.reverse();return a&&f_({k:'s'+i,u,tr:a[1],en:a[0],h:a[2]?1:0},'LineString',l)}).filter(Boolean))});
 m.addSource('y'+k,{type:'geojson',data:F(J.y.map(([no,x,y])=>{const a=A.y[no];const v=H.han&&VR.n.some(n=>n.t=='yapi'&&Math.hypot((n.c[0]-x)*87000,(n.c[1]-y)*111000)<45&&n.ad.slice(0,5)==a[2].slice(0,5))?1:0;return a&&f_({v,no:/^\d/.test(no)?no:'',tur:a[0],en:a[1],tr:a[2],h:a[3]?1:0,r:(TUR[a[0]]||['#5b6f78'])[0]},'Point',[x,y])}).filter(Boolean))});
 if(J.i){m.addSource('ek'+k,{type:'geojson',data:F([f_({k:'i'},'Polygon',[ikili(J.i)]),...J.t.map(c=>f_({k:'t'},'LineString',ikili(c))),...J.r.map(c=>f_({k:'r'},'LineString',ikili(c)))])});const K=q=>['==',['get','k'],q];
  m.addLayer({id:'ei'+k,type:'fill',source:'ek'+k,filter:K('i'),layout:g,paint:{'fill-color':'#dcd5b8'}},m.getLayer('p76')?'p76':'plan-alt');
  m.addLayer({id:'er'+k,type:'line',source:'ek'+k,filter:K('r'),minzoom:12,layout:g,paint:{'line-color':'#333','line-width':Z(12,1,16,3)}},'yangin');
  m.addLayer({id:'et'+k,type:'line',source:'ek'+k,filter:K('t'),minzoom:12.5,layout:{...g,'line-join':'round'},paint:{'line-color':'#7a2f6b','line-width':Z(12.5,1,16,2.2)}},'yangin');
  m.addLayer({id:'et2'+k,type:'line',source:'ek'+k,filter:K('t'),minzoom:13.5,layout:g,paint:{'line-color':'#7a2f6b','line-width':Z(13.5,3.4,16,8),'line-dasharray':[.22,1.7]}},'yangin')}
 m.addLayer({id:'ada'+k,type:'fill',source:'ada'+k,minzoom:12.3,layout:g,paint:{'fill-color':['match',['get','t'],1,'#a4513f',2,'#dcc489','#cf9d7c'],'fill-outline-color':'#7b4a35','fill-opacity':Z(12.3,.55,13.5,.92)}},'yangin');
 m.addLayer({id:'s'+k+'-c',type:'line',source:'s'+k,minzoom:14,layout:g,paint:{'line-color':'#000','line-width':14,'line-opacity':0}},'yangin');
 m.addLayer({id:'s'+k+'-ad',type:'symbol',source:'s'+k,minzoom:H.yakin?16:14.6,layout:{...g,'symbol-placement':'line','symbol-spacing':H.yakin?500:330,'text-field':'','text-font':Y1,'text-size':Z(14.6,11,17,14),'text-max-angle':40,'text-padding':1},paint:{'text-color':'#4a2417','text-halo-color':'#fff8e6','text-halo-width':2}},'yapi-ad');
 m.addLayer({id:'y'+k,type:'circle',source:'y'+k,minzoom:H.yakin?15.6:14,layout:g,paint:{'circle-radius':Z(14,2.6,17,6),'circle-color':['get','r'],'circle-stroke-color':'#fff8e6','circle-stroke-width':1.4}},'yapi');
 m.addLayer({id:'y'+k+'-ad',type:'symbol',source:'y'+k,minzoom:16.1,layout:{...g,'text-field':'','text-font':Y0,'text-size':Z(16,11.5,18,13.5),'text-variable-anchor':['top','bottom','left','right'],'text-radial-offset':.75,'text-max-width':9},paint:{'text-color':['get','r'],'text-halo-color':'#fff8e6','text-halo-width':1.8}},'s'+k+'-ad');
 let im='';const go=(l,v)=>m.getLayer(l)&&m.setLayoutProperty(l,'visibility',v?'visible':'none'),r='p'+k;
 /* plan: hangi haritalar acik, op: gorunurluk, ada: adalar istendi, uc: 3B sahne acik */
 function ciz({y,plan,op,ada,uc,kara}){const P=plan[k],hic=!Object.values(plan).some(Boolean),d=ada&&y>=H.y&&y<son,i=[d&&Math.floor(y*50),JSON.stringify(plan),op[k],uc,S.dil,y<1977,kara].join();if(i==im)return;im=i;
  if(P&&!m.getSource(r)){m.addSource(r,{type:'raster',tiles:[KOK+H.y+'/k/{z}/{x}/{y}.webp?v='+V],tileSize:512,minzoom:11,maxzoom:H.zu||17,bounds:H.b,attribution:H.atif});m.addLayer({id:r,type:'raster',source:r,minzoom:11.5,paint:{'raster-fade-duration':120}},['76','09','05'].filter((q,i,A)=>i>A.indexOf(k)).map(q=>'p'+q).find(q=>m.getLayer(q))||'plan-alt')}
  if(m.getLayer(r)){go(r,P);m.setPaintProperty(r,'raster-opacity',op[k])}
  go('ada'+k,d&&hic&&!uc);if(d)m.setFilter('ada'+k,['>',['get','s'],y]);
  const s=P||d&&hic;for(const l of['-c','-ad']){go('s'+k+l,s);m.setFilter('s'+k+l,P?null:['==',['get','u'],1])}for(const l of['','-ad']){go('y'+k+l,P||H.han&&d&&hic);H.han&&m.setFilter('y'+k+l,['all',l?['==',['get','v'],0]:true,P?true:['all',['==',['get','v'],0],['in',['get','tur'],['literal',H.han]]]])}
  if(J.i){go('ei'+k,ada&&y>=H.y&&y<1977);m.setPaintProperty('ei'+k,'fill-color',kara);for(const l of['er','et','et2'])go(l+k,d&&hic)}
  const q=['get',en()?'en':'tr'];m.setLayoutProperty('s'+k+'-ad','text-field',q);m.setLayoutProperty('y'+k+'-ad','text-field',q)}
 return{J,ciz}}
