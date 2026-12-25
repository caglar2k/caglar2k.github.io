// 1876 plani (Lamec Saad): yapi adalari, sokak adlari, numarali yerler ve planin kendisi. Yalniz gerekince iner.
import {S,V,KOK,al,en} from './cekirdek.js';
const Y0=['Duz Regular','Segoe UI','Roboto','Helvetica Neue','Arial'],Y1=['Kalin Bold',...Y0.slice(1)],Z=(...a)=>['interpolate',['linear'],['zoom'],...a];
/* tur: [renk, tr, en] */
export const TUR={Cami:['#2f7d4a','Cami','Mosque'],Tekke:['#2f7d4a','Tekke','Dervish lodge'],Kilise:['#7a4fa3','Kilise','Church'],Misyon:['#7a4fa3','Misyon','Mission'],Sinagog:['#2458a6','Sinagog','Synagogue'],Han:['#c0621c','Han','Inn (khan)'],'Çarşı':['#c0621c','Çarşı','Bazaar'],Hamam:['#168a8f','Hamam','Bathhouse'],Hastane:['#b5342b','Hastane','Hospital'],'Darülaceze':['#b5342b','Darülaceze','Almshouse'],Yetimhane:['#a58100','Yetimhane','Orphanage'],Okul:['#a58100','Okul','School'],'Müze':['#a58100','Müze','Museum'],'İdare':['#a58100','İdare ve kamu','Public service'],Tiyatro:['#a58100','Tiyatro','Theatre'],Konsolosluk:['#3b4a52','Konsolosluk','Consulate'],Banka:['#9a5470','Banka','Bank'],'Otel ve lokanta':['#9a5470','Otel ve lokanta','Hotel or restaurant'],'Birahane ve kahve':['#9a5470','Birahane ve kahve','Beer hall or café'],'Kulüp':['#9a5470','Kulüp','Club'],'Vapur acentesi ve posta':['#2f7391','Vapur acentesi ve posta','Steamship agency or post'],'Mezarlık':['#5b6f78','Mezarlık','Cemetery']};
const B=[27.1095,38.40022,27.17963,38.45296];
export async function kur(m){
 const[J,A]=await Promise.all([al('1876/plan.json'),al('icerik/ad1876.json')]);
 const coz=e=>{const r=[];let x=0,y=0;for(let i=0;i<e.length;i+=2){x+=e[i];y+=e[i+1];r.push([J.o[0]+x/1e6,J.o[1]+y/1e6])}r.push(r[0]);return r},F=f=>({type:'FeatureCollection',features:f}),f_=(properties,type,coordinates)=>({type:'Feature',properties,geometry:{type,coordinates}});
 m.addSource('ada',{type:'geojson',tolerance:.15,data:F(J.a.map(([t,s,z,...h])=>f_({t,s},'Polygon',h.map(coz))))});
 m.addSource('s76',{type:'geojson',data:F(J.s.map(([i,...c])=>{const a=A.s['s'+i],k=[];for(let q=0;q<c.length;q+=2)k.push([c[q],c[q+1]]);if(k[0][0]>k.at(-1)[0])k.reverse();return a&&f_({k:'s'+i,tr:a[1],en:a[0],h:a[2]?1:0},'LineString',k)}).filter(Boolean))});
 m.addSource('y76',{type:'geojson',data:F(J.y.map(([no,x,y])=>{const a=A.y[no];return a&&f_({no,tur:a[0],en:a[1],tr:a[2],h:a[3]?1:0,r:(TUR[a[0]]||['#5b6f78'])[0]},'Point',[x,y])}).filter(Boolean))});
 const g={visibility:'none'};
 m.addLayer({id:'ada',type:'fill',source:'ada',minzoom:12.3,layout:g,paint:{'fill-color':['match',['get','t'],1,'#a4513f','#cf9d7c'],'fill-outline-color':'#7b4a35','fill-opacity':Z(12.3,.55,13.5,.92)}},'yangin');
 m.addLayer({id:'s76-c',type:'line',source:'s76',minzoom:14,layout:g,paint:{'line-color':'#000','line-width':14,'line-opacity':0}},'yangin');
 m.addLayer({id:'s76-ad',type:'symbol',source:'s76',minzoom:14.6,layout:{...g,'symbol-placement':'line','symbol-spacing':330,'text-field':'','text-font':Y1,'text-size':Z(14.6,11,17,14),'text-max-angle':40,'text-padding':1},paint:{'text-color':'#4a2417','text-halo-color':'#fff8e6','text-halo-width':2}},'yapi-ad');
 m.addLayer({id:'y76',type:'circle',source:'y76',minzoom:14,layout:g,paint:{'circle-radius':Z(14,2.6,17,6),'circle-color':['get','r'],'circle-stroke-color':'#fff8e6','circle-stroke-width':1.4}},'yapi');
 m.addLayer({id:'y76-ad',type:'symbol',source:'y76',minzoom:16.1,layout:{...g,'text-field':'','text-font':Y0,'text-size':Z(16,11.5,18,13.5),'text-variable-anchor':['top','bottom','left','right'],'text-radial-offset':.75,'text-max-width':9},paint:{'text-color':['get','r'],'text-halo-color':'#fff8e6','text-halo-width':1.8}},'s76-ad');
 let im='';const go=(l,v)=>m.setLayoutProperty(l,'visibility',v?'visible':'none');
 /* y: yil, plan: katman acik, op: saydamlik, ada: adalar istendi, uc: 3B sahne acik */
 function ciz({y,plan,op,ada,uc}){const d=y>=1876&&y<1950&&ada,i=[d&&Math.floor(y*50),plan,op,uc,S.dil].join();if(i==im)return;im=i;
  if(plan&&!m.getSource('p76')){m.addSource('p76',{type:'raster',tiles:[KOK+'1876/k/{z}/{x}/{y}.webp?v='+V],tileSize:512,minzoom:11,maxzoom:17,bounds:B,attribution:'Plan de Smyrne, Lamec Saad, 1876'});m.addLayer({id:'p76',type:'raster',source:'p76',minzoom:11.5,paint:{'raster-fade-duration':120}},'ada')}
  if(m.getLayer('p76')){go('p76',plan);m.setPaintProperty('p76','raster-opacity',op)}
  go('ada',d&&!plan&&!uc);if(d)m.setFilter('ada',['>',['get','s'],y]);const s=d||plan;for(const l of['s76-c','s76-ad'])go(l,s);for(const l of['y76','y76-ad'])go(l,plan);
  const k=['get',en()?'en':'tr'];m.setLayoutProperty('s76-ad','text-field',k);m.setLayoutProperty('y76-ad','text-field',k)}
 return{J,ciz,gorunur:y=>y>=1876&&y<1950,kutu:B}}
