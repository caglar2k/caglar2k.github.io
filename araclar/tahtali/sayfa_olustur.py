#!/usr/bin/env python3
"""Obsidian notundan baraj.html (site) ve tek dosyalık önizleme üretir.

Kullanım: python araclar/tahtali/sayfa_olustur.py "<not yolu>" [önizleme klasörü]
Notta "%% web:basla %%" ile "%% web:bitir %%" arası yayımlanır. ![[tahtali_web_<ad>.png]] görselleri canlı grafiğe,
"75%%d:cekim%%" biçimindeki etiketli sayılar veriden dolan değere dönüşür. Gerekli paket: markdown
"""
import base64
import json
import re
import sys
from pathlib import Path

import markdown

ARAC = Path(__file__).resolve().parent
KOK = ARAC.parents[1]
# etiket: (tahtali.json içindeki yol, ondalık)
DEGER = {
    "yagis": ("ozet.ort.yagis_mm", 0), "cekim": ("ozet.ort.cekim", 0), "cekim_gun": ("ozet.cekim_gun", 0),
    "net_buhar": ("ozet.ort.net_buh", 0), "yuz_litre": ("ozet.yuz.akarsu", 0), "olcum": ("ozet.olcum_say", 0),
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
    yeni = f"{v:.{o}f}".replace(".", ",")
    if yeni != m.group(1):
        print(f"  notta {m.group(1)}, veride {yeni} (d:{m.group(2)})")
    return f'<span data-v="{yol}" data-o="{o}">{yeni}</span>'


def cevir(md, dipnot=""):
    md = re.sub(r"([\d.,]*\d)%%d:(\w+)%%", deger, md)
    md = re.sub(r"!\[\[tahtali_web_(\w+)\.png(?:\|[^\]]*)?\]\]", r'<div data-grafik="\1"></div>', md)
    md = re.sub(r"%%.*?%%", "", md, flags=re.S)
    md = re.sub(r"\[\[(?:[^\]|]+\|)?([^\]|]+)\]\]", r"\1", md)            # vault linkleri düz metin olur
    md = re.sub(r"==(.+?)==", r"\1", md)
    md = re.sub(r"^### ", "## ", md, flags=re.M)
    h = markdown.markdown(md + "\n\n" + dipnot, extensions=["tables", "footnotes"],
                          extension_configs={"footnotes": {"BACKLINK_TITLE": "Metne dön"}})
    h = re.sub(r"<table>.*?</table>", lambda m: f'<div class="kaydir">{m.group(0)}</div>', h, flags=re.S)
    return re.sub(r"(?<![\"=>])(https?://[^\s<&]+[^\s<&.,;)])", r'<a href="\1">\1</a>', h)


VERI = json.loads(oku(KOK / "data/tahtali/tahtali.json"))
n = oku(sys.argv[1])
bilgi = {k: re.search(rf'^web-{k}: *"?(.+?)"?$', n, re.M).group(1) for k in ("baslik", "ozet")}
govde = re.search(r"%% web:basla %%(.*?)%% web:bitir %%", n, re.S).group(1)
terim = re.search(r"### Keywords\n(.*?)%% web:basla", n, re.S).group(1)
ilk, kalan = cevir(govde, "\n".join(re.findall(r"^\[\^\d+\]: .+$", n, re.M))).split("</p>", 1)
kalan = kalan.replace('<div class="footnote">', f'<details class="terimler"><summary>Terimler (glossary)</summary>{cevir(terim)}</details>\n<h2 id="kaynaklar">Kaynaklar</h2>\n<div class="footnote">')
govde = f"""{ilk.replace("<p>", '<p class="giris">', 1)}</p>
<p class="guncel">Son veri: doluluk <span data-v="son.doluluk">yükleniyor</span>, yağış <span data-v="son.yagis"></span>, çekim <span data-v="son.uretim"></span>.</p>
{kalan}"""

sayfa = oku(ARAC / "sablon.html")
eski = KOK / "baraj.html"
if eski.exists():                       # menü, sitedeki güncel sayfadan alınır; araya eklenen bağlantılar kaybolmaz
    ust = re.search(r'<header class="top">.*?</header>', oku(eski), re.S).group(0)
    sayfa = re.sub(r'<header class="top">.*?</header>', lambda m: ust, sayfa, flags=re.S)
for k, v in {**bilgi, "govde": govde, "surum": VERI["uretildi"].replace("-", "")}.items():
    sayfa = sayfa.replace("{{" + k + "}}", v)
eski.write_text(sayfa, encoding="utf-8")
print("baraj.html yazıldı")

if len(sys.argv) > 2:
    stil = KOK / "assets/style.css"
    stil = oku(stil if stil.exists() else ARAC / "site-stili.css")
    o = re.sub(r'<link rel="stylesheet" href="assets/[^>]+>\n?', "", sayfa)
    o = o.replace("</head>", f"<style>{stil}\n{oku(KOK / 'assets/tahtali/tahtali.css')}</style>\n</head>")
    o = re.sub(r'<header class="top">.*?</header>', "", o, flags=re.S)
    o = re.sub(r'<script src="assets/site[^>]+></script>\n', "", o)
    gomulu = (f'<script id="veri-tahtali" type="application/json">{oku(KOK / "data/tahtali/tahtali.json")}</script>\n'
              f'<script id="veri-3b" type="application/json">{oku(KOK / "data/tahtali/3b.json")}</script>\n'
              + "".join(f'<script id="{d.name}" type="text/plain">data:image/{d.suffix[1:]};base64,{base64.b64encode(d.read_bytes()).decode()}</script>\n' for d in sorted((KOK / "data/tahtali").glob("*_*.*")))
              + f'<script>{oku(KOK / "assets/tahtali/tahtali.js")}</script>')
    o = re.sub(r'<script src="assets/tahtali[^>]+></script>', lambda m: gomulu, o)
    (Path(sys.argv[2]) / "tahtali_web_onizleme.html").write_text(o, encoding="utf-8")
    print("tahtali_web_onizleme.html yazıldı")
