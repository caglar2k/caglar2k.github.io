"""Günlük ERA5-Land serisinden web sayfasının okuduğu data/shd/shd.json dosyasını üretir.

Yöntem tanımları hw_haz_airtemp_era5 defterinin 10, 12, 14 ve 14a2 hücreleriyle aynıdır.
Kullanım: python shd_hesapla.py
"""
import json
import math
from pathlib import Path

import numpy as np
import pandas as pd

KLASOR = Path(__file__).resolve().parents[2] / "data" / "shd"
CSV = KLASOR / "gunluk_izmir.csv"
CIKTI = KLASOR / "shd.json"
REF = (1991, 2020)          # referans dönem (WMO 1991-2020 normali)
YAZ = [6, 7, 8]
SICAK_DONEM = [5, 6, 7, 8, 9, 10]
SURELER = range(2, 8)       # yüzdelik tanımda okurun seçebildiği en az süre (gün)
VARSAYILAN_SURE = 3


def oku():
    df = pd.read_csv(CSV, parse_dates=["date"]).sort_values("date").reset_index(drop=True)
    tam = pd.date_range(df.date.iloc[0], df.date.iloc[-1])
    if df.date.duplicated().any() or len(tam) != len(df):
        raise SystemExit("HATA: seride tekrar eden veya eksik gün var, JSON üretilmedi.")
    if df[["tmax", "tmin", "td"]].isna().any().any():
        raise SystemExit("HATA: seride boş değer var, JSON üretilmedi.")
    if not (df.tmax.between(-25, 50).all() and (df.tmax >= df.tmin).all()):
        raise SystemExit("HATA: fiziksel olmayan sıcaklık değeri var, JSON üretilmedi.")
    df["tapp"] = -2.653 + 0.994 * df.tmax + 0.0153 * df.td ** 2
    df["yil"], df["ay"], df["gun"] = df.date.dt.year, df.date.dt.month, df.date.dt.dayofyear
    return df


def normal(ref, sutun):
    """Takvim günü ortalaması + 31 günlük dairesel hareketli ortalama."""
    o = ref.groupby("gun")[sutun].mean()
    genis = pd.concat([o.iloc[-15:], o, o.iloc[:15]])
    return pd.Series(genis.rolling(31, center=True).mean().iloc[15:-15].values, index=o.index)


def olaylar(df, maske, en_az):
    s = df[maske]
    if s.empty:
        return []
    grup = (s.date.diff().dt.days != 1).cumsum()
    sonuc = []
    for _, g in s.groupby(grup):
        if len(g) >= en_az:
            sonuc.append({"b": g.date.iloc[0].strftime("%Y-%m-%d"),
                          "s": g.date.iloc[-1].strftime("%Y-%m-%d"),
                          "n": len(g),
                          "tepe": round(float(g.tmax.max()), 1),
                          "ort": round(float(g.tmax.mean()), 1),
                          "gece": round(float(g.tmin.mean()), 1),
                          "fark": round(float((g.tmax - g.ntmax).mean()), 1)})
    return sonuc


AYLAR = "Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık".split()


def aralik(b, s):
    b, s = pd.Timestamp(b), pd.Timestamp(s)
    ilk = f"{b.day}–" if b.month == s.month else f"{b.day} {AYLAR[b.month - 1]} – "
    return f"{ilk}{s.day} {AYLAR[s.month - 1]} {s.year}"


def egilim(yillar, d):
    """Doğrusal eğim (10 yıl başına) ve Mann-Kendall iki yönlü p değeri (eşitlik düzeltmeli)."""
    x, d = np.array(yillar, float), np.array(d, float)
    egim = float(np.polyfit(x, d, 1)[0]) * 10
    n = len(d)
    s = sum(np.sign(d[j] - d[i]) for i in range(n) for j in range(i + 1, n))
    _, t = np.unique(d, return_counts=True)
    var = (n * (n - 1) * (2 * n + 5) - (t * (t - 1) * (2 * t + 5)).sum()) / 18
    z = 0 if s == 0 or var == 0 else (s - np.sign(s)) / math.sqrt(var)
    return {"on_yilda": round(egim, 2), "p": round(math.erfc(abs(z) / math.sqrt(2)), 4)}


def main():
    df = oku()
    ref = df[df.yil.between(*REF)]
    nmax, nmin = normal(ref, "tmax"), normal(ref, "tmin")
    df["ntmax"], df["ntmin"] = df.gun.map(nmax), df.gun.map(nmin)
    yaz_ref = ref[ref.ay.isin(YAZ)]
    p = {k: float(yaz_ref[k].quantile(0.9)) for k in ("tmax", "tmin", "tapp")}
    yaz, sicak = df.ay.isin(YAZ), df.ay.isin(SICAK_DONEM)

    yontemler = {
        "mutlak": ((df.tmax > 35) & (df.tmin > 20), 3),
        "yuzdelik": (yaz & (df.tmax >= p["tmax"]) & (df.tmin >= p["tmin"]), VARSAYILAN_SURE),
        "anomali": (sicak & ((df.tmax - df.ntmax >= 5) | (df.tmin - df.ntmin >= 5)), 5),
        "gorunen": (yaz & (df.tapp >= p["tapp"]) & (df.tmin >= p["tmin"]), 2),
        "xclim": (df.tmax >= p["tmax"], 5),
    }
    son = df.date.iloc[-1]
    yillar = list(range(int(df.yil.iloc[0]), int(son.year) + 1))
    # Yıl, sıcak dönem (Mayıs-Ekim) bittiyse tam sayılır; eğilim yalnız tam yıllarla hesaplanır.
    son_tam = int(son.year) if son >= pd.Timestamp(son.year, 10, 31) else int(son.year) - 1
    tam = [y for y in yillar if y <= son_tam]
    ilk10, son10 = tam[:10], tam[-10:]

    def ozetle(seri):
        a = [seri[yillar.index(y)] for y in tam]
        return {**egilim(tam, a), "ilk10": round(float(np.mean(a[:10])), 2), "son10": round(float(np.mean(a[-10:])), 2)}

    def yontem_ozeti(maske, en_az):
        ol = olaylar(df, maske, en_az)
        yl = {y: [o for o in ol if int(o["b"][:4]) == y] for y in yillar}
        sayi = [len(yl[y]) for y in yillar]
        gun = [sum(o["n"] for o in yl[y]) for y in yillar]
        uzun = [max([o["n"] for o in yl[y]], default=0) for y in yillar]
        uz = max(ol, key=lambda o: o["n"])
        cok = [str(y) for y, g in zip(yillar, gun) if g == max(gun)]
        return {"en_az": en_az, "enuzun_tarih": aralik(uz["b"], uz["s"]), "bos_yil": gun.count(0),
                  "encok_yil": " ve ".join([", ".join(cok[:-1]), cok[-1]] if len(cok) > 1 else cok),
                  "olaylar": ol, "sayi": sayi, "gun": gun, "uzun": uzun,
                  "toplam_sayi": sum(sayi), "toplam_gun": sum(gun), "en_uzun": max(uzun),
                  "ozet": {"sayi": ozetle(sayi), "gun": ozetle(gun), "uzun": ozetle(uzun)}}

    ym = {ad: yontem_ozeti(*m) for ad, m in yontemler.items()}
    sure = {n: yontem_ozeti(yontemler["yuzdelik"][0], n) for n in SURELER}

    yg = df[yaz].groupby("yil")
    yrf = yaz_ref[["tmax", "tmin"]].mean()
    gst = {
        "yaz_tmax": [round(float(v), 2) for v in yg.tmax.mean()],
        "yaz_tmin": [round(float(v), 2) for v in yg.tmin.mean()],
        "sicak35": [int(v) for v in (df.tmax > 35).groupby(df.yil).sum()],
        "tropik": [int(v) for v in (df.tmin > 20).groupby(df.yil).sum()],
    }
    tepe = df.loc[df.tmax.idxmax()]
    j = {
        "alan": "İzmir ili", "kaynak": "ERA5-Land", "temel": "yuzdelik",
        "son_veri": son.strftime("%Y-%m-%d"), "ilk_yil": yillar[0], "yillar": yillar, "son_tam_yil": son_tam,
        "ilk10": [ilk10[0], ilk10[-1]], "son10": [son10[0], son10[-1]],
        "esik": {k: round(v, 1) for k, v in p.items()},
        "yaz_ref": {k: round(float(v), 2) for k, v in yrf.items()},
        "gosterge": gst, "gosterge_ozet": {k: ozetle(v) for k, v in gst.items()},
        "rekor": {"deger": round(float(tepe.tmax), 1), "tarih": tepe.date.strftime("%Y-%m-%d")},
        "yontem": ym, "sure": sure, "gun_sayisi": len(df),
        "normal": {"tmax": [round(float(v), 1) for v in nmax], "tmin": [round(float(v), 1) for v in nmin]},
        "gunluk": {"tmax": [round(float(v), 3) for v in df.tmax], "tmin": [round(float(v), 3) for v in df.tmin]},
    }
    CIKTI.write_text(json.dumps(j, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{CIKTI.name} yazıldı | son veri {j['son_veri']} | son tam yıl {son_tam}")
    return j


if __name__ == "__main__":
    main()
