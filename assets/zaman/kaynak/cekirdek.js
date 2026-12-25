// Ortak cekirdek: dil, zaman ekseni, deniz seviyesi, veri yukleme. Iki gorunum de (2B ve 3B) bunu kullanir.
export const V=document.documentElement.dataset.v,KOK=new URL('assets/zaman/',document.baseURI).href;
export const al=async(p,k=KOK)=>{const r=await fetch(k+p+'?v='+V);if(!r.ok)throw new Error(p+' '+r.status);return r.json()};
export const $=i=>document.getElementById(i);
export const [VR,IC]=await Promise.all([al('veri.json'),al('icerik/icerik.json')]);
/* dil */
export const S={dil:'tr',y:0,x:0,uc:null};
try{S.dil=localStorage.getItem('site-lang')=='en'?'en':'tr'}catch(e){}
export const en=()=>S.dil=='en',L=a=>a[en()?1:0];
export const TIP=[['cami','#2f7d4a','Cami, mescit','Mosque'],['kilise','#7a4fa3','Kilise','Church'],['sinagog','#2458a6','Sinagog','Synagogue'],['han','#c0621c','Han, çarşı','Inn, bazaar'],['hamam','#168a8f','Hamam','Bathhouse'],['cesme','#4aa3df','Çeşme, sebil, su yapısı','Fountain, waterwork'],['kamu','#a58100','Kamu, okul, müze, sahne','Public, school, museum, stage'],['ticaret','#9a5470','Otel, banka, atölye, konak','Hotel, bank, workshop, mansion'],['antik','#a2391f','Antik yapı','Ancient building'],['anit','#3b4a52','Anıt, kule','Monument, tower']];
export const OT={doga:['#2b7fa3','Doğa','Nature'],deprem:['#c0392b','Afet','Disaster'],savas:['#5a4a8a','Savaş','War'],yonetim:['#2f6b57','Yönetim','Rule'],yapim:['#a58100','Yapım','Building']};
export const KT={iyon:['#1d5fa6','İyon kenti','Ionian city'],aiol:['#2f7d4a','Aiol kenti','Aeolian city']};
const EK={...Object.fromEntries(TIP.map(t=>[t[2],t[3]]))};
export const T=s=>en()&&(EK[s]||VR.en[s])||s;
/* icerik: notlardan gelen kayitlar */
export const N=IC.n,nid=new Map(N.map(n=>[n.id,n])),turu=n=>n.t.split(':');
export const DON=N.filter(n=>n.t=='donem'),OL=N.filter(n=>turu(n)[0]=='olay'),KENT=N.filter(n=>turu(n)[0]=='kent'),KISI=N.filter(n=>n.t=='kisi'),ANL=IC.d;
export const DR={'don-sonbuzularasi':'#4f9a86','don-buzulcagi':'#6d8fb0','don-doruk':'#4d8bab','don-erime':'#3b7d9f','don-gencdryas':'#5d7fa0','don-mezolitik':'#a5815a','don-neolitik':'#7c8f4e','don-kalkolitik':'#b0702f','don-tunc':'#94722a','don-demir':'#6b6f76','don-arkaik':'#a65640','don-klasik':'#bb7b3c','don-helenistik':'#4f7f8f','don-roma':'#993a34','don-bizans':'#6d5590','don-aydin':'#3e7d68','don-osmanli':'#2f6b57','don-cumhuriyet':'#b5342b'};
/* deniz seviyesi (m): Spratt ve Lisiecki 2016; MÖ 18.000'den sonra Lambeck vd. 2014 ve Bornova sondajlari */
export const SEV=[[-127000,-13],[-124000,-13],[-121000,1],[-118000,3],[-115000,-14],[-112000,-34],[-109000,-47],[-106000,-44],[-103000,-34],[-100000,-25],[-97000,-17],[-94000,-28],[-91000,-42],[-88000,-44],[-85000,-43],[-82000,-31],[-79000,-31],[-76000,-29],[-73000,-33],[-70000,-47],[-67000,-68],[-64000,-82],[-61000,-85],[-58000,-85],[-55000,-83],[-52000,-70],[-49000,-63],[-46000,-77],[-43000,-74],[-40000,-76],[-37000,-90],[-34000,-99],[-31000,-97],[-28000,-106],[-25000,-118],[-22000,-130],[-18000,-130],[-17000,-121],[-15000,-114],[-13000,-107],[-12300,-103],[-12000,-87],[-11000,-83],[-9500,-77],[-9300,-56],[-9000,-49],[-8000,-38],[-7000,-28],[-6200,-19],[-5900,-12],[-5600,-8],[-5000,-5],[-4500,-1],[-4000,0],[-3000,-.1],[-2500,-.6],[-2000,-1.3],[-1200,-2],[-800,-1.7],[-300,-.7],[0,-.4],[1000,-.2],[2026,0]];
export const lin=(A,x,a=0,b=1)=>{if(x<=A[0][a])return A[0][b];for(let i=1;i<A.length;i++)if(x<=A[i][a]){const p=A[i-1],q=A[i];return p[b]+(q[b]-p[b])*(x-p[a])/((q[a]-p[a])||1)}return A[A.length-1][b]};
/* yazim */
const bin=v=>v>=10000?v.toLocaleString(S.dil):''+v;
export const ad=y=>en()?(y<=0?bin(Math.max(1,-y))+' BC':y<1000?'AD '+y:''+y):(y<=0?'MÖ '+bin(Math.max(1,-y)):y<1000?'MS '+y:''+y);
export const yuv=y=>{y=Math.floor(y+1e-4);return y<-30000?Math.round(y/1000)*1000:y<-3000?Math.round(y/100)*100:y<1400?Math.round(y/10)*10:y};
const AY=[['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'],['January','February','March','April','May','June','July','August','September','October','November','December']];
export const tarih=n=>{if(n.g){const[y,a,g]=n.g.split('-').map(Number);return g+' '+AY[en()?1:0][a-1]+' '+y}const a=ad(Math.floor(n.a));return n.b&&n.t=='donem'?a+' – '+(n.b>2026?(en()?'today':'bugün'):ad(n.b)):turu(n)[0]=='kisi'?a+' – '+ad(n.b):n.b&&n.b<2100&&turu(n)[0]=='olay'?a+' – '+ad(n.b):a};
export const once=y=>{const g=2026-Math.floor(y+1e-4),s=(g>3000?Math.round(g/100)*100:g>200?Math.round(g/10)*10:Math.round(g)).toLocaleString(S.dil);return g<1?(en()?'today':'bugün'):s+(en()?' years ago':' yıl önce')};
export const gor=(p,y)=>y>=p.a&&y<=(p.b??9999)+.99;
export const az=matchMedia('(prefers-reduced-motion:reduce)').matches,dar=()=>innerWidth<=760,dokun=matchMedia('(pointer:coarse)').matches;
export const kac=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* yoneticiler: [devlet, ad, ad_en, bas, son, bantta, izmir, izmir_en]; bant bitisiktir, ayni yil basa gecenler o yili paylasir */
const YR={Roma:['#993a34','Roman'],Bizans:['#6d5590','Byzantine'],'Aydınoğulları':['#3e7d68','Aydınids'],'Osmanlı':['#2f6b57','Ottoman']};
export const YON=(IC.y||[]).map(q=>({d:q[0],ad:[q[1],q[2]],bas:q[3],son:q[4],a:q[5]??q[3],m:[q[6],q[7]],r:(YR[q[0]]||['#5b6f78'])[0],de:(YR[q[0]]||[0,q[0]])[1]}));
YON.forEach((q,i)=>{let n=1,k=0;for(let j=i-1;j>=0&&Math.floor(YON[j].a)==q.a;j--)k++;for(let j=i+1;j<YON.length&&YON[j].a==q.a;j++)n++;q.x0=q.a+(k?k/(n+k):0)});YON.forEach((q,i)=>q.x1=YON[i+1]?YON[i+1].x0:1922.83);
