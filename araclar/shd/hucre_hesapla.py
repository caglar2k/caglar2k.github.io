"""Harita için hücre (~9 km) bazında yıllık SHD ölçüleri. Çıktı: data/shd/harita.json

Eşikler (P90) her hücrenin kendi 1991-2020 değerlerinden hesaplanır ve dosyada saklanır;
haftalık güncelleme yalnız son iki yılı bu sabit eşiklerle yeniden hesaplar.
"""
import json
from pathlib import Path

import numpy as np
import pandas as pd

from shd_hesapla import SURELER

CIKTI = Path(__file__).resolve().parents[2] / "data" / "shd" / "harita.json"
OLCU = ["mutlak", "sicak35", "tropik", "yaz"]


def dalga_gunu(kosul, en_az):
    """(gün, hücre) mantıksal dizisinde en az `en_az` ardışık gün süren dalgalardaki gün sayısı."""
    say, top = np.zeros(kosul.shape[1], int), np.zeros(kosul.shape[1], int)
    for satir in np.vstack([kosul, np.zeros((1, kosul.shape[1]), bool)]):
        bitti = ~satir & (say >= en_az)
        top[bitti] += say[bitti]
        say = np.where(satir, say + 1, 0)
    return top


def yil_ozeti(tarih, tmax, tmin, e):
    """Bir yılın Mayıs-Ekim günlerinden (gün, hücre) hücre başına ölçüler. e: sabit eşikler."""
    ay = tarih.month.values
    yaz = ((ay >= 6) & (ay <= 8))[:, None]
    p90 = yaz & (tmax >= e["p_tmax"]) & (tmin >= e["p_tmin"])
    r = {
        "mutlak": dalga_gunu((tmax > 35) & (tmin > 20), 3),
        "sicak35": (tmax > 35).sum(0),
        "tropik": (tmin > 20).sum(0),
    }
    r = {k: [int(x) for x in v] for k, v in r.items()}
    r["sure"] = {str(n): [int(x) for x in dalga_gunu(p90, n)] for n in SURELER}
    tam = (yaz[:, 0]).sum() == 92
    r["yaz"] = [round(float(x), 1) for x in tmax[yaz[:, 0]].mean(0)] if tam else None
    return r


def yaz_dosya(h, son_tam):
    """Kaç hücrede SHD günü arttı? Süreye göre sayıp dosyayı yazar. son_tam: son tamamlanmış yıl."""
    ix = [c["v"] for c in h["hucre"] if "v" in c and c["oran"] >= 0.15]
    i, h["sayilan"] = h["yillar"].index(son_tam) + 1, len(ix)
    h["artan"] = {}
    for n, a in h["sure"].items():
        a = np.array(a)[:, ix]
        h["artan"][n] = int((a[i - 10:i].sum(0) > a[:10].sum(0)).sum())
    CIKTI.write_text(json.dumps(h, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
