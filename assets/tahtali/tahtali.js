/* Tahtalı Barajı makalesi: bütün grafikler data/tahtali/tahtali.json ve 3b.json dosyalarından çizilir. Dış kütüphane yok.
   Su yılı 1 Ekim'de başlar ve bittiği yılla adlandırılır (2026 su yılı = Ekim 2025 - Eylül 2026). */
(() => {
"use strict";
const AYU = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
const SAY = ["Eki","Kas","Ara","Oca","Şub","Mar","Nis","May","Haz","Tem","Ağu","Eyl"], GUN = 864e5;
const DONEM = [["2010–2015", 2010, 2015, "su"], ["2016–2022", 2016, 2022, "cekim"], ["2023 ve sonrası", 2023, 9999, "yagis"]];
let V, UC, tamY;
const f = (x, o = 0) => (Math.abs(x) < .5 / 10 ** o ? 0 : x).toLocaleString("tr-TR", {minimumFractionDigits: o, maximumFractionDigits: o});
const isaret = (x, o = 0) => (x > 0 ? "+" : x < 0 ? "−" : "") + f(Math.abs(x), o);
const utc = s => Date.parse(s + "T00:00:00Z");
const tarih = (t, yil = true) => { const d = new Date(t); return `${d.getUTCDate()} ${AYU[d.getUTCMonth()]}${yil ? " " + d.getUTCFullYear() : ""}`; };
const ayYil = t => { const d = new Date(t); return `${AYU[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
/* 25 -> "25'i", 19 -> "19'u" (iyelik eki, son okunan sayıya göre) */
const iye = x => { const n = Math.round(x), b = n % 10, t = n % 100; return f(n) + "'" + (n === 0 ? "ı" : b ? ["", "i", "si", "ü", "ü", "i", "sı", "si", "i", "u"][b] : t ? ["", "u", "si", "u", "ı", "si", "ı", "i", "i", "ı"][t / 10] : "ü"); };
const yuzde = (x, sifir) => Math.round(x) ? `%${f(Math.abs(x))} ${x > 0 ? "fazla" : "az"}` : sifir;
const top = a => a.reduce((t, x) => t + (x ?? 0), 0);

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
/* Kutu genişliğine göre yeniden çizen alan ve ipucu kutusu */
function alan(ust, yuk, ciz, etiket) {
  const kutu = h("div", {class: "cizim"}); ust.append(kutu);
  let sonG = 0;
  const yenile = () => {
    const g = Math.max(220, kutu.clientWidth), y = typeof yuk === "function" ? yuk(g) : yuk;
    kutu.replaceChildren();
    const v = s(kutu, "svg", {viewBox: `0 0 ${g} ${y}`, height: y, role: "img", "aria-label": typeof etiket === "function" ? etiket() : etiket});
    const kt = h("div", {class: "ipucu", hidden: ""}); kutu.append(kt);
    ciz(v, g, y, {
      goster(x, yy, baslik, ...satir) {
        kt.replaceChildren(h("b", {}, baslik), ...satir.filter(Boolean).map(t => h("div", {}, t))); kt.hidden = false;
        kt.style.transform = `translate(${Math.max(0, Math.min(x - kt.offsetWidth / 2, g - kt.offsetWidth))}px,${Math.max(-30, yy - kt.offsetHeight - 12)}px)`;
      }, gizle() { kt.hidden = true; }});
  };
  new ResizeObserver(() => { if (kutu.clientWidth && kutu.clientWidth !== sonG) { sonG = kutu.clientWidth; yenile(); } }).observe(kutu);
  return yenile;
}
function dinle(e, git, cik) { e.addEventListener("pointermove", git); e.addEventListener("pointerdown", git); e.addEventListener("pointerleave", cik); }
const adim = enb => { const k = enb / 5, u = 10 ** Math.floor(Math.log10(k)); return [1, 2, 5, 10].map(a => a * u).find(a => a >= k); };
function kart(ust, baslik, alt) {
  ust.classList.add("grafik");
  const b = h("h3", {}, baslik), a = h("p", {class: "alt"}, alt), d = h("div", {class: "denetim"});
  ust.append(b, a, d); return {b, a, d};
}
function sec(d, etiket, secenek, deger, fn) {
  const e = h("select", {onchange: () => fn(e.value)}, ...secenek.map(([v, t]) => h("option", {value: v}, t)));
  e.value = deger; d.append(h("label", {}, etiket, e)); return e;
}
function dugmeler(d, etiket, secenek, deger, fn) {
  const g = h("div", {class: "grup", role: "group", "aria-label": etiket});
  for (const [v, t] of secenek) g.append(h("button", {type: "button", "aria-pressed": v === deger, onclick: ev => {
    for (const x of g.children) x.setAttribute("aria-pressed", x === ev.currentTarget); fn(v); }}, t));
  d.append(g);
}
function tablo(ust, baslik = "Veri tablosu") {
  const ic = h("div", {class: "kaydir", tabindex: "0"}); ust.append(h("details", {}, h("summary", {}, baslik), ic));
  return (bas, satir) => { const hc = (ad, x, i) => h(ad, i ? {class: "s"} : {}, String(x ?? "yok"));
    ic.replaceChildren(h("table", {}, h("thead", {}, h("tr", {}, ...bas.map((x, i) => hc("th", x, i)))), h("tbody", {}, ...satir.map(r => h("tr", {}, ...r.map((x, i) => hc("td", x, i))))))); };
}
const lejant = (...m) => h("div", {class: "lejant"}, ...m.map(([r, t, c]) => { const i = h("i", c ? {class: "c"} : {}); i.style.background = `var(--${r})`; return h("span", {}, i, t); }));
function izgara(v, g, sol, Y, k0, k1, a, yaz) {
  for (let k = Math.ceil(k0 / a) * a; k <= k1 + 1e-9; k += a) {
    s(v, "line", {x1: sol, x2: g, y1: Y(k), y2: Y(k), style: `stroke:var(--${Math.abs(k) < 1e-9 ? "muted" : "line"})`});
    s(v, "text", {x: sol - 6, y: Y(k) + 4, "text-anchor": "end"}, yaz(k));
  }
}
/* Ucu yuvarlatılmış sütun; taban düz */
function cubuk(v, x, w, y0, y1, r, ici) {
  const u = Math.min(4, w / 2, Math.abs(y1 - y0)), n = y1 < y0 ? 1 : -1;
  if (Math.abs(y1 - y0) < .3) return;
  s(v, "path", {d: `M${x},${y0}V${y1 + n * u}Q${x},${y1} ${x + u},${y1}H${x + w - u}Q${x + w},${y1} ${x + w},${y1 + n * u}V${y0}Z`, style: ici ? `fill:none;stroke:var(--${r});stroke-width:1.5` : renk(r)});
}
/* Yan yana sütunlar. seri: [{ad, renk, renkEksi, y:[]}]; ref: ortalama çizgisi */
function sutun(v, g, y, ip, o) {
  const sol = 40, ust = 18, alt = 24, n = o.x.length, m = o.seri.length, hep = o.seri.flatMap(q => q.y).filter(k => k != null);
  const enb = o.enb ?? Math.max(...hep, 0) * 1.06, enk = o.enk ?? Math.min(0, ...hep) * 1.06, a = adim(enb - enk);
  const Y = k => ust + (enb - k) / (enb - enk) * (y - ust - alt), bw = (g - sol) / n, w = Math.min(24, Math.max(2, (bw - 3) / m - 2)), dar = bw < 34;
  izgara(v, g, sol, Y, enk, enb, a, k => f(k, a < 1 ? 1 : 0));
  o.x.forEach((ad, i) => {
    const mx = sol + (i + .5) * bw;
    if (!dar || (n > 12 ? (n - 1 - i) % (bw < 17 ? 4 : 2) === 0 : i % (bw < 22 ? 2 : 1) === 0)) s(v, "text", {x: mx, y: y - 6, "text-anchor": "middle"}, ad);
    o.seri.forEach((q, j) => { const d = q.y[i]; if (d != null) cubuk(v, mx - (m * (w + 2) - 2) / 2 + j * (w + 2), w, Y(0), Y(d), d < 0 && q.renkEksi || q.renk, o.kismi?.(i)); });
  });
  if (o.ref != null) { s(v, "line", {x1: sol, x2: g, y1: Y(o.ref), y2: Y(o.ref), style: "stroke:var(--fg);stroke-width:1.5;stroke-dasharray:6 4"}); }
  o.x.forEach((_, i) => { const t = s(v, "rect", {x: sol + i * bw, y: 0, width: bw, height: y, fill: "transparent"}), en = Math.max(0, ...o.seri.map(q => q.y[i] ?? 0));
    dinle(t, () => ip.goster(sol + (i + .5) * bw, Y(en), ...o.ipucu(i)), ip.gizle); });
}
const wy = t => { const d = new Date(t); return d.getUTCFullYear() + (d.getUTCMonth() >= 9); };
const Yil = y => V.yil.find(k => k.y === y);
const veriYil = () => V.yil.filter(k => k.ay > 0);
const yilAd = k => k.y + (k.tam ? "" : " (sürüyor)");
const ayIx = y => V.aylik.t.map((_, i) => i).filter(i => wy(utc(V.aylik.t[i] + "-01")) === y);
const aySec = (d, fn) => sec(d, "Dönem", [["ort", `${V.ozet.yil_say} yılın ortalaması`], ...veriYil().slice().reverse().map(k => [k.y, yilAd(k)])], "ort", fn);
const ayDeger = (k, y) => y === "ort" ? V.mevsim[k] : SAY.map((_, i) => V.aylik[k][ayIx(+y)[i]] ?? null);
const donAd = y => y === "ort" ? `${V.ozet.yil_say} yılın ortalaması` : `${y} su yılı`;

const G = {
kartlar(u) {
  const o = V.ozet, k = (d, t) => h("div", {}, h("strong", {}, d), h("span", {}, t)); u.className = "kartlar";
  u.append(k(`%${f(o.son_dol)}`, `doluluk, ${tarih(utc(V.son.doluluk))}. Bir yıl önce %${f(o.once_dol)}`),
    k(`%${f(o.enk, 1)}`, `en düşük doluluk, ${tarih(utc(o.enk_t))}`),
    k(`${f(o.yuz.akarsu)} litre`, "havzaya yağan her 100 litreden baraja ulaşan"),
    k(`${f(o.ort.net_buh)} hm³`, `gölden yılda net buharlaşan su; çekimin %${iye(o.yuz.net_buh_cekim)} kadar`));
},
yilici(u) {
  const c = kart(u, "", "1 Ekim'den 30 Eylül'e aktif doluluk oranı (%). Soluk çizgiler diğer su yılları."), G0 = V.gunluk, b0 = utc(G0.bas);
  const son = wy(utc(V.son.doluluk)), yl = V.yil.filter(k => k.bas != null).map(k => k.y).reverse(); let a = son > V.son_tam && utc(V.son.doluluk) - Date.UTC(son - 1, 9, 1) > 60 * GUN ? son : V.son_tam, b = a - 1;
  const ad = y => y + (y > V.son_tam ? " (sürüyor)" : "");
  sec(c.d, "Su yılı", yl.map(y => [y, ad(y)]), a, x => { a = +x; yenile(); });
  sec(c.d, "Karşılaştır", [["", "yok"], ...yl.map(y => [y, ad(y)])], b, x => { b = +x; yenile(); });
  const lj = h("div"); u.append(lj);
  const dizi = y => { const i = (Date.UTC(y - 1, 9, 1) - b0) / GUN, n = (Date.UTC(y, 9, 1) - b0) / GUN; return G0.d.slice(i, n); };
  const ciz = alan(u, g => g < 480 ? 280 : 340, (v, g, y, ip) => {
    const sol = 40, ust = 12, alt = 24, X = i => sol + i / 365 * (g - sol - 4), Y = k => ust + (100 - k) / 100 * (y - ust - alt);
    izgara(v, g, sol, Y, 0, 100, 20, k => "%" + k);
    SAY.forEach((m, i) => (g > 420 || i % 2 === 0) && s(v, "text", {x: X((Date.UTC(2025, 9 + i, 15) - Date.UTC(2025, 9, 1)) / GUN), y: y - 6, "text-anchor": "middle"}, m));
    const yol = q => { let p = "", ac = false; q.forEach((d, i) => { if (d == null) ac = false; else { p += `${ac ? "L" : "M"}${X(i).toFixed(1)},${Y(d).toFixed(1)}`; ac = true; } }); return p; };
    for (const k of yl) if (k !== a && k !== b) s(v, "path", {d: yol(dizi(k)), style: "fill:none;stroke:var(--soluk);stroke-width:1.2"});
    if (b) s(v, "path", {d: yol(dizi(b)), style: "fill:none;stroke:var(--cekim);stroke-width:2;stroke-linejoin:round"});
    s(v, "path", {d: yol(dizi(a)), style: "fill:none;stroke:var(--su);stroke-width:2.6;stroke-linejoin:round"});
    const im = s(v, "line", {y1: ust, y2: y - alt, style: "stroke:var(--muted);display:none"}), al = s(v, "rect", {x: 0, y: 0, width: g, height: y, fill: "transparent"});
    dinle(al, ev => { const i = Math.max(0, Math.min(365, Math.round((ev.clientX - v.getBoundingClientRect().left - sol) / (g - sol - 4) * 365))), da = dizi(a)[i], db = b && dizi(b)[i];
      const hep = yl.map(k => dizi(k)[i]).filter(d => d != null).sort((p, q) => p - q); im.setAttribute("x1", X(i)); im.setAttribute("x2", X(i)); im.style.display = "";
      ip.goster(X(i), Y(Math.max(da ?? 0, db || 0)), tarih(Date.UTC(a - 1, 9, 1) + i * GUN, false), `${a}: ${da == null ? "veri yok" : "%" + f(da, 1)}`, b && `${b}: ${db == null ? "veri yok" : "%" + f(db, 1)}`,
        hep.length && `bütün yıllar: %${f(hep[0])} – %${f(hep.at(-1))}`); }, () => { ip.gizle(); im.style.display = "none"; });
  }, () => `${a} su yılında günlük doluluk, diğer yıllarla birlikte`);
  const sn = h("p", {class: "sonuc", "aria-live": "polite"}); u.append(sn); const tb = tablo(u, "Su yılı özet tablosu");
  tb(["Su yılı", "Başlangıç (%)", "En yüksek (%)", "Tarih", "En düşük (%)", "Tarih", "Son (%)"], V.yil.filter(k => k.bas != null).map(k => [ad(k.y), f(k.bas, 1), f(k.enb, 1), tarih(utc(k.enb_t)), f(k.enk, 1), tarih(utc(k.enk_t)), f(k.bit, 1)]));
  function yenile() { const k = Yil(a); c.b.textContent = k.tam ? `${a} su yılında baraj nasıl doldu, nasıl boşaldı?` : `${a} su yılı nasıl gidiyor?`;
    lj.replaceChildren(lejant(["su", `${a}`, 1], ...(b && b !== a ? [["cekim", `${b}`, 1]] : []), ["soluk", "diğer yıllar", 1]));
    sn.textContent = `${ad(a)}: %${f(k.bas, k.bas < 10 ? 1 : 0)} ile başladı, en yüksek %${f(k.enb)} (${tarih(utc(k.enb_t))}), en düşük %${f(k.enk, k.enk < 10 ? 1 : 0)} (${tarih(utc(k.enk_t))}), ${k.tam ? "yıl sonu" : "son değer"} %${f(k.bit)}.`; ciz(); }
  yenile();
},
gecmis(u) {
  const c = kart(u, "", "Aktif doluluk oranı (%), günlük. 10 günden uzun veri boşlukları kopuk bırakıldı."), G0 = V.gunluk, b0 = utc(G0.bas), N = G0.d.length; let n = 99;
  dugmeler(c.d, "Zaman aralığı", [[99, "Tümü"], [10, "Son 10 yıl"], [5, "Son 5 yıl"], [2, "Son 2 yıl"]], 99, x => { n = x; ciz(); });
  c.b.textContent = `Doluluk ${G0.bas.slice(0, 4)}'dan bugüne %${f(V.ozet.enk, 1)} ile %${f(V.ozet.enb)} arasında gidip geldi`;
  const ciz = alan(u, g => g < 480 ? 260 : 320, (v, g, y, ip) => {
    const i0 = Math.max(0, N - Math.round(n * 365.25)), sol = 40, ust = 22, alt = 24, X = i => sol + (i - i0) / (N - 1 - i0) * (g - sol - 6), Y = k => ust + (100 - k) / 100 * (y - ust - alt), tb = i => b0 + i * GUN;
    izgara(v, g, sol, Y, 0, 100, 20, k => "%" + k);
    const yy = []; for (let q = new Date(tb(i0)).getUTCFullYear() + 1; Date.UTC(q, 0, 1) < tb(N); q++) yy.push(q);
    const sk = Math.ceil(yy.length / ((g - sol) / 46)); yy.forEach(q => { const x = X((Date.UTC(q, 0, 1) - b0) / GUN); s(v, "line", {x1: x, x2: x, y1: y - alt, y2: y - alt + 4, style: "stroke:var(--muted)"}); if ((q - yy[0]) % sk === 0) s(v, "text", {x, y: y - 6, "text-anchor": x > g - 16 ? "end" : "middle"}, q); });
    let p = "", al = "", ac = -1; const kapat = i => { if (ac >= 0) al += `L${X(i).toFixed(1)},${Y(0)}L${X(ac).toFixed(1)},${Y(0)}Z`; ac = -1; };
    for (let i = i0; i < N; i++) { const d = G0.d[i]; if (d == null) { if (ac >= 0) kapat(i - 1); continue; } const q = `${ac < 0 ? "M" : "L"}${X(i).toFixed(1)},${Y(d).toFixed(1)}`; p += q; al += q; if (ac < 0) ac = i; } kapat(N - 1);
    s(v, "path", {d: al, style: "fill:var(--su);opacity:.12"}); s(v, "path", {d: p, style: "fill:none;stroke:var(--su);stroke-width:2;stroke-linejoin:round"});
    let mx = -1, mn = -1; for (let i = i0; i < N; i++) if (G0.d[i] != null) { if (mx < 0 || G0.d[i] > G0.d[mx]) mx = i; if (mn < 0 || G0.d[i] < G0.d[mn]) mn = i; }
    for (const [i, dy] of [[mx, -9], [mn, -12]]) { const x = X(i), t = `%${f(G0.d[i], 1)}, ${ayYil(tb(i))}`; s(v, "circle", {cx: x, cy: Y(G0.d[i]), r: 4.5, style: "fill:var(--su);stroke:var(--bg);stroke-width:2"});
      s(v, "text", {x: Math.min(x, g - 4), y: Y(G0.d[i]) + dy, class: "guclu hale", "text-anchor": x > g - 80 ? "end" : x < sol + 70 ? "start" : "middle"}, t); }
    const im = s(v, "line", {y1: ust, y2: y - alt, style: "stroke:var(--muted);display:none"}), kp = s(v, "rect", {x: 0, y: 0, width: g, height: y, fill: "transparent"});
    dinle(kp, ev => { const i = Math.max(i0, Math.min(N - 1, Math.round(i0 + (ev.clientX - v.getBoundingClientRect().left - sol) / (g - sol - 6) * (N - 1 - i0)))), d = G0.d[i]; im.setAttribute("x1", X(i)); im.setAttribute("x2", X(i)); im.style.display = "";
      ip.goster(X(i), Y(d ?? 0), d == null ? "veri yok" : "%" + f(d, 1), tarih(tb(i)), d != null && `${f(d / 100 * V.kull)} hm³ kullanılabilir su`); }, () => { ip.gizle(); im.style.display = "none"; });
  }, "Tahtalı Barajı günlük doluluk oranı");
  tablo(u, "Ay sonu değerleri")(["Ay", "Doluluk (%)", "Kullanılabilir su (hm³)"], V.aylik.t.map((t, i) => [ayYil(utc(t + "-01")), V.aylik.son_dol[i], i]).filter(r => r[1] != null).reverse().map(r => [r[0], f(r[1], 1), f(r[1] / 100 * V.kull)]));
},
uc(u) {
  const c = kart(u, "", ""), M = UC, G0 = V.gunluk, b0 = utc(G0.bas), N = G0.d.length;
  const son = G0.d.map((x, i) => [x, i]).filter(q => q[0] != null), dol = i => { let k = i; while (k > 0 && G0.d[k] == null) k--; return G0.d[k]; };
  const uc = q => q.reduce((a, b) => b[0] > a[0] ? b : a)[1], enk = son.reduce((a, b) => b[0] < a[0] ? b : a)[1], enb = uc(son), simdi = son.at(-1)[1];
  let i = simdi, gor = "gol", z = null, az = -24, eg = 52, uzak = .88, sahne = {}, gl, P, kir = false;
  const dur = () => { clearInterval(z); z = null; oy.textContent = "Oynat"; };
  dugmeler(c.d, "Görünüm", [["gol", "Göl"], ["havza", "Bütün havza"]], gor, x => { gor = x; [az, eg, uzak] = x === "gol" ? [-24, 52, .88] : [-28, 38, 1.04]; yukle(); yazi(); });
  const g = h("div", {class: "grup", role: "group", "aria-label": "Tarihe git"}, ...[["Bugün", simdi], ["En dolu", enb], ["En boş", enk]].map(([t, k]) => h("button", {type: "button", onclick: () => { dur(); i = k; yenile(); }}, t)));
  const kay = h("input", {type: "range", min: 0, max: N - 1, step: 1, oninput: () => { dur(); i = +kay.value; yenile(); }}), de = h("b");
  const oy = h("button", {type: "button", onclick: () => { if (z) return dur(); if (i >= N - 20) i = 0; oy.textContent = "Durdur"; z = setInterval(() => { i = Math.min(N - 1, i + 12); yenile(); if (i >= N - 1) dur(); }, 45); }}, "Oynat");
  const kutu = h("div", {class: "sahne"}), tuval = h("canvas", {role: "img", tabindex: "0"}), et = h("div", {class: "etiketler", "aria-hidden": "true"}), bekle = h("p", {class: "alt bekle"}, "3B model yükleniyor…");
  const yak = h("div", {class: "yakin"}, ...[["+", .8, "Yakınlaş"], ["−", 1.25, "Uzaklaş"]].map(([t, k, a]) => h("button", {type: "button", "aria-label": a, onclick: () => { uzak = Math.max(.45, Math.min(1.5, uzak * k)); ciz(); }}, t)));
  kutu.append(tuval, et, yak, bekle); u.append(kutu);
  const ol = h("div", {class: "olcu", "aria-live": "off"}); u.append(ol, h("div", {class: "denetim zaman"}, h("label", {class: "surgu"}, h("span", {}, "Tarih: ", de), kay), oy, g));
  const serit = alan(u, 64, (v, w, y) => { const X = k => k / (N - 1) * (w - 2) + 1, Y = k => y - 2 - k / 100 * (y - 6); let p = "", ac = false;
    for (let k = 0; k < N; k += 3) { const d = G0.d[k]; if (d == null) { ac = false; continue; } p += `${ac ? "L" : "M"}${X(k).toFixed(1)},${Y(d).toFixed(1)}`; ac = true; }
    s(v, "path", {d: p, style: "fill:none;stroke:var(--soluk);stroke-width:1.5"}); s(v, "line", {x1: X(i), x2: X(i), y1: 0, y2: y, style: "stroke:var(--muted)"}); s(v, "circle", {cx: X(i), cy: Y(dol(i)), r: 4.5, style: "fill:var(--su);stroke:var(--bg);stroke-width:2"});
    dinle(s(v, "rect", {x: 0, y: 0, width: w, height: y, fill: "transparent", style: "cursor:pointer"}), ev => { if (ev.type === "pointermove" && !ev.buttons) return; dur(); i = Math.max(0, Math.min(N - 1, Math.round((ev.clientX - v.getBoundingClientRect().left) / w * (N - 1)))); yenile(); }, () => {}); }, "Doluluk oranı zaman şeridi; tarih seçmek için tıklayın");
  const sn = h("p", {class: "sonuc"}); u.append(sn);
  tablo(u, "Doluluğa göre su seviyesi ve göl alanı")(["Doluluk (%)", "Su seviyesi (m)", "Göl alanı (km²)", "Kullanılabilir su (hm³)"], M.kot.map((k, n) => [n * 2, k, n]).filter(q => q[0] % 10 === 0).map(q => [q[0], f(q[1], 1), f(V.alan_egri[q[2]], 1), f(q[0] / 100 * V.kull)]));
  const ara = (e, d) => { const p = Math.max(0, Math.min(100, d)) / 2, n = Math.min(49, Math.floor(p)); return e[n] + (e[n + 1] - e[n]) * (p - n); };
  function yazi() { c.a.textContent = (gor === "gol" ? "Gölün uydu görüntülerinden kurulan tabanı ve seçilen günün su seviyesi." : "Su toplama havzası (492 km²): kesikli çizgi havza sınırı, mavi çizgiler dereler.") + ` Döndürmek için sürükleyin. Yükseklikler ${M[gor].abarti} kat abartılıdır.`; }
  function yenile() { const d = dol(i), k = ara(M.kot, d), a = ara(V.alan_egri, d), hc = d / 100 * V.kull; kay.value = i; de.textContent = tarih(b0 + i * GUN); c.b.textContent = `${tarih(b0 + i * GUN)}: baraj %${f(d, d < 10 ? 1 : 0)} dolu`;
    ol.replaceChildren(...[[`${f(a, 1)} km²`, "göl alanı"], [`${f(k, 1)} m`, "su seviyesi (deniz seviyesinden)"], [`${f(hc)} hm³`, "kullanılabilir su"]].map(([x, t]) => h("div", {}, h("strong", {}, x), h("span", {}, t))));
    sn.textContent = `Beyaz çizgi, barajın en dolu olduğu ${tarih(b0 + enb * GUN)} günündeki kıyıyı gösterir. ${i === enb ? "Seçilen günde su tam bu kıyıdaydı." : `Seçilen günde su bu kıyının ${f(ara(M.kot, G0.d[enb]) - k, 1)} metre altında.`}`;
    tuval.setAttribute("aria-label", `${tarih(b0 + i * GUN)} tarihinde Tahtalı gölünün üç boyutlu görünümü, doluluk yüzde ${f(d)}`); serit(); ciz(); }
  /* ---- WebGL ---- */
  const VS = `#version 300 es
in vec3 p; in vec2 t; uniform mat4 m; uniform float su, ab; out vec2 uv; out float yan;
uniform sampler2D ms; void main(){ float z=p.z; yan=t.x<-.5?1.:0.; uv=yan>.5?p.xy:t; if(yan<.5&&texture(ms,t).r>.5) z=max(z,su*ab); gl_Position=m*vec4(p.xy,z,1.); if(yan>.5) uv=vec2(p.z,0.); }`;
  const FS = `#version 300 es
precision highp float; in vec2 uv; in float yan; uniform sampler2D rk,yk,ms; uniform float su,kiyi,taban; uniform vec2 bd; out vec4 o;
float h1(vec2 q){ return texelFetch(yk,ivec2(clamp(q,vec2(0.),bd-1.)),0).r; }
float hh(vec2 u){ vec2 q=u*bd-.5,i=floor(q),f=q-i; return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
void main(){ if(yan>.5){ float k=uv.x-taban; o=vec4(mix(vec3(.74,.63,.49),vec3(.83,.73,.58),smoothstep(.28,.32,abs(fract(k*.9)-.5))),1.); return; }
 vec3 c=texture(rk,uv).rgb; float g=texture(ms,uv).r; if(g>.5){ float b=hh(uv),d=su-b,w=max(fwidth(b),.02);
  if(d>0.){ float q=clamp(d/16.,0.,1.); vec3 s=mix(vec3(.36,.66,.90),vec3(.04,.24,.52),sqrt(q)); c=mix(mix(c,s,.72),s,smoothstep(0.,2.5,d)); c=mix(vec3(.90,.97,1.),c,smoothstep(0.,1.4,d/w)); }
  else { float e=abs(b-kiyi)/w; c=mix(vec3(1.),c,.25+.75*smoothstep(.7,1.6,e)); } } o=vec4(c,1.); }`;
  function hazirla() { gl = tuval.getContext("webgl2", {antialias: true, alpha: true}); if (!gl) return false; P = gl.createProgram();
    for (const [t, k] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const q = gl.createShader(t); gl.shaderSource(q, k); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(q)); gl.attachShader(P, q); }
    gl.bindAttribLocation(P, 0, "p"); gl.bindAttribLocation(P, 1, "t"); gl.linkProgram(P); return true; }
  const resim = y => new Promise((ok, no) => { const r = new Image(); r.onload = () => ok(r); r.onerror = () => no(Error(y)); r.src = document.getElementById(y)?.textContent || "data/tahtali/" + y; });
  function doku(k, r, d) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); d ? gl.texImage2D(gl.TEXTURE_2D, 0, k, r.w, r.h, 0, gl.RED, k === gl.R32F ? gl.FLOAT : gl.UNSIGNED_BYTE, d) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, r);
    const yum = d ? (k === gl.R32F ? gl.NEAREST : gl.LINEAR) : gl.LINEAR; if (!d) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, d ? yum : gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, yum); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
  async function yukle() { const ad = gor; try { if (!gl && !hazirla()) throw Error("WebGL2 yok"); if (sahne[ad]) return ciz(); bekle.hidden = false;
      const m = M[ad], [yk, rk] = await Promise.all([resim(ad + "_yukseklik.png"), resim(ad + "_renk.webp")]), q = document.createElement("canvas"); q.width = m.w; q.height = m.h; const cx = q.getContext("2d", {willReadFrequently: true, colorSpace: "srgb"}); cx.drawImage(yk, 0, 0); const b = cx.getImageData(0, 0, m.w, m.h).data;
      const W = m.w, H = m.h, Z = new Float32Array(W * H), K = new Uint8Array(W * H), en = m.w * m.adim / 1000, boy = m.h * m.adim / 1000, ol = 10 / Math.max(en, boy), ab = m.abarti / 1000 * ol, po = [], ix = [];
      for (let k = 0; k < W * H; k++) { Z[k] = (b[4 * k] * 256 + b[4 * k + 1]) / 32 + m.z0; K[k] = b[4 * k + 2] > 127 ? 255 : 0; }
      const kos = (x, y, z, u, v) => po.push((x / (W - 1) - .5) * en * ol, (.5 - y / (H - 1)) * boy * ol, z, u, v);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) kos(x, y, Z[y * W + x] * ab, (x + .5) / W, (y + .5) / H);
      for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) { const k = y * W + x; ix.push(k, k + W, k + 1, k + 1, k + W, k + W + 1); }
      const tb = Math.min(...[0, 1].flatMap(() => [m.z0])) * ab - .32, kenar = [[...Array(W).keys()].map(x => [x, H - 1]), [...Array(H).keys()].map(y => [W - 1, H - 1 - y]), [...Array(W).keys()].map(x => [W - 1 - x, 0]), [...Array(H).keys()].map(y => [0, y])];
      for (const kn of kenar) { const n0 = po.length / 5; for (const [x, y] of kn) { kos(x, y, Z[y * W + x] * ab, -1, 0); kos(x, y, tb, -1, 0); } for (let k = 0; k < kn.length - 1; k++) { const a = n0 + 2 * k; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(po), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(ix), gl.STATIC_DRAW); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      sahne[ad] = {vao, n: ix.length, ab, tb, m, en: en * ol, boy: boy * ol, rk: doku(0, rk), yk: doku(gl.R32F, m, Z), ms: doku(gl.R8, m, K)}; bekle.hidden = true; ciz();
    } catch (e) { console.error(e); bekle.hidden = false; bekle.textContent = "Bu tarayıcı 3B görünümü açamadı; aşağıdaki değerler ve tablo yine çalışır."; } }
  const carp = (a, b) => { const r = new Float32Array(16); for (let k = 0; k < 4; k++) for (let n = 0; n < 4; n++) for (let q = 0; q < 4; q++) r[n * 4 + k] += a[q * 4 + k] * b[n * 4 + q]; return r; };
  function ciz() { if (kir) return; kir = true; requestAnimationFrame(() => { kir = false; const S = sahne[gor]; if (!S || !kutu.clientWidth) return;
      const w = kutu.clientWidth, y = kutu.clientHeight, dp = Math.min(2, devicePixelRatio || 1); if (tuval.width !== Math.round(w * dp)) { tuval.width = Math.round(w * dp); tuval.height = Math.round(y * dp); }
      const A = az * Math.PI / 180, E = eg * Math.PI / 180, uz = 17.5 * uzak * Math.max(1, 1.25 / (w / y)), fo = 1 / Math.tan(.33), yn = .5, uzk = 80, hz = S.m.odak_z * S.ab;
      const px = new Float32Array([fo / (w / y), 0, 0, 0, 0, fo, 0, 0, 0, 0, (uzk + yn) / (yn - uzk), -1, 0, 0, 2 * uzk * yn / (yn - uzk), 0]), ca = Math.cos(A), sa = Math.sin(A), ce = Math.cos(E), se = Math.sin(E);
      const bk = new Float32Array([ca, -sa * -se * -1 * -1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1]); const sg = [ca, sa, 0], yu = [-sa * se, ca * se, ce], ge = [sa * ce, -ca * ce, se];
      const od = [S.m.odak[0] * S.en, S.m.odak[1] * S.boy, hz], no = q => q[0] * od[0] + q[1] * od[1] + q[2] * od[2]; bk.set([sg[0], yu[0], ge[0], 0, sg[1], yu[1], ge[1], 0, sg[2], yu[2], ge[2], 0, -no(sg), -no(yu), -no(ge) - uz, 1]);
      const M4 = carp(px, bk); gl.viewport(0, 0, tuval.width, tuval.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.useProgram(P);
      const U = k => gl.getUniformLocation(P, k); gl.uniformMatrix4fv(U("m"), false, M4); gl.uniform1f(U("su"), ara(M.kot, dol(i))); gl.uniform1f(U("ab"), S.ab); gl.uniform1f(U("kiyi"), ara(M.kot, G0.d[enb])); gl.uniform1f(U("taban"), S.tb); gl.uniform2f(U("bd"), S.m.w, S.m.h);
      [["rk", S.rk], ["yk", S.yk], ["ms", S.ms]].forEach(([k, t], n) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(U(k), n); }); gl.bindVertexArray(S.vao); gl.drawElements(gl.TRIANGLES, S.n, gl.UNSIGNED_INT, 0);
      et.replaceChildren(...S.m.etiket.map(([t, x, yy, zz]) => { const q = [(x - .5) * S.en, (.5 - yy) * S.boy, zz * S.ab, 1], r = [0, 1, 2, 3].map(k => M4[k] * q[0] + M4[4 + k] * q[1] + M4[8 + k] * q[2] + M4[12 + k]); const e = h("span", {}, t); e.style.transform = `translate(${((r[0] / r[3] + 1) / 2 * w).toFixed(1)}px,${((1 - r[1] / r[3]) / 2 * y).toFixed(1)}px)`; return e; })); }); }
  let bas = null; tuval.addEventListener("pointerdown", e => { bas = [e.clientX, e.clientY, az, eg]; tuval.setPointerCapture(e.pointerId); }); tuval.addEventListener("pointermove", e => { if (!bas) return; az = bas[2] - (e.clientX - bas[0]) * .35; if (e.pointerType === "mouse") eg = Math.max(12, Math.min(85, bas[3] + (e.clientY - bas[1]) * .3)); ciz(); });
  for (const t of ["pointerup", "pointercancel"]) tuval.addEventListener(t, () => bas = null);
  tuval.addEventListener("keydown", e => { const k = {ArrowLeft: [6, 0], ArrowRight: [-6, 0], ArrowUp: [0, 5], ArrowDown: [0, -5]}[e.key]; if (!k) return; e.preventDefault(); az += k[0]; eg = Math.max(12, Math.min(85, eg + k[1])); ciz(); });
  new ResizeObserver(() => { tuval.width = 0; ciz(); }).observe(kutu); yazi(); yenile();
  const io = new IntersectionObserver(q => { if (q.some(k => k.isIntersecting)) { io.disconnect(); yukle(); } }, {rootMargin: "600px"}); io.observe(kutu);
},
golalan(u) {
  const O = V.olcum, UY = {S2: ["Sentinel-2 (10 m)", "su"], L8: ["Landsat 8 (30 m)", "cekim"], L5: ["Landsat 5 (30 m)", "yagis"]}, T = O.t.map(utc), c = kart(u, `Uydular gölü ${f(O.t.length)} kez bulutsuz gördü`, "Her nokta bir uydu görüntüsünden ölçülen göl alanı (km²)."); let m = "zaman";
  dugmeler(c.d, "Yatay eksen", [["zaman", "Zamana göre"], ["dol", "Doluluğa göre"]], m, x => { m = x; ciz(); }); u.append(lejant(...Object.values(UY).map(q => [q[1], q[0]]), ["fg", "hesapta kullanılan eğri", 1]));
  const ciz = alan(u, g => g < 480 ? 270 : 320, (v, g, y, ip) => { const sol = 40, ust = 12, alt = 24, t0 = utc(V.gunluk.bas), t1 = T.at(-1), X = m === "zaman" ? k => sol + (T[k] - t0) / (t1 - t0) * (g - sol - 8) : k => sol + O.d[k] / 100 * (g - sol - 8), Y = k => ust + (24 - k) / 24 * (y - ust - alt);
    izgara(v, g, sol, Y, 0, 24, 5, k => f(k)); if (m === "zaman") for (let q = 2011; Date.UTC(q, 0, 1) < t1; q += g < 480 ? 4 : 2) s(v, "text", {x: sol + (Date.UTC(q, 0, 1) - t0) / (t1 - t0) * (g - sol - 8), y: y - 6, "text-anchor": "middle"}, q); else for (let q = 0; q <= 100; q += 20) s(v, "text", {x: sol + q / 100 * (g - sol - 8), y: y - 6, "text-anchor": q === 100 ? "end" : "middle"}, "%" + q);
    O.t.forEach((_, k) => s(v, "circle", {cx: X(k).toFixed(1), cy: Y(O.a[k]).toFixed(1), r: 3, style: `${renk(UY[O.u[k]][1])};fill-opacity:.6`}));
    if (m === "dol") s(v, "path", {d: V.alan_egri.map((a, n) => `${n ? "L" : "M"}${(sol + n / 50 * (g - sol - 8)).toFixed(1)},${Y(a).toFixed(1)}`).join(""), style: "fill:none;stroke:var(--fg);stroke-width:2"});
    dinle(s(v, "rect", {x: 0, y: 0, width: g, height: y, fill: "transparent"}), ev => { const r = v.getBoundingClientRect(), mx = ev.clientX - r.left, my = ev.clientY - r.top; let en = 1e9, k = 0; O.t.forEach((_, n) => { const q = (X(n) - mx) ** 2 + (Y(O.a[n]) - my) ** 2; if (q < en) [en, k] = [q, n]; }); en < 900 ? ip.goster(X(k), Y(O.a[k]), `${f(O.a[k], 1)} km²`, tarih(T[k]), `doluluk %${f(O.d[k])}`, UY[O.u[k]][0]) : ip.gizle(); }, ip.gizle); }, "Uydudan ölçülen göl alanı");
  tablo(u, "Ölçüm tablosu")(["Tarih", "Uydu", "Doluluk (%)", "Göl alanı (km²)"], O.t.map((t, k) => [tarih(T[k]), UY[O.u[k]][0], f(O.d[k], 1), f(O.a[k], 1)]).reverse());
},
yagis(u) {
  const c = kart(u, "", ""), Y0 = veriYil(); let b = "yagis_mm";
  dugmeler(c.d, "Birim", [["yagis_mm", "Derinlik (mm)"], ["yagis", "Hacim (hm³)"]], b, x => { b = x; alt(); ciz(); });
  const kurak = tamY.reduce((p, q) => q.yagis_mm < p.yagis_mm ? q : p), sulak = tamY.reduce((p, q) => q.yagis_mm > p.yagis_mm ? q : p);
  c.b.textContent = `En yağışlı yıl (${sulak.y}), en kurak yılın (${kurak.y}) ${f(sulak.yagis_mm / kurak.yagis_mm, 1)} katı yağış aldı`;
  const br = () => b === "yagis" ? "hm³" : "mm", alt = () => { c.a.textContent = `Tahtalı havzasına bir su yılında düşen yağış. Kesikli çizgi ortalama: ${f(V.ozet.ort[b])} ${br()}.`; }; alt();
  const ciz = alan(u, 280, (v, g, y, ip) => sutun(v, g, y, ip, {x: Y0.map(k => k.y), seri: [{renk: "yagis", y: Y0.map(k => k[b])}], kismi: i => !Y0[i].tam, ref: V.ozet.ort[b],
    ipucu: i => [`${f(Y0[i][b])} ${br()}`, `${yilAd(Y0[i])} su yılı`, Y0[i].tam && `ortalamadan ${yuzde(100 * (Y0[i][b] / V.ozet.ort[b] - 1), "farksız")}`]}), "Su yılı yağışı, yıllara göre");
  tablo(u)(["Su yılı", "Yağış (mm)", "Yağış (hm³)", "Ortalamadan fark (%)"], Y0.map(k => [yilAd(k), f(k.yagis_mm), f(k.yagis), k.tam ? isaret(100 * (k.yagis_mm / V.ozet.ort.yagis_mm - 1)) : "yıl sürüyor"]));
},
mevsim(u) {
  const c = kart(u, "", "Üstte aylık yağış (mm), altta barajdaki suyun o ay içinde değişimi (hm³). İki grafik aynı ay eksenini paylaşır."); let y0 = "ort";
  aySec(c.d, x => { y0 = x; yenile(); }); u.append(lejant(["yagis", "yağış"], ["su", "baraj doldu"], ["eksi", "baraj boşaldı"]));
  const enY = Math.max(...V.aylik.yagis_mm.filter(x => x != null)), dV = V.aylik.dV.filter(x => x != null);
  const gr = (k, yk, o, et) => alan(u, yk, (v, g, y, ip) => { const a = ayDeger("yagis_mm", y0), d = ayDeger("dV", y0), q = k === "dV" ? d : a, M = V.mevsim;
    sutun(v, g, y, ip, {x: SAY, seri: [{...o, y: q}], enb: y0 === "ort" ? undefined : k === "dV" ? Math.max(...dV) : enY, enk: y0 === "ort" || k !== "dV" ? undefined : Math.min(...dV),
      ipucu: i => [SAY[i], a[i] == null ? "yağış verisi yok" : `yağış ${f(a[i])} mm${y0 === "ort" ? "" : ` (ortalama ${f(M.yagis_mm[i])})`}`, d[i] == null ? "doluluk verisi yok" : `barajda ${isaret(d[i], 1)} hm³ (${isaret(d[i] / V.kull * 100, 1)} puan)`]}); }, et);
  const c1 = gr("yagis_mm", 190, {renk: "yagis"}, "Aylık yağış"), c2 = gr("dV", 210, {renk: "su", renkEksi: "eksi"}, "Barajdaki suyun aylık değişimi"), tb = tablo(u);
  function yenile() { const a = ayDeger("yagis_mm", y0), d = ayDeger("dV", y0), mx = d.indexOf(Math.max(...d.filter(x => x != null))); c.b.textContent = `${donAd(y0)}: baraj en çok ${AYU[(mx + 9) % 12]} ayında doldu`;
    tb(["Ay", "Yağış (mm)", "Barajda değişim (hm³)", "Doluluk puanı"], SAY.map((m, i) => [m, a[i] == null ? "yok" : f(a[i]), d[i] == null ? "yok" : isaret(d[i], 1), d[i] == null ? "yok" : isaret(d[i] / V.kull * 100, 1)])); c1(); c2(); }
  yenile();
},
cekim(u) {
  const Y0 = veriYil(), o = V.ozet.donem, c = kart(u, `Çekim ${f(o.d1.cekim)} hm³'ten ${f(o.d2.cekim)} hm³'e çıktı, sonra ${f(o.d3.cekim)} hm³'e indi`, "Tahtalı'dan bir su yılında çekilen su. Başlıktaki sayılar 2010–2015, 2016–2022 ve 2023–2026 ortalamaları, kesikli çizgi bütün yılların ortalamasıdır."); let b = "yil";
  dugmeler(c.d, "Birim", [["yil", "Yıllık (hm³)"], ["gun", "Günlük (bin m³)"]], b, x => { b = x; ciz(); }); const k = x => b === "yil" ? x : x * 1000 / 365.25;
  const ciz = alan(u, 280, (v, g, y, ip) => sutun(v, g, y, ip, {x: Y0.map(q => q.y), seri: [{renk: "cekim", y: Y0.map(q => !q.tam && b === "gun" ? null : k(q.cekim))}], kismi: i => !Y0[i].tam, ref: k(V.ozet.ort.cekim),
    ipucu: i => [`${f(Y0[i].cekim, 1)} hm³`, `${yilAd(Y0[i])} su yılı`, Y0[i].tam && `günde ${f(Y0[i].cekim * 1000 / 365.25)} bin m³`, `yıl sonu doluluğu %${f(Y0[i].bit)}`]}), "Tahtalı'dan çekilen su, yıllara göre");
  tablo(u)(["Su yılı", "Çekim (hm³)", "Günlük (bin m³)", "Yıl sonu doluluğu (%)"], Y0.map(q => [yilAd(q), f(q.cekim, 1), q.tam ? f(q.cekim * 1000 / 365.25) : "yıl sürüyor", f(q.bit, 1)]));
},
kaynak(u) {
  const K = V.kaynak, S = [["tahtali", "Tahtalı", "su"], ["kuyu", "Yeraltı suyu kuyuları", "cekim"], ["gordes", "Gördes", "yagis"], ["diger", "Diğer baraj ve göletler", "buhar"]], T = K.y.map((_, i) => top(S.map(q => K[q[0]][i]))), c = kart(u, "", "İZSU'nun yayımladığı su üretimi, su yılı toplamı."); let m = "hm3";
  const son = K.tam.lastIndexOf(true); c.b.textContent = `Tahtalı'nın payı ${K.y[son]} su yılında %${f(100 * K.tahtali[son] / T[son])}`;
  dugmeler(c.d, "Ölçü", [["hm3", "Hacim (hm³)"], ["pay", "Pay (%)"]], m, x => { m = x; ciz(); }); u.append(lejant(...S.map(q => [q[2], q[1]])));
  const ciz = alan(u, 300, (v, g, y, ip) => { const sol = 40, ust = 12, alt = 24, enb = m === "pay" ? 100 : Math.max(...T) * 1.04, Y = k => ust + (enb - k) / enb * (y - ust - alt), n = K.y.length, bw = (g - sol) / n, w = Math.min(24, bw - 3), a = adim(enb);
    izgara(v, g, sol, Y, 0, enb, a, k => (m === "pay" ? "%" : "") + f(k));
    K.y.forEach((yl, i) => { const x = sol + (i + .5) * bw - w / 2; let t = 0; if (bw > 34 || (n - 1 - i) % (bw < 17 ? 4 : 2) === 0) s(v, "text", {x: x + w / 2, y: y - 6, "text-anchor": "middle"}, yl);
      for (const [k, , r] of S) { const d = K[k][i] * (m === "pay" ? 100 / T[i] : 1); if (d > 0) { const h0 = Y(t) - Y(t + d); s(v, "rect", {x, y: Y(t + d) + (t ? 0 : 0), width: w, height: Math.max(.5, h0 - 2), style: renk(r) + (K.tam[i] ? "" : ";opacity:.5")}); } t += d; }
      dinle(s(v, "rect", {x: sol + i * bw, y: 0, width: bw, height: y, fill: "transparent"}), () => ip.goster(x + w / 2, Y(enb * .7), `${yl} su yılı: ${f(T[i])} hm³${K.tam[i] ? "" : " (sürüyor)"}`, ...S.map(q => `${q[1]}: ${f(K[q[0]][i], 1)} hm³ (%${f(100 * K[q[0]][i] / T[i])})`)), ip.gizle); }); }, "İzmir'in su üretiminin kaynaklara dağılımı");
  tablo(u)(["Su yılı", ...S.map(q => q[1] + " (hm³)"), "Toplam", "Tahtalı payı (%)"], K.y.map((yl, i) => [yl, ...S.map(q => f(K[q[0]][i], 1)), f(T[i], 1), f(100 * K.tahtali[i] / T[i])]));
},
birlikte(u) {
  const c = kart(u, "Yağış, çekim ve doluluk aynı zaman çizgisinde", "Doluluk sağdaki eksenden (%), çekilen su (bin m³/gün) ve aylık yağış (mm) soldaki eksenden okunur."), G0 = V.gunluk, b0 = utc(G0.bas), N = G0.d.length, A = V.aylik;
  const yl = veriYil().map(k => k.y), ilk = yl[0], son = yl.at(-1), gx = t => Math.round((t - b0) / GUN), wb = y => gx(Date.UTC(y - 1, 9, 1));
  const ay = A.t.map((t, i) => { const [y, m] = t.split("-").map(Number), a = gx(Date.UTC(y, m - 1, 1)), b = gx(Date.UTC(y, m, 1)); return {a, b, m: m - 1, t: Date.UTC(y, m - 1, 1), y: A.yagis_mm[i], c: A.cekim[i] == null ? null : A.cekim[i] * 1000 / (b - a)}; });
  let a = ilk, b = son, yak = null; const g = {dol: true, cek: true, yag: true, et: true, cz: true};
  /* Doluluğun dönüm noktaları: en az 8 puanlık her iniş ve çıkışın ucu */
  const uclar = (() => { const r = []; let yon = 0, mx = null, mn = null; G0.d.forEach((d, i) => { if (d == null) return; if (mx == null) mx = mn = i;
      if (d > G0.d[mx]) mx = i; if (d < G0.d[mn]) mn = i;
      if (yon >= 0 && d < G0.d[mx] - 8) { if (yon || mx > 0) r.push([mx, 1]); yon = -1; mn = i; mx = i; } else if (yon <= 0 && d > G0.d[mn] + 8) { r.push([mn, -1]); yon = 1; mx = i; mn = i; } }); return r; })();
  const sa = sec(c.d, "Başlangıç su yılı", yl.map(y => [y, y]), a, x => { a = +x; if (b < a) b = a; sifir(); }), sb = sec(c.d, "Bitiş su yılı", yl.map(y => [y, y + (y > V.son_tam ? " (sürüyor)" : "")]), b, x => { b = +x; if (a > b) a = b; sifir(); });
  dugmeler(c.d, "Hızlı seçim", [[99, "Tümü"], [10, "Son 10 yıl"], [5, "Son 5 yıl"], [3, "Son 3 yıl"]], 99, n => { b = son; a = Math.max(ilk, son - n + 1); sifir(n); }); const grup = c.d.lastChild;
  const d2 = h("div", {class: "denetim", role: "group", "aria-label": "Gösterilecekler"}); c.d.after(d2);
  for (const [k, t] of [["dol", "Doluluk oranı"], ["cek", "Çekilen su"], ["yag", "Aylık yağış"], ["et", "En yüksek ve en düşük doluluk"], ["cz", "Su yılı çizgileri"]]) { const e = h("input", {type: "checkbox", onchange: () => { g[k] = e.checked; yenile(); }}); e.checked = true; d2.append(h("label", {class: "kutu"}, e, t)); }
  const lj = h("div"); u.append(lj);
  function sifir(n) { yak = null; [...grup.children].forEach((e, i) => e.setAttribute("aria-pressed", n === [99, 10, 5, 3][i] || (n == null && i === 0 && a === ilk && b === son))); yenile(); }
  const aralik = () => yak || [Math.max(0, wb(a)), wb(b + 1)];
  const ciz = alan(u, w => w < 480 ? 380 : 470, (v, w, y, ip) => {
    const dar = w < 480, sol = 36, sag = w - 40, ust = 26, alt = 54, tb = y - alt, [i0, i1] = aralik(), X = i => sol + (i - i0) / (i1 - i0) * (sag - sol), hep = [...ay.map(k => k.y ?? 0), ...ay.map(k => k.c ?? 0)], ad = Math.max(100, Math.ceil(Math.max(...hep) / 500) * 100);
    const YD = k => tb - k / 120 * (tb - ust), YM = k => tb - k / (6 * ad) * (tb - ust), xa = sol + .5, pxA = (sag - sol) / ((i1 - i0) / 30.44), kid = "kb" + Math.random().toString(36).slice(2, 8);
    for (let k = 0; k <= 6; k++) { const q = YD(20 * k); s(v, "line", {x1: sol, x2: sag, y1: q, y2: q, style: `stroke:var(--${k ? "line" : "muted"})`});
      if (g.cek || g.yag) s(v, "text", {x: sol - 6, y: q + 4, "text-anchor": "end"}, f(k * ad)); if (g.dol && k < 6) s(v, "text", {x: sag + 6, y: q + 4}, "%" + 20 * k); }
    const bas = [g.cek && "bin m³/gün", g.yag && "mm"].filter(Boolean).join(", "); if (bas) s(v, "text", {x: 0, y: 12}, bas); if (g.dol) s(v, "text", {x: w, y: 12, "text-anchor": "end"}, "doluluk");
    s(s(s(v, "defs"), "clipPath", {id: kid}), "rect", {x: xa, y: 0, width: sag - sol, height: tb + 1}); const ic = s(v, "g", {"clip-path": `url(#${kid})`});
    for (let q = wy(b0 + i0 * GUN); wb(q) < i1; q++) { const l = Math.max(i0, wb(q)), r = Math.min(i1, wb(q + 1)), gn = X(r) - X(l); if (g.cz && wb(q) > i0) s(ic, "line", {x1: X(wb(q)), x2: X(wb(q)), y1: ust, y2: tb, style: "stroke:var(--soluk);stroke-dasharray:5 5"});
      const ky = (sag - sol) / ((i1 - i0) / 365.25); if (gn > 28 && (ky > 34 || (son - q) % (ky > 17 ? 2 : 4) === 0) || ky <= 34 && gn > ky * .9 && (son - q) % (ky > 17 ? 2 : 4) === 0) s(v, "text", {x: (X(l) + X(r)) / 2, y: y - 4, "text-anchor": "middle", class: "guclu"}, q); }
    const go = ay.filter(k => k.b > i0 && k.a < i1);
    if (pxA > 9) go.forEach(k => { if (pxA > 26 || k.m % 3 === 0) { const x = X((k.a + k.b) / 2); if (x > sol + 8 && x < sag - 8) s(v, "text", {x, y: tb + 16, "text-anchor": "middle"}, SAY[(k.m + 3) % 12]); } });
    if (g.yag) go.forEach(k => { if (k.y > 0) { const x = X(k.a), bw = X(k.b) - x, q = Math.max(1, Math.min(26, bw * .72)); s(ic, "rect", {x: x + (bw - q) / 2, y: YM(k.y), width: q, height: tb - YM(k.y), style: "fill:var(--yagis);opacity:.55"}); } });
    const yol = (n, F) => { let p = "", ac = false; for (const [x, k] of n) { if (k == null) { ac = false; continue; } p += `${ac ? "L" : "M"}${x.toFixed(1)},${F(k).toFixed(1)}`; ac = true; } return p; };
    if (g.cek) { const q = ay.filter(k => k.b > i0 - 31 && k.a < i1 + 31).map(k => [X((k.a + k.b) / 2), k.c]); s(ic, "path", {d: yol(q, YM), style: "fill:none;stroke:var(--cekim);stroke-width:1.8;stroke-linejoin:round"}); if (pxA > 5) q.forEach(([x, k]) => k != null && s(ic, "circle", {cx: x, cy: YM(k), r: 2.5, style: renk("cekim")})); }
    if (g.dol) { const q = []; for (let i = i0; i <= Math.min(N - 1, i1); i++) q.push([X(i), G0.d[i]]); s(ic, "path", {d: yol(q, YD), style: "fill:none;stroke:var(--su);stroke-width:2.6;stroke-linejoin:round"});
      if (g.et) { /* Etiketler önem sırasıyla, birbirine ve doluluk çizgisine değmeyen ilk yere konur; yer yoksa yalnız nokta kalır */
        const enD = U0 => U0.reduce((m, k) => G0.d[k[0]] < G0.d[m[0]] ? k : m, U0[0]), EN = dar ? 34 : 54, BO = dar ? 13 : 27, dolu = [], ce = q.filter(k => k[1] != null).map(([x, k]) => [x, YD(k)]), U = uclar.filter(([i]) => i >= i0 && i < i1), onem = ([i, t]) => i === enD(U)[0] ? 999 : t > 0 ? G0.d[i] : 110 - G0.d[i];
        U.forEach(([i]) => s(v, "circle", {cx: X(i), cy: YD(G0.d[i]), r: 3.6, style: "fill:var(--su);stroke:var(--bg);stroke-width:1.5"}));
        U.slice().sort((p, r) => onem(r) - onem(p)).forEach(([i, t0]) => { const x = X(i), y0 = YD(G0.d[i]), dip = t0 < 0 && y0 + 10 + BO > tb, t = dip && pxA > 9 ? 1 : t0;
          for (const [dy, dx] of [8, 18, 30, 44, 60].flatMap(k => [[k, 0], [k, 16], [k, -16], [k, 30], [k, -30]])) { const cx = Math.max(sol + EN / 2, Math.min(sag - EN / 2, x + dx)), y1 = t > 0 ? y0 - dy - BO : y0 + dy, k = [cx - EN / 2, y1, cx + EN / 2, y1 + BO];
            if (k[1] < 14 || k[3] > (dip ? tb + 38 : tb - 1) || dip && t < 0 && k[1] < tb + 2 || dolu.some(m => k[0] < m[2] + 2 && k[2] > m[0] - 2 && k[1] < m[3] + 1 && k[3] > m[1] - 1) || ce.some(([px, py]) => px > k[0] - 1 && px < k[2] + 1 && py > k[1] - 2 && py < k[3] + 2) || [.1, .3, .5, .7, .9].some(n => { const lx = x + (cx - x) * n, ly = y0 + ((t > 0 ? k[3] : k[1]) - y0) * n; return dolu.some(m => lx > m[0] && lx < m[2] && ly > m[1] && ly < m[3]); })) continue;
            dolu.push(k); if (dy > 10 || dx) s(v, "line", {x1: x, y1: y0 + (t > 0 ? -5 : 5), x2: cx, y2: t > 0 ? k[3] : k[1], style: "stroke:var(--muted);stroke-width:1"});
            const T = new Date(b0 + i * GUN); if (!dar) s(v, "text", {x: cx, y: k[1] + 11, "text-anchor": "middle", class: "hale kucuk"}, `${SAY[(T.getUTCMonth() + 3) % 12]} ${T.getUTCFullYear()}`);
            s(v, "text", {x: cx, y: k[3] - 3, "text-anchor": "middle", class: "guclu hale kucuk"}, "%" + f(G0.d[i], dar && G0.d[i] >= 10 ? 0 : 1)); return; } }); } }
    const im = s(v, "line", {y1: ust, y2: tb, style: "stroke:var(--muted);display:none"}), se = s(v, "rect", {y: ust, height: tb - ust, style: "fill:var(--accent);opacity:.15;display:none"}), kp = s(v, "rect", {x: 0, y: 0, width: w, height: y, fill: "transparent"}); let s0 = null;
    const ix = ev => Math.max(i0, Math.min(i1 - 1, Math.round(i0 + (ev.clientX - v.getBoundingClientRect().left - sol) / (sag - sol) * (i1 - i0))));
    dinle(kp, ev => { const i = ix(ev); if (s0 != null) { se.setAttribute("x", X(Math.min(i, s0))); se.setAttribute("width", Math.abs(X(i) - X(s0))); se.style.display = ""; }
      const k = ay.find(m => i >= m.a && i < m.b), d = G0.d[i], x = X(i); im.setAttribute("x1", x); im.setAttribute("x2", x); im.style.display = "";
      ip.goster(x, YD(g.dol && d != null ? d : 60), tarih(b0 + i * GUN), g.dol && `doluluk: ${d == null ? "veri yok" : "%" + f(d, 1)}`, g.cek && `çekilen su: ${k?.c == null ? "veri yok" : f(k.c) + " bin m³/gün"}`, g.yag && `${AYU[new Date(b0 + i * GUN).getUTCMonth()]} yağışı: ${k?.y == null ? "veri yok" : f(k.y) + " mm"}`); },
      () => { ip.gizle(); im.style.display = "none"; });
    kp.addEventListener("pointerdown", ev => { if (ev.pointerType !== "mouse" || ev.button) return; ev.preventDefault(); s0 = ix(ev); kp.setPointerCapture(ev.pointerId); });
    kp.addEventListener("pointerup", ev => { if (s0 == null) return; const i = ix(ev), p = Math.min(i, s0), r = Math.max(i, s0); s0 = null; se.style.display = "none"; if (r - p < 45 || X(r) - X(p) < 8) return;
      const l = ay.find(k => k.b > p), m = ay.findLast(k => k.a <= r); yak = [Math.max(0, l.a), m.b]; [...grup.children].forEach(e => e.setAttribute("aria-pressed", false)); yenile(); });
    kp.addEventListener("dblclick", () => { a = ilk; b = son; sifir(99); });
  }, "Aylık yağış, çekilen su ve günlük doluluk oranı, birlikte");
  const sn = h("p", {class: "sonuc", "aria-live": "polite"}); u.append(sn, h("p", {class: "alt", style: "margin:8px 0 0"}, "Yakınlaşmak için fareyle sürükleyin, başa dönmek için çift tıklayın. İki eksenin ölçüsü ayrıdır; mavi ve turuncu çizginin kesişmesi tek başına bir anlam taşımaz."));
  const tbl = tablo(u);
  function yenile() { sa.value = a; sb.value = b; const [i0, i1] = aralik(), go = ay.filter(k => k.a >= i0 && k.b <= i1), ort = q => { const d = q.filter(x => x != null); return d.length ? top(d) / d.length : null; }, D = G0.d.slice(i0, i1).filter(x => x != null), oy = ort(go.map(k => k.y)), oc = ort(go.map(k => k.c)), i2 = Math.min(i1, N) - 1;
    lj.replaceChildren(lejant(...[g.dol && ["su", "doluluk oranı (%)", 1], g.cek && ["cekim", "çekilen su (bin m³/gün)", 1], g.yag && ["yagis", "aylık yağış (mm)"]].filter(Boolean)));
    sn.textContent = `${ayYil(b0 + i0 * GUN)} – ${ayYil(b0 + i2 * GUN)}: doluluk %${f(D.reduce((p, q) => Math.min(p, q), 100), 1)} ile %${f(D.reduce((p, q) => Math.max(p, q), 0), 1)} arasında değişti.${oc == null ? "" : ` Günde ortalama ${f(oc)} bin m³ su çekildi.`}${oy == null ? "" : ` Ayda ortalama ${f(oy)} mm yağış düştü.`}`;
    tbl(["Ay", "Ay sonu doluluk (%)", "Çekilen su (bin m³/gün)", "Yağış (mm)"], ay.map((k, i) => [k, i]).filter(([k]) => k.a >= i0 && k.b <= i1).reverse().map(([k, i]) => [ayYil(k.t), A.son_dol[i] == null ? "yok" : f(A.son_dol[i], 1), k.c == null ? "yok" : f(k.c), k.y == null ? "yok" : f(k.y)])); ciz(); }
  yenile();
},
buhar(u) {
  const c = kart(u, "", "Aylık toplam (hm³): gölden buharlaşan su ve göl yüzeyine düşen yağmur."); let y0 = "ort";
  aySec(c.d, x => { y0 = x; yenile(); }); u.append(lejant(["buhar", "gölden buharlaşan"], ["yagis", "göle yağan"]));
  const enb = Math.max(...V.aylik.buh.filter(x => x != null));
  const ciz = alan(u, 280, (v, g, y, ip) => { const b = ayDeger("buh", y0), p = ayDeger("gol_yagis", y0); sutun(v, g, y, ip, {x: SAY, seri: [{renk: "buhar", y: b}, {renk: "yagis", y: p}], enb: y0 === "ort" ? undefined : enb,
    ipucu: i => b[i] == null || p[i] == null ? [SAY[i], "veri yok"] : [SAY[i], `buharlaşan ${f(b[i], 1)} hm³`, `göle yağan ${f(p[i], 1)} hm³`, b[i] >= p[i] ? `net kayıp ${f(b[i] - p[i], 1)} hm³` : `net kazanç ${f(p[i] - b[i], 1)} hm³`]}); }, "Aylık buharlaşma ve göle düşen yağış");
  const sn = h("p", {class: "sonuc", "aria-live": "polite"}); u.append(sn); const tb = tablo(u);
  function yenile() { const b = ayDeger("buh", y0), p = ayDeger("gol_yagis", y0), k = y0 === "ort" ? V.ozet.ort : Yil(+y0), net = k.buh - k.gol_yagis;
    c.b.textContent = `${donAd(y0)}: gölden ${f(k.buh)} hm³ buharlaştı, ${f(k.gol_yagis)} hm³ geri yağdı`;
    sn.textContent = `Net kayıp ${f(net, 1)} hm³. Bu, aynı dönemde çekilen suyun (${f(k.cekim)} hm³) %${iye(100 * net / k.cekim)} kadar. Ortalama göl alanı ${f(k.alan, 1)} km².`;
    tb(["Ay", "Buharlaşan (hm³)", "Göle yağan (hm³)", "Net (hm³)"], SAY.map((m, i) => b[i] == null || p[i] == null ? [m, "yok", "yok", "yok"] : [m, f(b[i], 1), f(p[i], 1), isaret(b[i] - p[i], 1)])); ciz(); }
  yenile();
},
denge(u) {
  const c = kart(u, "", "Bir dönemde baraja giren ve barajdan çıkan su (hm³). İki çubuk her zaman eşit uzunluktadır."); let y0 = "ort";
  sec(c.d, "Dönem", [["ort", `${V.ozet.yil_say} yılın ortalaması`], ...tamY.slice().reverse().map(k => [k.y, k.y])], y0, x => { y0 = x; yenile(); });
  u.append(lejant(["su", "akarsularla gelen"], ["yagis", "göle yağan"], ["cekim", "içme suyu için çekilen"], ["buhar", "buharlaşan"], ["notr", "depodaki değişim"]));
  const veri = () => { const k = y0 === "ort" ? V.ozet.ort : Yil(+y0); return {k, g: [["akarsularla gelen", k.akarsu, "su"], ["göle yağan", k.gol_yagis, "yagis"], ...(k.dV < 0 ? [["depodan eksilen", -k.dV, "notr"]] : [])], c: [["çekilen", k.cekim, "cekim"], ["buharlaşan", k.buh, "buhar"], ...(k.dV > 0 ? [["depoda biriken", k.dV, "notr"]] : [])]}; };
  const ciz = alan(u, 176, (v, g, y, ip) => { const d = veri(), enb = Math.max(...tamY.map(k => k.akarsu + k.gol_yagis - Math.min(0, k.dV))), X = k => k / (y0 === "ort" ? enb * .6 : enb) * g;
    [["Giren", d.g], ["Çıkan", d.c]].forEach(([ad, q], r) => { const y1 = 22 + r * 82; let t = 0; s(v, "text", {x: 0, y: y1 - 7, class: "guclu"}, `${ad}: ${f(top(q.map(k => k[1])))} hm³`);
      q.forEach(([n, x, rk]) => { const x0 = X(t), w = Math.max(1, X(x) - 2), e = s(v, "rect", {x: x0, y: y1, width: w, height: 44, rx: 2, style: renk(rk)}); t += x;
        if (w > 34) s(v, "text", {x: x0 + w / 2, y: y1 + 27, "text-anchor": "middle", class: "ic" + (rk === "su" ? "" : " koyu"), "pointer-events": "none"}, f(x));
        dinle(e, () => ip.goster(x0 + w / 2, y1, `${f(x, 1)} hm³`, n), ip.gizle); }); }); }, "Su dengesi: giren ve çıkan su");
  const sn = h("p", {class: "sonuc", "aria-live": "polite"}); u.append(sn);
  tablo(u)(["Su yılı", "Akarsu", "Göle yağan", "Çekim", "Buharlaşma", "Depodaki değişim"], tamY.map(k => [k.y, f(k.akarsu, 1), f(k.gol_yagis, 1), f(k.cekim, 1), f(k.buh, 1), isaret(k.dV, 1)]));
  function yenile() { const {k} = veri(); c.b.textContent = `${donAd(y0)}: ${Math.abs(k.dV) < 5 ? "giren ve çıkan su birbirine yakın" : k.dV > 0 ? `barajda ${f(k.dV)} hm³ su birikti` : `baraj ${f(-k.dV)} hm³ su kaybetti`}`;
    sn.textContent = `Havzaya ${y0 === "ort" ? "yılda ortalama " : ""}${f(k.yagis)} hm³ yağış düştü, bunun ${f(k.akarsu)} hm³'ü akarsularla baraja ulaştı.`; ciz(); }
  yenile();
},
akis(u) {
  const c = kart(u, "Aynı yağış her yıl aynı suyu getirmiyor", "Her nokta bir su yılı. Çizgiler, yağışın yüzde kaçının baraja ulaştığını gösterir."), dn = y => DONEM.find(d => y >= d[1] && y <= d[2]); u.append(lejant(...DONEM.map(d => [d[3], d[0]])));
  alan(u, g => g < 480 ? 320 : 380, (v, g, y, ip) => { const sol = 40, ust = 14, alt = 42, x0 = 450, x1 = Math.max(950, ...tamY.map(k => k.yagis_mm + 30)), y1 = Math.max(200, ...tamY.map(k => k.akarsu)) * 1.08, X = k => sol + (k - x0) / (x1 - x0) * (g - sol - 34), Y = k => ust + (y1 - k) / y1 * (y - ust - alt);
    izgara(v, g - 30, sol, Y, 0, y1, 50, k => f(k)); for (let k = 500; k < x1; k += 100) s(v, "text", {x: X(k), y: y - 24, "text-anchor": "middle"}, k);
    s(v, "text", {x: (sol + g) / 2, y: y - 5, "text-anchor": "middle"}, "Yağış (mm); dikey eksen: baraja ulaşan su (hm³)");
    for (const q of [.1, .3, .5]) { const F = m => m * V.havza / 1000 * q, xs = Math.min(x1, y1 / (V.havza / 1000 * q)); s(v, "line", {x1: X(x0), y1: Y(F(x0)), x2: X(xs), y2: Y(F(xs)), style: "stroke:var(--soluk);stroke-width:1.5"}); s(v, "text", {x: X(xs) + 4, y: Y(F(xs)) + (xs < x1 ? 10 : 4)}, `%${q * 100}`); }
    const et = new Set([2010, 2019, 2020, 2021, 2024, 2025, V.son_tam]);
    for (const k of tamY) { s(v, "circle", {cx: X(k.yagis_mm), cy: Y(k.akarsu), r: 6, style: `${renk(dn(k.y)[3])};stroke:var(--bg);stroke-width:2`}); if (et.has(k.y)) s(v, "text", {x: X(k.yagis_mm) + 9, y: Y(k.akarsu) + 4, class: "guclu hale", ...(k.y === 2020 || k.y === 2010 ? {x: X(k.yagis_mm), y: Y(k.akarsu) - 11, "text-anchor": "middle"} : {})}, k.y); }
    dinle(s(v, "rect", {x: 0, y: 0, width: g, height: y, fill: "transparent"}), ev => { const r = v.getBoundingClientRect(), mx = ev.clientX - r.left, my = ev.clientY - r.top, uz = k => (X(k.yagis_mm) - mx) ** 2 + (Y(k.akarsu) - my) ** 2, k = tamY.reduce((p, q) => uz(q) < uz(p) ? q : p);
      uz(k) < 1600 ? ip.goster(X(k.yagis_mm), Y(k.akarsu), `${k.y} su yılı`, `yağış ${f(k.yagis_mm)} mm`, `baraja ulaşan ${f(k.akarsu)} hm³ (%${f(k.akis)})`) : ip.gizle(); }, ip.gizle); }, "Yağış ve baraja ulaşan su");
  tablo(u)(["Su yılı", "Yağış (mm)", "Baraja ulaşan (hm³)", "Akış katsayısı (%)"], tamY.map(k => [k.y, f(k.yagis_mm), f(k.akarsu), f(k.akis)]));
},
senaryo(u) {
  const c = kart(u, "Çekim ya da gelen su farklı olsaydı?", "Aylık su dengesi modeli. Soluk çizgi gerçekleşen, mavi çizgi seçtiğiniz senaryo (ay sonu doluluk, %)."), A = V.aylik, d0 = {c: 0, a: 0, b: true}; let d = {...d0, c: -20}, S;
  const ix = A.t.map((_, i) => i).filter(i => ["dV", "cekim", "buh", "gol_yagis", "alan"].every(k => A[k][i] != null)), K = V.kull;
  const alanV = x => { const p = Math.max(0, Math.min(100, x / K * 100)) / 2, i = Math.min(49, Math.floor(p)); return V.alan_egri[i] + (V.alan_egri[i + 1] - V.alan_egri[i]) * (p - i); };
  const V0 = A.son_dol[0] / 100 * K - A.dV[0], ob = ix.map(i => A.son_dol[i] / 100 * K);
  /* Gelen su, gözlenen doluluğu aynı modelle birebir geri verecek şekilde hesaplanır; senaryosuz çizgi bu yüzden gerçeğe eşittir. */
  const ay = ix.map((i, j) => { const once = j ? ob[j - 1] : V0, der = (A.buh[i] - A.gol_yagis[i]) / A.alan[i]; return {C: A.cekim[i], der, I: ob[j] - once + A.cekim[i] + der * alanV((once + ob[j]) / 2)}; });
  const hesap = () => { let v = V0, tas = 0, ek = 0; const y = ay.map(m => { const I = m.I > 0 ? m.I * (1 + d.a / 100) : m.I, C = m.C * (1 + d.c / 100); let n = v; for (let k = 0; k < 12; k++) n = v + I - C - (d.b ? m.der * alanV((v + n) / 2) : 0);
      if (n > K) { tas += n - K; n = K; } if (n < 0) { ek -= n; n = 0; } v = n; return 100 * n / K; }); return {y, tas, ek}; };
  const surgu = (k, ad) => { const de = h("b"), e = h("input", {type: "range", min: -40, max: 40, step: 5, oninput: () => { d[k] = +e.value; yenile(); }}); c.d.append(h("label", {class: "surgu"}, h("span", {}, ad + ": ", de), e)); return () => { e.value = d[k]; de.textContent = yuzde(d[k], "aynı"); }; };
  const L = [surgu("c", "Çekilen su"), surgu("a", "Akarsularla gelen su")], kb = h("input", {type: "checkbox", onchange: () => { d.b = kb.checked; yenile(); }});
  c.d.append(h("label", {class: "kutu"}, kb, "Net buharlaşma hesaba katılsın"), h("button", {type: "button", onclick: () => { d = {...d0}; yenile(); }}, "Gerçeğe dön"));
  const ciz = alan(u, g => g < 480 ? 270 : 320, (v, g, y, ip) => { const sol = 40, ust = 12, alt = 24, n = ay.length, X = i => sol + i / (n - 1) * (g - sol - 6), Y = k => ust + (100 - k) / 100 * (y - ust - alt), yol = q => q.map((k, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(k).toFixed(1)}`).join("");
    izgara(v, g, sol, Y, 0, 100, 20, k => "%" + k); const sk = g < 480 ? 4 : 2; ix.forEach((i, j) => { const [yy, m] = A.t[i].split("-"); if (m === "01" && yy % sk === 0) s(v, "text", {x: X(j), y: y - 6, "text-anchor": "middle"}, yy); });
    const G1 = ob.map(k => 100 * k / K); s(v, "path", {d: yol(G1), style: "fill:none;stroke:var(--notr);stroke-width:1.8;stroke-linejoin:round"}); s(v, "path", {d: yol(S.y), style: "fill:none;stroke:var(--su);stroke-width:2.4;stroke-linejoin:round"});
    const im = s(v, "line", {y1: ust, y2: y - alt, style: "stroke:var(--muted);display:none"}); dinle(s(v, "rect", {x: 0, y: 0, width: g, height: y, fill: "transparent"}), ev => { const i = Math.max(0, Math.min(n - 1, Math.round((ev.clientX - v.getBoundingClientRect().left - sol) / (g - sol - 6) * (n - 1)))); im.setAttribute("x1", X(i)); im.setAttribute("x2", X(i)); im.style.display = "";
      ip.goster(X(i), Y(Math.max(S.y[i], G1[i])), ayYil(utc(A.t[ix[i]] + "-01")), `senaryo %${f(S.y[i], 1)}`, `gerçekleşen %${f(G1[i], 1)}`); }, () => { ip.gizle(); im.style.display = "none"; }); }, "Senaryo ve gerçekleşen doluluk");
  c.d.after(lejant(["su", "senaryo", 1], ["notr", "gerçekleşen", 1])); const sn = h("p", {class: "sonuc", "aria-live": "polite"}); u.append(sn); const tb = tablo(u, "Su yılı sonu değerleri");
  function yenile() { L.forEach(x => x()); kb.checked = d.b; S = hesap(); u.dataset.fark = Math.max(...S.y.map((k, i) => Math.abs(k - 100 * ob[i] / K))).toFixed(3); const G1 = ob.map(k => 100 * k / K), az = q => q.filter(k => k < 10).length, i0 = S.y.indexOf(Math.min(...S.y));
    sn.textContent = `Bu senaryoda en düşük ay sonu doluluğu %${f(S.y[i0], 1)} (${ayYil(utc(A.t[ix[i0]] + "-01"))}); gerçekte %${f(Math.min(...G1), 1)}. %10'un altında geçen ay sayısı ${az(S.y)}, gerçekte ${az(G1)}.${S.ek > .5 ? ` Karşılanamayan çekim toplam ${f(S.ek)} hm³.` : ""}${S.tas > .5 ? ` Baraj dolduğu için tutulamayan su toplam ${f(S.tas)} hm³.` : ""}`;
    tb(["Eylül sonu", "Senaryo (%)", "Gerçekleşen (%)"], ix.map((i, j) => [i, j]).filter(([i]) => A.t[i].endsWith("-09")).map(([i, j]) => [A.t[i].slice(0, 4), f(S.y[j], 1), f(G1[j], 1)])); ciz(); }
  yenile();
}};

/* Metindeki <span data-v="ozet.ort.cekim" data-o="1"> değerlerini veriden doldurur */
function metin() {
  for (const e of document.querySelectorAll("[data-v]")) { const d = e.dataset.v.split(".").reduce((o, k) => o?.[k], V);
    if (d != null) e.textContent = typeof d !== "number" ? (/^\d{4}-\d\d$/.test(d) ? ayYil(utc(d + "-01")) : utc(d) ? tarih(utc(d)) : d) : "yil" in e.dataset ? d : f(d, +(e.dataset.o || 0)); }
}
/* 10 güne kadar olan kısa veri boşluklarını doğrusal doldurur; uzun boşluklar kopuk kalır */
function kopru(a) {
  const d = a.slice(); let s0 = -1;
  d.forEach((x, i) => { if (x == null) return; if (s0 >= 0 && i - s0 > 1 && i - s0 <= 11) for (let k = s0 + 1; k < i; k++) d[k] = d[s0] + (x - d[s0]) * (k - s0) / (i - s0); s0 = i; });
  return d;
}
async function basla() {
  try {
    const g = id => document.getElementById(id), al = async (id, yol) => g(id) ? JSON.parse(g(id).textContent) : fetch(yol, {cache: "no-cache"}).then(r => { if (!r.ok) throw Error(yol + " " + r.status); return r.json(); });
    [V, UC] = await Promise.all([al("veri-tahtali", "data/tahtali/tahtali.json"), al("veri-3b", "data/tahtali/3b.json")]);
    tamY = V.yil.filter(k => k.tam); V.gunluk.d = kopru(V.gunluk.d); metin();
    for (const e of document.querySelectorAll("[data-grafik]")) G[e.dataset.grafik]?.(e);
    document.body.dataset.hazir = "1";
  } catch (e) { console.error(e); document.querySelector("main").prepend(h("p", {class: "hata"}, "Grafik verisi yüklenemedi. Sayfayı yenileyin.")); }
}
basla();
})();
