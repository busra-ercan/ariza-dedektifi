"""TF-IDF + LinearSVC modelini tarayıcıda çalışacak biçime aktarır.

Çıktılar (cikti/model/):
  model.json  -> sınıflar, stop words, terim listeleri, ölçekler
  model.bin   -> idf değerleri (float32) + SVM ağırlıkları (int16, [özellik][sınıf])

Kullanım: python disa_aktar.py <tfidf_svm.joblib> <siniflar.json>
(scikit-learn 1.6.1 gerekir; model bu sürümle eğitildi.)
"""
import json
import os
import sys

import joblib
import numpy as np
from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS

model_yolu, siniflar_yolu = sys.argv[1], sys.argv[2]
cikti = os.path.join("cikti", "model")
os.makedirs(cikti, exist_ok=True)

pipe = joblib.load(model_yolu)
ct, svm = pipe.named_steps["ozellik"], pipe.named_steps["model"]
siniflar = json.load(open(siniflar_yolu, encoding="utf-8"))["siniflar"]
assert len(siniflar) == svm.coef_.shape[0]

bloklar = []
for ad, vec, _ in ct.transformers_:
    if not hasattr(vec, "vocabulary_"):
        continue
    terimler = [None] * len(vec.vocabulary_)
    for t, i in vec.vocabulary_.items():
        terimler[i] = t
    bloklar.append({"ad": ad, "analyzer": vec.analyzer, "ngram": list(vec.ngram_range),
                    "terimler": terimler, "idf": vec.idf_.astype(np.float32)})

W = svm.coef_.T.astype(np.float64)              # [özellik, sınıf]
assert W.shape[0] == sum(len(b["terimler"]) for b in bloklar)
olcek = float(np.abs(W).max() / 32767)
W_q = np.round(W / olcek).astype(np.int16)

with open(os.path.join(cikti, "model.bin"), "wb") as f:
    for b in bloklar:
        f.write(b["idf"].astype("<f4").tobytes())
    f.write(W_q.astype("<i2").tobytes())

meta = {
    "aciklama": "TF-IDF (kelime 1-2 gram + karakter char_wb 3-5 gram) + LinearSVC; Ödev 2 modeli",
    "siniflar": siniflar,
    "sabit": [float(x) for x in svm.intercept_],
    "agirlik_olcegi": olcek,
    "stop_words": sorted(ENGLISH_STOP_WORDS),
    "bloklar": [{k: b[k] for k in ("ad", "analyzer", "ngram", "terimler")} for b in bloklar],
}
with open(os.path.join(cikti, "model.json"), "w", encoding="utf-8") as f:
    json.dump(meta, f, ensure_ascii=False, separators=(",", ":"))

for p in ("model.json", "model.bin"):
    print(p, f"{os.path.getsize(os.path.join(cikti, p)) / 1e6:.1f} MB")
