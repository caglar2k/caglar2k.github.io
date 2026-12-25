"""Obsidian notundan shd.html (site) ve tek dosyalık önizleme üretir.

Kullanım: python araclar/shd/sayfa_olustur.py "<not yolu>" [önizleme klasörü]
Notta "%% web:basla %%" ile "%% web:bitir %%" arası yayımlanır. ![[shd_web_<ad>.png]] görselleri canlı grafiğe,
"3,8%%d:gun_son%%" biçimindeki etiketli sayılar veriden dolan değere dönüşür.
"""
import json
import re
import sys
from html import escape
from pathlib import Path

import markdown

KOK = Path(__file__).resolve().parents[2]
SURUM = json.loads((KOK / "data/shd/shd.json").read_text(encoding="utf-8"))["son_veri"].replace("-", "")
# etiket: (shd.json içindeki yol, ondalık)
DEGER = {
    "sayi": ("yontem.yuzdelik.toplam_sayi", 0), "gun": ("yontem.yuzdelik.toplam_gun", 0),
    "gun_ilk": ("yontem.yuzdelik.ozet.gun.ilk10", 1), "gun_son": ("yontem.yuzdelik.ozet.gun.son10", 1),
    "sure": ("sure_gun", 0), "bos_yil": ("yontem.yuzdelik.bos_yil", 0), "encok_yil": ("yontem.yuzdelik.encok_yil", 0),
    "enuzun_tarih": ("yontem.yuzdelik.enuzun_tarih", 0), "artan": ("harita.artan", 0), "sayilan": ("harita.sayilan", 0),
    "gun_sayisi": ("gun_sayisi", 0), "enuzun": ("yontem.yuzdelik.en_uzun", 0), "mutlak_sayi": ("yontem.mutlak.toplam_sayi", 0),
    "esik_gunduz": ("esik.tmax", 1), "esik_gece": ("esik.tmin", 1),
    "yaz_gunduz": ("gosterge_ozet.yaz_tmax.on_yilda", 1), "yaz_gece": ("gosterge_ozet.yaz_tmin.on_yilda", 1),
    "sicak_ilk": ("gosterge_ozet.sicak35.ilk10", 0), "sicak_son": ("gosterge_ozet.sicak35.son10", 0),
    "tropik_ilk": ("gosterge_ozet.tropik.ilk10", 0), "tropik_son": ("gosterge_ozet.tropik.son10", 0),
    "rekor": ("rekor.deger", 1),
}


def oku(p):
    return Path(p).read_text(encoding="utf-8").replace("\r\n", "\n")


def deger(m):
    if m.group(2) not in DEGER:
        raise SystemExit(f"HATA: bilinmeyen değer etiketi d:{m.group(2)}")
    yol, o = DEGER[m.group(2)]
    v = VERI
    for k in yol.split("."):
        v = v[k]
    yeni = v if isinstance(v, str) else f"{v:,.{o}f}".translate(str.maketrans(",.", ".,"))
    eski = m.group(1).strip("*")
    if yeni != eski:
        print(f"  notta {eski}, veride {yeni} (d:{m.group(2)})")
    return f'<span data-v="{yol}" data-o="{o}">{yeni}</span>'


def kutu(m):
    """Başlık, altındaki metni açıp kapatan düğme olur; ilk grafikten sonrası hep görünür."""
    if not m.group(2).strip():
        return m.group(0)
    return f'<details class="metin" markdown="1">\n<summary><h2>{escape(m.group(1).strip())}</h2></summary>\n\n{m.group(2).strip()}\n\n</details>\n\n'


def cevir(md, dipnot="", acilir=False):
    md = re.sub(r"(\*\*[^*\n]+\*\*|[\d.,]*\d)%%d:(\w+)%%", deger, md)
    md = re.sub(r"!\[\[shd_web_(\w+)\.png(?:\|[^\]]*)?\]\]", r'<div data-grafik="\1"></div>', md)
    md = re.sub(r"%%.*?%%", "", md, flags=re.S)
    md = re.sub(r"\[\[(?:[^\]|]+\|)?([^\]|]+)\]\]", r"\1", md)            # vault linkleri düz metin olur
    md = re.sub(r"==(.+?)==", r"\1", md)
    md = re.sub(r"^### ", "## ", md, flags=re.M)
    if acilir:
        md = re.sub(r"^## ([^\n]+)\n(.*?)(?=^<div data-grafik|^## |\Z)", kutu, md, flags=re.M | re.S)
    h = markdown.markdown(md + "\n\n" + dipnot, extensions=["tables", "footnotes", "md_in_html"],
                          extension_configs={"footnotes": {"BACKLINK_TITLE": "Metne dön"}})
    h = re.sub(r"<table>.*?</table>", lambda m: f'<div class="kaydir">{m.group(0)}</div>', h, flags=re.S)
    return re.sub(r"(?<![\"=>])(https?://[^\s<]+[^\s<.,)])", r'<a href="\1">\1</a>', h)


VERI = json.loads(oku(KOK / "data/shd/shd.json"))
har = json.loads(oku(KOK / "data/shd/harita.json"))
VERI["sure_gun"] = VERI["yontem"]["yuzdelik"]["en_az"]
VERI["harita"] = {"artan": har["artan"][str(VERI["sure_gun"])], "sayilan": har["sayilan"]}
n = oku(sys.argv[1])
bilgi = {k: re.search(rf'^web-{k}: *"?(.+?)"?$', n, re.M).group(1) for k in ("baslik", "ozet")}
govde = re.search(r"%% web:basla %%(.*?)%% web:bitir %%", n, re.S).group(1)
terim = re.search(r"### Keywords\n(.*?)%% web:basla", n, re.S).group(1)
html = cevir(govde, "\n".join(re.findall(r"^\[\^\d+\]: .+$", n, re.M)), acilir=True)
ilk, kalan = html.split("</p>", 1)
kalan = kalan.replace('<div class="footnote">', f'<details class="terimler"><summary>Terimler (glossary)</summary>{cevir(terim)}</details>\n<h2 id="kaynaklar">Kaynaklar</h2>\n<div class="footnote">')

# Başlık, menü ve alt bilgi sitenin baraj.html sayfasından alınır; böylece menü hep siteyle aynıdır.
b = oku(KOK / "baraj.html")
ust = re.search(r"<header class=\"top\">.*?</header>", b, re.S).group(0)
alt = re.search(r"<footer class=\"bot\">.*?</footer>", b, re.S).group(0)
font = re.search(r'<link rel="preconnect".*?>\n', b).group(0)
css, js = (re.search(rf'assets/{x}\?v=\d+', b).group(0) for x in (r"style\.css", r"site\.js"))
ust = ust.replace(' aria-current="page"', "")
baglanti = '<a href="shd.html"><span lang="tr">Sıcak Hava Dalgaları</span><span lang="en">Heatwaves</span></a>'
if "shd.html" not in ust:
    ust = ust.replace('<span lang="en">Dam data</span></a>', f'<span lang="en">Dam data</span></a>{baglanti}')
ust = ust.replace('<a href="shd.html"', '<a href="shd.html" aria-current="page"')

SAYFA = """<!DOCTYPE html>
<html lang="tr" data-lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{baslik} | Çağlar Tükel</title>
<meta name="description" content="{ozet}">
<meta name="color-scheme" content="light dark">
<meta property="og:title" content="{baslik}">
<meta property="og:description" content="{ozet}">
{font}{stil}
</head>
<body>
<div class="wrap">
{ust}
<main class="shd">
<div class="pagehead"><p class="coord">İzmir · 1991'den bugüne · ERA5-Land</p>
<h1>{baslik}</h1></div>
{ilk}</p>
<p class="guncel">Son veri günü: <span data-v="son_veri">{son}</span></p>
<div id="serit"></div>
{kalan}
</main>
{alt}
</div>
{betik}
</body>
</html>
"""
ortak = dict(bilgi, font=font, ust=ust, alt=alt, ilk=ilk.replace("<p>", '<p class="giris">', 1), kalan=kalan, son=VERI["son_veri"])
(KOK / "shd.html").write_text(SAYFA.format(**ortak,
    stil=f'<link rel="stylesheet" href="{css}">\n<link rel="stylesheet" href="assets/shd/shd.css?v={SURUM}">',
    betik=f'<script src="{js}"></script>\n<script src="assets/shd/shd.js?v={SURUM}"></script>'), encoding="utf-8")
print("shd.html yazıldı")
if len(sys.argv) > 2:
    veri = f'[{oku(KOK / "data/shd/shd.json")},{oku(KOK / "data/shd/harita.json")}]'
    onizleme = SAYFA.format(**ortak, stil=f'<style>{oku(KOK / "assets/style.css")}\n{oku(KOK / "assets/shd/shd.css")}</style>',
        betik=f'<script>{oku(KOK / "assets/site.js")}</script>\n<script id="gomulu-veri" type="application/json">{veri}</script>\n<script>{oku(KOK / "assets/shd/shd.js")}</script>')
    onizleme = re.sub(r'href="(\w[\w-]*\.html)"', r'href="https://www.caglar.ca/\1"', onizleme)
    (Path(sys.argv[2]) / "shd_web_onizleme.html").write_text(onizleme, encoding="utf-8")
    print("shd_web_onizleme.html yazıldı")
