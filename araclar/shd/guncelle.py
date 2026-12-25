"""Yeni ERA5-Land günlerini Google Earth Engine'den çeker; shd.json ve harita.json dosyalarını yeniler.

- Son 120 günü her seferinde yeniden çeker, çünkü yakın dönem verisi sonradan düzeltilebilir.
- Çakışan günlerde eski ve yeni seri çok farklıysa durur; hata olursa bütün dosyalar eski haline döner.
- İl sınırı açık veri geoBoundaries'ten okunur, ayrı sınır dosyası gerekmez.

Kimlik: EE_ANAHTAR ortam değişkeninde servis hesabı JSON'u (GitHub Actions) ya da önceden yapılmış ee.Authenticate() (Colab).
"""
import json
import os

import ee
import numpy as np
import pandas as pd

import hucre_hesapla as hh
import shd_hesapla as sh

PROJE = os.environ.get("EE_PROJE") or "ee-caglartukel"
CSV, HARITA = sh.CSV, hh.CIKTI
TEKRAR_GUN, OLCEK, EN_COK_FARK = 120, 9000, 0.3
BANT = {"td": "dewpoint_temperature_2m", "tmax": "temperature_2m_max", "tmin": "temperature_2m_min"}


def baglan():
    anahtar = os.environ.get("EE_ANAHTAR")
    if anahtar:
        ee.Initialize(ee.ServiceAccountCredentials(json.loads(anahtar)["client_email"], key_data=anahtar), project=PROJE)
    else:
        ee.Initialize(project=PROJE)


def il():
    return (ee.FeatureCollection("WM/geoLab/geoBoundaries/600/ADM1").filter(ee.Filter.eq("shapeGroup", "TUR"))
            .filter(ee.Filter.stringContains("shapeName", "zmir")).geometry())


def seri(bas, son, bantlar):
    return ee.ImageCollection("ECMWF/ERA5_LAND/DAILY_AGGR").filterDate(str(bas.date()), str(son.date())).select(bantlar)


def parcala(bas, son, gun):
    while bas < son:
        yield bas, min(bas + pd.Timedelta(days=gun), son)
        bas += pd.Timedelta(days=gun)


def cek_il(bas, son):
    """[bas, son) aralığının il ortalaması günlük değerleri."""
    g = il()

    def ozet(img):
        return ee.Feature(None, img.reduceRegion(ee.Reducer.mean(), g, OLCEK)).set("date", img.date().format("YYYY-MM-dd"))

    satir = [f["properties"] for a, b in parcala(bas, son, 120) for f in seri(a, b, list(BANT.values())).map(ozet).getInfo()["features"]]
    df = pd.DataFrame(satir)
    if df.empty:
        return df
    df = df.rename(columns={v: k for k, v in BANT.items()}).dropna()
    df["date"] = pd.to_datetime(df["date"])
    df[list(BANT)] -= 273.15
    return df[["date", "td", "tmax", "tmin"]].sort_values("date")


def cek_hucre(bas, son, xy):
    """Hücre bazında günlük Tmax ve Tmin: tarih, (gün, hücre), (gün, hücre)."""
    b = il().simplify(200).buffer(8000, 200)
    ilk = ee.Image(seri(bas, bas + pd.Timedelta(days=1), [BANT["tmax"]]).first())
    pr = ilk.projection()

    def liste(img, bant):
        return ee.Image(img).select(bant).reduceRegion(ee.Reducer.toList(), b, crs=pr, maxPixels=1e9).get(bant)

    ll = ee.Image.pixelLonLat().updateMask(ilk.mask())
    konum = ee.List([liste(ll, "longitude"), liste(ll, "latitude")]).getInfo()
    sira = {(round(x, 1), round(y, 1)): i for i, (x, y) in enumerate(zip(*konum))}
    ix = [sira[tuple(k)] for k in xy]          # eksik hücre varsa KeyError ile durur

    def satir(img):
        return ee.Feature(None, {"d": img.date().format("YYYY-MM-dd"), "x": liste(img, BANT["tmax"]), "n": liste(img, BANT["tmin"])})

    r = [f["properties"] for a, c in parcala(bas, son, 30) for f in seri(a, c, [BANT["tmax"], BANT["tmin"]]).map(satir).getInfo()["features"]]
    r.sort(key=lambda s: s["d"])
    return pd.DatetimeIndex([s["d"] for s in r]), *(np.array([s[k] for s in r])[:, ix] - 273.15 for k in ("x", "n"))


def birlestir(eski, yeni):
    ortak = eski.merge(yeni, on="date", suffixes=("_e", "_y"))
    if len(ortak) < 30:
        raise SystemExit("HATA: eski ve yeni seri yeterince çakışmıyor, güncelleme durduruldu.")
    for k in ("tmax", "tmin"):
        fark = (ortak[f"{k}_y"] - ortak[f"{k}_e"]).abs().mean()
        print(f"{k}: çakışan {len(ortak)} günde ortalama fark {fark:.3f} °C")
        if fark > EN_COK_FARK:
            raise SystemExit(f"HATA: {k} farkı {EN_COK_FARK} °C sınırını aşıyor; kaynağı kontrol edin.")
    return pd.concat([eski[~eski.date.isin(yeni.date)], yeni]).sort_values("date").reset_index(drop=True)


def harita_guncelle(bas, son_gun, son_tam):
    """bas gününün yılından başlayarak yılları sabit eşiklerle yeniden hesaplar."""
    h = json.loads(HARITA.read_text(encoding="utf-8"))
    e = {k: np.array(v) for k, v in h["esik"].items()}
    xy = [None] * len(e["p_tmax"])
    for c in h["hucre"]:
        if "v" in c:
            xy[c["v"]] = (c["x"], c["y"])
    for yil in range(bas.year, son_gun.year + 1):
        a, b = pd.Timestamp(yil, 5, 1), min(pd.Timestamp(yil, 11, 1), son_gun + pd.Timedelta(days=1))
        if b <= a:
            continue
        r = hh.yil_ozeti(*cek_hucre(a, b, xy), e)
        if yil not in h["yillar"]:
            h["yillar"].append(yil)
            for m in hh.OLCU:
                h["olcu"][m].append(None)
            for n in h["sure"]:
                h["sure"][n].append(None)
        i = h["yillar"].index(yil)
        for m in hh.OLCU:
            h["olcu"][m][i] = r[m]
        for n in h["sure"]:
            h["sure"][n][i] = r["sure"][n]
        print(f"harita: {yil} yenilendi")
    hh.yaz_dosya(h, son_tam)


def main():
    dosyalar = (CSV, sh.CIKTI, HARITA)
    yedek = {p: p.read_bytes() for p in dosyalar}
    eski = pd.read_csv(CSV, parse_dates=["date"])
    baglan()
    bas = eski.date.max() - pd.Timedelta(days=TEKRAR_GUN - 1)
    yeni = cek_il(bas, pd.Timestamp.now().normalize())
    if yeni.empty:
        raise SystemExit("HATA: Earth Engine boş yanıt verdi, dosyalar değiştirilmedi.")
    try:
        df = birlestir(eski, yeni)
        df[list(BANT)] = df[list(BANT)].round(3)
        df.to_csv(CSV, index=False, date_format="%Y-%m-%d")
        ozet = sh.main()                      # eksik gün veya aykırı değer varsa burada durur
        harita_guncelle(bas, df.date.max(), ozet["son_tam_yil"])
    except BaseException:
        for p, icerik in yedek.items():
            p.write_bytes(icerik)      # site son sağlam haliyle kalır
        raise
    print(f"{len(df) - len(eski)} yeni gün eklendi, son gün {df.date.max().date()}.")


if __name__ == "__main__":
    main()
