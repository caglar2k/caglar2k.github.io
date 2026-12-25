// Bilgi karti: tek kutu. Donem, olay, yer ve kisi hep burada acilir; haritada ayrica acilir pencere yoktur, bu yuzden ust uste binmez.
import {$,S,N,nid,DON,OL,ANL,OT,KT,TIP,L,T,al,ad,tarih,once,en,kac,turu,V,KOK,dar} from './cekirdek.js';
let su=null,acik=true,buyuk=false;const din={};export const kur=o=>Object.assign(din,o);
const g_=(f,b)=>KOK+'icerik/g/'+f+'-'+b+'.webp?v='+V;
const tur=n=>{const[a,b]=turu(n);return a=='olay'?[OT[b][0],en()?OT[b][2]:OT[b][1]]:a=='kent'?[KT[b][0],en()?KT[b][2]:KT[b][1]]:a=='kisi'?['#2f7391',en()?'Person':'Kişi']:a=='yer'?['#a2391f',en()?'Place':'Yer']:['#5b6f78',en()?'Period':'Dönem']};
const bos=()=>$('kart').hidden=true;
export const gorunen=()=>$('kart').hidden?null:$('kart');
export const secili=()=>su&&su.sabit?su.n:null;
/* icerik ciz */
function yaz(){const k=$('kart');if(!acik||!su)return bos();k.hidden=false;const n=su.n,u=n&&n.u;k.classList.toggle('buyuk',buyuk&&!!u);
 const[r,ad_]=n?tur(n):[su.r||'#5b6f78',su.tur||''];k.style.setProperty('--r',r);
 $('kTur').textContent=[ad_,su.tarih||(n?tarih(n):'')].filter(Boolean).join(', ');$('kAd').textContent=su.ad||L(n.ad);$('kMetin').textContent=su.m||(n?L(n.k):'');
 const im=$('kGor');if(n&&n.r){im.hidden=false;const s=g_(n.r[0],'k');if(im.dataset.s!=s){im.dataset.s=s;im.src=s;im.alt=L(n.ad)}}else im.hidden=true;
 k.classList.toggle('gorselli',!im.hidden);$('kAc').hidden=!u;$('kAc').textContent=buyuk&&u?(en()?'Shorten':'Kısalt'):(en()?'Read more':'Ayrıntıyı oku');$('kAc').setAttribute('aria-expanded',buyuk&&!!u);
 $('kGit').hidden=!(n&&n.c);$('kGit').textContent=en()?'Show on map':'Haritada göster';
 if(buyuk&&u)uzun(n);else{$('kUzun').innerHTML='';$('kUzun').dataset.id=''}
 din.boy&&din.boy()}
async function uzun(n){const d=$('kUzun'),i=n.id+S.dil;if(d.dataset.id==i)return;d.dataset.id=i;d.innerHTML='<p class="yuk">…</p>';let q;try{q=await al('icerik/d/'+n.id+'.json')}catch(e){d.innerHTML='<p>'+(en()?'The text could not be loaded. Check your connection and open the card again.':'Metin yüklenemedi. Bağlantını denetleyip kartı yeniden aç.')+'</p>';d.dataset.id='';return}
 if(d.dataset.id!=i)return;const kn=(k,t)=>k?`<small>${k[0]&&!t.includes(k[0].slice(0,5))?kac(k[0])+', ':''}<a href="${kac(k[2])}" target="_blank" rel="noopener">${kac(k[1])}</a></small>`:'';
 d.innerHTML=(q.r.length?'<div class="gal">'+q.r.map(r=>`<figure><button type="button" data-b="${g_(r.f,'b')}" aria-label="${en()?'Enlarge picture':'Resmi büyüt'}"><img loading="lazy" decoding="async" src="${g_(r.f,'b')}" width="${r.w}" height="${r.h}" alt="${kac(L(r.t))}"></button><figcaption>${kac(L(r.t))} ${kn(r.k,L(r.t))}</figcaption></figure>`).join('')+'</div>':'')+'<div class="oku">'+L(q.m)+'</div>'+donemEk(n)+(q.s.length?`<h3>${en()?'Sources':'Kaynaklar'}</h3><ul class="kay">${q.s.map(s=>'<li>'+s+'</li>').join('')}</ul>`:'');$('kart').scrollTop=0}
/* donem kartina o donemin olaylari eklenir */
function donemEk(n){if(n.t!='donem')return'';const O=OL.filter(o=>o.a>=n.a&&o.a<n.b).sort((a,b)=>a.a-b.a);return O.length?`<h3>${en()?'Events of this period':'Bu dönemin olayları'}</h3><ul class="olist">${O.map(o=>`<li><button type="button" data-id="${o.id}" style="--r:${OT[turu(o)[1]][0]}"><b>${kac(L(o.ad))}</b> <span>${kac(tarih(o))}</span></button></li>`).join('')}</ul>`:''}
/* disaridan */
export function ac(n,{buyut=false,sabit=true}={}){acik=true;su={n,sabit};if(buyut)buyuk=true;else if(sabit&&!buyuk)buyuk=false;yaz()}
export function yapi(q){acik=true;const t=TIP.find(t=>t[0]==q.tp),n=q.id&&nid.get(q.id);if(n)return ac(n);buyuk=false;su={sabit:1,ad:T(q.ad),tarih:T(q.yil||''),tur:t?T(t[2]):'',r:t?t[1]:'#7c5a3c',m:q.g=='düşük'?(en()?'The date is uncertain.':'Tarihi kesin değil.'):''};yaz()}
export const yonetici=q=>serbest({ad:L(q.ad),tur:(en()?'Ruler, ':'Yönetici, ')+(en()?q.de:q.d),tarih:ad(q.bas)+(q.bas==q.son?'':' – '+ad(q.son)),r:q.r,m:L(q.m)||''});
export function serbest(o){acik=true;buyuk=false;su={sabit:1,...o};yaz()}
/* zaman ilerledikce: olay anindaysa olay, degilse donem anlatimi */
export function zaman(){if(!acik||su&&su.sabit&&!su.gecici)return;const y=S.y,d=DON.find(q=>y>=q.a&&y<q.b);let a=null;for(const q of ANL)if(q.y<=y+.5&&q.y>=d.a-1)a=q;const i=(a?a.y:d.id)+S.dil+d.id;if(su&&su.i==i&&!su.sabit)return;su={i,n:d,ad:a?L(a.b):L(d.ad),m:a?L(a.m):L(d.k),tarih:a?L(d.ad)+' · '+ad(a.y):tarih(d)};if(su.tarih)su.tarih=su.tarih.replace(' · ',', ');yaz()}
export const birak=()=>{if(su&&su.sabit){su=null;buyuk=false;zaman()}};
export const kapat=()=>{acik=false;su=null;buyuk=false;bos();$('bilgiAc').hidden=false;din.boy&&din.boy()};
export const ackapa=()=>{acik=true;$('bilgiAc').hidden=true;zaman()};
export const acikMi=()=>acik;
export const dil=()=>{if(su&&!su.sabit){su=null;zaman()}else yaz();$('kKapat').setAttribute('aria-label',en()?'Close':'Kapat')};
$('kAc').onclick=()=>{buyuk=!buyuk;if(buyuk&&su&&!su.sabit)su={n:su.n,sabit:1};yaz();if(!buyuk)$('kart').scrollTop=0};
$('kGit').onclick=()=>{if(dar()&&buyuk){buyuk=false;yaz()}din.git(su.n)};
$('kKapat').onclick=kapat;$('kGor').onclick=()=>{if(su.n&&su.n.u){buyuk=true;if(!su.sabit)su={n:su.n,sabit:1};yaz()}};
$('kUzun').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.id)return din.sec(b.dataset.id);const D=$('buyukR');D.querySelector('img').src=b.dataset.b;D.querySelector('img').alt=b.querySelector('img').alt;D.showModal()});
$('buyukR').onclick=()=>$('buyukR').close();
/* telefonda karti yukari cekince buyur, asagi cekince kuculur */
{let y0=null;const k=$('kart');k.addEventListener('touchstart',e=>{y0=k.scrollTop<=0?e.touches[0].clientY:null},{passive:true});k.addEventListener('touchend',e=>{if(y0===null)return;const d=e.changedTouches[0].clientY-y0;y0=null;if(d<-50&&!buyuk&&su&&su.n&&su.n.u){buyuk=true;if(!su.sabit)su={n:su.n,sabit:1};yaz()}else if(d>70&&buyuk){buyuk=false;yaz()}else if(d>70)kapat()},{passive:true})}
