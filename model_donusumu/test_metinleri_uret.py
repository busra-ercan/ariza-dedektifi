"""Doğrulama metinleri üretir ve orijinal sklearn modeliyle referans skorları hesaplar.

1) Gerçekçi metinler: notebook çıktılarındaki şikayet parçaları + deneme cümleleri
2) Sentetik metinler: modelin sözlüğünden rastgele kelimeler + zor durumlar
   (büyük harf, noktalama, kampanya numarası, [XXX] maskesi, parantezli sistem adı,
   bozuk Unicode karakterler, kesme işareti, tek harfli kelimeler)
Çıktı: test_verisi.json  -> [{metin, skorlar, sinif}]
"""
import json
import random
import re
import sys

import joblib
import numpy as np
import pandas as pd

model_yolu, notebook_yolu = sys.argv[1], sys.argv[2]
pipe = joblib.load(model_yolu)
random.seed(42)

# --- notebook'taki metin_temizle (hücre 18), birebir ---
KAMPANYA = re.compile(r"\b\d{2}[a-z]\d{6}\b")
SISTEM_PARANTEZ = re.compile(r"\([^)]*(system|brake|steering|engine|power train|air bag|structure|"
                             r"suspension|collision|propulsion)[^)]*\)?")

def metin_temizle(metin):
    m = str(metin).lower()
    m = SISTEM_PARANTEZ.sub(" ", m)
    m = KAMPANYA.sub(" ", m)
    m = re.sub(r"\bx{2,}\b", " ", m)
    m = re.sub(r"[^a-z0-9' ]", " ", m)
    return re.sub(r"\s+", " ", m).strip()

# --- 1) gerçekçi metinler: notebook çıktılarından ---
nb = json.load(open(notebook_yolu, encoding="utf-8"))
gercek = []
for c in nb["cells"]:
    for o in c.get("outputs", []):
        t = "".join(o.get("text", "")) or "".join(o.get("data", {}).get("text/plain", ""))
        for satir in t.splitlines():
            satir = satir.strip(" •").strip()
            if len(satir.split()) >= 8 and not satir.startswith(("Etiket:", "Model:", "===", "→")):
                gercek.append(satir.strip("."))
gercek += [
    "When I press the brake pedal the car pulls to the right and the pedal feels soft.",
    "The automatic emergency braking activated for no reason on the highway with no cars ahead.",
    "Battery warning light came on, the screen went black and the car would not start.",
    "The transmission jerks and hesitates when shifting from second to third gear.",
    "After a car wash several warning lights came on. The dealer found a corroded connector "
    "under the driver seat and code U0100 lost communication",
    "Headlights flicker on and off intermittently when driving over bumps at night.",
    "Wipers stopped working in heavy rain, the wiper motor seems dead.",
    "Steering wheel became very hard to turn, power steering assist failed at low speed.",
    "Fuel pump failed and the engine stalled on the freeway. Recall 20V123000 was not done.",
    "The airbag light (AIR BAG SYSTEM) is on and the passenger airbag is disabled.",
    "Frame rust on the rear crossmember, the body is cracking near the hinge.",
    "Rats chewed the wiring harness under the hood, the soy based insulation attracts rodents.",
    "MY CAR'S HIGH VOLTAGE BATTERY WON'T CHARGE AND THE 12V BATTERY DIES EVERY MORNING!!!",
    "",
    "xx",
    "the and of",
]

# --- 2) sentetik metinler ---
kelime_vec = pipe.named_steps["ozellik"].transformers_[0][1]
unigramlar = [t for t in kelime_vec.vocabulary_ if " " not in t]
ekler = ["[XXX]", "XXXX", "20V123000", "(electrical system: wiring)", "(steering", "donât", "car's",
         "Ã©", "café", "naïve", "ÉLECTRIQUE", "İSTANBUL", "a", "I", "1", "!!!", "--", "\n", "\t",
         "e-mail", "U0100", "P0300", "12v", "o'clock", "x", "xxs", "4wd", "ß", "ﬁx"]
sentetik = []
for _ in range(1500):
    n = random.randint(1, 120)
    parca = []
    for _ in range(n):
        r = random.random()
        if r < 0.08:
            parca.append(random.choice(ekler))
        else:
            k = random.choice(unigramlar)
            parca.append(k.upper() if random.random() < 0.15 else k)
        if random.random() < 0.1:
            parca[-1] += random.choice([".", ",", "?", ";", ":"])
    sentetik.append(" ".join(parca))

metinler = gercek + sentetik
temiz = [metin_temizle(m) for m in metinler]
skorlar = pipe.decision_function(pd.DataFrame({"metin": temiz}))
veri = [{"metin": m, "temiz": t, "skorlar": [float(x) for x in s], "sinif": int(np.argmax(s)),
         "gercekci": i < len(gercek)}
        for i, (m, t, s) in enumerate(zip(metinler, temiz, skorlar))]
json.dump(veri, open("test_verisi.json", "w", encoding="utf-8"), ensure_ascii=False)
print(f"gerçekçi: {len(gercek)}  sentetik: {len(sentetik)}  toplam: {len(veri)}")
