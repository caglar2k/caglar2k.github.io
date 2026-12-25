/* İzmir SHD sayfası: grafikler data/shd/shd.json, haritalar data/shd/harita.json dosyasından çizilir. Dış kütüphane yok. */
(() => {
"use strict";
const AY = ["Oca","Şub","Mar","Nis","May","Haz","Tem","Ağu","Eyl","Eki","Kas","Ara"];
const AYU = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
const YONTEM = {
  yuzdelik: ["Yüzdelik eşik (P90)", "Tmax ve Tmin yazın en sıcak %10'unda, en az 5 gün"],
  mutlak:   ["Mutlak eşik", "Tmax > 35 °C ve Tmin > 20 °C, en az 3 gün"],
  anomali:  ["Anomali eşiği (MGM)", "Tmax veya Tmin normalin en az 5 °C üstünde, en az 5 gün"],
  gorunen:  ["Görünen sıcaklık", "Tapp ve Tmin yazın en yüksek %10'unda, en az 2 gün"],
  xclim:    ["Yalnız gündüz (xclim, P90)", "Tmax yazın en sıcak %10'unda, en az 5 gün"],
};
const METRIK = {gun: ["Yıllık SHD günü", "gün"], sayi: ["Yıllık SHD sayısı", "olay"], uzun: ["Yılın en uzun SHD'si", "gün"]};
const GUN = 864e5;
let V, H, bas;
const YENILE = [], SURE_SEC = [];   // süre değişince yeniden çizilecekler ve eşitlenecek kutular
const f = (x, o = 0) => x.toLocaleString("tr-TR", {minimumFractionDigits: o, maximumFractionDigits: o});
const isaret = (x, o = 1) => (x > 0 ? "+" : x < 0 ? "−" : "") + f(Math.abs(x), o);
const ort = a => a.reduce((t, x) => t + x, 0) / a.length;
const utc = s => Date.parse(s + "T00:00:00Z");
const tarih = (t, yil = true) => { const d = new Date(t); return `${d.getUTCDate()} ${AYU[d.getUTCMonth()]}${yil ? " " + d.getUTCFullYear() : ""}`; };
const aralik = o => { const a = new Date(utc(o.b)), b = new Date(utc(o.s));
  return a.getUTCMonth() === b.getUTCMonth() ? `${a.getUTCDate()}–${tarih(b)}` : `${tarih(a, false)} – ${tarih(b)}`; };
const sira = t => Math.round((t - bas) / GUN);
const kismi = y => y > V.son_tam_yil;

function h(ad, oz = {}, ...cocuk) {
  const e = document.createElement(ad);
  for (const [k, v] of Object.entries(oz)) k.startsWith("on") ? e.addEventListener(k.slice(2), v) : k === "class" ? e.className = v : e.setAttribute(k, v);
  e.append(...cocuk); return e;
}
function s(ust, ad, oz = {}, metin) {
  const e = document.createElementNS("http://www.w3.org/2000/svg", ad);
  for (const [k, v] of Object.entries(oz)) k === "style" ? e.style.cssText = v : e.setAttribute(k, v);
  if (metin != null) e.textContent = metin;
  ust.append(e); return e;
}
const renk = r => `fill:var(--${r})`;

/* Genişliğe göre yeniden çizen alan + ipucu kutusu */
function alan(ust, yuk, ciz, etiket) {
  const kutu = h("div", {class: "cizim"}); ust.append(kutu);
  let sonG = 0;
  const yenile = () => {
    const g = Math.max(200, kutu.clientWidth), y = typeof yuk === "function" ? yuk(g) : yuk;
    kutu.replaceChildren();
    const v = s(kutu, "svg", {viewBox: `0 0 ${g} ${y}`, height: y, role: "img", "aria-label": typeof etiket === "function" ? etiket() : etiket});
    const kt = h("div", {class: "ipucu", hidden: ""}); kutu.append(kt);
    ciz(v, g, y, {
      goster(x, yy, baslik, ...satir) {
        kt.replaceChildren(h("b", {}, baslik), ...satir.map(t => h("div", {}, t))); kt.hidden = false;
        kt.style.transform = `translate(${Math.min(Math.max(0, x - kt.offsetWidth / 2), g - kt.offsetWidth)}px,${Math.max(-30, yy - kt.offsetHeight - 10)}px)`;
      }, gizle() { kt.hidden = true; }});
  };
  new ResizeObserver(() => { if (kutu.clientWidth && kutu.clientWidth !== sonG) { sonG = kutu.clientWidth; yenile(); } }).observe(kutu);
  return yenile;
}
function adim(enb) { const kaba = enb / 4, us = 10 ** Math.floor(Math.log10(kaba)); return Math.max([1, 2, 5, 10].map(k => k * us).find(a => a >= kaba), enb > 4 ? 1 : .2); }
function kart(ust, baslik, alt) {
  ust.classList.add("grafik");
  const b = h("h3", {}, baslik), a = h("p", {class: "alt"}, alt), d = h("div", {class: "denetim"});
  ust.append(b, a, d); return {b, a, d};
}
function sec(d, etiket, secenek, deger, fn) {
  const e = h("select", {onchange: () => fn(e.value)}, ...secenek.map(([v, t]) => h("option", {value: v}, t)));
  e.value = deger; d.append(h("label", {}, etiket, e)); return e;
}
/* Yüzdelik tanımın en az süresi bütün sayfada ortaktır */
function sureAyarla(n) {
  V.sure_gun = +n; V.yontem.yuzdelik = V.sure[n]; H.olcu.yuzdelik = H.sure[n]; V.harita = {artan: H.artan[n], sayilan: H.sayilan};
  YONTEM.yuzdelik[1] = `Tmax ve Tmin yazın en sıcak %10'unda, en az ${n} gün`;
}
function sureDegistir(n) { sureAyarla(n); for (const s of SURE_SEC) s.value = n; metin(); for (const y of YENILE) y(); }
function sureSec(d) {
  const e = sec(d, "En az süre", Object.keys(V.sure).map(n => [n, `${n} gün`]), V.sure_gun, sureDegistir); SURE_SEC.push(e);
  return goster => { e.parentNode.hidden = !goster; };
}
function dugmeler(d, etiket, secenek, deger, fn) {
  const g = h("div", {class: "grup", role: "group", "aria-label": etiket});
  for (const [v, t] of secenek) g.append(h("button", {type: "button", "aria-pressed": v === deger, onclick: ev => {
    for (const x of g.children) x.setAttribute("aria-pressed", x === ev.currentTarget); fn(v); }}, t));
  d.append(g);
}
function tablo(ust, baslik) {
  const ic = h("div", {class: "kaydir", tabindex: "0"}), d = h("details", {}, h("summary", {}, baslik), ic); ust.append(d);
  return (basliklar, satirlar) => {
    const hucre = (ad, x, i) => h(ad, i ? {class: "s"} : {}, String(x));
    ic.replaceChildren(h("table", {}, h("thead", {}, h("tr", {}, ...basliklar.map((x, i) => hucre("th", x, i)))),
      h("tbody", {}, ...satirlar.map(r => h("tr", {}, ...r.map((x, i) => hucre("td", x, i)))))));
  };
}
const lejant = (...m) => h("div", {class: "lejant"}, ...m.map(([r, t, c]) => { const i = h("i", c ? {class: "c"} : {}); i.style.background = `var(--${r})`; return h("span", {}, i, t); }));

/* Yıllık sütun grafiği: pozitif/negatif değerler, kısmi yıl taralı değil çerçeveli */
function sutun(v, g, y, ip, o) {
  const sol = 34, ust = 16, alt = 24, n = o.x.length, dolu = o.y.filter(k => k != null);
  const enb = o.enb ?? Math.max(...dolu, o.birim === "°C" ? 1 : 4), enk = Math.min(0, ...dolu), a = adim(enb - enk);
  const Y = k => ust + (enb - k) / (enb - enk) * (y - ust - alt), bw = (g - sol) / n, w = Math.min(24, Math.max(2, bw - 2));
  for (let k = Math.ceil(enk / a) * a; k <= enb + 1e-9; k += a) {
    s(v, "line", {x1: sol, x2: g, y1: Y(k), y2: Y(k), style: `stroke:var(--${Math.abs(k) < 1e-9 ? "eksen" : "izgara"})`});
    s(v, "text", {x: sol - 6, y: Y(k) + 4, "text-anchor": "end"}, o.isaretli ? isaret(k, a < 1 ? 1 : 0) : f(k, a < 1 ? 1 : 0));
  }
  const yaz = g < 420 ? 10 : 5;
  o.x.forEach((yil, i) => {
    const x = sol + i * bw + (bw - w) / 2, d = o.y[i];
    if (yil % yaz === 0) s(v, "text", {x: x + w / 2, y: y - 6, "text-anchor": "middle"}, yil);
    if (d != null && d !== 0) {
      const y0 = Y(0), y1 = Y(d), r = Math.min(3, w / 2, Math.abs(y1 - y0)), yon = d > 0 ? 1 : -1;
      const yol = `M${x},${y0}V${y1 + yon * r}Q${x},${y1} ${x + r},${y1}H${x + w - r}Q${x + w},${y1} ${x + w},${y1 + yon * r}V${y0}Z`;
      const c = d < 0 && o.renkNeg || o.renk;
      s(v, "path", {d: yol, style: kismi(yil) ? `fill:none;stroke:var(--${c});stroke-width:1.5` : renk(c)});
    }
    const satir = d == null ? "yaz henüz tamamlanmadı" : `${o.isaretli ? isaret(d) : f(d)} ${o.birim}`;
    const goster = () => ip.goster(x + w / 2, Y(Math.max(0, d ?? 0)), satir, `${yil}${kismi(yil) ? " (kısmi)" : ""}`, ...(o.ek ? o.ek(i) : []));
    const t = s(v, "rect", {x: sol + i * bw, y: 0, width: bw, height: y, fill: "transparent"});
    t.addEventListener("pointerenter", goster); t.addEventListener("pointerdown", goster); t.addEventListener("pointerleave", ip.gizle);
  });
  for (const c of o.cizgi || []) {
    const i1 = o.x.indexOf(c.a), i2 = o.x.indexOf(c.b);
    s(v, "line", {x1: sol + i1 * bw, x2: sol + (i2 + 1) * bw, y1: Y(c.d), y2: Y(c.d), style: "stroke:var(--fg);stroke-width:2"});
    const m = `ort. ${o.isaretli ? isaret(c.d) : f(c.d, 1)}`, z = s(v, "rect", {x: sol + i1 * bw, y: Y(c.d) - 21, height: 18, rx: 3, style: "fill:var(--bg)", "pointer-events": "none"});
    z.setAttribute("width", s(v, "text", {x: sol + i1 * bw + 4, y: Y(c.d) - 8, class: "guclu", "pointer-events": "none"}, m).getComputedTextLength() + 8);
  }
}
const onYil = o => [{a: V.ilk10[0], b: V.ilk10[1], d: o.ilk10}, {a: V.son10[0], b: V.son10[1], d: o.son10}];
const donemAd = () => `${V.ilk10.join("–")} ve ${V.son10.join("–")}`;

/* İl sınırına en az %15 giren hücreler sayılır; daha küçük kenar parçaları yalnız çizilir */
const ASIL = () => H.hucre.filter(x => x.oran >= .15);
const KX = Math.cos(38.6 * Math.PI / 180), HS = {x0: 26.18, x1: 28.53, y0: 37.78, y1: 39.42};
const haritaBoy = g => Math.round(g * (HS.y1 - HS.y0) / ((HS.x1 - HS.x0) * KX));
let haritaNo = 0;
function haritaCiz(v, g, y, ip, o) {
  const k = g / (HS.x1 - HS.x0), ky = k / KX, X = x => (x - HS.x0) * k, Y = z => (HS.y1 - z) * ky, no = `kirp${++haritaNo}`;
  const yol = i => i.p.map(p => "M" + p.map(([a, b]) => `${X(a).toFixed(1)},${Y(b).toFixed(1)}`).join("L") + "Z").join("");
  const kp = s(s(v, "defs"), "clipPath", {id: no}), gr = s(v, "g", {"clip-path": `url(#${no})`});
  for (const i of H.ilce) s(kp, "path", {d: yol(i)});
  const w = .1 * k, b = .1 * ky;
  for (const x of H.hucre) { const d = o.deger(x), n = d == null ? -1 : o.sinir.findLastIndex((q, i) => i === 0 || d >= q);
    s(gr, "rect", {x: X(x.x - .05), y: Y(x.y + .05), width: w + .4, height: b + .4, style: n < 0 ? "fill:var(--bosluk)" : `fill:var(--r${n})`}); }
  for (const i of H.ilce) s(v, "path", {d: yol(i), style: "fill:none;stroke:var(--fg);stroke-opacity:.45;stroke-width:.7", "pointer-events": "none"});
  if (o.yaz) for (const x of H.hucre) { const d = o.deger(x); if (d != null && x.oran > .7) s(v, "text", {x: X(x.x), y: Y(x.y) + 4, "text-anchor": "middle", "pointer-events": "none", style: `font-size:11px;fill:${o.sinir.findLastIndex((q, i) => i === 0 || d >= q) > 3 ? "var(--r-ustu)" : "var(--r-alti)"}`}, f(d, 1)); }
  else for (const ad of g < 330 ? ["Bergama", "Ödemiş", "Çeşme"] : ["Bergama", "Ödemiş", "Çeşme", "Bornova", "Selçuk", "Menemen"]) { const i = H.ilce.find(z => z.ad === ad);
    s(v, "text", {x: X(i.m[0]), y: Y(i.m[1]) + 4, "text-anchor": ad === "Çeşme" ? "start" : "middle", class: "guclu", "pointer-events": "none", style: "paint-order:stroke;stroke:var(--bg);stroke-width:3.5px;stroke-opacity:.85"}, ad); }
  if (o.secili) { const q = o.secili(); s(v, "rect", {x: X(q.x - .05), y: Y(q.y + .05), width: w, height: b, "pointer-events": "none", style: "fill:none;stroke:var(--fg);stroke-width:2.5"}); }
  const al = s(v, "rect", {x: 0, y: 0, width: g, height: y, fill: "transparent", style: o.tikla ? "cursor:pointer" : ""});
  const bul = ev => { const q = v.getBoundingClientRect(), a = HS.x0 + (ev.clientX - q.left) / k, c = HS.y1 - (ev.clientY - q.top) / ky; return H.hucre.find(x => Math.abs(x.x - a) <= .05 && Math.abs(x.y - c) <= .05); };
  al.addEventListener("pointermove", ev => { const x = bul(ev); x ? ip.goster(X(x.x), Y(x.y + .05), ...o.ipucu(x)) : ip.gizle(); }); al.addEventListener("pointerleave", ip.gizle);
  al.addEventListener("click", ev => { const x = bul(ev); if (!x) return; if (o.tikla && x.v != null) o.tikla(x); else ip.goster(X(x.x), Y(x.y + .05), ...o.ipucu(x)); });
}

const G = {
kartlar(u) {
  const g = V.gosterge_ozet, d = h("div", {class: "denetim"}), kk = h("div", {class: "kartlar"});
  const bg = h("div", {class: "grup", role: "group", "aria-label": "En az süre"}, ...Object.keys(V.sure).map(n => h("button", {type: "button", "data-n": n, onclick: () => sureDegistir(n)}, `${n} gün`)));
  d.append(h("div", {class: "sureb"}, h("span", {}, "Sıcaklık en az kaç gün sürerse dalga sayılsın? ", h("small", {}, "Bütün grafikler, haritalar ve metindeki sayılar birlikte değişir.")), bg)); u.append(d, kk);
  const k = (d, t) => h("div", {}, h("strong", {}, d), h("span", {}, t));
  const yenile = () => { const m = V.yontem[V.temel]; for (const b of bg.children) b.setAttribute("aria-pressed", +b.dataset.n === V.sure_gun);
  kk.replaceChildren(k(f(m.toplam_sayi), `sıcak hava dalgası, ${V.ilk_yil}'den ${tarih(utc(V.son_veri))} tarihine kadar (yüzdelik eşik, en az ${V.sure_gun} gün)`),
    k(`${f(m.ozet.gun.ilk10, 1)} → ${f(m.ozet.gun.son10, 1)}`, `yılda ortalama SHD günü, ${donemAd()}`),
    k(`${f(m.en_uzun)} gün`, `en uzun SHD: ${aralik(m.olaylar.reduce((a, b) => b.n > a.n ? b : a))}`),
    k(`${f(g.tropik.ilk10)} → ${f(g.tropik.son10)}`, `yılda ortalama tropik gece, ${donemAd()}`)); };
  yenile(); YENILE.push(yenile);
},
yil(u) {
  const c = kart(u, "", "");
  let yil = +(V.yontem[V.temel].olaylar.at(-1)?.b.slice(0, 4) ?? V.son_tam_yil), tur = "tmax", ciz;
  const S = sec(c.d, "Yıl", V.yillar.slice().reverse().map(y => [y, y + (kismi(y) ? " (kısmi)" : "")]), yil, v => { yil = +v; yenile(); });
  c.d.append(h("div", {class: "grup"}, ...[["Önceki yıl", -1], ["Sonraki yıl", 1]].map(([t, d]) => h("button", {type: "button", onclick: () => {
    yil = Math.min(V.yillar.at(-1), Math.max(V.ilk_yil, yil + d)); S.value = yil; yenile(); }}, t))));
  dugmeler(c.d, "Gündüz veya gece", [["tmax", "Gündüz (Tmax)"], ["tmin", "Gece (Tmin)"]], tur, v => { tur = v; yenile(); });
  sureSec(c.d);
  const veri = () => { const a = [], n0 = (Date.UTC(yil, 4, 1) - Date.UTC(yil, 0, 1)) / GUN;
    for (let i = 0; i < 184; i++) { const t = Date.UTC(yil, 4, 1) + i * GUN, d = V.gunluk[tur][sira(t)]; if (d != null) a.push({i, t, d, n: V.normal[tur][n0 + i]}); } return a; };
  const son = h("p", {class: "sonuc"});
  ciz = alan(u, g => g < 480 ? 260 : 320, (v, g, y, ip) => {
    const a = veri(), sol = 30, ust = 20, alt = 24, [enk, enb] = tur === "tmax" ? [10, 42] : [0, 30];
    const X = i => sol + i / 183 * (g - sol - 4), Y = k => ust + (enb - k) / (enb - enk) * (y - ust - alt), r = tur === "tmax" ? "sicak" : "gece";
    let sag = -99;
    for (const o of V.yontem[V.temel].olaylar) if (+o.b.slice(0, 4) === yil) {
      const x = X((utc(o.b) - Date.UTC(yil, 4, 1)) / GUN - .5), w = X(o.n) - X(0);
      s(v, "rect", {x, width: w, y: ust, height: y - ust - alt, style: "fill:var(--sicak);opacity:.14"});
      if (x + w / 2 - 18 > sag && (sag = x + w / 2 + 20)) s(v, "text", {x: x + w / 2, y: ust - 6, "text-anchor": "middle"}, `${o.n} gün`);
    }
    for (let k = enk; k <= enb; k += 10) { s(v, "line", {x1: sol, x2: g, y1: Y(k), y2: Y(k), style: "stroke:var(--izgara)"}); s(v, "text", {x: sol - 6, y: Y(k) + 4, "text-anchor": "end"}, `${k}°`); }
    for (let m = 4; m < 10; m++) s(v, "text", {x: X((Date.UTC(yil, m, 1) - Date.UTC(yil, 4, 1)) / GUN + 15), y: y - 6, "text-anchor": "middle"}, AY[m]);
    const yol = fn => a.map((p, i) => `${i ? "L" : "M"}${X(p.i).toFixed(1)},${Y(fn(p)).toFixed(1)}`).join("");
    if (!a.length) return;
    s(v, "path", {d: yol(p => Math.max(p.d, p.n)) + a.slice().reverse().map(p => `L${X(p.i).toFixed(1)},${Y(p.n).toFixed(1)}`).join("") + "Z", style: `fill:var(--${r});opacity:.3`});
    s(v, "path", {d: yol(p => p.n), style: "fill:none;stroke:var(--notr);stroke-width:2"});
    s(v, "path", {d: yol(p => p.d), style: `fill:none;stroke:var(--${r});stroke-width:1.8;stroke-linejoin:round`});
    const tp = a.reduce((x, p) => p.d > x.d ? p : x);
    s(v, "circle", {cx: X(tp.i), cy: Y(tp.d), r: 4.5, style: `${renk(r)};stroke:var(--bg);stroke-width:2`});
    s(v, "text", {x: X(tp.i) + 8, y: Y(tp.d) + 2, class: "guclu", style: "paint-order:stroke;stroke:var(--bg);stroke-width:4px"}, `${f(tp.d, 1)} °C, ${tarih(tp.t, false)}`);
    const im = s(v, "line", {y1: ust, y2: y - alt, style: "stroke:var(--eksen);display:none"}), al = s(v, "rect", {x: 0, y: 0, width: g, height: y, fill: "transparent"});
    const git = ev => { const k = Math.round((ev.clientX - v.getBoundingClientRect().left - sol) / (g - sol - 4) * 183), p = a.reduce((x, q) => Math.abs(q.i - k) < Math.abs(x.i - k) ? q : x);
      im.setAttribute("x1", X(p.i)); im.setAttribute("x2", X(p.i)); im.style.display = ""; ip.goster(X(p.i), Y(p.d), `${f(p.d, 1)} °C`, tarih(p.t), `normal ${f(p.n, 1)} °C (${isaret(p.d - p.n)})`); };
    al.addEventListener("pointermove", git); al.addEventListener("pointerdown", git); al.addEventListener("pointerleave", () => { ip.gizle(); im.style.display = "none"; });
  }, () => `${yil} yılı günlük sıcaklık ve 1991–2020 normali`);
  u.append(son);
  const tb = tablo(u, "Aylık özet tablosu");
  function yenile() {
    c.a.textContent = `Mayıs–Ekim, İzmir ili ortalaması. Gri çizgi 1991–2020 normali, dolgu normalin üstünde kalan günler, gölgeli bant SHD (yüzdelik eşik, en az ${V.sure_gun} gün).`;
    const a = veri(), i = V.yillar.indexOf(yil), ust = a.filter(p => p.d > p.n).length;
    c.b.textContent = `${yil} yılının ${tur === "tmax" ? "gündüz" : "gece"} sıcaklığı normalden ne kadar farklıydı?`;
    son.textContent = a.length ? `${yil}: ${a.length} günün ${ust} tanesi normalin üstünde (%${f(ust / a.length * 100)}). SHD: ${V.yontem[V.temel].sayi[i]} olay, ${V.yontem[V.temel].gun[i]} gün.${kismi(yil) ? ` Veri ${tarih(utc(V.son_veri))} tarihinde bitiyor.` : ""}` : `${yil} yılının sıcak dönemi henüz başlamadı.`;
    tb(["Ay", "Ortalama (°C)", "Normal (°C)", "Fark (°C)", "En yüksek (°C)"], [4,5,6,7,8,9].map(m => a.filter(p => new Date(p.t).getUTCMonth() === m)).filter(x => x.length).map(x => {
      const o = ort(x.map(p => p.d)), n = ort(x.map(p => p.n)); return [AYU[new Date(x[0].t).getUTCMonth()], f(o, 1), f(n, 1), isaret(o - n), f(Math.max(...x.map(p => p.d)), 1)]; }));
    ciz();
  }
  yenile(); YENILE.push(yenile);
},
yaz(u) {
  const c = kart(u, "", "Haziran–Ağustos ortalamasının 1991–2020 yaz ortalamasından farkı. Siyah çizgiler ilk ve son on yılın ortalamasıdır.");
  let t = "tmax"; const tamYaz = y => y < +V.son_veri.slice(0, 4) || V.son_veri.slice(5) >= "08-31";
  dugmeler(c.d, "Gündüz veya gece", [["tmax", "Gündüz (Tmax)"], ["tmin", "Gece (Tmin)"]], t, v => { t = v; yenile(); });
  const fark = () => V.gosterge["yaz_" + t].map((d, i) => tamYaz(V.yillar[i]) ? +(d - V.yaz_ref[t]).toFixed(2) : null);
  const ciz = alan(u, 270, (v, g, y, ip) => { const o = V.gosterge_ozet["yaz_" + t];
    sutun(v, g, y, ip, {x: V.yillar, y: fark(), renk: "sicak", renkNeg: "gece", birim: "°C", isaretli: true, cizgi: onYil({ilk10: o.ilk10 - V.yaz_ref[t], son10: o.son10 - V.yaz_ref[t]}), ek: i => fark()[i] == null ? [] : [`yaz ortalaması ${f(V.gosterge["yaz_" + t][i], 1)} °C`]}); }, "Yaz sıcaklığının normalden farkı, yıllara göre");
  const son = h("p", {class: "sonuc"}); u.append(son); const tb = tablo(u, "Veri tablosu");
  function yenile() { const o = V.gosterge_ozet["yaz_" + t];
    c.b.textContent = `Yaz ${t === "tmax" ? "gündüzleri" : "geceleri"} her on yılda ${f(o.on_yilda, 1)} °C ısındı`;
    son.textContent = `Yaz ortalaması ${V.ilk10.join("–")} döneminde ${f(o.ilk10, 1)} °C, ${V.son10.join("–")} döneminde ${f(o.son10, 1)} °C.`;
    tb(["Yıl", "Yaz ortalaması (°C)", "Fark (°C)"], V.yillar.map((y, i) => [y, tamYaz(y) ? f(V.gosterge["yaz_" + t][i], 1) : "tamamlanmadı", fark()[i] == null ? "" : isaret(fark()[i])])); ciz(); }
  yenile();
},
sayac(u) {
  const c = kart(u, "", ""); let t = "sicak35";
  const T = {sicak35: ["35 °C üstü gün", "En yüksek sıcaklığın (Tmax) 35 °C'yi geçtiği gün sayısı", "sicak"], tropik: ["Tropik gece", "En düşük sıcaklığın (Tmin) 20 °C'nin altına inmediği gün sayısı", "gece"]};
  dugmeler(c.d, "Gösterge", Object.entries(T).map(([k, x]) => [k, x[0]]), t, v => { t = v; yenile(); });
  const ciz = alan(u, 270, (v, g, y, ip) => sutun(v, g, y, ip, {x: V.yillar, y: V.gosterge[t], renk: T[t][2], birim: t === "tropik" ? "gece" : "gün", cizgi: onYil(V.gosterge_ozet[t])}), () => `${T[t][0]} sayısı, yıllara göre`);
  const tb = tablo(u, "Veri tablosu");
  function yenile() { const o = V.gosterge_ozet[t]; c.b.textContent = `${T[t][0]} sayısı: yılda ${f(o.ilk10)} → ${f(o.son10)}`;
    c.a.textContent = `${T[t][1]}, il ortalaması. Karşılaştırma ${donemAd()} yıllık ortalamalarıdır. İçi boş sütun kısmi yıldır.`;
    tb(["Yıl", "35 °C üstü gün", "Tropik gece"], V.yillar.map((y, i) => [y + (kismi(y) ? " (kısmi)" : ""), V.gosterge.sicak35[i], V.gosterge.tropik[i]])); ciz(); }
  yenile();
},
takvim(u) {
  const c = kart(u, "Sıcak günler ne zaman dalgaya dönüştü?", "Her satır bir yıl, soldan sağa Mayıs'tan Ekim'e. Bir satırın üzerinde gezinerek günün sıcaklığını görebilirsiniz."); let m = V.temel;
  sec(c.d, "SHD tanımı", Object.entries(YONTEM).map(([k, x]) => [k, x[0]]), m, v => { m = v; yenile(); });
  const sg = sureSec(c.d), ack = h("p", {class: "alt"}); u.append(ack, lejant(["sicak-acik", `Gündüz ${f(V.esik.tmax, 1)} °C ve üstü, SHD değil`], ["sicak-koyu", "SHD günü"]));
  const P90 = V.esik.tmax, ST = 13, ust = 20, sol = 38;
  const ciz = alan(u, V.yillar.length * ST + ust + 4, (v, g, y, ip) => {
    const X = i => sol + i / 184 * (g - sol), shd = new Set();
    for (const o of V.yontem[m].olaylar) for (let k = 0; k < o.n; k++) shd.add(sira(utc(o.b)) + k);
    for (let a = 4; a < 10; a++) { const i = (Date.UTC(2001, a, 1) - Date.UTC(2001, 4, 1)) / GUN;
      s(v, "line", {x1: X(i), x2: X(i), y1: ust - 4, y2: y, style: "stroke:var(--izgara)"}); s(v, "text", {x: X(i + 15), y: 11, "text-anchor": "middle"}, AY[a]); }
    V.yillar.forEach((yil, r) => {
      const y0 = ust + r * ST, b = sira(Date.UTC(yil, 4, 1));
      if (yil % 5 === 0 || !r) s(v, "text", {x: sol - 6, y: y0 + 10, "text-anchor": "end"}, yil);
      const sinif = i => b + i >= V.gunluk.tmax.length ? -1 : shd.has(b + i) ? 2 : V.gunluk.tmax[b + i] >= P90 ? 1 : 0;
      s(v, "rect", {x: X(0), y: y0 + 1, width: X(Math.max(0, Math.min(184, V.gunluk.tmax.length - b))) - X(0), height: ST - 2, style: "fill:var(--orta);opacity:.55"});
      for (let i = 0; i < 184;) { const k = sinif(i); let j = i + 1; while (j < 184 && sinif(j) === k) j++;
        if (k > 0) s(v, "rect", {x: X(i), y: y0 + 1, width: X(j) - X(i), height: ST - 2, style: renk(k === 2 ? "sicak-koyu" : "sicak-acik")}); i = j; }
    });
    const al = s(v, "rect", {x: sol, y: ust, width: g - sol, height: y - ust, fill: "transparent"});
    const git = ev => { const q = v.getBoundingClientRect(), r = Math.min(V.yillar.length - 1, Math.max(0, Math.floor((ev.clientY - q.top - ust) / ST))), i = Math.min(183, Math.max(0, Math.floor((ev.clientX - q.left - sol) / (g - sol) * 184)));
      const t = Date.UTC(V.yillar[r], 4, 1) + i * GUN, k = sira(t), d = V.gunluk.tmax[k];
      d == null ? ip.goster(X(i), ust + r * ST, "veri yok", tarih(t)) : ip.goster(X(i), ust + r * ST, `${f(d, 1)} °C / ${f(V.gunluk.tmin[k], 1)} °C`, tarih(t), shd.has(k) ? "SHD günü" : "gündüz / gece"); };
    al.addEventListener("pointermove", git); al.addEventListener("pointerdown", git); al.addEventListener("pointerleave", ip.gizle);
  }, () => `Yıl ve gün takvimi: ${YONTEM[m][0]} tanımına göre SHD günleri`);
  function yenile() { sg(m === V.temel); ack.textContent = YONTEM[m][1] + "."; ciz(); }
  yenile(); YENILE.push(yenile);
},
egilim(u) {
  const c = kart(u, "", ""); let m = V.temel, k = "gun";
  sec(c.d, "SHD tanımı", Object.entries(YONTEM).map(([a, x]) => [a, x[0]]), m, v => { m = v; yenile(); });
  dugmeler(c.d, "Ölçü", [["gun", "SHD günü"], ["sayi", "SHD sayısı"], ["uzun", "En uzun SHD"]], k, v => { k = v; yenile(); });
  const sg = sureSec(c.d), ciz = alan(u, 280, (v, g, y, ip) => sutun(v, g, y, ip, {x: V.yillar, y: V.yontem[m][k], renk: "sicak", birim: METRIK[k][1], cizgi: onYil(V.yontem[m].ozet[k]),
    ek: i => V.yontem[m].olaylar.filter(o => +o.b.slice(0, 4) === V.yillar[i]).map(o => `${aralik(o)}: ${o.n} gün`)}), () => `${METRIK[k][0]}, ${YONTEM[m][0]}`);
  const son = h("p", {class: "sonuc"}); u.append(son); const tb = tablo(u, "Veri tablosu");
  function yenile() { sg(m === V.temel); const o = V.yontem[m].ozet[k];
    c.b.textContent = `${METRIK[k][0]}: ortalama ${f(o.ilk10, 1)} → ${f(o.son10, 1)}`; c.a.textContent = `${YONTEM[m][0]}: ${YONTEM[m][1]}. Karşılaştırma ${donemAd()} yıllık ortalamalarıdır. İçi boş sütun kısmi yıldır.`;
    son.textContent = `Eğilim (${V.ilk_yil}–${V.son_tam_yil}): on yılda ${isaret(o.on_yilda)} ${METRIK[k][1]}. ${o.p < .05 ? `İstatistiksel olarak anlamlı (p ${o.p < .001 ? "< 0,001" : "= " + f(o.p, 3)}).` : `İstatistiksel olarak anlamlı değil (p = ${f(o.p, 2)}).`}`;
    const y = V.yontem[m]; tb(["Yıl", "SHD sayısı", "SHD günü", "En uzun (gün)"], V.yillar.map((a, i) => [a + (kismi(a) ? " (kısmi)" : ""), y.sayi[i], y.gun[i], y.uzun[i]])); ciz(); }
  yenile(); YENILE.push(yenile);
},
yontem(u) {
  const c = kart(u, "Beş tanım, beş farklı sayı, aynı yön", "Her panel aynı veriye uygulanan bir tanımı gösterir. Bütün paneller aynı dikey ölçektedir."); let k = "gun";
  dugmeler(c.d, "Ölçü", [["gun", "SHD günü"], ["sayi", "SHD sayısı"], ["uzun", "En uzun SHD"]], k, v => { k = v; yenile(); });
  sureSec(c.d);
  const p = h("div", {class: "paneller"}), alt = {}; u.append(p); const tb = tablo(u, "Karşılaştırma tablosu"), cz = [];
  for (const m of Object.keys(YONTEM)) { const d = h("div", {}, h("h4", {}, YONTEM[m][0]), alt[m] = h("p", {})); p.append(d);
    cz.push(alan(d, 130, (v, g, y, ip) => sutun(v, g, y, ip, {x: V.yillar, y: V.yontem[m][k], renk: "sicak", birim: METRIK[k][1], enb: Math.max(...Object.values(V.yontem).flatMap(x => x[k]))}), `${YONTEM[m][0]}: yıllara göre`)); }
  function yenile() { cz.forEach(x => x()); for (const m in alt) alt[m].textContent = `${V.yontem[m].toplam_sayi} olay, ${V.yontem[m].toplam_gun} gün (en az ${V.yontem[m].en_az} gün)`;
    tb(["Tanım", "Olay", "Gün", "En uzun", `Yıllık ort. ${V.ilk10.join("–")}`, `Yıllık ort. ${V.son10.join("–")}`, "On yılda", "p"], Object.keys(YONTEM).map(m => { const y = V.yontem[m], o = y.ozet[k]; return [YONTEM[m][0], y.toplam_sayi, y.toplam_gun, y.en_uzun, f(o.ilk10, 1), f(o.son10, 1), isaret(o.on_yilda), f(o.p, 3)]; })); }
  yenile(); YENILE.push(yenile);
},
dene(u) {
  const c = kart(u, "Kendi SHD tanımınızı kurun", "Sınırları değiştirin; grafik günlük veriden anında yeniden hesaplanır. Yalnız Haziran–Ağustos günleri kullanılır."), d0 = {p: 90, g: V.sure_gun, n: 1}; let d = {...d0}, sonuc = [], es = {};
  const T = V.gunluk.tmax, N = V.gunluk.tmin, ay = T.map((_, i) => new Date(bas + i * GUN)), yazMi = ay.map(t => t.getUTCMonth() >= 5 && t.getUTCMonth() <= 7);
  const ref = a => a.filter((_, i) => yazMi[i] && ay[i].getUTCFullYear() <= 2020).sort((x, y) => x - y), R = {t: ref(T), n: ref(N)};
  const q = (a, p) => { const k = (a.length - 1) * p / 100, i = Math.floor(k); return a[i] + (k - i) * ((a[i + 1] ?? a[i]) - a[i]); };
  const surgu = (k, ad, a, b, yaz) => { const de = h("b"), i = h("input", {type: "range", min: a, max: b, step: 1, oninput: () => { d[k] = +i.value; yenile(); }});
    c.d.append(h("label", {class: "surgu"}, h("span", {}, ad + ": ", de), i)); return () => { i.value = d[k]; de.textContent = yaz(d[k]); }; };
  const S = [surgu("p", "Ne kadar sıcak?", 75, 98, x => `en sıcak %${100 - x}`), surgu("g", "En az ardışık gün", 1, 10, x => `${x} gün`)];
  const gece = h("input", {type: "checkbox", onchange: () => { d.n = +gece.checked; yenile(); }}); c.d.append(h("label", {class: "onay"}, gece, "Gece de sıcak olsun"));
  c.d.append(h("button", {type: "button", onclick: () => { d = {...d0}; yenile(); }}, "Başa dön"));
  const hesap = () => { es = {t: q(R.t, d.p), n: q(R.n, d.p)}; const r = V.yillar.map(() => ({n: 0, g: 0})); let b = -1;
    for (let i = 0; i <= T.length; i++) { const ok = i < T.length && yazMi[i] && T[i] >= es.t && (!d.n || N[i] >= es.n);
      if (ok && b < 0) b = i; else if (!ok && b >= 0) { if (i - b >= d.g) { const y = ay[b].getUTCFullYear() - V.ilk_yil; r[y].n++; r[y].g += i - b; } b = -1; } } return r; };
  const orta = ([a, b]) => ort(sonuc.filter((_, i) => V.yillar[i] >= a && V.yillar[i] <= b).map(x => x.g));
  const ciz = alan(u, 260, (v, g, y, ip) => sutun(v, g, y, ip, {x: V.yillar, y: sonuc.map(x => x.g), renk: "sicak", birim: "gün", ek: i => [`${sonuc[i].n} olay`], cizgi: onYil({ilk10: orta(V.ilk10), son10: orta(V.son10)})}), "Seçilen tanıma göre yıllık SHD günü");
  const son = h("p", {class: "sonuc", "aria-live": "polite"}); u.append(son); const tb = tablo(u, "Veri tablosu");
  YENILE.push(() => { d.g = d0.g = V.sure_gun; yenile(); });
  function yenile() { S.forEach(x => x()); gece.checked = !!d.n; sonuc = hesap(); const n = sonuc.reduce((t, x) => t + x.n, 0), g = sonuc.reduce((t, x) => t + x.g, 0);
    son.textContent = `Eşik: gündüz ${f(es.t, 1)} °C${d.n ? `, gece ${f(es.n, 1)} °C` : ""}. Bu tanımla ${V.ilk_yil}'den bugüne ${f(n)} SHD ve ${f(g)} SHD günü var. Yıllık ortalama ${V.ilk10.join("–")} döneminde ${f(orta(V.ilk10), 1)} gün, ${V.son10.join("–")} döneminde ${f(orta(V.son10), 1)} gün.`;
    tb(["Yıl", "SHD sayısı", "SHD günü"], V.yillar.map((y, i) => [y + (kismi(y) ? " (kısmi)" : ""), sonuc[i].n, sonuc[i].g])); ciz(); }
  yenile();
},
harita(u) {
  const O = {yuzdelik: ["SHD günü (yüzdelik eşik)", "gün", 0, [0, .5, 1, 2, 4, 6, 9]], mutlak: ["SHD günü (mutlak eşik)", "gün", 0, [0, 1, 5, 10, 20, 30, 45]], sicak35: ["35 °C üstü gün", "gün", 0, [0, 1, 5, 15, 30, 45, 60]],
    tropik: ["Tropik gece", "gece", 0, [0, 10, 25, 40, 60, 80, 100]], yaz: ["Yaz gündüz sıcaklığı", "°C", 1, [0, 28, 29, 30, 31, 32.5, 34]]};
  const F = {yuzdelik: [0, .5, 1, 2, 4, 6, 8], mutlak: [0, 1, 3, 6, 10, 15, 20], sicak35: [0, 1, 3, 6, 10, 15, 20], tropik: [0, 5, 10, 15, 20, 25, 30], yaz: [0, .5, 1, 1.25, 1.5, 1.75, 2]};
  const YT = {yuzdelik: [0, 1, 4, 7, 11, 16, 22], mutlak: [0, 1, 10, 20, 35, 50, 70], sicak35: [0, 1, 10, 20, 35, 50, 70], tropik: [0, 10, 30, 50, 70, 90, 110], yaz: O.yaz[3]};
  const c = kart(u, "", ""); let m = "yuzdelik", gor = "iki", yil = V.son_tam_yil, oynat = null;
  const dizi = i => H.olcu[m].map(a => a ? a[i] : null), don = ([a, b]) => i => ort(dizi(i).filter((d, j) => d != null && H.yillar[j] >= a && H.yillar[j] <= b));
  const veriler = ASIL().filter(x => x.v != null), ilceler = [...new Set(veriler.map(x => x.ilce))].sort((a, b) => a.localeCompare(b, "tr"));
  let sec1 = veriler.find(x => x.ilce === "Bornova") || veriler[0];
  sec(c.d, "Ölçü", Object.entries(O).map(([k, x]) => [k, x[0]]), m, v => { m = v; yenile(); });
  dugmeler(c.d, "Görünüm", [["iki", "İki dönem"], ["fark", "Aradaki fark"], ["yil", "Yıl yıl"]], gor, v => { gor = v; dur(); yenile(); });
  const sg = sureSec(c.d), lej = h("div", {class: "olcek"}), yc = h("div", {class: "denetim yilcubugu"}), kap = h("div", {class: "haritalar"}); u.append(yc, lej, kap);
  const sr = h("input", {type: "range", min: H.yillar[0], max: V.son_tam_yil, step: 1, "aria-label": "Yıl", oninput: () => { dur(); yil = +sr.value; yenile(); }}), yb = h("b"), ob = h("button", {type: "button", onclick: () => {
    if (oynat) return dur(); if (yil >= V.son_tam_yil) yil = H.yillar[0]; ob.textContent = "Durdur"; oynat = setInterval(() => { if (yil >= V.son_tam_yil) return dur(); yil++; yenile(); }, 700); }}, "Oynat");
  function dur() { clearInterval(oynat); oynat = null; ob.textContent = "Oynat"; }
  yc.append(ob, h("label", {class: "surgu"}, h("span", {}, "Yıl: ", yb), sr));
  const secili = h("div", {class: "secili"}), sb = h("h4"), sd = h("div", {class: "denetim"}); secili.append(sb, sd); u.append(secili);
  const S = sec(sd, "İlçeye göre hücre seçin", ilceler.map(x => [x, x]), sec1.ilce, v => { const a = veriler.filter(x => x.ilce === v), ox = ort(a.map(x => x.x)), oy = ort(a.map(x => x.y));
    sec1 = a.reduce((p, q) => (q.x - ox) ** 2 + (q.y - oy) ** 2 < (p.x - ox) ** 2 + (p.y - oy) ** 2 ? q : p); yenile(); });
  const cizSutun = alan(secili, 200, (v, g, y, ip) => { const o = i => don(i)(sec1.v), norm = m === "yaz" ? ort(dizi(sec1.v).filter((d, j) => d != null && H.yillar[j] <= 2020)) : 0;
    sutun(v, g, y, ip, {x: H.yillar, y: dizi(sec1.v).map(d => d == null ? null : +(d - norm).toFixed(2)), renk: m === "tropik" ? "gece" : "sicak", renkNeg: "gece", birim: O[m][1], isaretli: m === "yaz", cizgi: onYil({ilk10: o(V.ilk10) - norm, son10: o(V.son10) - norm})}); }, () => `Seçili hücrede yıllara göre ${O[m][0]}`);
  function ciz1(ust, baslik, fn, sinir, imza) {
    const d = h("div", {}, h("h4", {}, baslik)); ust.append(d);
    alan(d, g => haritaBoy(g), (v, g, y, ip) => haritaCiz(v, g, y, ip, {deger: x => x.v == null ? null : fn(x.v), sinir, secili: () => sec1, tikla: x => { sec1 = x; S.value = x.ilce; yenile(); },
      ipucu: x => [x.v == null ? "veri yok (deniz maskesi)" : `${imza ? isaret(fn(x.v), O[m][2] || 1) : f(fn(x.v), gor === "yil" && !O[m][2] ? 0 : 1)} ${O[m][1]}`, x.ilce]}), `${O[m][0]}, ${baslik}: İzmir haritası`);
  }
  const tb = tablo(u, "İlçelere göre tablo");
  function yenile() {
    sg(m === "yuzdelik"); const sinir = gor === "fark" ? F[m] : gor === "yil" ? YT[m] : O[m][3]; yb.textContent = yil; sr.value = yil; yc.hidden = gor !== "yil";
    const iA = i => don(V.ilk10)(i), iB = i => don(V.son10)(i), il = fn => ort(veriler.map(x => fn(x.v)));
    c.b.textContent = gor === "yil" ? `${O[m][0]}, ${yil}` : `${O[m][0]}: ${V.ilk10.join("–")} ile ${V.son10.join("–")} karşılaştırması`;
    c.a.textContent = `Her kare yaklaşık 9 km'lik bir ERA5-Land hücresidir. ${gor === "yil" ? "Yılın değeri" : "Yıllık ortalama"}. ${m === "yuzdelik" ? `En az ${V.sure_gun} gün; eşik her hücrenin kendi yazına göre hesaplanır. ` : ""}Bir kareye tıklayınca altta o yerin yılları görünür.`;
    lej.replaceChildren(...sinir.map((k, i) => { const e = h("span", {}, i === 0 ? (gor === "fark" ? `< ${f(sinir[1], sinir[1] % 1 ? 1 : 0)}` : m === "yaz" ? `< ${sinir[1]}` : sinir[1] === 1 ? "0" : `< ${f(sinir[1], sinir[1] % 1 ? 1 : 0)}`) : `${f(k, k % 1 ? (k * 10 % 1 ? 2 : 1) : 0)}${i === sinir.length - 1 ? "+" : ""}`); e.style.setProperty("--r", `var(--r${i})`); return e; }), h("em", {}, `${O[m][1]}${gor === "fark" ? " artış" : ""}`));
    kap.replaceChildren(); kap.classList.toggle("tek", gor !== "iki");
    if (gor === "iki") { ciz1(kap, V.ilk10.join("–"), iA, sinir); ciz1(kap, V.son10.join("–"), iB, sinir); }
    else if (gor === "fark") ciz1(kap, `${V.son10.join("–")} eksi ${V.ilk10.join("–")}`, i => iB(i) - iA(i), sinir, true);
    else ciz1(kap, String(yil), i => dizi(i)[H.yillar.indexOf(yil)], sinir);
    sb.textContent = `Seçili yer: ${sec1.ilce} (${f(sec1.y, 1)}° K, ${f(sec1.x, 1)}° D)${m === "yaz" ? ", normalden fark" : ""}`; cizSutun();
    tb(["İlçe (hücre sayısı)", V.ilk10.join("–"), V.son10.join("–"), "Fark"], ilceler.map(x => { const a = veriler.filter(k => k.ilce === x).map(k => k.v), p = ort(a.map(iA)), q = ort(a.map(iB)); return [`${x} (${a.length})`, f(p, 1), f(q, 1), isaret(q - p)]; }));
  }
  yenile(); YENILE.push(yenile);
},
veri(u) {
  const D = H.gun, gt = utc(D.tarih), gi = sira(gt), c = kart(u, "", ""), son = D.saat.length - 1; let adim = 1, saat = 12, oynat = null;
  const veriler = H.hucre.filter(x => x.v != null), tmax = veriler.reduce((o, x) => (o[x.v] = Math.max(...D.saat.map(s => s[x.v])), o), []);
  let sc = veriler.find(x => x.ilce === "Bornova") || veriler[0];
  const ss = i => `${String((i + 3) % 24).padStart(2, "0")}:00`;   // UTC -> Türkiye saati
  dugmeler(c.d, "Adım", [[1, "1. Saatlik"], [2, "2. Günlük"], [3, "3. İl ortalaması"]], adim, v => { adim = v; dur(); yenile(); });
  const yc = h("div", {class: "denetim"}), sb = h("b"), sr = h("input", {type: "range", min: 0, max: son, step: 1, "aria-label": "Saat", oninput: () => { dur(); saat = +sr.value; yenile(); }});
  const ob = h("button", {type: "button", onclick: () => { if (oynat) return dur(); ob.textContent = "Durdur"; if (saat >= son) saat = 0; oynat = setInterval(() => { if (saat >= son) return dur(); saat++; yenile(); }, 450); }}, "Oynat");
  function dur() { clearInterval(oynat); oynat = null; ob.textContent = "Oynat"; }
  yc.append(ob, h("label", {class: "surgu"}, h("span", {}, "Türkiye saati: ", sb), sr));
  const sinir = [0, 22, 26, 30, 34, 38, 42], lej = h("div", {class: "olcek"}, ...sinir.map((k, i) => { const e = h("span", {}, i ? `${k}${i === 6 ? "+" : ""}` : "< 22"); e.style.setProperty("--r", `var(--r${i})`); return e; }), h("em", {}, "°C"));
  const iki = h("div", {class: "haritalar veriadim"}), sol = h("div"), sag = h("div"), hb = h("h4"), gb = h("h4"); sol.append(hb); sag.append(gb); iki.append(sol, sag); u.append(yc, lej, iki);
  const deger = x => x.v == null ? null : adim === 1 ? D.saat[saat][x.v] : tmax[x.v];
  const cizH = alan(sol, haritaBoy, (v, g, y, ip) => haritaCiz(v, g, y, ip, {deger, sinir, secili: adim < 3 ? () => sc : null, tikla: x => { sc = x; yenile(); }, ipucu: x => [x.v == null ? "veri yok (deniz maskesi)" : `${f(deger(x), 1)} °C`, x.ilce]}), () => `ERA5-Land hücreleri, ${tarih(gt)}`);
  const cizG = alan(sag, g => Math.min(300, Math.max(220, g * .7)), (v, g, y, ip) => {
    const ay = adim === 3, d0 = Date.UTC(new Date(gt).getUTCFullYear(), new Date(gt).getUTCMonth(), 1), s0 = sira(d0), dizi = ay ? V.gunluk.tmax.slice(s0, s0 + 31) : D.saat.map(s => s[sc.v]);
    const sl = 30, us = 22, al = 24, enk = Math.floor((Math.min(...dizi) - 1) / 5) * 5, enb = Math.ceil((Math.max(...dizi) + 1) / 5) * 5, X = i => sl + 6 + i / (dizi.length - 1) * (g - sl - 14), Y = k => us + (enb - k) / (enb - enk) * (y - us - al);
    for (let k = enk; k <= enb; k += 5) { s(v, "line", {x1: sl, x2: g, y1: Y(k), y2: Y(k), style: "stroke:var(--izgara)"}); s(v, "text", {x: sl - 6, y: Y(k) + 4, "text-anchor": "end"}, `${k}°`); }
    dizi.forEach((_, i) => { if (ay ? i % 5 === 4 : i % 6 === 0) s(v, "text", {x: X(i), y: y - 6, "text-anchor": "middle"}, ay ? i + 1 : ss(i)); });
    s(v, "path", {d: dizi.map((k, i) => `${i ? "L" : "M"}${X(i)},${Y(k)}`).join(""), style: "fill:none;stroke:var(--sicak);stroke-width:2;stroke-linejoin:round"});
    const yz = (i, m, r, alt) => { const o = X(i) / g, uc = o < .3 ? "start" : o > .7 ? "end" : "middle";
      s(v, "circle", {cx: X(i), cy: Y(dizi[i]), r: 5.5, style: `${renk(r)};stroke:var(--bg);stroke-width:2`});
      s(v, "text", {x: X(i), y: Y(dizi[i]) + (alt ? 21 : -11), class: "guclu", "text-anchor": uc, style: "paint-order:stroke;stroke:var(--bg);stroke-width:4px"}, m); };
    const enc = Math.max(...dizi), ena = Math.min(...dizi);
    if (ay) yz(gi - s0, `${f(dizi[gi - s0], 1)} °C, ${tarih(gt, false)}`, "sicak-koyu");
    else if (adim === 2) { yz(dizi.indexOf(enc), `Tmax ${f(enc, 1)} °C`, "sicak-koyu"); yz(dizi.indexOf(ena), `Tmin ${f(ena, 1)} °C`, "gece", true); }
    else yz(saat, `${f(dizi[saat], 1)} °C`, "sicak-koyu");
    const a = s(v, "rect", {x: 0, y: 0, width: g, height: y, fill: "transparent"}), git = ev => { const i = Math.max(0, Math.min(dizi.length - 1, Math.round((ev.clientX - v.getBoundingClientRect().left - sl - 6) / (g - sl - 14) * (dizi.length - 1)))); ip.goster(X(i), Y(dizi[i]), `${f(dizi[i], 1)} °C`, ay ? tarih(d0 + i * GUN) : ss(i)); };
    a.addEventListener("pointermove", git); a.addEventListener("pointerdown", git); a.addEventListener("pointerleave", ip.gizle);
  }, "Seçilen adımın sıcaklık grafiği");
  function yenile() {
    sr.value = saat; sb.textContent = ss(saat); yc.hidden = adim !== 1;
    c.b.textContent = ["Her kare, her saat için bir sıcaklık", "24 saatten iki sayı: en yüksek ve en düşük", "Karelerin ortalaması: ilin o günkü tek sayısı"][adim - 1];
    c.a.textContent = [`${tarih(gt)}, il ortalamasının en yüksek olduğu gün. Saati ilerletin veya oynatın; bir kareye tıklayınca grafikte o yer görünür.`, "Haritada her karenin o günkü en yüksek sıcaklığı (Tmax) var. Grafikte seçili yerin 24 saati ve ondan seçilen iki değer.", `Haritadaki değerler alana göre ortalanınca ${f(V.gunluk.tmax[gi], 1)} °C çıkar. Bu, yukarıdaki grafiklerde tek bir noktadır.`][adim - 1];
    hb.textContent = adim === 1 ? `Saat ${ss(saat)}` : `${tarih(gt)}, günün en yükseği`;
    gb.textContent = adim === 3 ? `İl ortalaması Tmax, ${AYU[new Date(gt).getUTCMonth()]} ${new Date(gt).getUTCFullYear()}` : `${sc.ilce}, saat saat sıcaklık`;
    cizH(); cizG();
  }
  yenile();
},
hucre(u) {
  const c = kart(u, "Verinin haritası: hangi yerde kaç derece?", "1991–2020 yaz gündüz sıcaklığı ortalaması (°C). Gri alanlar ERA5-Land'in deniz saydığı ve değer üretmediği hücrelerdir."); let t = "ham";
  dugmeler(c.d, "Görünüm", [["ham", "Ham veri"], ["dolu", "Boşluklar doldurulmuş"]], t, v => { t = v; ciz(); });
  const ham = H.hucre.map(x => x.v == null ? null : ort(H.olcu.yaz.filter((a, j) => a && H.yillar[j] <= 2020).map(a => a[x.v]))); let dolu = ham.slice();
  for (let k = 0; k < 3; k++) dolu = dolu.map((d, i) => { if (d != null) return d; const a = H.hucre.map((y, j) => Math.abs(y.x - H.hucre[i].x) < .21 && Math.abs(y.y - H.hucre[i].y) < .21 ? dolu[j] : null).filter(z => z != null); return a.length ? ort(a) : null; });
  const D = new Map(H.hucre.map((x, i) => [x, i])), sinir = [0, 28, 29, 30, 31, 32, 33], w = h("div", {class: "haritalar tek"});
  const lej = h("div", {class: "olcek"}, ...sinir.map((k, i) => { const e = h("span", {}, i ? `${k}${i === 6 ? "+" : ""}` : "< 28"); e.style.setProperty("--r", `var(--r${i})`); return e; }), h("em", {}, "°C")); u.append(lej, w);
  const ciz = alan(w, haritaBoy, (v, g, y, ip) => haritaCiz(v, g, y, ip, {deger: x => (t === "ham" ? ham : dolu)[D.get(x)], sinir, yaz: g > 520,
    ipucu: x => { const i = D.get(x), d = (t === "ham" ? ham : dolu)[i]; return [d == null ? "veri yok" : `${f(d, 1)} °C`, x.ilce, ...(ham[i] == null && d != null ? ["komşulardan tahmin"] : [])]; }}), "ERA5-Land hücreleri ve ortalama yaz gündüz sıcaklığı");
  u.append(h("p", {class: "sonuc"}, `İl sınırına giren ${ASIL().length} hücrenin ${ASIL().filter(x => x.v != null).length} tanesinde veri var. Doldurulan değerler ölçüm değil, komşu hücrelerin ortalamasıdır; bu sayfadaki sayılar ham veriyle hesaplanır.`));
},
olay(u) {
  const c = kart(u, "En uzun ve en sıcak dalgalar", "Her nokta bir SHD. Sağa gittikçe uzun, yukarı çıktıkça sıcak."); let m = V.temel;
  sec(c.d, "SHD tanımı", Object.entries(YONTEM).map(([k, x]) => [k, x[0]]), m, v => { m = v; yenile(); });
  const sg = sureSec(c.d); u.append(lejant(["notr", `${V.son10[0]} öncesi`], ["sicak", `${V.son10[0]} ve sonrası`]));
  const ciz = alan(u, 320, (v, g, y, ip) => {
    const a = V.yontem[m].olaylar, sol = 34, ust = 14, alt = 40; if (!a.length) return;
    const x0 = Math.min(...a.map(o => o.n)) - 1, x1 = Math.max(...a.map(o => o.n)) + 1, y0 = Math.floor(Math.min(...a.map(o => o.ort)) - .5), y1 = Math.ceil(Math.max(...a.map(o => o.ort)) + .3);
    const X = k => sol + (k - x0) / (x1 - x0) * (g - sol - 8), Y = k => ust + (y1 - k) / (y1 - y0) * (y - ust - alt), ay = Math.max(1, Math.round((y1 - y0) / 5));
    for (let k = y0; k <= y1; k += ay) { s(v, "line", {x1: sol, x2: g, y1: Y(k), y2: Y(k), style: "stroke:var(--izgara)"}); s(v, "text", {x: sol - 6, y: Y(k) + 4, "text-anchor": "end"}, `${k}°`); }
    for (let k = x0 + 1; k < x1; k += x1 - x0 > 9 ? 2 : 1) s(v, "text", {x: X(k), y: y - 22, "text-anchor": "middle"}, k);
    s(v, "text", {x: (sol + g) / 2, y: y - 4, "text-anchor": "middle"}, "Süre (gün); dikey eksen: ortalama Tmax (°C)");
    const uz = new Set([...a.slice().sort((p, q) => q.n - p.n || q.ort - p.ort).slice(0, 2), a.reduce((p, q) => q.ort > p.ort ? q : p)]);
    for (const o of a) { const yeni = +o.b.slice(0, 4) >= V.son10[0], px = X(o.n), py = Y(o.ort);
      s(v, "circle", {cx: px, cy: py, r: 5.5, style: `${renk(yeni ? "sicak" : "notr")};stroke:var(--bg);stroke-width:1.5;fill-opacity:.85`});
      if (uz.has(o)) s(v, "text", {x: px + (o.n > (x0 + x1) * .6 ? -9 : 9), y: py + 4, class: "guclu", "text-anchor": o.n > (x0 + x1) * .6 ? "end" : "start", style: "paint-order:stroke;stroke:var(--bg);stroke-width:4px"}, `${AYU[+o.b.slice(5, 7) - 1]} ${o.b.slice(0, 4)}`); }
    const al = s(v, "rect", {x: 0, y: 0, width: g, height: y, fill: "transparent"});
    const git = ev => { const q = v.getBoundingClientRect(), mx = ev.clientX - q.left, my = ev.clientY - q.top, uzk = o => (X(o.n) - mx) ** 2 + (Y(o.ort) - my) ** 2, o = a.reduce((p, k) => uzk(k) < uzk(p) ? k : p);
      uzk(o) < 1600 ? ip.goster(X(o.n), Y(o.ort), `${o.n} gün, ort. ${f(o.ort, 1)} °C`, aralik(o), `en yüksek ${f(o.tepe, 1)} °C, normalden ${isaret(o.fark)} °C`) : ip.gizle(); };
    al.addEventListener("pointermove", git); al.addEventListener("pointerdown", git); al.addEventListener("pointerleave", ip.gizle);
  }, "SHD olaylarının süresi ve ortalama sıcaklığı");
  const tb = tablo(u, "Bütün SHD olayları");
  function yenile() { sg(m === V.temel); tb(["Tarih", "Süre (gün)", "En yüksek Tmax (°C)", "Ort. Tmax (°C)", "Ort. Tmin (°C)", "Normalden fark (°C)"], V.yontem[m].olaylar.slice().sort((a, b) => b.n - a.n || b.ort - a.ort).map(o => [aralik(o), o.n, f(o.tepe, 1), f(o.ort, 1), f(o.gece, 1), isaret(o.fark)])); ciz(); }
  yenile(); YENILE.push(yenile);
}};

function serit() {
  const u = document.getElementById("serit"); if (!u) return;
  const T = ["#1757ac", "#519ced", "#b6d5f8", "#f9cdb4", "#ee7a45", "#b5330f"], x = V.gosterge.yaz_tmax.map(d => d - V.yaz_ref.tmax);
  const tam = V.son_veri.slice(5) >= "08-31" ? x.length : x.length - 1, m = Math.max(...x.map(Math.abs));
  const kt = h("div", {class: "serit", role: "img", "aria-label": "Yaz gündüz sıcaklığının normalden farkı, her şerit bir yıl; maviden kırmızıya"});
  x.slice(0, tam).forEach((d, i) => { const e = h("i", {title: `${V.yillar[i]}: ${isaret(d)} °C`}); e.style.background = T[Math.min(5, Math.floor((d / m + 1) * 3))]; kt.append(e); });
  u.append(kt, h("div", {class: "serit-alt"}, h("span", {}, V.ilk_yil), h("span", {}, "Yaz gündüz sıcaklığının normalden farkı"), h("span", {}, V.yillar[tam - 1])));
}
/* Metindeki <span data-v="yontem.mutlak.toplam_gun" data-o="1"> değerlerini veriden doldurur */
function metin() {
  for (const e of document.querySelectorAll("[data-v]")) { const d = e.dataset.v.split(".").reduce((o, k) => o?.[k], V);
    if (d != null) e.textContent = typeof d === "number" ? ("yil" in e.dataset ? d : f(d, +(e.dataset.o || 0))) : /^\d{4}-\d\d-\d\d$/.test(d) ? tarih(utc(d)) : d; }
}
/* Açılır metin kutuları: hepsini birden aç/kapat, yazdırırken ve dipnottan dönerken aç */
function metinKutulari() {
  const k = [...document.querySelectorAll("details.metin")], y = document.querySelector(".pagehead"); if (!k.length) return;
  const b = h("button", {type: "button", class: "hepsi", onclick: () => { const ac = !k.every(d => d.open); k.forEach(d => { d.open = ac; }); }});
  const yaz = () => { b.textContent = k.every(d => d.open) ? "Bütün metinleri kapat" : "Bütün metinleri aç"; };
  k.forEach(d => d.addEventListener("toggle", yaz)); yaz(); (document.querySelector(".shd .guncel") || y).after(b);
  addEventListener("beforeprint", () => k.forEach(d => { d.open = true; }));
  document.addEventListener("click", e => { const a = e.target.closest?.('a[href^="#fnref"]'); const d = a && document.getElementById(decodeURIComponent(a.hash.slice(1)))?.closest("details"); if (d) d.open = true; });
}
async function basla() {
  metinKutulari();
  try {
    const g = document.getElementById("gomulu-veri"), al = ad => fetch(`data/shd/${ad}.json`, {cache: "no-cache"}).then(r => { if (!r.ok) throw Error(r.status); return r.json(); });
    [V, H] = g ? JSON.parse(g.textContent) : await Promise.all([al("shd"), al("harita")]);
    bas = Date.UTC(V.ilk_yil, 0, 1); sureAyarla(V.yontem.yuzdelik.en_az); metin(); serit();
    for (const e of document.querySelectorAll("[data-grafik]")) G[e.dataset.grafik]?.(e);
    document.body.dataset.hazir = "1";
  } catch (e) { console.error(e); document.querySelector("main").prepend(h("p", {class: "hata"}, "Grafik verisi yüklenemedi. Sayfayı yenileyin.")); }
}
basla();
})();
