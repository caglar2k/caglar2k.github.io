#!/usr/bin/env python3
"""3B göl ve havza modelini üretir (yılda bir ya da yeni taban ölçümü olunca; haftalık güncellemede çalışmaz).

Girdi klasörü: dem.npy (SRTM, 25 m), vektor.json (Tahtali_3D_Relief/Veri), Tahtali_su_sikligi_20m.tif (Earth Engine), kot.csv (tarih,doluluk,kot)
Göl tabanı "su kenarı yöntemi" (waterline method) ile kurulur: bir hücre bulutsuz görüntülerin ne kadarında su altındaysa,
aynı günlerin su seviyelerinin o yüzdeliği tabanın yüksekliğidir. En düşük su seviyesinin altı ölçülemez, kıyıdan uzaklığa göre temsilî çizilir.
Kullanım: python araclar/tahtali/uc_boyut.py <girdi klasörü>
"""
import json
import sys
from pathlib import Path

import cv2
import numpy as np
import pandas as pd
import rasterio
from rasterio.warp import Resampling, reproject
from rasterio.transform import from_origin
from scipy import ndimage

import hesapla as h

G, C = Path(sys.argv[1]), h.VERI
v = json.loads((G / "vektor.json").read_text())
dem = np.maximum(np.load(G / "dem.npy"), 0).astype(np.float32)
X0, Y0, X1, Y1 = v["extent"]

# --- doluluk -> su seviyesi (kot) eğrisi
k = pd.read_csv(G / "kot.csv", parse_dates=["tarih"]).dropna()
gr = np.arange(0, 101, 2)
yk = np.array([k.kot[(k.doluluk - m).abs() <= 1].median() for m in gr])
dolu = ~np.isnan(yk)
yk[-1] = 60.5                                                     # İZSU en yüksek kot; %0 için en düşük kot 31,0
yk[0] = 31.0
dolu[[0, -1]] = True
kot = np.maximum.accumulate(np.interp(gr, gr[dolu], yk[dolu]))

# --- göl tabanı (20 m)
with rasterio.open(G / "Tahtali_su_sikligi_20m.tif") as r:
    f, n, T = r.read(1).astype(float) / 10000, r.read(2), r.transform
f[n < n.max() * 0.5] = 0
f = ndimage.median_filter(f, 3)
o = pd.read_csv(h.HAM / "gol_olcum.csv", parse_dates=["tarih"])
d = h.temizle_doluluk(h.oku("doluluk", "doluluk")).interpolate(limit=40, limit_area="inside")
sev = np.interp(o[(o.uydu == "S2") & (o.tarih < "2026-10-21")].tarih.map(d).dropna(), gr, kot)
taban = np.quantile(sev, np.clip(1 - f, 0, 1))
et, ns = ndimage.label(f > 0.004)
ana = et == 1 + np.argmax(ndimage.sum(f > 0.004, et, range(1, ns + 1)))
olc = 32.5                                                        # bu seviyenin altı ölçülmedi
dip = ana & (taban < olc)
uz = ndimage.distance_transform_edt(dip) * 20
taban[dip] = olc - np.minimum(uz[dip] / 12, 14)
print("hücre", ana.sum() * 4e-4, "km²; ölçülemeyen dip", dip.sum() * 4e-4, "km²; seviye", sev.min(), sev.max(), len(sev), "görüntü", int(n.max()))
# denetim: tabandan hesaplanan hacim artışı ile İZSU'nun doluluğu
for a, b in ((10, 30), (30, 50), (50, 70), (70, 90), (10, 90)):
    za, zb = np.interp([a, b], gr, kot)
    hac = np.clip(zb - np.maximum(taban[ana], za), 0, None).sum() * 400 / 1e6
    print(f"  %{a}-%{b}: tabandan {hac:.1f} hm³, İZSU {(b - a) / 100 * h.KULL_HM3:.1f} hm³")


def kirp(ad, x0, y0, x1, y1, adim, abarti, px, golmu):
    w, hh = round((x1 - x0) / adim), round((y1 - y0) / adim)
    ht = from_origin(x0, y1, adim, adim)
    z = np.zeros((hh, w), np.float32)
    kw = dict(src_crs="EPSG:32635", dst_crs="EPSG:32635", dst_transform=ht)
    reproject(dem, z, src_transform=from_origin(X0, Y1, 25, 25), resampling=Resampling.bilinear if adim <= 40 else Resampling.average, **kw)
    m, t = np.zeros((hh, w), np.float32), np.full((hh, w), np.nan, np.float32)
    reproject(ana.astype(np.float32), m, src_transform=T, resampling=Resampling.average, **kw)
    reproject(np.where(ana, taban, np.nan).astype(np.float32), t, src_transform=T, src_nodata=np.nan, dst_nodata=np.nan, resampling=Resampling.average, **kw)
    ic = (m > 0.5) & ~np.isnan(t)
    cevre = ndimage.binary_dilation(ic, iterations=3) & ~ic
    z[ic] = t[ic]
    z[cevre] = np.maximum(z[cevre], 60.8)                          # kıyının hemen dışı en yüksek su seviyesinin altında kalmasın
    maske = ndimage.binary_dilation(ic, iterations=2)
    st_ = np.zeros((hh, w), np.uint8)                              # baraj seti: su maskesinin dışında ve su seviyesinin üstünde
    for q in v["baraj"]:
        cv2.polylines(st_, [np.round((np.array(q) - [x0, y1]) * [1, -1] / adim).astype(np.int32)], False, 1, 2 if golmu else 1)
    maske &= st_ == 0
    z[st_ > 0] = np.maximum(z[st_ > 0], 63)
    # --- doku
    W, H = px, round(px * hh / w)
    B = cv2.resize(z, (W, H), interpolation=cv2.INTER_CUBIC)
    st = [0, 40, 100, 200, 350, 550, 800, 1100, 1500]
    cl = np.array([[128, 170, 112], [150, 185, 112], [170, 194, 114], [196, 201, 122], [212, 194, 126], [190, 160, 104], [158, 124, 84], [128, 100, 74], [175, 160, 145]], float)
    rgb = np.stack([np.interp(B, st, cl[:, i]) for i in range(3)], -1)
    pt = lambda p: np.round((np.array(p) - [x0, y1]) * [1, -1] / [(x1 - x0) / W, (y1 - y0) / H] * 16).astype(np.int32)
    hm = np.zeros((H, W), np.uint8)
    for pg in v["havza"]:
        cv2.fillPoly(hm, [pt(q) for q in pg], 255, shift=4)
    dis = hm < 128
    rgb[dis] = (0.45 * rgb + 0.55 * rgb.mean(-1, keepdims=True))[dis] * 0.75 + np.array([235, 232, 225]) * 0.25
    gm = cv2.resize(ic.astype(np.float32), (W, H), interpolation=cv2.INTER_LINEAR) > 0.5
    rgb[gm] = np.stack([np.interp(B[gm], [18, 32, 45, 60], c) for c in ([120, 150, 186, 206], [104, 130, 164, 186], [84, 106, 134, 150])], -1)
    rgb[(B <= 0.3) & ~gm] = [120, 170, 200]
    ar = 5 if golmu else 100
    lev = np.floor(ndimage.gaussian_filter(B, 1.2) / ar)
    kn = ((np.diff(lev, axis=0, prepend=lev[:1]) != 0) | (np.diff(lev, axis=1, prepend=lev[:, :1]) != 0)) & (B > 3)
    sec = kn & gm if golmu else kn & ~gm
    rgb[sec] = rgb[sec] * 0.82 + (255 * 0.18 if not golmu else 0)
    # --- gölgeleme: kuzeybatıdan ışık, düşen gölge ve çukur koyulaştırma (ambient occlusion)
    mpx = (x1 - x0) / W
    S = ndimage.gaussian_filter(B, 0.8) * abarti
    gy, gx = np.gradient(S, mpx)
    nz = 1 / np.sqrt(gx ** 2 + gy ** 2 + 1)
    az, al = np.radians(315), np.radians(42)
    lx, ly, lz = np.sin(az) * np.cos(al), np.cos(az) * np.cos(al), np.sin(al)
    isik = np.clip((-gx * lx + gy * ly + lz) * nz, 0, 1) / lz
    gl = np.zeros_like(S)
    for q in np.unique(np.round(np.geomspace(1, 160, 40))).astype(int):
        gl = np.maximum(gl, ndimage.shift(S, (q * ly, -q * lx), order=1, mode="nearest") - S - q * mpx * np.tan(al))
    golge = ndimage.gaussian_filter((gl > 0).astype(float), 1.5)
    ao = np.clip((ndimage.gaussian_filter(S, 700 / mpx) - S) / 1600, -0.1, 0.18)
    rgb = rgb * (np.clip(0.58 + 0.48 * isik, 0.5, 1.2) * (1 - 0.2 * golge) * (1 - ao))[..., None]
    im = np.clip(rgb, 0, 255).astype(np.uint8).copy()

    def cizgi(q, renk, kal):
        cv2.polylines(im, [pt(q)], False, renk, max(1, round(kal)), cv2.LINE_AA, 4)
    ol = 25 / mpx
    maskeli = im.copy()
    for t_, q in v["dereler"]:
        cizgi(q, (222, 240, 252), (4 if t_ == "river" else 2.4) * ol + 1)
        cizgi(q, (30, 110, 190), (3 if t_ == "river" else 1.5) * ol)
    im[gm] = maskeli[gm]                                          # dereler göl tabanında çizilmez
    for pg in v["havza"]:
        if len(pg[0]) > 20:
            p = np.array(pg[0] + pg[0][:1], float)
            s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
            kl = 0.55 if golmu else 1
            cizgi(p, (255, 255, 255), 5.5 * ol * kl)
            bo = 420 if not golmu else 260
            for a in np.arange(0, s[-1], bo * 1.7):
                u = np.linspace(a, min(a + bo, s[-1]), 12)
                cizgi(np.c_[np.interp(u, s, p[:, 0]), np.interp(u, s, p[:, 1])], (14, 28, 70), 3.2 * ol * kl)
    for q in v["baraj"]:
        cizgi(q, (200, 45, 40), (5 if golmu else 7) * ol)
    cv2.imwrite(str(C / f"{ad}_renk.webp"), im[..., ::-1], [cv2.IMWRITE_WEBP_QUALITY, 80])
    z0 = float(np.floor(z.min())) - (4 if golmu else 60)
    q = np.round((z - z0) * 32).astype(np.uint16)
    cv2.imwrite(str(C / f"{ad}_yukseklik.png"), np.dstack([maske.astype(np.uint8) * 255, (q & 255).astype(np.uint8), (q >> 8).astype(np.uint8)]), [cv2.IMWRITE_PNG_COMPRESSION, 9])
    yer = lambda x, y: [round((x - x0) / (x1 - x0), 4), round((y1 - y) / (y1 - y0), 4)]
    b = np.array(v["baraj"][0]).mean(0)
    et_ = [["Baraj seti", *yer(*b), 75]]
    if not golmu:
        yy, xx = np.nonzero(ic)
        et_.append(["Tahtalı Gölü", round(xx[yy < np.quantile(yy, .5)].mean() / w, 4), round(yy[yy < np.quantile(yy, .5)].mean() / hh, 4), 60])
    return dict(w=w, h=hh, adim=adim, abarti=abarti, z0=z0, etiket=et_, odak=[0, -0.07 if golmu else 0], odak_z=90 if golmu else 250)


gy, gx = np.nonzero(ana)
bx0, bx1 = T.c + gx.min() * 20 - 1500, T.c + gx.max() * 20 + 1500
by1, by0 = T.f - gy.min() * 20 + 1500, T.f - gy.max() * 20 - 1500
yv = lambda x: round(x / 80) * 80
J = {"kot": [round(float(x), 2) for x in kot],
     "gol": kirp("gol", yv(bx0), yv(by0), yv(bx1), yv(by1), 40, 4, 1500, True),
     "havza": kirp("havza", X0, Y0, X1, Y1, 100, 4, 1500, False)}
(C / "3b.json").write_text(json.dumps(J, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print({k: (q["w"], q["h"]) for k, q in J.items() if k != "kot"}, [p.name + " " + str(p.stat().st_size // 1024) + " KB" for p in C.glob("*_*.*")])
