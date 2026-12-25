// Zaman seridi: yana kayar, oynatma cizgisi ortada durur. Ustte cetvel (arkasindaki su o gunku deniz seviyesi), altinda bitisik donemler, olaylar ve kisiler.
import {$,S,VR,DON,OL,KISI,YON,DR,OT,SEV,lin,L,T,ad,yuv,tarih,once,en,dar,az,kac,turu} from './cekirdek.js';
let EK=[],TOP=0,W=0,yazilan=-1,oy=0,suruk=null,kisiAc=true,yonAc=true,tum=false,GK=[];const din={};
export const kur=o=>Object.assign(din,o);
export const poz=y=>lin(EK,y,0,1),yil=x=>lin(EK,x,1,0);
const gen=(s,f)=>{const c=gen.c||(gen.c=document.createElement('canvas').getContext('2d'));c.font=f+' "Source Sans 3",system-ui,sans-serif';return c.measureText(s).width};
/* eksen: kart eni olay sayisina gore; kart icinde yarisi zaman, yarisi olay sirasi */
function eksen(){EK=[];let x=0;const k=dar()?1:1.22;for(const d of DON){const b=Math.min(d.b,2026.98),O=OL.filter(o=>o.a>=d.a&&o.a<b).sort((p,q)=>p.a-q.a),w=k*Math.max(dar()?132:150,74+O.length*(dar()?122:104));d._x=x;d._w=w;EK.push([d.a,x]);O.forEach((o,i)=>EK.push([o._y=o.a+1e-4*(i+1),x+w*(.42*(o.a-d.a)/(b-d.a)+.58*(i+1)/(O.length+1))]));x+=w}EK.push([2026.98,x]);TOP=x}
export function ciz(){const kap=$('serit');W=kap.clientWidth;if(!W)return;eksen();const ic=$('ray');ic.style.width=TOP+W+'px';ic.style.setProperty('--y',W/2+'px');
 // cetvel: donem baslangiclari kalin, aralara sigdikca yuvarlak yillar; arkada deniz seviyesi
 const H=dar()?40:46,Y=s=>3+(4-s)/136*(H-5);let p='';for(let x=0;x<=TOP;x+=5)p+=(x?'L':'M')+x+' '+Y(lin(SEV,yil(x))).toFixed(1);
 const B=[],C=[],yer=(D,a,b)=>D.every(([c,d])=>b<c||a>d),yaz_=(y,t,k)=>{const x=poz(y),g=gen(t,(k?'700':'600')+' 13px')/2,a=x-g,b=x+g,u=a<4?[4,4+2*g,'start']:b>TOP-4?[TOP-4-2*g,TOP-4,'end']:[a,b,'middle'];if(!yer(B,u[0]-9,u[1]+9))return false;B.push([u[0],u[1]]);C.push([x-2.5,x+2.5]);et+=`<path class="${k?'d':'a'}" d="M${x.toFixed(1)} ${H}v-${k?13:10}"/><text class="${k?'k':''}" x="${(u[2]=='middle'?x:u[2]=='start'?u[0]:u[1]).toFixed(1)}" y="${H-17}" text-anchor="${u[2]}">${t}</text>`;return true};let et='';
 yaz_(2026.97,en()?'today':'bugün',1);for(const d of DON)if(!yaz_(d.a,ad(d.a),1)){const x=poz(d.a);C.push([x-2.5,x+2.5]);et+=`<path class="d" d="M${x.toFixed(1)} ${H}v-13"/>`}
 // milattan once -1 kaymasi yok: ad() yila gore yazar; 0 yili yoktur
 // bir adim ancak o bolgede her yili sigiyorsa yazilir; boylece 1060 gibi tek kalan yillar cikmaz
 for(const a of[50000,10000,5000,1000,500,100,50,20,10])for(let y=Math.ceil(DON[0].a/a)*a;y<2026;y+=a){if(!y||y<-20000&&a<5000||y<-3000&&a<500)continue;const t=ad(y),g=gen(t,'600 13px')+10;if(a<100&&(poz(y)-poz(y-a)<g||poz(y+a)-poz(y)<g||y<0&&a<50))continue;yaz_(y,t,0)}
 for(const a of[10000,5000,1000,500,100,50,10,5,1])for(let y=Math.ceil(Math.max(DON[0].a,a<100?-1000:-1e9)/a)*a;y<2026;y+=a){const x=poz(y);if(y&&yer(C,x-4,x+4)){C.push([x,x]);et+=`<path class="i" d="M${x.toFixed(1)} ${H}v-5"/>`}}
 $('su').innerHTML=`<svg width="${TOP}" height="${H}" viewBox="0 0 ${TOP} ${H}" aria-hidden="true"><path class="s" d="${p}L${TOP} ${H}L0 ${H}Z"/><path class="c" d="${p}"/><path class="b" d="M0 ${Y(0)}H${TOP}"/>${et}</svg>`;
 // yapi yogunlugu: donem kutularinin tabaninda
 const G=9,h={};VR.n.forEach(n=>{if(n.t=='yapi'){const i=Math.floor(poz(n.a)/G);h[i]=(h[i]||0)+1}});const yog=`<svg width="${TOP}" height="11" aria-hidden="true">${Object.entries(h).map(([i,v])=>{const u=Math.min(11,2+v*1.6);return`<rect x="${i*G}" y="${11-u}" width="${G-2}" height="${u}"/>`}).join('')}</svg>`;
 $('kartlar').innerHTML=DON.map((d,i)=>`<button data-i="${i}" title="${kac(L(d.ad)+', '+ad(d.a))}" style="left:${d._x}px;width:${d._w}px;--r:${DR[d.id]}"><span>${kac(L(d.ad).replace(/ \(.*/,''))}</span></button>`).join('')+yog;
 // yoneticiler: donemlerin altinda, onlara bitisik
 $('yon').hidden=!yonAc;if(yonAc)$('yon').innerHTML=YON.map((q,i)=>{const x=poz(q.x0),w=poz(q.x1)-x,t=L(q.ad).replace(/ \(.*/,''),g=gen(t,'600 13px')+10;q.dar=w<g;return`<button data-y="${i}" class="${i%2?'t':''}" ${q.dar?'tabindex="-1" ':''}title="${kac(L(q.ad)+', '+ad(q.bas)+' – '+ad(q.son))}" style="left:${x.toFixed(1)}px;width:${w.toFixed(1)}px;--r:${q.r}">${q.dar?'':`<span>${kac(t)}</span>`}</button>`}).join('');yk=-2;
 // olaylar
 const n=dar()?1:2,OX=OL.map(o=>({o,x:poz(o._y)})).sort((a,b)=>a.x-b.x);$('olaylar').innerHTML=OX.map(({o,x},i)=>{const t=L(o.ad),s=OX[i+n]?OX[i+n].x-x-26:400;return`<button data-id="${o.id}" title="${kac(t)}" style="left:${x-7}px;top:${i%n*22}px;--r:${OT[turu(o)[1]][0]}"><i></i><span style="max-width:${Math.max(0,s)}px">${kac(t)}</span></button>`}).join('');
 // kisiler
 // herkes bir satira yerlesir; ilk satirlar gorunur, gerisi "+n kisi" dugmesiyle acilir
 const K=$('kisiler');K.hidden=!kisiAc;GK=[];if(kisiAc){const R=[],sn=dar()?2:3;K.innerHTML=[...KISI].sort((a,b)=>a.o-b.o).map(q=>{const x=poz(q.a),w=Math.max(4,poz(q.b+.9)-x),t=L(q.ad),g=gen(t,'600 13px')+12,b=Math.max(x+w,w>=g?0:x+w+g);let k=R.findIndex(r=>r.every(([c,d])=>b+5<c||x-5>d));if(k<0)k=R.push([])-1;R[k].push([x,b]);if(k>=sn)GK.push([x,b]);return`<button data-id="${q.id}" ${k>=sn&&!tum?'tabindex="-1" ':''}class="${w>=g?'ic':''}" style="left:${x}px;width:${w}px;top:${k*18}px"><span>${kac(t)}</span></button>`}).join('');K.style.height=(tum?R.length:sn)*18+'px'}
 yaz(S.x=poz(S.y),1);sy='';bas()}
/* konum: S.y ve S.x tek dogru kaynak; kaydirma onu izler */
function yaz(x,z){x=Math.max(0,Math.min(TOP,x));const e=$('serit');if(z||Math.abs(e.scrollLeft-x)>.8){yazilan=x;e.scrollLeft=x;yazilan=e.scrollLeft}}
export function git(y,{yumusak=false}={}){dur();const h=poz(y);if(yumusak&&!az&&Math.abs(h-S.x)<2600){const b=S.x,t0=performance.now(),s=Math.min(900,260+Math.abs(h-b)*.6);cancelAnimationFrame(git.r);const f=t=>{const k=Math.min(1,(t-t0)/s),e=k<.5?2*k*k:1-2*(1-k)*(1-k);S.x=b+(h-b)*e;S.y=k<1?yil(S.x):y;yaz(S.x);bas();din.ciz(k<1?'git':'son');if(k<1)git.r=requestAnimationFrame(f)};git.r=requestAnimationFrame(f)}else{cancelAnimationFrame(git.r);S.y=y;S.x=h;yaz(h);bas();din.ciz('son')}}
let sy='',kt='',yk=-2;
function yonSay(){const i=yonAc?YON.findIndex(q=>S.y>=q.x0&&S.y<q.x1):-1;if(i==yk)return;const B=$('yon').children;B[yk]&&B[yk].classList.remove('su-an');yk=i;const e=$('yonA'),q=YON[i];if(q){B[i].classList.add('su-an');e.textContent=L(q.ad).replace(/ \(.*/,'');e.style.setProperty('--r',q.r)}e.hidden=!q||!q.dar}
function kisiSay(){const n=kisiAc?GK.filter(([a,b])=>b>S.x-W/2&&a<S.x+W/2).length:0,t=!kisiAc?'':tum?(en()?'Fewer people':'Kişileri daralt'):n?'+'+n+(en()?(n>1?' people':' person'):' kişi'):'';if(t==kt)return;kt=t;const b=$('kisiT');b.hidden=!t;b.textContent=t;b.setAttribute('aria-expanded',tum)}
export function bas(){kisiSay();yonSay();const t=ad(yuv(S.y));if(sy!=t+S.dil){sy=t+S.dil;$('yil').textContent=t;$('once').textContent=once(S.y);$('serit').setAttribute('aria-valuetext',t)}$('serit').setAttribute('aria-valuenow',Math.round(S.x));const s=lin(SEV,S.y),d=Math.abs(s)<.05?'0 m':(s<0?'−':'+')+Math.abs(s).toFixed(Math.abs(s)<10?1:0).replace('.',en()?'.':',')+' m';if($('sev').textContent!=d)$('sev').textContent=d;
 const i=DON.findIndex(q=>S.y>=q.a&&S.y<q.b);document.querySelectorAll('#kartlar button').forEach((b,k)=>b.classList.toggle('su-an',k==i))}
export const donemNo=()=>DON.findIndex(q=>S.y>=q.a&&S.y<q.b);
/* oynat */
export const oynuyor=()=>!!oy;
export function dur(){cancelAnimationFrame(oy);oy=0;cancelAnimationFrame(git.r);$('oyna').setAttribute('aria-pressed',false);$('oyna').setAttribute('aria-label',en()?'Play':'Oynat')}
export function oynat(){if(oy)return dur();if(S.x>=TOP-1)S.x=0;$('oyna').setAttribute('aria-pressed',true);$('oyna').setAttribute('aria-label',en()?'Pause':'Durdur');let t0=performance.now();const f=t=>{S.x=Math.min(TOP,S.x+Math.min(90,t-t0)*.05);t0=t;S.y=yil(S.x);yaz(S.x);bas();din.ciz('oynat');if(S.x<TOP)oy=requestAnimationFrame(f);else dur()};oy=requestAnimationFrame(f)}
export const kisiler=a=>{kisiAc=a;ciz()},yoneticiler=a=>{yonAc=a;ciz()};
$('yonA').onclick=()=>YON[yk]&&din.yonetici(YON[yk]);
$('kisiT').onclick=()=>{tum=!tum;kt='';ciz()};
/* girdiler */
{const e=$('serit');let r=0;e.addEventListener('scroll',()=>{if(Math.abs(e.scrollLeft-yazilan)<1.6)return;yazilan=-9;if(oy)dur();cancelAnimationFrame(git.r);S.x=Math.max(0,Math.min(TOP,e.scrollLeft));S.y=yil(S.x);bas();if(!r)r=requestAnimationFrame(()=>{r=0;din.ciz('kay')});clearTimeout(e.b);e.b=setTimeout(()=>din.ciz('son'),160)},{passive:true});
 e.addEventListener('wheel',v=>{if(Math.abs(v.deltaX)>Math.abs(v.deltaY))return;v.preventDefault();e.scrollLeft+=v.deltaY*.8},{passive:false});
 e.addEventListener('pointerdown',v=>{if(v.pointerType!='mouse'||v.button)return;suruk={x:v.clientX,s:e.scrollLeft,h:0}});
 addEventListener('pointermove',v=>{if(!suruk)return;const d=v.clientX-suruk.x;if(Math.abs(d)>4)suruk.h=1;if(suruk.h){e.classList.add('sur');e.scrollLeft=suruk.s-d}});
 addEventListener('pointerup',()=>{if(suruk&&suruk.h)e.engel=performance.now()+60;suruk=null;e.classList.remove('sur')});
 e.addEventListener('click',v=>{if(performance.now()<(e.engel||0))return;const b=v.target.closest('button');if(!b)return;if(b.dataset.y)din.yonetici(YON[b.dataset.y]);else if(b.dataset.i)din.donem(DON[b.dataset.i]);else din.sec(b.dataset.id)});
 e.addEventListener('keydown',v=>{const d={ArrowRight:18,ArrowLeft:-18,PageDown:180,PageUp:-180,Home:-1e6,End:1e6}[v.key];if(d&&v.target==e){v.preventDefault();e.scrollLeft+=d}});
 let g=0;new ResizeObserver(()=>{if(e.clientWidth!=g){g=e.clientWidth;ciz()}}).observe(e)}
