#!/usr/bin/env python3
"""Tahtalı verisini günceller: yeni günleri/ayları çeker, denetler, data/tahtali/tahtali.json dosyasını yeniden üretir.

Kullanım (site deposunun kök klasöründe):
  python araclar/tahtali/guncelle.py                       # bütün kaynaklar
  python araclar/tahtali/guncelle.py --yalniz izsu uretim  # yalnız seçilenler (izsu, uretim, meteo, yagis, gol)
  python araclar/tahtali/guncelle.py --zamanlanmis         # her gün İZSU; Earth Engine ve meteoroloji yalnız salı günleri

Kaynaklar: İZSU'nun herkese açık iki sayfası (robots.txt ile kapalı /api/ adresleri kullanılmaz), Open-Meteo, Earth Engine (CHIRPS v3, Sentinel-2, Landsat 8).
Bir kaynak başarısız olursa diğerleri yine işlenir ve betik sonunda hata koduyla biter; o kaynağın eski verisi korunur.
Ortam değişkenleri (yağış ve göl alanı için): EE_ANAHTAR (servis hesabı JSON anahtarı; yoksa kişisel oturum kullanılır), EE_PROJE.
Gerekli paketler: pandas numpy requests earthengine-api
"""
import argparse
import html
import json
import os
import re
import sys
import time
from datetime import date, timedelta

import pandas as pd
import requests

from hesapla import HAM, uret

IZSU = "https://izsu.gov.tr/bilgi-merkezi/barajlar/"
BUGUN = date.today()
KOLEKSIYON = {"v2": "UCSB-CHG/CHIRPS/DAILY", "v3": "UCSB-CHC/CHIRPS/V3/DAILY_SAT"}
METEO = ["temperature_2m_max", "temperature_2m_min", "temperature_2m_mean", "dew_point_2m_mean", "wind_speed_10m_mean",
         "shortwave_radiation_sum", "et0_fao_evapotranspiration"]


def iste(url, metin=False, **p):
    for k in range(3):
        try:
            y = requests.get(url, params=p, timeout=60, headers={"User-Agent": "tahtali-guncelle (www.caglar.ca)"})
            y.raise_for_status()
            return y.text if metin else y.json()
        except (requests.ConnectionError, requests.Timeout):
            if k == 2:
                raise
            time.sleep(5 * (k + 1))


def denetle(kosul, mesaj):
    if not kosul:
        raise ValueError(mesaj)


def birlestir(eski, yeni):
    """Yeni satırlar aynı tarihteki eski satırların yerine geçer; boş gelen değer dolu değeri silmez."""
    s = pd.concat([eski, yeni.dropna(how="all")])
    return s[~s.index.duplicated(keep="last")].sort_index()


def oku(ad):
    return pd.read_csv(HAM / f"{ad}.csv", index_col="tarih", parse_dates=True)


def yaz(ad, d):
    d = d.copy()
    d.index = d.index.strftime("%Y-%m-%d")
    d.to_csv(HAM / f"{ad}.csv", index_label="tarih")


def tablo(sayfa):
    """Sayfadaki HTML tablo satırlarını hücre metinleri listesi olarak döndürür."""
    temiz = lambda x: html.unescape(re.sub(r"<[^>]+>", "", x)).strip()
    satir = [[temiz(c) for c in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", r, re.S)] for r in re.findall(r"<tr.*?</tr>", iste(IZSU + sayfa, metin=True), re.S)]
    denetle(satir, f"İZSU sayfasında tablo bulunamadı ({sayfa}); sayfa yapısı değişmiş olabilir")
    return satir


def izsu():
    """Bugünün doluluğu. Sayfa yalnız son günü gösterir; betik bu yüzden her gün çalışır."""
    t = tablo("su-durumu")
    baraj = next((r for r in t if any("Tahtalı" in c for c in r)), None)
    denetle(baraj, "su durumu tablosunda Tahtalı yok")
    ad = [c for c in baraj if "Baraj" in c and "ADI" not in c]
    k = next(i for i, c in enumerate(ad) if "Tahtalı" in c) - len(ad)
    bul = lambda e: next((r[k] for r in t if len(r) >= len(ad) and any(e in c for c in r)), None)     # ilk eşleşme "Son Su Durumu"
    g, d = bul("Son Güncelleme Tarihi"), bul("Aktif Doluluk")
    denetle(g and d, "doluluk veya tarih satırı bulunamadı")
    g, d = pd.to_datetime(g, format="%d.%m.%Y"), float(d.replace(".", "").replace(",", "."))
    denetle(0 <= d <= 105, f"doluluk 0-105 dışında: {d}")
    denetle(timedelta(0) <= pd.Timestamp(BUGUN) - g <= timedelta(days=10), f"sayfadaki veri bayat: {g.date()}")
    eski = oku("doluluk")
    once = eski.doluluk.dropna()
    denetle(abs(d - once.iloc[-1]) <= 6 + 4 * (g - once.index[-1]).days, f"doluluk çok hızlı değişmiş: {once.iloc[-1]} -> {d}")
    yaz("doluluk", birlestir(eski, pd.DataFrame({"doluluk": [d]}, index=[g])))
    return g


def uretim():
    """Aylık su üretimi (m³). Sayfa yılı yazmaz: son dolu ay henüz gelmemiş bir aysa tablo geçen yıla aittir."""
    eski = pd.read_csv(HAM / "uretim.csv")
    ad = set(eski.kaynak)
    t = {r[0]: r[1:13] for r in tablo("su-uretiminin-aylara-ve-kaynaklara-gore-dagilimi") if len(r) >= 13 and r[0] in ad}
    denetle("Tahtalı Barajı" in t, "aylık tabloda Tahtalı yok")
    sayi = lambda x: None if x in ("-", "", "veri yok") else round(float(x.replace(".", "").replace(",", ".")) / 1000)
    dolu = [i + 1 for i, x in enumerate(t["Tahtalı Barajı"]) if sayi(x)]
    if not dolu:
        return "bu yıl için henüz ay yok"
    yil = BUGUN.year if dolu[-1] < BUGUN.month else BUGUN.year - 1
    yeni = pd.DataFrame([(k, yil, a, sayi(v[a - 1])) for k, v in t.items() for a in dolu], columns=list(eski.columns)).dropna()
    tah = yeni[yeni.kaynak == "Tahtalı Barajı"].set_index("ay").bin_m3
    denetle(tah.between(300, 20000).all(), "Tahtalı aylık çekimi 0,3-20 hm³ dışında")
    e = eski[(eski.kaynak == "Tahtalı Barajı") & (eski.yil == yil)].set_index("ay").bin_m3
    ort = tah.index.intersection(e.index)
    denetle(((tah[ort] - e[ort]).abs() <= 0.3 * e[ort]).all(), "Tahtalı'nın eski ayları %30'dan fazla değişmiş; elle bakın")
    pd.concat([eski, yeni]).drop_duplicates(["kaynak", "yil", "ay"], keep="last").sort_values(["kaynak", "yil", "ay"]) \
        .astype({"bin_m3": int}).to_csv(HAM / "uretim.csv", index=False)
    return f"{yil}-{dolu[-1]:02d}"


def ee_baglan():
    import ee
    anahtar, proje = os.environ.get("EE_ANAHTAR"), os.environ.get("EE_PROJE", "ee-caglartukel")
    ee.Initialize(ee.ServiceAccountCredentials(json.loads(anahtar)["client_email"], key_data=anahtar) if anahtar else None, project=proje)
    return ee


def gol():
    """Göl alanı: bulutsuz Sentinel-2 ve Landsat 8 görüntülerinde NDWI > 0 alanı (km²)."""
    ee = ee_baglan()
    eski = pd.read_csv(HAM / "gol_olcum.csv")
    bas = (pd.Timestamp(eski.tarih.max()) - timedelta(days=20)).date().isoformat()
    roi = ee.Geometry(json.loads((HAM / "gol_cevre.geojson").read_text()))
    alan = ee.Image.pixelArea().divide(1e6)
    top = roi.area(10).getInfo() / 1e6

    def olc(i, ndwi, acik, uydu, olcek):
        b = ee.Image.cat([alan.updateMask(acik).rename("acik"), alan.updateMask(ndwi.gt(0)).rename("su")])
        r = b.reduceRegion(reducer=ee.Reducer.sum(), geometry=roi, scale=olcek, crs="EPSG:32635", maxPixels=int(1e8))
        return ee.Feature(None, r).set({"tarih": i.date().format("YYYY-MM-dd"), "uydu": uydu})

    cs = ee.ImageCollection("GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED")
    s2 = ee.ImageCollection("COPERNICUS/S2_HARMONIZED").filterBounds(roi).filterDate(bas, BUGUN.isoformat()).filter(ee.Filter.eq("MGRS_TILE", "35SNC")) \
        .filter(ee.Filter.lt("CLOUDY_PIXEL_PERCENTAGE", 40)).linkCollection(cs, ["cs_cdf"]) \
        .map(lambda i: olc(i, i.normalizedDifference(["B3", "B8"]), i.select("cs_cdf").gt(0.55), "S2", 10))
    l8 = ee.ImageCollection("LANDSAT/LC08/C02/T1_TOA").filterBounds(roi).filterDate(bas, BUGUN.isoformat()).filter(ee.Filter.contains(".geo", roi)) \
        .filter(ee.Filter.lt("CLOUD_COVER", 40)).map(lambda i: olc(i, i.normalizedDifference(["B3", "B5"]), i.select("QA_PIXEL").bitwiseAnd(30).eq(0), "L8", 30))
    satir = [f["properties"] for f in s2.merge(l8).getInfo()["features"]]
    yeni = pd.DataFrame([(r["tarih"], r["uydu"], round(r.get("su") or 0, 3)) for r in satir if (r.get("acik") or 0) > 0.99 * top], columns=list(eski.columns))
    denetle(yeni.alan_km2.between(0, 26).all(), "göl alanı 0-26 km² dışında")
    k = pd.concat([eski, yeni]).drop_duplicates(["tarih", "uydu"], keep="last").sort_values(["tarih", "uydu"])
    k.to_csv(HAM / "gol_olcum.csv", index=False)
    return k.tarih.max()


def yagis(surum=None):
    ee = ee_baglan()
    eski = oku("yagis")
    simdiki = eski.surum.iloc[-1]
    surum = surum or simdiki
    if surum != simdiki:                                         # sürüm değişince seri baştan kurulur
        bas, eski_kalan = eski.index.min(), None
    else:
        bas, eski_kalan = eski.index.max() - timedelta(days=45), eski
        if surum == "v2" and eski.index.max().date() >= date(2026, 12, 31):
            raise ValueError("CHIRPS v2 üretimi Aralık 2026'da bitti; --yagis-surum v3 kullanın")
    havza = ee.Geometry(json.loads((HAM / "havza.geojson").read_text()))
    satir = {}
    for y in range(bas.year, BUGUN.year + 1):
        b, s = max(bas.date(), date(y, 1, 1)), min(BUGUN, date(y, 12, 31)) + timedelta(days=1)
        ic = ee.ImageCollection(KOLEKSIYON[surum]).select("precipitation").filterDate(b.isoformat(), s.isoformat())
        fc = ic.map(lambda i: ee.Feature(None, {"t": i.date().format("YYYY-MM-dd"),
                                                "p": i.reduceRegion(ee.Reducer.mean(), havza, 5566, maxPixels=int(1e9)).get("precipitation")}))
        satir.update({f["properties"]["t"]: f["properties"].get("p") for f in fc.getInfo()["features"]})
    denetle(satir, "CHIRPS yeni gün döndürmedi")
    yeni = pd.DataFrame({"yagis_mm": pd.Series(satir, dtype=float).round(4), "surum": surum})
    yeni.index = pd.to_datetime(yeni.index)
    denetle(yeni.yagis_mm.between(0, 400).all(), "günlük yağış 0-400 mm dışında veya boş")
    s = yeni.sort_index() if eski_kalan is None else birlestir(eski_kalan, yeni)
    denetle(len(s) == (s.index[-1] - s.index[0]).days + 1, "yağış serisinde atlanmış gün var")
    yaz("yagis", s)
    return s.index.max()


def meteo():
    eski = oku("meteo")
    j = iste("https://archive-api.open-meteo.com/v1/archive", latitude=38.14, longitude=27.10, daily=",".join(METEO), wind_speed_unit="ms",
             timezone="Europe/Istanbul", start_date=(eski.index.max() - timedelta(days=15)).date().isoformat(),
             end_date=(BUGUN - timedelta(days=2)).isoformat())["daily"]
    yeni = pd.DataFrame(j).set_index("time")[METEO]
    yeni.index = pd.to_datetime(yeni.index)
    yeni = yeni.dropna()
    denetle(len(yeni), "Open-Meteo yeni gün döndürmedi")
    denetle(yeni.temperature_2m_mean.between(-15, 45).all() and yeni.shortwave_radiation_sum.between(0, 40).all()
            and yeni.wind_speed_10m_mean.between(0, 40).all(), "meteoroloji değerleri beklenen aralık dışında")
    s = birlestir(eski, yeni)
    denetle(len(s) == (s.index[-1] - s.index[0]).days + 1, "meteoroloji serisinde atlanmış gün var")
    yaz("meteo", s)
    return s.index.max()


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--yalniz", nargs="+", choices=["izsu", "uretim", "meteo", "yagis", "gol"])
    ap.add_argument("--zamanlanmis", action="store_true", help="salı dışında yalnız İZSU")
    ap.add_argument("--yagis-surum", choices=list(KOLEKSIYON))
    a = ap.parse_args()
    isler = {"izsu": izsu, "uretim": uretim, "meteo": meteo, "yagis": lambda: yagis(a.yagis_surum), "gol": gol}
    if a.zamanlanmis and BUGUN.weekday() != 1:
        a.yalniz = ["izsu", "uretim"]
    hata = []
    for ad, is_ in isler.items():
        if a.yalniz and ad not in a.yalniz:
            continue
        try:
            print(f"{ad}: son veri {str(is_())[:10]}")
        except Exception as h:  # noqa: BLE001  bir kaynağın hatası diğerlerini durdurmasın
            hata.append(ad)
            print(f"{ad}: BAŞARISIZ, eski veri korunuyor. {type(h).__name__}: {h}")
    j, _ = uret()
    print("tahtali.json:", j["son"])
    if hata:
        sys.exit("Güncellenemeyen kaynaklar: " + ", ".join(hata))


if __name__ == "__main__":
    main()
