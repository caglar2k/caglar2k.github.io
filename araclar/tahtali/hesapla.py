#!/usr/bin/env python3
"""Tahtalı su dengesi: data/tahtali/ham/*.csv -> data/tahtali/tahtali.json (web grafiklerinin okuduğu tek dosya).

Yöntem, Tahtali_Baraj_Yagis_Analizi.ipynb defterinin 1-6. aşamalarıyla aynıdır. Kullanım: python araclar/tahtali/hesapla.py
"""
import json
from datetime import date
from pathlib import Path

import numpy as np
import pandas as pd

KOK = Path(__file__).resolve().parents[2]          # site deposunun kök klasörü
VERI = KOK / "data" / "tahtali"
HAM = VERI / "ham"
HAVZA_KM2, KULL_HM3, OLU_HM3 = 492.2, 287.05, 19.6      # havza alanı; İZSU kullanılabilir ve ölü hacim
ENLEM, KOT, ALBEDO = 38.14, 50.0, 0.08
ILK_SY = 2010
DONEMLER = {"d1": (2010, 2015), "d2": (2016, 2022), "d3": (2023, 2026)}


def oku(ad, sutun=None):
    d = pd.read_csv(HAM / f"{ad}.csv", parse_dates=["tarih"]).drop_duplicates("tarih", keep="last").set_index("tarih").sort_index()
    return d[sutun] if sutun else d


def su_yili(ix):
    return ix.year + (ix.month >= 10)


def temizle_doluluk(d):
    """Tek günlük sıçramaları (9 günlük medyandan > 3 puan) boşaltır."""
    d = d.asfreq("D")
    return d.where(~((d - d.rolling(9, center=True, min_periods=3).median()).abs() > 3))


def alan_modeli(d):
    """Uydudan (NDWI) ölçülen göl alanlarından doluluk (%) -> alan (km²) eğrisi.

    Her %2,5'lik adımda yakın ölçümlerin (±2,5 puan) medyanı alınır, sonra eğri hiç azalmayacak biçimde düzeltilir (isotonic).
    %2'nin altındaki ölçümler kullanılmaz: göl boşken ıslak çamur ve gölge su gibi görünür; uçlar komşu eğimle uzatılır.
    """
    t = pd.read_csv(HAM / "gol_olcum.csv", parse_dates=["tarih"])
    t["dol"] = t.tarih.map(d.interpolate(limit=40, limit_area="inside"))
    t = t.dropna(subset=["dol"])
    k = t[t.dol >= 2]
    x = np.arange(2.5, 95.1, 2.5)
    sec = [k.alan_km2[(k.dol - m).abs() <= 2.5] for m in x]
    x, y, w = zip(*[(m, v.median(), len(v)) for m, v in zip(x, sec) if len(v) >= 3])
    blok = [[b, n, 1] for b, n in zip(y, w)]
    i = 0
    while i < len(blok) - 1:                                   # havuzlama (pool adjacent violators)
        if blok[i][0] > blok[i + 1][0]:
            a, b = blok[i], blok.pop(i + 1)
            blok[i] = [(a[0] * a[1] + b[0] * b[1]) / (a[1] + b[1]), a[1] + b[1], a[2] + b[2]]
            i = max(i - 1, 0)
        else:
            i += 1
    x, y = np.array(x), np.concatenate([[b[0]] * b[2] for b in blok])
    alt = max(0.5, y[0] - x[0] * (y[2] - y[0]) / (x[2] - x[0]))
    ust = y[-1] + (100 - x[-1]) * (y[-1] - y[-5]) / (x[-1] - x[-5])
    g = np.linspace(0, 100, 201)
    a = np.interp(g, np.r_[0, x, 100], np.r_[alt, y, ust])
    t["fark"] = t.alan_km2 - np.interp(t.dol, g, a)
    return g, a, t


def penman(d):
    """Açık su yüzeyi Penman buharlaşması, mm/gün."""
    T, Tx, Tn, Td = (d[k] for k in ("temperature_2m_mean", "temperature_2m_max", "temperature_2m_min", "dew_point_2m_mean"))
    u2, Rs = d["wind_speed_10m_mean"] * 0.748, d["shortwave_radiation_sum"]
    es = lambda t: 0.6108 * np.exp(17.27 * t / (t + 237.3))
    ea, esm = es(Td), (es(Tx) + es(Tn)) / 2
    gam = 0.000665 * 101.3 * ((293 - 0.0065 * KOT) / 293) ** 5.26
    delta = 4098 * es(T) / (T + 237.3) ** 2
    doy, phi = d.index.dayofyear.values, np.deg2rad(ENLEM)
    dr, dec = 1 + 0.033 * np.cos(2 * np.pi / 365 * doy), 0.409 * np.sin(2 * np.pi / 365 * doy - 1.39)
    ws = np.arccos(np.clip(-np.tan(phi) * np.tan(dec), -1, 1))
    Ra = 24 * 60 / np.pi * 0.0820 * dr * (ws * np.sin(phi) * np.sin(dec) + np.cos(phi) * np.cos(dec) * np.sin(ws))
    Rnl = 4.903e-9 * (((Tx + 273.16) ** 4 + (Tn + 273.16) ** 4) / 2) * (0.34 - 0.14 * np.sqrt(ea)) \
        * (1.35 * (Rs / ((0.75 + 2e-5 * KOT) * Ra)).clip(0.3, 1.0) - 0.35)
    Rn = (1 - ALBEDO) * Rs - Rnl
    return ((delta * Rn / 2.45 + gam * 2.6 * (1 + 0.536 * u2) * (esm - ea)) / (delta + gam)).clip(lower=0)


def tam_aylar(s):
    """Her günü dolu olan ayların toplamı (yarım ay NaN kalır)."""
    g = s.groupby(s.index.to_period("M"))
    t, n = g.sum(), g.count()
    return t.where(n == t.index.days_in_month)


def aylik_tablo():
    d_ham = temizle_doluluk(oku("doluluk", "doluluk"))
    d = d_ham.interpolate(limit=40, limit_area="inside")
    P, E = oku("yagis", "yagis_mm"), penman(oku("meteo"))
    g, a, olcum = alan_modeli(d_ham)
    alan = pd.Series(np.interp(d.values, g, a), index=d.index).where(d.notna())
    u = pd.read_csv(HAM / "uretim.csv")
    tah = u[u.kaynak == "Tahtalı Barajı"]
    tah = pd.Series(tah.bin_m3.values / 1000, index=pd.PeriodIndex([f"{y}-{m:02d}" for y, m in zip(tah.yil, tah.ay)], freq="M"))

    son = max(d.index.max(), P.index.max()).to_period("M")
    A = pd.DataFrame(index=pd.period_range(f"{ILK_SY - 1}-09", son, freq="M"))
    per = d.index.to_period("M")
    ay_sonu = d.dropna().groupby(d.dropna().index.to_period("M")).agg(["last", lambda x: x.index[-1].day])
    A["son_dol"] = ay_sonu["last"].where(ay_sonu.iloc[:, 1] >= ay_sonu.index.days_in_month - 5)
    A["dV"] = A.son_dol.diff() / 100 * KULL_HM3
    A["yagis_mm"] = tam_aylar(P)
    A["cekim"] = tah
    A["alan"] = alan.groupby(per).mean()
    A["buh_mm"] = tam_aylar(E)
    A["buh"] = tam_aylar((E * alan.reindex(E.index)).dropna() / 1000)
    A = A.iloc[1:].copy()
    A["yagis"] = A.yagis_mm * HAVZA_KM2 / 1000
    A["gol_yagis"] = A.yagis_mm * A.alan / 1000
    A["net_buh"] = A.buh - A.gol_yagis
    A["akarsu"] = A.dV + A.cekim + A.net_buh
    A["sy"] = su_yili(A.index)
    return A, d_ham, P, E, u, (g, a, olcum)


def r(x, n=2):
    return None if x is None or pd.isna(x) else round(float(x), n)


def uret():
    A, d, P, E, u, (g, a, olcum) = aylik_tablo()
    TOP = ["yagis_mm", "yagis", "dV", "cekim", "buh", "buh_mm", "gol_yagis", "net_buh", "akarsu"]
    yil, tam_yillar = [], []
    for y, k in A.groupby("sy"):
        ortak = k.dropna(subset=TOP)
        tam = len(ortak) == 12
        gd = d[f"{y - 1}-10-01":f"{y}-09-30"].dropna()
        s = {"y": int(y), "tam": tam, "ay": len(ortak), **{c: r(k[c].sum(min_count=1) if tam else ortak[c].sum(min_count=1)) for c in TOP}}
        s["alan"] = r(k.alan.mean())
        if tam:
            s["akis"] = r(100 * k.akarsu.sum() / (k.yagis.sum() - k.gol_yagis.sum()), 1)
            tam_yillar.append(s)
        if len(gd):
            s.update(bas=r(gd.iloc[0], 1), bit=r(gd.iloc[-1], 1), enb=r(gd.max(), 1), enb_t=str(gd.idxmax().date()),
                     enk=r(gd.min(), 1), enk_t=str(gd.idxmin().date()))
        yil.append(s)
    T = pd.DataFrame(tam_yillar).set_index("y")
    top = T[TOP].sum()
    kara = top.yagis - top.gol_yagis
    M = A[A.sy.isin(T.index)].groupby(A[A.sy.isin(T.index)].index.month)[["yagis_mm", "dV", "buh", "gol_yagis", "net_buh", "cekim", "buh_mm"]].mean()

    def donem(y0, y1):
        k = T.loc[y0:y1]
        return {"yagis_mm": r(k.yagis_mm.mean(), 1), "cekim": r(k.cekim.mean(), 1), "buh": r(k.buh.mean(), 1), "net_buh": r(k.net_buh.mean(), 1),
                "akarsu": r(k.akarsu.mean(), 1), "alan": r(k.alan.mean(), 1), "akis": r(100 * k.akarsu.sum() / (k.yagis.sum() - k.gol_yagis.sum()), 0)}

    # Kaynaklara göre üretim (su yılı). Karaçam'ın 2009-2010 kaydı sonraki yıllarla tutarsız olduğu için dışarıda.
    grup = lambda k: "tahtali" if k.startswith("Tahtalı") else "gordes" if k.startswith("Gördes") else \
        "diger" if ("Baraj" in k or "Gölet" in k) else "kuyu"
    u = u[~(u.kaynak.str.contains("Karaçam") & (u.yil <= 2010))].copy()
    u["g"], u["sy"] = u.kaynak.map(grup), u.yil + (u.ay >= 10)
    kay = u.groupby(["sy", "g"]).bin_m3.sum().unstack(fill_value=0) / 1000
    ay_say = u[u.g == "tahtali"].groupby("sy").ay.nunique()
    kay = kay[[y >= ILK_SY for y in kay.index]]

    gd = d.dropna()
    son = gd.index[-1]
    once = gd.asof(son - pd.DateOffset(years=1))
    seri = d[f"{ILK_SY - 1}-10-01":]
    ozet = {
        "yil_say": len(T), "son_dol": r(gd.iloc[-1], 1), "once_dol": r(once, 1), "enk": r(seri.min(), 1), "enk_t": str(seri.idxmin().date()),
        "enb": r(seri.max(), 1), "enb_t": str(seri.idxmax().date()),
        "ort": {c: r(T[c].mean(), 1) for c in TOP + ["alan", "akis"]},
        "yuz": {"akarsu": r(100 * top.akarsu / kara, 0), "cekim": r(100 * top.cekim / top.akarsu, 0), "net_buh": r(100 * top.net_buh / top.akarsu, 0),
                "depo": r(100 * top.dV / top.akarsu, 0), "net_buh_cekim": r(100 * top.net_buh / top.cekim, 0),
                "gol_yagis_buh": r(100 * top.gol_yagis / top.buh, 0),
                "tahtali_pay": r(100 * kay.loc[2011:T.index.max(), "tahtali"].sum() / kay.loc[2011:T.index.max()].sum().sum(), 0)},
        "donem": {k: donem(*v) for k, v in DONEMLER.items()},
        "olcum_say": len(olcum), "olcum_hata": r(olcum.fark[olcum.dol >= 2].abs().median(), 1), "alan_tam": r(a[-1], 1),
        "r_yagis_akarsu": r(T.yagis_mm.corr(T.akarsu), 2),
        "cekim_gun": r(T.cekim.mean() * 1000 / 365.25, 0),
        "son_yil": {**tam_yillar[-1]},
    }
    seri = seri[:son]
    J = {
        "uretildi": str(date.today()), "ilk": ILK_SY, "son_tam": int(T.index.max()), "yagis_surum": str(oku("yagis", "surum").iloc[-1]),
        "kull": KULL_HM3, "havza": HAVZA_KM2,
        "son": {"doluluk": str(son.date()), "yagis": str(P.dropna().index[-1].date()), "meteo": str(E.dropna().index[-1].date()),
                "uretim": str(A.cekim.dropna().index[-1])},
        "ozet": ozet,
        "gunluk": {"bas": str(seri.index[0].date()), "d": [r(x, 1) for x in seri]},
        "aylik": {"t": [str(i) for i in A.index], **{c: [r(x, 3 if c in ("dV", "net_buh", "akarsu") else 2) for x in A[c]]
                  for c in ("son_dol", "yagis_mm", "dV", "cekim", "alan", "buh", "buh_mm", "gol_yagis", "akarsu")}},
        "mevsim": {c: [r(M[c][m]) for m in (10, 11, 12, 1, 2, 3, 4, 5, 6, 7, 8, 9)] for c in M},
        "yil": yil,
        "kaynak": {"y": [int(i) for i in kay.index], "tam": [bool(ay_say[i] == 12) for i in kay.index], **{c: [r(x, 1) for x in kay[c]] for c in kay}},
        "alan_egri": [r(x) for x in a[::4]],
        "olcum": {"t": [str(x.date()) for x in olcum.tarih], "u": list(olcum.uydu), "a": [r(x, 1) for x in olcum.alan_km2], "d": [r(x, 1) for x in olcum.dol]},
    }
    (VERI / "tahtali.json").write_text(json.dumps(J, ensure_ascii=False, separators=(",", ":"), allow_nan=False), encoding="utf-8")
    return J, A


if __name__ == "__main__":
    J, _ = uret()
    print("tahtali.json yazıldı:", J["son"], "| son tam su yılı", J["son_tam"])
